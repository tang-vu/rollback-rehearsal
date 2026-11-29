function createFixture(scenario, oldIds, newIds) {
  const seen = new Set();
  const data = scenario.empty();
  for (const [version, ids] of [['v1', oldIds], ['v2', newIds]]) {
    for (const id of ids) {
      if (typeof id !== 'string' || !id.trim() || seen.has(id)) {
        throw new Error('Fixture IDs must be unique, non-empty strings.');
      }
      seen.add(id);
      scenario.writers[version](data, id);
    }
  }
  return data;
}

function rehearse(scenario, data, reader, issueKey = 'LOCAL') {
  if (!Object.hasOwn(scenario.readers, reader)) throw new Error('Unknown reader version.');
  const expected = [...new Set(scenario.expected(data))];
  const visible = [...new Set(scenario.readers[reader](data))];
  const returned = new Set(visible);
  const missing = expected.filter(id => !returned.has(id));
  return {
    issueKey, scenario: scenario.key, criterion: scenario.criterion,
    writers: [...new Set(scenario.records(data).map(row => row.writer))],
    reader, expected, visible, missing,
    expectedCount: expected.length, foundCount: expected.length - missing.length,
    passed: missing.length === 0
  };
}

module.exports = { createFixture, rehearse };
