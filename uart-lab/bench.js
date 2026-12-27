// SPDX-License-Identifier: Apache-2.0
'use strict';
const $ = id => document.getElementById(id);
const presets = [
  [9600, 9000, '00', '', 8],
  [9600, 9000, '00', '85', 9],
  [9600, 9120, '00', '85', 9],
  [9600, 9600, '00', '85', 9]
];
const inputs = ['tx', 'rx', 'byte', 'next'].map($);
const verdict = {ok:'Byte matches', silent:'Silent data error', uncertain:'On a transition', framing:'Framing error'};
const hex = n => n === null ? '0x??' : '0x' + n.toString(16).padStart(2, '0').toUpperCase();
const labels = ['Start','D0','D1','D2','D3','D4','D5','D6','D7','Stop'];
let selected = 8;
const cases = [...$('presets').children];
cases.forEach((el, i) => el.onclick = () => {
  inputs.forEach((input, j) => input.value = presets[i][j]);
  selected = presets[i][4];
  update();
});
inputs.forEach(el => el.addEventListener('input', update));
$('match').onclick = () => { $('rx').value = $('tx').value; update(); };
const buttons = labels.map((label, i) => {
  const el = document.createElement('button');
  el.onclick = () => { selected = i; update(); };
  $('bits').appendChild(el);
  return el;
});

function update() {
  cases.forEach((el,i) => el.setAttribute('aria-pressed',
    inputs.every((input,j) => input.value === String(presets[i][j]))));
  const tx = Number($('tx').value), rx = Number($('rx').value);
  const next = $('next').value === '' ? null : Number($('next').value);
  const raw = $('byte').value;
  let frame;
  try {
    if (!/^[0-9a-f]{1,2}$/i.test(raw)) throw Error('Use one or two hex digits, from 00 to FF.');
    frame = UartLab.analyze({tx, rx, byte:parseInt(raw,16), next});
  } catch (err) {
    $('error').textContent = err.message;
    $('error').hidden = false;
    $('results').hidden = true;
    return;
  }
  $('error').hidden = true;
  $('results').hidden = false;
  const {samples, decoded, status, framing} = frame;
  $('received').textContent = hex(decoded);
  $('offset').textContent = (rx > tx ? '+' : '') + ((rx / tx - 1) * 100).toFixed(2) + '%';
  $('stop').textContent = framing === null ? '? / Edge' : framing ? '0 / Low' : '1 / High';
  $('verdict').textContent = verdict[status];
  $('verdict').className = status === 'ok' ? 'good' : 'warn';
  buttons.forEach((el,i) => {
    const s = samples[i];
    el.innerHTML = s.label + '<b>' + (s.value === null ? '?' : s.value) + '</b>';
    el.className = s.value === s.expected ? '' : 'bad';
    el.setAttribute('aria-pressed', i === selected);
    el.setAttribute('aria-label', s.label + ' expected ' + s.expected + ', read ' +
      (s.value === null ? 'unknown' : s.value));
  });
  const s = samples[selected];
  const region = i => labels[i] || (next === null ? 'idle' : 'next ' + labels[i-10]);
  const location = s.boundary ? 'the boundary between ' + region(s.cell-1) + ' and ' + region(s.cell) : region(s.cell);
  const reason = s.edge ? 'The line changes here. The sample is unknown.' :
    'Expected ' + s.expected + ', read ' + s.value + '.' + (s.boundary ? ' Both sides have the same level.' : '');
  const sign = s.marginTicks < 0 ? '−' : s.marginTicks > 0 ? '+' : '';
  const mag = Math.abs(s.margin);
  const margin = sign + (mag > 0 && mag < 0.0005 ? mag.toExponential(2) : mag.toFixed(3));
  $('detail').textContent = s.label + ' at ' + s.t.toFixed(4) + ' TX bits samples ' + location +
    '. ' + reason + ' Timing margin ' + margin + ' TX bits.';
  draw(frame, region);
}

function draw({samples, levels}, region) {
  const x = t => 60 + t * 83;
  const y = v => v ? 62 : 136;
  const svg = ['<title id="description">TX waveform and ten receiver samples. ' + $('detail').textContent + '</title>'];
  const text = (cx,cy,str,color='#b7d2d6') =>
    svg.push('<text x="'+cx+'" y="'+cy+'" fill="'+color+'" text-anchor="middle">'+str+'</text>');
  const path = (d, stroke, width, dash='') =>
    svg.push('<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-dasharray="'+(dash||'none')+'" fill="none"/>');
  svg.push('<rect x="'+x(selected)+'" y="30" width="83" height="139" fill="#214651"/>');
  for (const v of [0,1]) {
    text(14, y(v)+5, v);
    path('M26 '+y(v)+'H1056', '#34545d', 1);
  }
  let wave = 'M26 62H60';
  for (let i=0; i<=12; i++) {
    path('M'+x(i)+' 30V169',i===10?'#97b5bc':'#42616a',1,i===10?'':'3 5');
    text(x(i),193,i);
    if (i === 12) break;
    text(x(i+0.5),19,region(i),i===selected?'#fff':'#b7d2d6');
    wave += 'V' + y(levels[i]) + 'H' + x(i+1);
  }
  path(wave,'#61e7bd',3.5);
  samples.forEach((s,i) => {
    const cx = x(s.t), cy = s.edge ? 99 : y(s.value);
    const color = s.value !== s.expected ? '#ff956f' : '#fff';
    path('M'+cx+' 36V163',i===selected?color:'#77949e',i===selected?2:1,'3 4');
    svg.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+(i===selected?9:6)+'" fill="'+color+'" stroke="#102932" stroke-width="2"/>');
    if (s.edge && i!==selected) text(cx,cy-13,'?',color);
    if (i===selected) {
      const title = 'RX ' + s.label + (s.edge ? ' ?' : '');
      const row = s.edge ? 79 : 103;
      svg.push('<rect x="'+(cx-39)+'" y="'+(row-15)+'" width="78" height="21" rx="4" fill="#102932"/>');
      text(cx,row,title,color);
    }
  });
  $('trace').innerHTML = svg.join('');
  const viewport = $('trace').parentElement;
  viewport.scrollLeft = x(samples[selected].t) * $('trace').clientWidth / 1080 - viewport.clientWidth/2;
}
update();
