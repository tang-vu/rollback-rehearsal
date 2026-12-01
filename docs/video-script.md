# Demo recording script

**Target length** 3 minutes 40 seconds. Record the installed panel on a fresh Jira Cloud issue. Keep a terminal open at the repository root. Use the IDs generated on camera.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:20 | Show the release issue and its acceptance criterion. | “If we roll back tonight, will the warehouse still see the order you just paid for?” The release reviewer has promised that every paid order will reach dispatch. Let's test that promise on this issue. |
| 0:20–0:50 | Open Rollback Rehearsal. Show the issue key, sample label and three orders. | These are three orders written by version one. Each has a settled payment and the stored status “paid.” The warehouse can see all three. |
| 0:50–1:20 | Place two orders in v2. Copy one receipt ID into the search field. Open Warehouse queue. | I just paid for two more orders. Here's one of my IDs. Version two writes “captured,” and its warehouse reader recognizes both spellings. My order is ready for dispatch. |
| 1:20–2:05 | Select Original v1 and Rehearse rollback. Keep the search active. Switch from Warehouse queue to Stored orders. Expand Run details. | Now I'm switching only the reader. The five payments and their order records stay in place. My order disappears from the queue. Switch back to stored orders and it's right here. The old filter only accepts “paid.” The ledger expects five IDs and the reader returns three. The missing IDs match my receipt. |
| 2:05–2:40 | Select Compatible v1 and rehearse. Show the matching queue row, then clear the search and show the side-by-side evidence. | This prepared rollback reads both states. Same issue, same order IDs. My order is back, and both recovered rows still show the original failure alongside the new result. I can inspect this evidence before making the release decision. |
| 2:40–3:00 | Start a new round and rehearse before placing any orders. | With no version-two writes, the original rollback passes. You can change the quantity and rerun the experiment yourself. |
| 3:00–3:25 | Run the invoice command below. Show the missing invoice numbers. | Here's a second use of the runner. These invoices were issued, but their public number moved to another field. The old index misses both new numbers. The compatible lookup retrieves the correct documents. |
| 3:25–3:40 | Return to the Jira issue and briefly show the repository and installation link. | Install the app, open an issue and place your own order. Each result tells you exactly which sample records met the criterion for the versions you tried. |

```sh
node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913
```

## YouTube title and description

**Title** · Rollback Rehearsal for Jira | Where did the paid orders go?

**Description** · Follow one paid order through three versions of a warehouse queue on a Jira issue. The original rollback loses two orders from dispatch. Compare their IDs with the payment ledger, then watch the compatible rollback recover both on the same data. Built on Atlassian Forge for Codegeist 2026, Apps for Software Teams.

[Source code and instructions](https://github.com/tang-vu/rollback-rehearsal)
