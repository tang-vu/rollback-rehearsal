const byId = id => document.getElementById(id);
const names = { v2: 'Current v2', v1: 'Original v1', compatible: 'Compatible v1' };
const setText = (id, value) => { byId(id).textContent = value; };
function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

export function start(call) {
  let state;
  let list = 'stored';
  let busy = false;
  function renderRows() {
    const reports = Object.values(state.reports);
    const report = state.reports[state.reader];
    const query = byId('search').value.trim().toLowerCase();
    const visible = new Set(report.visible);
    const records = state.records.filter(row => row.id.toLowerCase().includes(query) && (list === 'stored' || visible.has(row.id)));
    const header = document.createElement('tr');
    for (const name of ['Order ID', 'Writer', 'Stored status', ...reports.map(r => names[r.reader])]) {
      header.append(element('th', name));
    }
    byId('columns').replaceChildren(header);
    const rows = records.map(order => {
      const row = document.createElement('tr');
      row.append(element('td', order.id, 'id'), element('td', order.writer), element('td', order.status, 'mono'));
      for (const r of reports) {
        const found = r.visible.includes(order.id);
        row.append(element('td', found ? 'In queue' : 'Missing', found ? 'present' : 'absent'));
      }
      return row;
    });
    byId('rows').replaceChildren(...rows);
    byId('empty').hidden = rows.length > 0;
    for (const id of ['stored', 'queue']) byId(id).setAttribute('aria-pressed', String(list === id));
  }

  function render() {
    const r = state.reports[state.reader];
    setText('issue', state.issueKey);
    setText('criterion', r.criterion);
    setText('result-title', names[r.reader] + ' warehouse queue');
    const verdict = byId('verdict');
    verdict.className = 'pill ' + (r.passed ? 'good' : 'bad');
    verdict.textContent = r.passed ? 'Criterion met' : 'Criterion failed';
    setText('expected', r.expectedCount);
    setText('found', r.foundCount);
    setText('missing', r.missing.length);
    setText('missing-ids', 'Missing from queue: ' + r.missing.join(', '));
    byId('missing-ids').hidden = !r.missing.length;
    setText('receipt', 'Placed in v2: ' + state.lastPlaced.join(', '));
    byId('receipt').hidden = !state.lastPlaced.length;
    byId('quantity').max = String(state.orderLimit - state.records.length);
    const details = [
      'Issue ' + r.issueKey + ' · Writers ' + r.writers.join(' + ') + ' · Reader ' + names[r.reader],
      r.criterion,
      'Expected from settled payments: ' + r.expected.join(', '),
      'Returned by the warehouse reader: ' + (r.visible.join(', ') || 'none'),
      'This result covers the selected reader and the current sample records.'
    ];
    byId('report-details').replaceChildren(...details.map(line => element('p', line)));
    renderRows();
    byId('workspace').hidden = false;
  }

  async function act(action, args = {}) {
    if (busy) return;
    busy = true;
    byId('retry').hidden = true;
    const controls = document.querySelectorAll('form button, #reset');
    controls.forEach(button => { button.disabled = true; });
    setText('message', action === 'open' ? 'Loading the issue’s sample data…' : 'Updating the round…');
    try {
      state = await call({ action, revision: state?.revision ?? 0, ...args });
      if (action === 'reset' || action === 'place') {
        byId('search').value = '';
        list = 'stored';
        byId('target').value = 'v1';
      }
      if (action === 'open' && state.reader !== 'v2') byId('target').value = state.reader;
      render();
      setText('message', state.notice);
    } catch (error) {
      setText('message', 'Could not complete the request. ' + error.message);
      byId('retry').hidden = false;
    } finally {
      busy = false;
      controls.forEach(button => { button.disabled = false; });
      if (state) byId('place-form').querySelector('button').disabled = state.records.length >= state.orderLimit;
    }
  }
  byId('place-form').onsubmit = event => {
    event.preventDefault();
    act('place', { count: byId('quantity').valueAsNumber });
  };
  byId('run-form').onsubmit = event => {
    event.preventDefault();
    act('run', { reader: byId('target').value });
  };
  byId('reset').onclick = () => act('reset');
  byId('retry').onclick = () => act('open');
  byId('search').oninput = renderRows;
  for (const id of ['stored', 'queue']) byId(id).onclick = () => { list = id; renderRows(); };
  act('open');
}
