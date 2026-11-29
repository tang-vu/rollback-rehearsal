# Judge walkthrough

**Rollback Rehearsal for Jira** gives the release reviewer a repeatable test of the acceptance criterion on a Jira issue. You can create the test order yourself and follow its ID through each version.

## Access

| Resource | Availability |
| --- | --- |
| [Public source and local demo](https://github.com/tang-vu/rollback-rehearsal) | Runnable with Node.js. The local CLI and browser demo have been exercised. |
| Forge installation URL | Pending production deployment and external sharing. |
| Public YouTube URL | Pending recording on Jira Cloud and publication. |

Once the installation link is available, open it as a Jira site administrator, select your Jira Cloud test site, review the app access and choose **Install**. The hosted app supplies the test data. For an independent development installation, follow the [README](../README.md#install-a-development-copy-on-jira-cloud).

## Test on a fresh issue

1. Create an issue you can edit. Use **Review warehouse dispatch after rollback** as its summary. Add **Every paid order must appear in the warehouse queue.** to its description.
2. In the issue view, choose **Rollback Rehearsal** from the app actions or the **•••** menu. Look for the issue key and the **Sample scenario** label. You should see three paid orders. The sample criterion is supplied by the app.
3. Set **Quantity** to **2** and select **Place in v2**. Keep one ID from the receipt. Open **Warehouse queue** and search for that ID. The record should be in the current v2 queue.
4. Choose **Original v1** and select **Rehearse rollback**. The counts should show **5 paid, 3 found, 2 missing**. Your search should return no queue row. Select **Stored orders** with the same search. Your row should still exist with writer `v2`, stored status `captured` and **Missing** under **Original v1**. Check both missing IDs against your receipt.
5. Choose **Compatible v1** and rehearse again. **Warehouse queue** should now find your ID. Clear the search. **Stored orders** should show all five records and their results under each executed reader. Open **Run details** to compare the settled IDs with the reader's output. Repeat the same run and reopen the issue to inspect the saved round.
6. Choose **New round**. Rehearse with no new orders and verify **3 paid, 3 found, 0 missing**. Change the quantity to **1** or **4** and test again. Open a different fresh issue to verify that it starts with its own three seed orders.

For the second scenario, run `node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913` from the repository root. The legacy invoice index misses those two issued numbers. The [invoice guide](../examples/invoices/README.md) explains the field change, where the expected numbers come from and how to reproduce each lookup.

## Maintainer handoff

After development installation, execute the fresh-issue walkthrough on Jira Cloud and record the app environment, deployed version, verification date and observed counts in the README. Capture the demonstration on that installed app.

1. Build the UI and run `forge deploy --environment production` against the registered app.
2. In the Atlassian developer console, open the app's **Distribution** settings. Edit the distribution controls, choose **Sharing** so judges outside the developer's organization can install it, complete the app details, select **Jira** and save. Copy the generated installation link. [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app)
3. Verify the shared installation on a test site and open a fresh issue. Replace the pending installation entry with the verified URL.
4. Record the [demo script](video-script.md), upload it to YouTube with **Public** visibility and verify playback while signed out. Add the URL to the access table and the Devpost submission together with the installation link and English testing instructions. [Codegeist rules](https://codegeist2026.devpost.com/rules)
