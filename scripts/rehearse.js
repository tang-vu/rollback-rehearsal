const { parseArgs } = require('node:util');
const { createFixture, rehearse } = require('../src/rehearsal');
const orders = require('../examples/orders');

const invoices = require('../examples/invoices');
const scenarios = { orders, invoices };
function count(input) {
  if (!/^\d+$/.test(input) || Number(input) > 10000) throw new Error('Counts must be integers from 0 to 10000.');
  return Number(input);
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      old: { type: 'string', default: '3' }, new: { type: 'string' },
      ids: { type: 'string' }, prefix: { type: 'string' },
      reader: { type: 'string', default: 'all' }, json: { type: 'boolean' }
    }
  });
  const scenarioName = positionals[0] ?? 'orders';
  if (positionals.length > 1 || !Object.hasOwn(scenarios, scenarioName)) throw new Error('Unknown scenario.');
  if (values.ids !== undefined && values.new !== undefined) throw new Error('Choose --ids or --new.');
  const scenario = scenarios[scenarioName];
  const oldCount = count(values.old);
  const id = n => (values.prefix ?? scenario.prefix) + '-' + String(n).padStart(4, '0');
  const oldIds = Array.from({ length: oldCount }, (_, i) => id(i + 1));
  const newIds = values.ids === undefined
    ? Array.from({ length: count(values.new ?? '2') }, (_, i) => id(oldCount + i + 1))
    : values.ids.split(',').map(value => value.trim());
  const data = createFixture(scenario, oldIds, newIds);
  const readers = values.reader === 'all' ? ['v2', 'v1', 'compatible'] : [values.reader];
  const reports = readers.map(reader => rehearse(scenario, data, reader));
  if (values.json) return console.log(JSON.stringify({ data, reports }, null, 2));
  console.log(scenario.criterion);
  for (const r of reports) {
    console.log([
      r.passed ? 'PASS' : 'FAIL', 'writers=' + (r.writers.join('+') || 'none'), 'reader=' + r.reader,
      'expected=' + r.expectedCount, 'found=' + r.foundCount, 'missing=' + (r.missing.join(',') || 'none')
    ].join('  '));
  }
}

try { main(); } catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
