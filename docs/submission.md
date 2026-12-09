# Rollback Rehearsal for Jira

**Category** · Apps for Software Teams

**Built with** · Atlassian Forge, Jira Cloud, JavaScript, Node.js, Forge Custom UI and Forge Custom Entity Store

[Demo video on YouTube (3:01)](https://youtu.be/Tsw1iqDS0kY)

[Production installation link for judges](https://developer.atlassian.com/console/install/b13c276f-5a36-41f1-899e-4e4de0fc0b05?signature=AYABeHXcilE2Oc8ph9tW0yLtgboAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBrozxAvm43n57oHJpaV5QCwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAvZJkHZUJXbsrNrYgIBEIA7Ibtg6qxyTPBcYv5aJLV2mBNbOAUyat8mCOvYKiEi%2B07afnOGFInoOmoH4VULfaAbTELl3JyUAks7trkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE1chviFR3ER1SkZVOlyuVkAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMz%2FFuyGTw3HseOR%2FFAgEQgDuAbBGBw%2FABz6J8dXlK9MJ2nVYPRlCgqqS2J5E9zdj%2FFpS%2BBxXoRhwS9nT9yx1Ns6hQF8%2F%2BD15jBFvHRwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbmy4vFrQO7neTVsanD0wewAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxXWzXScGV0awOoumMCARCAOzOrL3dEhiu6hUR9krDO9TR6RTG6Ai%2FXk7k2h%2BNEd%2F%2B11rCu9%2F4EeDsTu2SSo7AGaawa6ToI29brYn0eAgAAAAAMAAAQAAAAAAAAAAAAAAAAADk7gcJgD7pRX%2B5OE4VNIoj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLNx1YF24b%2BtTU2cB4naYmi5GInDOFeZXEN4FGtMv0P8J4u7gvmwXPjZo1kQdo0BXwlYg5HslmCcqOHTaLXqNI7rRc%3D&product=jira)

## Elevator pitch

Place a paid order, roll the warehouse app back and trace your order by ID. See which purchases would fall out of the dispatch queue before approving a release.

## Project description

A deployment can go green while the warehouse stops seeing paid orders. Rollback Rehearsal gives a release reviewer a way to try that failure on a Jira issue. Create a sample order in the new release, keep its ID and switch the reader back to the previous version. The new release records the payment as `captured`. The previous release looks for `paid`. The order is still stored and the payment is still settled, yet the dispatch queue has lost it.

The reviewer can inspect the missing IDs, switch to a compatible rollback and repeat the test on exactly the same orders. A separate invoice example uses the same comparison engine to check whether issued invoices remain retrievable by their public numbers after a field moves.

## Built on Forge

A Jira issue panel runs the Custom UI. Its Forge resolver obtains the issue ID from the invocation context, stores each issue's rehearsal in the Custom Entity Store and checks the revision before applying an update. Two reviewers opening the same issue can see the shared round. A local command runs both sample readers and the compatible reader against the payment ledger so a second engineer can reproduce the result.

## Instructions for judges

1. As a Jira Cloud site admin, open the installation link supplied with this entry, select your test site and choose **Install**. The app supplies its own sample orders. All steps below take place on your Jira site.
2. Create a fresh Jira issue, open its app actions or **•••** menu and choose **Rollback Rehearsal**. The panel shows the issue key and three paid orders.
3. Set **Quantity** to **2** and choose **Place in v2**. Copy one order ID from the receipt. Choose **Warehouse queue** and paste the ID into **Find order ID**. You should see your order, with all five found in the totals.
4. Choose **Original v1** and then **Rehearse rollback**. The totals should read **5 paid, 3 found, 2 missing**. Your queue search is now empty. Switch to **Stored orders** with the same search. Your order is still there with status `captured`.
5. Choose **Compatible v1** and rehearse again. The queue now contains your ID and the totals return to **5 paid, 5 found, 0 missing**. Open **Run details** to compare the payment and queue IDs. Reload the issue to see the saved round.
6. Choose **New round**, select **Original v1** and rehearse before placing any new orders. All three seed orders should be found. You can repeat with a different quantity to change the result.

[Public source code](https://github.com/tang-vu/rollback-rehearsal) · [Full judge walkthrough](https://github.com/tang-vu/rollback-rehearsal/blob/main/docs/judges.md)
