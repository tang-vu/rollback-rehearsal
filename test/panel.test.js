const test = require('node:test');
const assert = require('node:assert/strict');
const { handlePanel } = require('../src/panel');

function memoryStore() {
  const entries = new Map();
  return {
    get: key => structuredClone(entries.get(key)),
    replace(key, expectedRevision, entry) {
      if ((entries.get(key)?.revision ?? 0) !== expectedRevision) throw new Error('Concurrent write');
      entries.set(key, structuredClone(entry));
    }
  };
}
const issue = { id: '19', key: 'SHIP-9' };

test('place, rehearse, reopen, repair, repeat, reset and rehearse on a fresh issue', async () => {
  const store = memoryStore();
  let state = await handlePanel(store, issue, { action: 'open' });
  const act = async command => state = await handlePanel(store, issue, { revision: state.revision, ...command });
  assert.equal(state.reports.v2.foundCount, 3);
  await act({ action: 'place', count: 2 });
  const placed = state.lastPlaced;
  const snapshot = structuredClone(state.records);
  assert.deepEqual(state.reports.v2.visible.slice(-2), placed);
  await act({ action: 'run', reader: 'v1' });
  const failure = state.reports.v1;
  assert.equal(failure.issueKey, 'SHIP-9');
  assert.equal(failure.foundCount, 3);
  assert.deepEqual(failure.missing, placed);
  await act({ action: 'open' });
  assert.deepEqual(state.reports.v1, failure);
  await act({ action: 'run', reader: 'compatible' });
  assert.equal(state.reports.compatible.foundCount, 5);
  assert.deepEqual(state.records, snapshot);
  assert.deepEqual(state.reports.v1, failure);
  await act({ action: 'run', reader: 'v1' });
  assert.deepEqual(state.reports.v1, failure);
  const other = await handlePanel(store, { id: '20', key: 'SHIP-10' }, { action: 'open' });
  assert.equal(other.revision, 0);
  assert.equal(other.records.length, 3);
  await act({ action: 'reset' });
  await act({ action: 'run', reader: 'v1' });
  assert.equal(state.reports.v1.foundCount, 3);
  assert.deepEqual(state.reports.v1.missing, []);
  assert.equal(state.reports.compatible, undefined);
});

test('simultaneous placements and stale retries preserve the accepted revision', async () => {
  const store = memoryStore();
  const place = () => handlePanel(store, issue, { action: 'place', count: 1, revision: 0 });
  const results = await Promise.all([place(), place()]);
  assert.equal(results.filter(r => r.notice).length, 1);
  assert.deepEqual(results[0].records, results[1].records);
  assert.equal((await place()).records.length, 4);
});

test('invalid writes fail without modifying the round', async () => {
  const store = memoryStore();
  for (const count of [0, -1, 1.5, 48]) {
    await assert.rejects(handlePanel(store, issue, { action: 'place', count, revision: 0 }), /quantity/);
  }
  await assert.rejects(handlePanel(store, issue, { action: 'run', reader: 'constructor', revision: 0 }), /reader/);
  assert.equal((await handlePanel(store, issue, { action: 'open' })).revision, 0);
});
