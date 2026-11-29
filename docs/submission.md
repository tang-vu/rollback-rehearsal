# Rollback Rehearsal for Jira

## Elevator pitch

Place a paid order, roll the warehouse app back and trace your order by ID. See which purchases would fall out of the dispatch queue before approving a release.

## Project description

A deployment can go green while the warehouse stops seeing paid orders. Rollback Rehearsal gives a release reviewer a way to try that failure on a Jira issue. Create a sample order in the new release, keep its ID and switch the reader back to the previous version. The new release records the payment as `captured`. The previous release looks for `paid`. The order is still stored and the payment is still settled, yet the dispatch queue has lost it.

The reviewer can inspect the missing IDs, switch to a compatible rollback and repeat the test on exactly the same orders. A separate invoice example uses the same comparison engine to check whether issued invoices remain retrievable by their public numbers after a field moves.

## Built on Forge

A Jira issue panel runs the Custom UI. Its Forge resolver obtains the issue ID from the invocation context, stores each issue's rehearsal in the Custom Entity Store and checks the revision before applying an update. Two reviewers opening the same issue can see the shared round. A local command runs both sample readers and the compatible reader against the payment ledger so a second engineer can reproduce the result.

## Try the controlled case

Start with three old orders, place two new ones and rehearse each reader on the same five payments. The current reader returns all five, the original rollback returns three, and the compatible rollback returns all five. Start a fresh round and rehearse without placing any new orders. All three original orders should be visible.
