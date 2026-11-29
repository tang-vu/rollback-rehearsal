const test = require('node:test');
const assert = require('node:assert/strict');
const invoices = require('../examples/invoices');
const { createFixture, rehearse } = require('../src/rehearsal');

test('invoice number lookup across the field move uses one immutable fixture', () => {
  const data = createFixture(invoices, ['FY25-12'], ['FY26-ALPHA', 'FY26-913']);
  const original = structuredClone(data);
  const legacy = rehearse(invoices, data, 'v1');
  assert.deepEqual(legacy.visible, ['FY25-12']);
  assert.deepEqual(legacy.missing, ['FY26-ALPHA', 'FY26-913']);
  for (const reader of ['v2', 'compatible']) {
    assert.deepEqual(rehearse(invoices, data, reader).visible, ['FY25-12', 'FY26-ALPHA', 'FY26-913']);
  }
  assert.deepEqual(data, original);
});

test('returning the wrong internal document for an issued number fails the criterion', () => {
  const data = createFixture(invoices, ['ONE', 'TWO'], []);
  data.documents[0].invoiceNumber = 'TWO';
  data.documents[1].invoiceNumber = 'ONE';
  const result = rehearse(invoices, data, 'compatible');
  assert.deepEqual(result.missing, ['ONE', 'TWO']);
  assert.equal(result.foundCount, 0);
});
