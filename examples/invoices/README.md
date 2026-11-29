# Invoice lookup after rollback

An accounts receivable clerk needs to reopen a document using the invoice number sent to a customer. The issuance journal records that public number and the internal document ID. The v1 writer puts the number in `invoiceNumber`. V2 moves it to `publication.number`.

From the repository root, run all three readers over one fixture.

```sh
node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913
```

V2 finds all three invoices. Original v1 finds only `INV-0001`. Its number index omits the two new public numbers. The prepared rollback builds its index from both layouts and returns all three.

Inspect the generated documents and journal, the expected numbers, the lookup results and the missing numbers for an individual version.

```sh
node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913 --reader v1 --json
node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913 --reader v2 --json
node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913 --reader compatible --json
```

The inputs are deterministic. Each reader builds its own number index and attempts the same lookups. An invoice counts as found only when the returned document ID matches the journal. The tests include a pair of swapped public numbers.

## Adapting a repository

The complete adapter is [index.js](index.js). To add a third example, implement the following interface and add one entry to the scenario map in [the CLI](../../scripts/rehearse.js).

| Adapter member | What to supply |
| --- | --- |
| `key`, `prefix`, `criterion` | A stable scenario name, a fixture ID prefix and one precise acceptance sentence. |
| `empty()` | An isolated, disposable data store. |
| `writers.v1(data, id)`, `writers.v2(data, id)` | The versioned operations that create business facts and the records your software will read. |
| `expected(data)` | The IDs required by an independent business record such as an issuance journal or settlement ledger. |
| `readers.v1(data)`, `readers.v2(data)`, `readers.compatible(data)` | Execute each reader over the same data and return the IDs actually found. |
| `records(data)` | The stored records with their writer version for provenance. |

These examples use synchronous JavaScript adapters and in-memory fixtures. A service backed by a database needs a disposable schema, callable writer and reader entry points for each revision, and a reliable source for the expected IDs. For asynchronous services, the runner must await those adapter operations. The Jira panel currently presents the orders adapter. No invoice-specific logic is needed in the comparison engine.
