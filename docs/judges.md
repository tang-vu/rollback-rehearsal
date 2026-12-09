# Judge walkthrough

**Rollback Rehearsal for Jira** gives the release reviewer a repeatable test of the acceptance criterion on a Jira issue. You can create the test order yourself and follow its ID through each version.

## Access

| Resource | Availability |
| --- | --- |
| [Public source and local demo](https://github.com/tang-vu/rollback-rehearsal) | Runnable with Node.js. The local CLI and browser demo have been exercised. |
| [Install Rollback Rehearsal for Jira](https://developer.atlassian.com/console/install/b13c276f-5a36-41f1-899e-4e4de0fc0b05?signature=AYABeHXcilE2Oc8ph9tW0yLtgboAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBrozxAvm43n57oHJpaV5QCwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAvZJkHZUJXbsrNrYgIBEIA7Ibtg6qxyTPBcYv5aJLV2mBNbOAUyat8mCOvYKiEi%2B07afnOGFInoOmoH4VULfaAbTELl3JyUAks7trkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE1chviFR3ER1SkZVOlyuVkAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMz%2FFuyGTw3HseOR%2FFAgEQgDuAbBGBw%2FABz6J8dXlK9MJ2nVYPRlCgqqS2J5E9zdj%2FFpS%2BBxXoRhwS9nT9yx1Ns6hQF8%2F%2BD15jBFvHRwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbmy4vFrQO7neTVsanD0wewAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxXWzXScGV0awOoumMCARCAOzOrL3dEhiu6hUR9krDO9TR6RTG6Ai%2FXk7k2h%2BNEd%2F%2B11rCu9%2F4EeDsTu2SSo7AGaawa6ToI29brYn0eAgAAAAAMAAAQAAAAAAAAAAAAAAAAADk7gcJgD7pRX%2B5OE4VNIoj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLNx1YF24b%2BtTU2cB4naYmi5GInDOFeZXEN4FGtMv0P8J4u7gvmwXPjZo1kQdo0BXwlYg5HslmCcqOHTaLXqNI7rRc%3D&product=jira) | Shared production app, version 2.0.0. A Jira Cloud site administrator can install it. |
| [Watch the demo on YouTube](https://youtu.be/Tsw1iqDS0kY) | 3:01, in English. Follow a paid order through the local panel and see the result recorded on Jira Cloud. |

Open the installation link as a Jira Cloud site administrator. Check that the page says **Rollback Rehearsal for Jira** and lists **App Storage scope**. Choose **Get app**, select your Jira Cloud test site and choose **Install**. If the installer says the app is already installed, open an issue on that site. The hosted app supplies the test data.

## Test on a fresh issue

1. Create an issue you can edit. Use **Review warehouse dispatch after rollback** as its summary. Add **Every paid order must appear in the warehouse queue.** to its description.
2. In the issue view, choose **Rollback Rehearsal** from the app actions or the **•••** menu. Look for the issue key and the **Sample scenario** label. You should see three paid orders. The sample criterion is supplied by the app.
3. Set **Quantity** to **2** and select **Place in v2**. Keep one ID from the receipt. Open **Warehouse queue** and search for that ID. The record should be in the current v2 queue.
4. Choose **Original v1** and select **Rehearse rollback**. The counts should show **5 paid, 3 found, 2 missing**. Your search should return no queue row. Select **Stored orders** with the same search. Your row should still exist with writer `v2`, stored status `captured` and **Missing** under **Original v1**. Check both missing IDs against your receipt.
5. Choose **Compatible v1** and rehearse again. **Warehouse queue** should now find your ID. Clear the search. **Stored orders** should show all five records and their results under each executed reader. Open **Run details** to compare the settled IDs with the reader's output. Repeat the same run and reopen the issue to inspect the saved round.
6. Choose **New round**. Rehearse with no new orders and verify **3 paid, 3 found, 0 missing**. Change the quantity to **1** or **4** and test again. Open a different fresh issue to verify that it starts with its own three seed orders.

For the second scenario, run `node scripts/rehearse.js invoices --old 1 --ids FY26-ALPHA,FY26-913` from the repository root. The legacy invoice index misses those two issued numbers. The [invoice guide](../examples/invoices/README.md) explains the field change, where the expected numbers come from and how to reproduce each lookup.

## A run on Jira Cloud

On December 1, 2026, the development installation of version 2.0.0 ran on issue `PLAT-33510`. The v2 receipt contained `ORD-6AE8D690-4` and `ORD-6AE8D690-5`. Current v2 found all five paid orders. Original v1 reported those two IDs as missing. Searching for the first ID returned an empty warehouse queue and a stored row marked `captured`. Compatible v1 returned that ID to the queue. Reloading the issue restored the same receipt, all five orders and the passing result. Your round generates its own IDs.
