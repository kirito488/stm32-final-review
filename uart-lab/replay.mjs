// SPDX-License-Identifier: Apache-2.0
// Usage: node replay.mjs [path/to/release]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mountKnowledgeImageV5 } from '@knolo/core';
import uart from './model.js';

const here = dirname(fileURLToPath(import.meta.url));
const archive = join(here, 'release');
if (process.argv.length > 3) throw Error('Usage: node replay.mjs [path/to/release]');
const release = process.argv[2] ? resolve(process.argv[2]) : archive;
const pack = join(release, 'skills.v5');
const json = file => JSON.parse(readFileSync(file, 'utf8'));

function findCli() {
  for (const parent of [here, dirname(here)]) {
    const dir = join(parent, 'node_modules', '@knolo', 'cli');
    const file = join(dir, 'package.json');
    if (!existsSync(file)) continue;
    const { bin, version } = json(file);
    assert.equal(version, '6.2.11', 'Use npm ci to install the pinned CLI');
    return resolve(dir, typeof bin === 'string' ? bin : bin.knolo);
  }
  throw Error('Install the pinned packages with npm ci --ignore-scripts');
}
const cli = findCli();
const run = (...args) => execFileSync(process.execPath, [cli, ...args], {
  encoding: 'utf8', timeout: 60000, windowsHide: true
});

run('verify', pack);
const bytes = readFileSync(pack);
const image = mountKnowledgeImageV5(bytes);
const pin = {
  byteSha256: createHash('sha256').update(bytes).digest('hex'),
  stateRoot: image.stateRoot
};
assert.equal(image.objects.length, 3);
// Fresh builds may have their own pin. Hold the distributed example to its published one.
if (release === archive) assert.deepEqual(pin, {
  byteSha256: '3bc7ba2000690eb56baf33d15f52fb68a0b7d111cfaa5083bef0dacb069e0d5e',
  stateRoot: 'sha256-56945d315a41801504267497e0c4f2b5f455eb64bfc73d8ac6b7e9e736ebcae6'
});
const policy = json(join(release, 'policy.json'));
const principal = 'box:reader';
assert.deepEqual(policy, {
  version: 1, default: 'deny',
  rules: ['query', 'read'].map(action => ({ effect: 'allow', action, principal, kind: 'chunk' }))
});

function replay(skill, query) {
  const dir = skill === 'framing' ? release : join(release, skill);
  const file = join(dir, 'query.json');
  const bundle = json(file);
  const { receipt } = bundle;
  const { queryResult, authorization } = receipt;
  function check(verb) {
    const actual = JSON.parse(run('receipt', verb, file, '--pack', pack));
    assert.deepEqual(actual, json(join(dir, verb + '.json')), query + ' / ' + verb);
    return actual;
  }
  const verified = check('verify');
  const citation = check('cite');
  assert.equal(verified.ok, true);
  assert.equal(verified.integrity, 'record-and-replay');
  assert.equal(verified.receiptId, receipt.receiptId);
  assert.equal(verified.redactedCaller, true);
  assert.deepEqual(bundle.redacted, { caller: true });
  assert.equal(Object.hasOwn(receipt, 'caller'), false);
  assert.equal(verified.decision, 'allow');
  assert.deepEqual(bundle.pack, pin);
  assert.deepEqual(citation.pack, pin);
  assert.match(citation.bundleSha256, /^sha256-[a-f0-9]{64}$/);
  for (const result of [receipt, verified]) {
    assert.equal(result.byteSha256, pin.byteSha256);
    assert.equal(result.stateRoot, pin.stateRoot);
  }
  assert.deepEqual(bundle.policy, policy);
  for (const result of [bundle, verified, authorization]) assert.equal(result.principal, principal);
  assert.equal(authorization.action, 'query');
  assert.equal(authorization.decision, 'allow');
  assert.equal(authorization.stateRoot, pin.stateRoot);
  assert.equal(authorization.policyRoot, image.commit.policyRoot);
  assert.equal(authorization.planRoot, queryResult.planRoot);
  assert.deepEqual(authorization.allowedHits, queryResult.hits);
  assert.deepEqual(authorization.deniedHits, []);
  assert.equal(receipt.imageId, 'skills');
  assert.equal(receipt.query, query);
  assert.equal(receipt.match, 'all');
  assert.equal(queryResult.stateRoot, pin.stateRoot);
  assert.deepEqual(queryResult.plan.textQuery, {
    mode: 'all', terms: query.split(' ').map(text => ({ text, phrase: false })), rank: 'relevance'
  });

  // These short notes each form one chunk. Check the actual returned range,
  // the object in the image and the source on disk, including Box's locator.
  const path = 'skills/' + skill + '/SKILL.md';
  const source = readFileSync(join(here, path), 'utf8').replaceAll('\r\n', '\n');
  const locator = 'lines 1-' + source.split('\n').length;
  const text = 'source: ' + path + '\nlocator: ' + locator + '\n\n' + source.trim();
  const object = image.objects.find(o => o.meta.path === path);
  assert.ok(object, 'Missing ' + path);
  assert.equal(object.meta.locator, locator);
  assert.equal(object.kind, 'chunk');
  assert.deepEqual(Buffer.from(object.bytes), Buffer.from(text), 'Source mismatch for ' + path);
  assert.equal(receipt.hitCount, 1);
  assert.deepEqual(queryResult.hits, [{ objectId: object.id, kind: 'chunk' }]);
  assert.deepEqual(receipt.returned, [{ objectId: object.id, start: 0, end: object.bytes.length }]);
  console.log('Verified retrieval:', query, '->', path, citation.bundleSha256);
}

replay('framing', 'framing witness');
replay('sampling', 'sampling margin');
replay('bench', 'bench checklist');

// The receipts attest to retrieval. Calculate the first-frame verdicts separately.
console.log('Ideal 8N1 model predictions for 0x00 at TX 9600 / RX 9000:');
for (const next of [null, 0]) {
  const { samples, decoded, framing, status } = uart.analyze({ tx: 9600, rx: 9000, byte: 0, next });
  assert.equal(samples[8].t, 136 / 15);
  assert.equal(samples[9].t, 152 / 15);
  assert.equal(decoded, 0x80);
  assert.equal(framing, next !== null);
  assert.equal(status, next === null ? 'silent' : 'framing');
  console.log(next === null ? 'Idle' : 'Adjacent byte', '-> 0x' + decoded.toString(16),
    '| stop', samples[9].value, '|', status);
}
