const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../examples/orders');
const { createFixture, rehearse } = require('../src/rehearsal');

for (const newer of [[], ['MY-729', 'BLUE-17'], ['single'], ['A', 'B', 'C', 'D']]) {
  test('warehouse readers over mixed data with ' + newer.length + ' v2 payments', () => {
    const old = ['SEED-7', 'X-11', 'OLD-Z'];
    const data = createFixture(orders, old, newer);
    const original = structuredClone(data);
    for (const reader of ['v2', 'v1', 'compatible']) {
      const result = rehearse(orders, data, reader, 'REL-51');
      const visible = reader === 'v1' ? old : [...old, ...newer];
      assert.deepEqual(result.visible, visible);
      assert.deepEqual(result.missing, reader === 'v1' ? newer : []);
      assert.equal(result.foundCount, visible.length);
      assert.equal(result.expectedCount, old.length + newer.length);
      assert.equal(result.passed, visible.length === result.expectedCount);
      assert.deepEqual(rehearse(orders, data, reader, 'REL-51'), result);
    }
    assert.deepEqual(data, original);
  });
}

test('a missing stored order is still expected by the settlement ledger', () => {
  const data = createFixture(orders, ['SETTLED'], []);
  data.orders.length = 0;
  data.orders.push({ id: 'UNRELATED', status: 'paid', writer: 'v1' });
  data.payments.push({ orderId: 'DECLINED', outcome: 'declined' });
  const r = rehearse(orders, data, 'v2');
  assert.deepEqual(r.expected, ['SETTLED']);
  assert.deepEqual(r.missing, ['SETTLED']);
  assert.equal(r.foundCount, 0);
});

test('duplicate fixture IDs are rejected', () => {
  assert.throws(() => createFixture(orders, ['TWIN'], ['TWIN']), /unique/);
});
