---
status: Prepared. NOT run. Workflows exist only on feat/briznex-deployment-readiness; nothing is deployed or created in Cloudflare
version: 1.1
owner: Engineering / product owner (operator)
approval_gate: Protected staging deployment (authorised), via GitHub Actions; product-owner approval of each run
last_reviewed: 2026-12-08
---

# Protected staging through GitHub Actions

This replaces running doc 20 §4 on the operator's computer. The procedure, the checks and the safeguards are the same. Only the place that runs Wrangler changes: GitHub's runners, triggered by hand from the browser.

**Still unauthorised:** production deployment, production infrastructure, DNS changes, public registration, real email delivery and paid services.

## 1. What was prepared

| File | Purpose |
|---|---|
| `.github/workflows/staging-provision.yml` | **Provisioning only.** It creates and migrates the D1 database `briznex-leads-staging` and nothing else. Actions: `inspect` (read-only), `create-database`, `migrate-and-verify` |
| `.github/workflows/staging-deploy.yml` | **Deployment only.** It deploys `briznex-registration-staging`, then `briznex-web-staging`. Modes: `bootstrap` (fail-closed 503) or `protected` (Access verified first) |
| `apps/web/scripts/staging/identifiers.ts` (+ tests) | Checks the non-secret identifiers are in the right format, applies them **inside the runner only**, and refuses any target other than the two staging Workers |
| `apps/web/scripts/staging/verify-access.ts` | Probes staging without signing in. It passes only if every probe redirects to **your** team's Access login for **your** application |
| `qa/staging-check.mjs` | Gains a CI mode: `STAGING_CHECK_SCOPE=unauthenticated` plus `STAGING_EXPECT=access` or `bootstrap` |

The Turnstile widget and the Access application are still created **by you in the Cloudflare dashboard** (doc 20 §4.3–4.4). That keeps the API tokens free of any Access, Turnstile, zone or DNS permission.

## 2. Safeguards built into the workflows

| Requirement | How it is enforced |
|---|---|
| Manual trigger only | The only trigger is `workflow_dispatch`: no `push`, `pull_request` or `schedule` |
| Exact source commit | Both workflows take `expected_commit`: you type the full 40-character SHA. The run stops unless it equals the head of `feat/briznex-deployment-readiness`, and unless the checked-out `HEAD` equals it in every job |
| Branch | The run stops unless it was started from `feat/briznex-deployment-readiness`. The GitHub environments also release secrets only to that branch (§4) |
| Pinned tools | Node comes from `.nvmrc` (24.23.0) and pnpm from `packageManager` (12.25.1), both checked. Wrangler is the lockfile version (4.169.1), checked against `package.json`. `pnpm install --frozen-lockfile` |
| Checks before credentials (provisioning) | The provisioning `verify` job has no environment and no secrets. It runs `check:config`, the registration configuration tests and the staging guard tests. The privileged `provision` job runs only if they pass |
| Tests before deployment | The `verify` job has no secrets and runs, in order: <ul><li>format, lint and typecheck</li><li>both unit suites, run one after the other</li><li>the runtime smoke test</li><li>`check:config`</li><li>a production build plus `release:verify`. This proves production isolation; the build is never deployed</li></ul>`deploy` runs only if all of these pass |
| Secrets | GitHub **environment** secrets, released only after a required reviewer approves the run. The Turnstile secret goes in a `0600` temporary file, which is deleted even if the step fails |
| Provisioning separate from deployment | Two workflows, two GitHub environments and two API tokens. The provisioning token has D1 Edit only. The deploy token has Workers Scripts Edit plus D1 **Read**, which it uses only for the database check below |
| Deployed database belongs to staging | Before deploying, the workflow lists the D1 databases in the account selected by the token and `CLOUDFLARE_ACCOUNT_ID`. It requires exactly one database named `briznex-leads-staging`, whose ID equals `STAGING_D1_DATABASE_ID`. A wrong account, a missing database, or an ID that belongs to another database stops the run |
| Access before content | `protected` mode probes staging **before** anything is uploaded. It continues only if every probe redirects to `https://<your team>.cloudflareaccess.com/cdn-cgi/access/login…`, and, where Cloudflare includes the application ID (`kid`), only if that ID is your AUD. It repeats the probe after deployment |
| Fail-closed bootstrap | `bootstrap` mode refuses any Access values, so the gateway answers every request with a generic 503 and no content. Afterwards it checks that every path gives exactly that 503 |
| Never production | The target guard refuses: <ul><li>any Worker name except `briznex-web-staging` and `briznex-registration-staging`</li><li>any route or custom domain</li><li>a service binding to anything but the staging registration Worker</li></ul>No step runs `release:production`, and `briznex-website` is never named as a target |
| No DNS or production database | Neither token has zone or DNS permissions. The database name is fixed in the workflow, not an input. `check-config --deploy staging` still refuses production |
| Production registration stays closed | `check:config` enforces `REGISTRATION_OPEN=false` for production. Registration is open only in protected staging, behind Access |
| Synthetic data only | The workflows submit no registrations. The only SQL inserts are `@example.invalid` rows, and the run deletes them and checks the table is empty |
| Environment configured (configuration check only) | Each privileged job checks a guard variable that exists **only** on its GitHub environment, so a missing or misnamed environment stops the run. **This doesn't prove that required reviewers or the deployment-branch rule are enabled.** Only Settings → Environments shows that. Check it yourself (§4.3) before the first run |

**Residual risk (R-50).** A Cloudflare token with *Workers Scripts: Edit* can technically change **any** Worker in the account, including `briznex-website`. Cloudflare doesn't offer per-Worker scoping. Four things limit this:
- the code guards above
- your approval of every run
- the branch restriction
- a short token expiry

Delete the deploy token after acceptance.

## 3. GitHub plan check (verified 2026-12-08 against GitHub's documentation)

`cloudocol-rgb/briznex-website` is a **public** repository owned by a **personal** account. GitHub documents environments, environment secrets and variables, required reviewers and deployment-branch rules as **available for public repositories on every plan, including Free**. On GitHub Free those features are **not** available for **private** repositories: if the repository were made private, GitHub would ignore its protection rules and environment secrets. Environment variables would also stop being available, so the guard check (§2) would most likely fail. Treat that as a configuration check, not a guarantee: re-check Settings → Environments after any visibility change.

**Consequences of a public repository:**
- **Logs and summaries are public.** Secrets are masked automatically, and the account ID is stored as a secret so it's masked too. The run summary shows the commit, the tool versions and the D1 database ID; none of these is secret. Access probe lines print only the status and the login host.
- **Only people with write access can start a run.** Today that is only you. Runs from forks never receive these secrets.

## 4. Browser instructions

### 4.1 Cloudflare API tokens (two, minimum permissions)
1. Sign in at `dash.cloudflare.com` and select the company account.
2. Copy the **Account ID**: Account home → **⋯** next to the account name → *Copy account ID*. It's also in the right-hand column of Workers & Pages.
3. Click your profile icon (top right) → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token** → *Get started*.
4. Create token 1:

   | Setting | Value |
   |---|---|
   | Name | `briznex-staging-d1` |
   | Permissions | **Account** · **D1** · **Edit** (one row only) |
   | Account Resources | **Include** · *the company account* |
   | Client IP Address Filtering | leave empty, because GitHub's runner addresses change |
   | TTL | an end date about 30 days ahead |

   Click **Continue to summary**, check the summary shows exactly one permission, then **Create Token**. Copy the token **straight into GitHub** (§4.3). Don't save it anywhere else.
5. Create token 2:

   | Setting | Value |
   |---|---|
   | Name | `briznex-staging-deploy` |
   | Permissions | **Account** · **Workers Scripts** · **Edit**, and **Account** · **D1** · **Read** (two rows) |
   | Account Resources | **Include** · *the company account* |
   | Client IP Address Filtering | empty |
   | TTL | about 30 days |

   **No Zone permissions on either token.** The D1 **Read** row lets the deploy workflow confirm that the database ID belongs to `briznex-leads-staging` in this account. It can't create, change or query databases.
6. Never paste a token or secret into chat, an issue, a commit or a screenshot.

### 4.2 Turnstile and Access (dashboard)
- **Turnstile:** follow doc 20 §4.3. Keep the **site key** (public) and the **secret key** for §4.3 below.
- **Access:** create the application as in doc 20 §4.4. If the dashboard refuses the hostname because the Worker doesn't exist yet, use the bootstrap path in §5. After bootstrap, enable Access on the Worker: Workers & Pages → `briznex-web-staging` → Settings → Domains & Routes → Cloudflare Access. Then copy the **team domain** and **AUD tag**.

### 4.3 GitHub environments, secrets and variables
In the repository: **Settings** → **Environments** → **New environment**.

**Environment `staging-provision`:**
1. Tick **Required reviewers** and add yourself.
   - **Leave *Prevent self-review* unticked.** You'll be both the person who starts each run and the only reviewer. With self-review prevented, nobody could approve your runs, and every run would wait until it expired.
   - Turn it on only after a second reviewer is added, and only if that person will approve your runs.
2. Optionally, leave **Allow administrators to bypass configured protection rules** unticked.
3. **Deployment branches and tags** → *Selected branches and tags* → **Add deployment branch or tag rule** → `feat/briznex-deployment-readiness`.
4. Add these **environment secrets**:

   | Secret | Value |
   |---|---|
   | `CLOUDFLARE_D1_TOKEN` | token 1 |
   | `CLOUDFLARE_ACCOUNT_ID` | the account ID |

5. Add these **environment variables**:

   | Variable | Value |
   |---|---|
   | `BRIZNEX_ENVIRONMENT_GUARD` | `briznex-staging-provision` |
   | `STAGING_D1_DATABASE_ID` | added after `create-database` |

**Environment `staging`:**
1. Set the same **Required reviewers** (with *Prevent self-review* **unticked**, for the same reason) and **Deployment branches** rules as above.
2. Add these **environment secrets**:

   | Secret | Value |
   |---|---|
   | `CLOUDFLARE_DEPLOY_TOKEN` | token 2 |
   | `CLOUDFLARE_ACCOUNT_ID` | the account ID |
   | `TURNSTILE_SECRET_KEY` | the Turnstile secret key |

3. Add these **environment variables**:

   | Variable | Value |
   |---|---|
   | `BRIZNEX_ENVIRONMENT_GUARD` | `briznex-staging` |
   | `STAGING_D1_DATABASE_ID` | same value as above |
   | `STAGING_TURNSTILE_SITE_KEY` | `0x…` |
   | `STAGING_ACCESS_TEAM_DOMAIN` | `https://<team>.cloudflareaccess.com`, added after Access |
   | `STAGING_ACCESS_AUD` | the AUD tag, added after Access |

**Before the first run, confirm on each environment's page** that *Required reviewers* lists you and *Deployment branches* shows `feat/briznex-deployment-readiness`. The workflows can't check this for you.

**Don't** create any of these as *repository* secrets or variables (Settings → Secrets and variables → Actions). Environment-level values are what make approval and the branch rule apply.

**Actions settings:** Settings → **Actions** → **General**:
- **Actions permissions:**
  - choose *Allow cloudocol-rgb, and select non-cloudocol-rgb, actions and reusable workflows*
  - tick **Allow actions created by GitHub**
  - tick **Require actions to be pinned to a full-length commit SHA** (if shown)
  - leave the pattern list empty
- **Workflow permissions:** *Read repository contents and packages permissions*. Leave *Allow GitHub Actions to create and approve pull requests* unticked.
- **Fork pull request workflows:** require approval for all external contributors.

### 4.4 Review the workflows
Open these two files on the branch:
- https://github.com/cloudocol-rgb/briznex-website/blob/feat/briznex-deployment-readiness/.github/workflows/staging-provision.yml
- https://github.com/cloudocol-rgb/briznex-website/blob/feat/briznex-deployment-readiness/.github/workflows/staging-deploy.yml

Check:
- **Triggers:** `on:` lists only `workflow_dispatch`.
- **Permissions:** `permissions: contents: read`.
- **Pinned actions:** the only `uses:` lines are these two, pinned to commit SHAs:
  - `actions/checkout@3d3c42e…` (v7.0.1)
  - `actions/setup-node@949feb2…` (v7.1.0)
- **Commands:**
  - every `wrangler deploy` uses `--env staging` (registration) or `-c wrangler.staging.json` (website)
  - no line contains `release:production`, `briznex-website` as a target, `routes`, `dns` or `zone`
- **Secrets:** secrets appear only in `env:` of the steps that need them.

### 4.5 Make the workflows available on the default branch
GitHub shows **Run workflow** only for workflow files that exist on the **default branch** (`main`). You choose which branch's version actually runs when you start it, and that will be `feat/briznex-deployment-readiness`. Copying the two files to `main` therefore adds no deployment code to `main`.

This is a change to `main`, so you do it. I'm not authorised to change `main`. For each of the two files:
1. Open the file on the branch (links in §4.4) → **Raw** → select all → copy.
2. Go to https://github.com/cloudocol-rgb/briznex-website → make sure the branch selector shows **main** → **Add file** → **Create new file**.
3. Name it `.github/workflows/staging-provision.yml` (then `staging-deploy.yml` for the second file) and paste the content.
4. **Commit changes…** → choose **Create a new branch for this commit and start a pull request** → name it `add-staging-workflows` → **Propose changes**. For the second file, pick the same branch.
5. Open the pull request. Check it adds **only** these two files, unchanged. Then **Merge**.

After merging, **Actions** lists *Staging provision (D1)* and *Staging deploy*. Opening a PR doesn't trigger them, because neither has a `pull_request` trigger.

## 5. Running staging (order)

Every run is started the same way:
1. Go to **Actions** → choose the workflow → **Run workflow**.
2. Set **Use workflow from:** `feat/briznex-deployment-readiness`, fill in the inputs, then click **Run workflow**.
3. Open the run. When it shows *Waiting for review*, click **Review deployments** → tick the environment → **Approve and deploy**.

| # | Workflow and inputs | Result | Then |
|---|---|---|---|
| 1 | *Staging provision* · `expected_commit` = branch head · `inspect` · confirm `briznex-leads-staging` | Lists `briznex*` databases (read-only) | **Stop** if `briznex-leads-staging` already exists unexpectedly |
| 2 | *Staging provision* · same commit · `create-database` | The run summary shows the new database ID | Set `STAGING_D1_DATABASE_ID` in **both** environments |
| 3 | *Staging provision* · same commit · `migrate-and-verify` | Migrations applied; duplicate email rejected; table empty | — |
| 4 | Dashboard: Turnstile widget (§4.2) | Site key and secret | Set `STAGING_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` |
| 5 | *Staging deploy* · `expected_commit` = branch head · `bootstrap` · confirm `deploy protected staging` | Database ID verified as `briznex-leads-staging`; both Workers deployed; every path gives the generic 503; the registration Worker is unreachable | — |
| 6 | Dashboard: enable Access on `briznex-web-staging` (§4.2) | Team domain and AUD | Set `STAGING_ACCESS_TEAM_DOMAIN` and `STAGING_ACCESS_AUD` in `staging` |
| 7 | *Staging deploy* · same commit · `protected` | Access verified **before** upload, deployed, verified again, unauthenticated checks pass | Hosted acceptance (§6) |

**Finding `expected_commit`:** Code → branch selector → `feat/briznex-deployment-readiness` → click the commit count ("… Commits") → on the top commit click **Copy full SHA**. If anyone pushes after you copy it, the run stops. That's deliberate: approve the new commit or re-copy.

**If a run stops,** read the red `::error::` line at the top of the failed step. Every guard message says what to fix. Nothing after a failed guard runs.

## 6. Reviewing the results
1. **Run summary** (Actions → the run → *Summary*). It shows the source commit, the Node, pnpm and Wrangler versions, the targets, and which checks passed.
2. **Job logs:**
   - `verify` shows the test counts.
   - `deploy` shows Wrangler's upload output, including the version IDs, and the Access probe lines (`PASS / status 302 → <team>.cloudflareaccess.com`).
   - The `qa/staging-check.mjs` results are in a table.
3. **Settings → Environments → staging:** the latest deployment and who approved it.
4. **Cloudflare dashboard:**
   - **Workers & Pages** lists `briznex-web-staging` and `briznex-registration-staging`.
   - `briznex-website`'s **Deployments** tab shows **no new deployment**.
   - **D1** shows `briznex-leads-staging` only.
   - **DNS** for `briznex.com` is unchanged.
5. **Your own browser:** open the staging URL in a private window. You should see the Access login, never the site.
6. **Authenticated acceptance stays manual,** because it needs your sign-in:
   - doc 20 §5.1 (`STAGING_ACCESS_COOKIE=… node qa/staging-check.mjs` on your computer)
   - §5.2 browser tests with `@example.invalid` addresses
   - §5.3 assistive technology

## 7. Recovery
Doc 20 §6 applies unchanged. In addition:
- **Revoke both API tokens** (My Profile → API Tokens → ⋯ → Delete) when acceptance ends, or as soon as anything looks wrong.
- **To stop all runs:** Actions → each workflow → **⋯** → **Disable workflow**.

## 8. What to send back (no secrets)
- the run URLs, and the commit each one deployed
- the D1 database ID, Access team domain and AUD tag (identifiers only)
- the check results from both deploy runs
- the authenticated `qa/staging-check.mjs` table
- the manual test results, and the CPU and consumption figures (doc 20 §5.2 tests 10–11)
