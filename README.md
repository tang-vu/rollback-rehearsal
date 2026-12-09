# Rollback Rehearsal for Jira

*“If we roll back tonight, will the warehouse still see the order you just paid for?”*

A release reviewer can answer that question on the Jira issue that carries the acceptance criterion. Place an order in the sample release, keep its ID and switch the warehouse reader back to v1. The panel shows which paid orders are still stored but missing from dispatch. Run the prepared compatible rollback over those same orders to see exactly what it recovers.

Solo entry in development for **Atlassian Codegeist 2026 · Apps for Software Teams**.

## Run the experiment

From a fresh clone with Node.js 22 or newer, run this command. It uses only Node's standard library.

```sh
node scripts/rehearse.js orders --old 3 --new 2
```

```text
Every paid order must appear in the warehouse queue.
PASS  writers=v1+v2  reader=v2  expected=5  found=5  missing=none
FAIL  writers=v1+v2  reader=v1  expected=5  found=3  missing=ORD-0004,ORD-0005
PASS  writers=v1+v2  reader=compatible  expected=5  found=5  missing=none
```

Try the zero-new-order control, choose your own IDs, inspect the raw evidence or run the test suite.

```sh
node scripts/rehearse.js orders --new 0
node scripts/rehearse.js orders --old 1 --prefix BOX --ids GREEN-31,BUY-802,DOCK-5
node scripts/rehearse.js orders --reader v1 --json
node --test
```

The CLI creates one fixture per invocation. Each named reader runs over that fixture. A printed `FAIL` is a finding about the selected reader. The process exits successfully when the experiment completes, including when it reproduces the rollback failure. Invalid inputs exit with an error.

## Play the panel locally

```sh
npm ci
npm run preview
```

Open **http://127.0.0.1:4173**. In Windows PowerShell, use `npm.cmd` if script execution is restricted. The preview serves the panel and its session handler with a local, in-memory store. Restarting the process clears the local issue.

1. Set **Quantity** to **2** and select **Place in v2**. Copy one of the generated order IDs. **Warehouse queue** contains all five.
2. Choose **Original v1** and **Rehearse rollback**. Search for your ID in **Stored orders**, then switch to **Warehouse queue** with the same search. The stored row shows `captured`, and the queue search returns zero rows.
3. Choose **Compatible v1** and rehearse again. Your ID returns. Clear the search and select **Stored orders** to compare all executed readers by ID. **Run details** lists the issue, versions, expected IDs and actual output.
4. Select **New round** to restore the three v1 orders. Rehearse immediately for the zero-new-order control, or change the quantity for another trial.

![Local panel showing two captured orders missing from the original v1 warehouse queue](docs/order-rehearsal.png)

*Local browser capture. The two missing IDs are the two returned by that round’s v2 writer.*

## How the result is computed

| Source | Operation |
| --- | --- |
| Payment ledger | Select distinct IDs of settled transactions to get the expected orders. |
| Stored orders | V1 writes `paid`. V2 writes `captured`. Both record the payment separately. |
| Warehouse queue | Original v1 reads `paid`. Current v2 and the prepared v1 rollback accept both spellings. |
| Comparison | Missing IDs are the expected IDs absent from the actual queue. Found is the size of the intersection. |

The [runner](src/rehearsal.js) calls the [versioned order functions](examples/orders/index.js) directly. The comparison tests one acceptance criterion against the selected sample versions. The release decision stays with the reviewer.

The independent [invoice example](examples/invoices/README.md) uses the same runner. It issues invoices and looks up each public number in a version-specific index. Its guide lists the code and configuration needed to adapt another repository.

## Install a development copy on Jira Cloud

Jira Cloud site administrators can install the shared production app from the [judge walkthrough](docs/judges.md#access). The steps below let developers register an independent copy.

For a development copy, use a Jira Cloud test site where you can install apps and a Forge developer account. For the current Forge CLI, install Node.js 24.22.1 or a newer supported 24.x release. From the repository root, run the following. [Forge setup](https://developer.atlassian.com/platform/forge/getting-started/)

```sh
npm ci
npm run build
npm install --global @forge/cli
forge login
forge register "Rollback Rehearsal for Jira"
forge lint
forge deploy --environment development
forge install --site YOUR-SITE.atlassian.net --product jira --environment development
```

Replace `YOUR-SITE.atlassian.net` with the test site's hostname. Enter your Atlassian credentials at the local CLI prompt. For an independent copy, register once in a Developer Space you control and review the terms. Registration writes your new app ID to `manifest.yml`. Maintainers deploying an already registered copy should skip `forge register` and reuse its app ID. On Windows, the `forge.cmd` launcher also works in PowerShell.

If you need a test site, use `forge install --demo-site --product jira --environment development` for the install step. The CLI can offer to provision a Forge demo site. [Demo development sites](https://developer.atlassian.com/platform/forge/getting-started/#build-your-first-forge-app)

The app uses one `jira:issuePanel`, a Forge-hosted Custom UI, a resolver and the `storage:app` scope. The resolver takes the issue ID from the Forge invocation and stores the current round for that issue in Forge Custom Entity Store. A revision condition prevents a stale browser tab from overwriting another reviewer's actions. Reopening a panel restores the current fixture and its tested readers. Adding orders starts a fresh comparison on the enlarged fixture. **New round** replaces this issue's sample data. The panel runs entirely on synthetic data and needs no repo connection or CI token. [Jira issue panel](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-issue-panel/)

## Verification and submission

| Item | Status |
| --- | --- |
| CLI and automated tests | On December 1, 2026, all 11 tests passed on Node.js 24.23.0. The orders CLI reproduced 5/5 → 3/5 → 5/5. The invoice CLI reproduced 3/3 → 1/3 → 3/3. |
| Browser | The local preview passed in Edge and was checked again in Chromium on December 1. Placement, ID search, both list views, both rollback versions, details, refresh, reset and narrow-screen layout passed. |
| Forge | Version 2.0.0 passed authenticated lint and deployed to development and production. On December 1, 2026, the development panel on Jira Cloud issue `PLAT-33510` returned 5/5 → 3/5 → 5/5. Original v1 missed both IDs from the v2 receipt. Compatible v1 recovered them and the saved result survived a reload. |
| Judge installation link | Production sharing is enabled for Jira. The [installation link](docs/judges.md#access) opened the correct app, showed its storage permission and listed the demo site in the installer. That site already had the development app. |
| Demo video | The 3:01 walkthrough follows one order in the local panel and includes the documented Jira Cloud result. [Watch on YouTube](https://youtu.be/Tsw1iqDS0kY) · [Local video file](docs/media/rollback-rehearsal-demo.mp4) · [English captions](docs/media/rollback-rehearsal-demo.en.srt) |

The judge guide includes the installation link and English testing instructions. [Judge guide](docs/judges.md) · [Codegeist rules](https://codegeist2026.devpost.com/rules)
