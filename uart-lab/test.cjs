// SPDX-License-Identifier: Apache-2.0
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { analyze } = require('./model.js');

const idle = { tx: 9600, rx: 9000, byte: 0, next: null };
const read = opts => analyze({ ...idle, ...opts });
const verdict = opts => {
  const { decoded, framing, status } = read(opts);
  return [decoded, framing, status];
};
assert.deepEqual(verdict({}), [128, false, 'silent']);
assert.deepEqual(verdict({ next: 0 }), [128, true, 'framing']);
assert.deepEqual(verdict({ rx: 9600 }), [0, false, 'ok']);
assert.deepEqual(verdict({ tx: 10000, rx: 8600, next: 1 }), [128, false, 'silent']);
assert.deepEqual(verdict({ tx: 10000, rx: 8600, next: 2 }), [128, true, 'framing']);

// At t=9 the D7 sample is uncertain only if the line actually changes.
const d7 = { tx: 18000, rx: 17000 };
assert.deepEqual(verdict(d7), [null, false, 'uncertain']);
assert.deepEqual(verdict({ ...d7, next: 0 }), [null, true, 'uncertain']);
assert.deepEqual(verdict({ ...d7, byte: 128 }), [128, false, 'ok']);
assert.equal(read(d7).samples[8].margin, 0);

// The stop sample at t=10 sits between the stop and the next start bit.
const tail = { tx: 960000, rx: 912000, next: 255 };
assert.deepEqual(verdict(tail), [0, null, 'uncertain']);
assert.deepEqual(verdict({ ...tail, next: null }), [0, false, 'ok']);
assert.deepEqual(verdict({ ...tail, rx: 912001 }), [0, false, 'ok']);
assert.deepEqual(verdict({ ...tail, rx: 911999 }), [0, true, 'framing']);
assert.deepEqual(verdict({ tx: 18000, rx: 19000 }), [0, null, 'uncertain']);
for (const rate of [1200, 1000000]) {
  assert.deepEqual(verdict({ tx: rate, rx: rate, byte: 165 }), [165, false, 'ok']);
}
for (const bad of [
  { tx: 1199 }, { rx: 1199 }, { tx: 1000001 }, { rx: 1000001 },
  { tx: 10000, rx: 8499 }, { tx: 10000, rx: 11501 },
  { byte: -1 }, { byte: 256 }, { next: -1 }, { next: 256 }
]) assert.throws(() => read(bad), RangeError);
for (const bad of [
  { tx: '9600' }, { rx: NaN }, { byte: 0.5 }, { next: undefined }, { next: false }
]) assert.throws(() => read(bad), TypeError);

// Smoke test the same unbundled script in an environment without CommonJS.
const browser = { window: {} };
vm.runInNewContext(fs.readFileSync(require.resolve('./model.js'), 'utf8'), browser);
assert.equal(JSON.stringify(browser.window.UartLab.analyze(idle)), JSON.stringify(read({})));

// Independent event simulation. Build a wire trace from a binary string,
// advance the transmitter clock until each receiver strobe, then inspect
// the wire. No indexing by the model's sample times, division or remainder.
function wire(byte) {
  return '0' + byte.toString(2).padStart(8, '0').split('').reverse().join('') + '1';
}
function crossCheck(input) {
  const { tx, rx, byte, next } = input;
  const trace = wire(byte) + (next === null ? '1111111111' : wire(next));
  const out = analyze(input);
  assert.equal(out.levels.join(''), trace);
  assert.equal(out.samples.length, 10);
  let strobe = tx, change = 2 * rx, cell = 0;
  const received = [];
  for (let i = 0; i < 10; i++) {
    while (change < strobe) {
      change += 2 * rx;
      cell++;
    }
    const boundary = change === strobe;
    const edge = boundary && trace[cell] !== trace[cell + 1];
    const level = edge ? null : Number(trace[cell]);
    const s = out.samples[i];
    assert.equal(s.cell, cell + Number(boundary));
    assert.equal(s.value, level);
    assert.equal(s.expected, Number(trace[i]));
    assert.equal(s.boundary, boundary);
    assert.equal(s.edge, edge);
    assert.equal(s.tick, strobe);
    assert.equal(s.t, strobe / (2 * rx));
    assert.equal(s.marginTicks, rx - Math.abs(strobe - (2 * i + 1) * rx));
    assert.equal(s.margin, s.marginTicks / (2 * rx));
    received.push(level);
    strobe += 2 * tx;
  }
  const data = received.slice(1, 9).reverse();
  const decoded = data.includes(null) ? null : parseInt(data.join(''), 2);
  assert.equal(out.decoded, decoded);
  assert.equal(out.framing, received[9] === null ? null : !received[9]);
  let status = 'ok';
  if (decoded !== byte) status = 'silent';
  if (received[9] === 0) status = 'framing';
  if (received.includes(null)) status = 'uncertain';
  assert.equal(out.status, status);
  return status;
}

// A sample changes cells only at rx/tx = (2*i + 1)/(2*k) for boundary k.
// Test every such ratio and both endpoints. The mediant of each adjacent
// pair gives an exact interior representative for the discrete outcomes.
function ratios() {
  const points = [[17, 20], [23, 20]];
  for (let i = 0; i < 10; i++) {
    for (let k = 1; k <= 20; k++) {
      const n = 2 * i + 1, d = 2 * k;
      if (20 * n >= 17 * d && 20 * n <= 23 * d) points.push([n, d]);
    }
  }
  points.sort(([a, b], [c, d]) => a * d - b * c);
  const cases = [];
  for (const [n, d] of points) {
    if (cases.length) {
      const [a, b] = cases.at(-1);
      if (a * d === n * b) continue;
      cases.push([a + n, b + d]);
    }
    cases.push([n, d]);
  }
  return cases;
}

// Even at the slowest permitted RX the final sample is before t=12.
// Only idle, next start, and next D0 can therefore affect this frame.
const cases = ratios();
const totals = { ok: 0, silent: 0, framing: 0, uncertain: 0 };
for (const [n, d] of cases) {
  for (let byte = 0; byte <= 255; byte++) {
    for (const next of [null, 0, 1]) {
      const input = { tx: d * 1200, rx: n * 1200, byte, next };
      try {
        totals[crossCheck(input)]++;
      } catch (error) {
        console.error('Failing input', input);
        throw error;
      }
    }
  }
}
const count = Object.values(totals).reduce((a, b) => a + b, 0);
assert.equal(count, cases.length * 256 * 3);
console.log(cases.length + ' rate ratios x 256 bytes x 3 tails = ' + count + ' frames passed.');
console.log(totals);
