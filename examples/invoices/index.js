function empty() {
  return { journal: [], documents: [] };
}

function issueInvoice(data, number, writer, fields) {
  const id = 'doc-' + (data.documents.length + 1);
  data.documents.push({ id, writer, ...fields });
  data.journal.push({ event: 'issued', number, documentId: id });
}

const legacyNumber = document => document.invoiceNumber;
const mixedNumber = document => document.publication?.number ?? document.invoiceNumber;

// Build the selected version's number index and perform the auditor's lookups.
// Verify the document identity too: a lookup returning a different invoice fails.
function searchIssued(data, numberOf) {
  const index = new Map(data.documents.map(document => [numberOf(document), document.id]));
  return data.journal
    .filter(entry => entry.event === 'issued' && index.get(entry.number) === entry.documentId)
    .map(entry => entry.number);
}

module.exports = {
  key: 'invoices',
  criterion: 'Every issued invoice must be retrievable by its public invoice number.',
  prefix: 'INV',
  empty,
  writers: {
    v1: (data, number) => issueInvoice(data, number, 'v1', { invoiceNumber: number }),
    v2: (data, number) => issueInvoice(data, number, 'v2', { publication: { number } })
  },
  readers: {
    v1: data => searchIssued(data, legacyNumber),
    v2: data => searchIssued(data, mixedNumber),
    compatible: data => searchIssued(data, mixedNumber)
  },
  expected: data => data.journal.filter(entry => entry.event === 'issued').map(entry => entry.number),
  records: data => data.documents
};
