const { randomUUID } = require('node:crypto');
const orders = require('../examples/orders');
const { createFixture, rehearse } = require('./rehearsal');

const ORDER_LIMIT = 50;
const seedIds = ['ORD-0001', 'ORD-0002', 'ORD-0003'];
function freshRound() {
  return { data: createFixture(orders, seedIds, []), reader: 'v2', results: {}, lastPlaced: [] };
}

function present(issue, entry, notice = '') {
  const { data, reader, results, lastPlaced } = entry.workspace;
  const baseline = rehearse(orders, data, 'v2', issue.key);
  return {
    revision: entry.revision, issueKey: issue.key, records: data.orders,
    reader, reports: { v2: baseline, ...results }, lastPlaced, notice, orderLimit: ORDER_LIMIT
  };
}

async function handlePanel(store, issue, command = {}) {
  if (!issue?.id || !issue.key) throw new Error('Open the panel on a Jira issue.');
  const key = 'issue-' + issue.id;
  const current = await store.get(key) ?? { revision: 0, workspace: freshRound() };
  if (command.action === 'open') return present(issue, current);
  const conflict = entry => present(issue, entry, 'This issue changed in another request. Review the updated round and try again.');
  if (command.revision !== current.revision) return conflict(current);
  let next = structuredClone(current.workspace);
  if (command.action === 'place') {
    const { count } = command;
    if (!Number.isInteger(count) || count < 1 || count + next.data.orders.length > ORDER_LIMIT) {
      throw new Error('Choose a positive quantity within the 50-order round limit.');
    }
    const batch = randomUUID().slice(0, 8).toUpperCase();
    next.lastPlaced = [];
    for (let i = 0; i < count; i++) {
      const id = 'ORD-' + batch + '-' + (next.data.orders.length + 1);
      orders.writers.v2(next.data, id);
      next.lastPlaced.push(id);
    }
    next.reader = 'v2';
    next.results = {};
  } else if (command.action === 'run') {
    if (!['v1', 'compatible'].includes(command.reader)) throw new Error('Choose a rollback reader.');
    next.reader = command.reader;
    next.results[next.reader] = rehearse(orders, next.data, next.reader, issue.key);
  } else if (command.action === 'reset') {
    next = freshRound();
  } else {
    throw new Error('Unknown panel action.');
  }
  const entry = { revision: current.revision + 1, workspace: next };
  try {
    await store.replace(key, current.revision, entry);
  } catch (error) {
    const latest = await store.get(key);
    if (latest && latest.revision !== current.revision) return conflict(latest);
    throw error;
  }
  return present(issue, entry);
}

module.exports = { handlePanel };
