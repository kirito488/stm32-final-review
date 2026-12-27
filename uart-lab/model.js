// SPDX-License-Identifier: Apache-2.0
// Ideal UART, 8N1, non-inverted logic. Load as a classic script or with require().
(function () {
  'use strict';

  function integer(name, value, low, high) {
    if (!Number.isInteger(value)) throw new TypeError(name + ' must be an integer');
    if (value < low || value > high) {
      throw new RangeError(name + ' must be in ' + low + '..' + high);
    }
  }

  function frame(byte) {
    const bits = [0];
    for (let i = 0; i < 8; i++) bits.push((byte >> i) & 1);
    bits.push(1);
    return bits;
  }

  // The receiver detects the falling start edge exactly at time zero. It takes
  // one sample per bit and makes no subsequent phase adjustment within the frame.
  function analyze({ tx, rx, byte, next }) {
    integer('tx', tx, 1200, 1000000);
    integer('rx', rx, 1200, 1000000);
    integer('byte', byte, 0, 255);
    if (next !== null) integer('next', next, 0, 255);
    if (100 * rx < 85 * tx || 100 * rx > 115 * tx) {
      throw new RangeError('rx / tx must be in 0.85..1.15');
    }

    // One tick lasts 1 / (2 * tx * rx) seconds. Every event fits well below
    // Number.MAX_SAFE_INTEGER. Only the display coordinates t and margin
    // need fractional values. All sampling decisions use integers.
    const ticksPerBit = 2 * rx;
    const levels = frame(byte).concat(next === null ? Array(10).fill(1) : frame(next));
    const samples = [];
    let decoded = 0;
    for (let i = 0; i < 10; i++) {
      const tick = (2 * i + 1) * tx;
      const offset = tick % ticksPerBit;
      const cell = (tick - offset) / ticksPerBit;
      const boundary = offset === 0;
      const edge = boundary && levels[cell - 1] !== levels[cell];
      const value = edge ? null : levels[cell];
      // Signed clearance to the intended slot. A sample can leave that slot
      // yet still read the right value when neighboring levels match.
      const intoSlot = tick - i * ticksPerBit;
      const marginTicks = Math.min(intoSlot, ticksPerBit - intoSlot);
      const label = i === 0 ? 'Start' : i === 9 ? 'Stop' : 'D' + (i - 1);
      samples.push({
        label, t: tick / ticksPerBit, value, expected: levels[i],
        margin: marginTicks / ticksPerBit, cell, boundary, edge, tick, marginTicks
      });
      if (i >= 1 && i <= 8 && decoded !== null) {
        decoded = value === null ? null : decoded | (value << (i - 1));
      }
    }
    const stop = samples[9].value;
    const framing = stop === null ? null : stop === 0;
    const status = samples.some(s => s.edge) ? 'uncertain'
      : framing ? 'framing' : decoded !== byte ? 'silent' : 'ok';
    return { samples, decoded, framing, status, levels, ticksPerBit };
  }

  const api = Object.freeze({ analyze });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.UartLab = api;
})();
