---
status: approved with refinements 2026-12-09 (D183–D192); implemented, see docs/23 and docs/24
version: 1
owner: product
approval_gate: G4 (content) and product scope
last_reviewed: 2026-12-09
---

# Briznex: product content alignment proposal

Baseline: redesign `25a67836c55249839758385f111b5be2ca2d0845` (live on staging).
Reference: https://www.briznex.com, read on 2026-12-09 from the public landing page only.

## 1. Reference analysis

**What it is.** www.briznex.com is the public landing page of a working web application titled "Briznex · Trade Operations". It is a single-page app with a live sign-in route (`/signin`, email and password) and an authentication API (`/api/auth/me`). No pricing, privacy or terms pages exist: every path renders the sign-in screen.

**What I could and couldn't verify.**
- I read the public landing page only. I did not sign in or try to, so I could not check whether any module works.
- Everything below is what the landing page *claims*. None of it is verified as production-ready.

**Positioning (as stated).** "Built for Import, Export & B2B Trade Businesses." The tagline is "Every invoice, payment, cheque & shipment — connected in one place." Briznex is said to replace "scattered spreadsheets, emails, and paper ledgers" with one workspace.

**Capability areas (as stated)**

| # | Area | What the reference says it does |
|---|---|---|
| 1 | Proforma invoices and lifecycle | Create, revise and amend PIs; server-verified totals; PDF generation; Quote → Finalised → Production → Delivered |
| 2 | Production, deliveries and inventory | Link deals to manufacturers, track lead times and production milestones, record partial or full deliveries |
| 3 | Payments, cheques and expenses | Client receipts, supplier payouts, post-dated cheque schedules with reminders, expenses with proof, on an append-only ledger |
| 4 | Bank statements and reconciliation | Import CSV/XLS/XLSX statements across accounts; match lines to recorded transactions |
| 5 | VAT and tax | VAT sales and purchase registers, net VAT payable, income-tax estimates, PDF/Excel/CSV reports |
| 6 | Roles and Owner's Vault | Owner, Accountant and Staff roles; optional TOTP 2FA; manufacturer costs and margins visible only to the owner |
| 7 | Integrity | Corrections as reasoned reversals, not edits; exact integer-paisa calculations |

**Workflow (as stated).** Three steps:
1. Create and finalise the PI.
2. Track production and money flow.
3. Reconcile and stay tax-ready.

**Calls to action (as stated).** "Sign in to Workspace", and "Book a 15-min Demo" (a `mailto:` link to a Cloudocol address).

**Must not be transferred**
- The sign-in screen lists a specific set of product categories. It reads as one client's business, so I've kept it out of this proposal and the site.
- The reference's NPR figures, PI numbers and percentages.
- Its "Live Trade Snapshot" panel, which is the kind of statistics dashboard the brief rules out.
- Its orange visual identity.

## 2. Gap analysis

| Area | Our site at `25a6783` | Reference | Gap |
|---|---|---|---|
| Category | "Business management software" | "Trade operations" | Ours is generic |
| Audience | Traders, wholesalers, distributors | Import, export and B2B trade | Importers and exporters missing |
| Scope | Product catalogue and stock visibility | PIs, production, deliveries, payments, cheques, bank reconciliation, VAT and tax, roles | Ours shows about 10% of the product |
| Core object | The product record | The deal (one PI) and the money around it | Different story |
| Trust | Company facts | Roles, 2FA, Owner's Vault, append-only ledger, exact amounts | Missing |
| Readiness | "In development, not yet available" | Live app with sign-in and demo bookings | Conflict to resolve (decision S3) |

## 3. Proposed positioning

> **Briznex is trade operations software for import, export and B2B trading businesses.** It keeps every deal, from proforma invoice to delivery, connected to the payments, cheques, bank lines and VAT records around it, so owners know where each deal and each rupee stands.

There are three benefit pillars. The six capability areas sit under them rather than getting a section each:
1. **Run every deal from quote to delivery:** areas 1 and 2.
2. **Know where every payment stands:** areas 3 and 4.
3. **Keep VAT and tax records in order:** area 5.

Trust sits across all three: areas 6 and 7.

Wording below assumes readiness option **A** (intent wording, "in development"). Option B wording is noted where it differs.

## 4. Homepage copy (revised)

**01 Hero**
- **H1:** Every trade deal, from quote to reconciled books.
- **Lede:** Briznex is trade operations software being built for import, export and B2B trading businesses. It brings proforma invoices, production and deliveries, payments and cheques, bank statements and VAT records into one workspace, so every deal and every rupee stays connected.
  - *Option B:* "Briznex is trade operations software for import, export and B2B trading businesses…"
- **Buttons:** See how it works (→ /features) · Learn about early access
- **Status:** In development
  - *Option B:* In use with selected businesses

**02 Audience strip**
- **Heading:** Built for businesses that buy, make and ship goods.
- **Importers:** Supplier payments, cheques and incoming stock
- **Exporters:** Advance terms, production and client receivables
- **Wholesale and B2B traders:** Deliveries, receivables and bank matching

**03 Statement**
> A single trade deal touches a quote, a manufacturer, several payments, a cheque or two, a bank line and a tax register. Briznex keeps them **attached to the deal they belong to.**

**04 Capabilities**
- **Heading:** Deals, money and tax. *Kept in one place.*
- **Run each deal from quote to delivery:** Create and revise proforma invoices with advance terms, link each deal to its manufacturer, follow production milestones and record partial or full deliveries.
- **Know where every payment stands:** Record client receipts, supplier payouts, post-dated cheques and expenses with proof attached, then match them against your imported bank statements.
- **Keep VAT and tax records in order:** Maintain VAT sales and purchase registers, see what VAT is payable and export reports your accountant can work from.

**05 Dark showcase**
- **Heading:** See the whole deal. *Know where the money is.*
- **Lede:** An illustrative preview with sample data.
- **Four tabs, each a different scenario:**
  - **Deal:** one PI's lifecycle and its advance
  - **Payments and cheques:** receipts, payouts and the cheque schedule
  - **Bank reconciliation:** statement lines matched to records
  - **VAT register:** sales and purchase VAT and the net position

**06 Workflow** (replaces the current "foundation" diagram)
- **Heading:** From proforma invoice to reconciled books.
- **01 Create and finalise the PI:** Add line items, set advance terms, assign suppliers and share a clean PDF with your client.
- **02 Track production and money:** Log client payments, schedule supplier cheques, record expenses and follow factory progress.
- **03 Reconcile and stay ready for tax:** Import bank statements, match them to what you've recorded and prepare VAT and income-tax reports.

**07 Control and confidentiality** (new; replaces the business illustrations on the homepage, which move to /solutions)
- **Heading:** Built for teams. Private where it matters.
- **Lede:** Staff see production and deliveries. Accountants manage payments, banking and VAT. Only the owner sees manufacturer costs and margins.
- **Owner, Accountant and Staff roles:** Each person sees the work they're responsible for.
- **Owner's Vault:** Actual costs and margins stay with the owner.
- **Two-factor sign-in:** A second check for accounts and sensitive actions.
- **Corrections you can trace:** Changes are recorded as reversals with a reason, never silent edits.
- **Exact to the paisa:** Amounts are calculated in whole paisa, so totals don't drift.

**08 About**
- **Heading:** Built in Nepal, for the way trade works.
- **Body:** Briznex is developed by Cloudocol Technologies, starting with import, export and B2B trading businesses in Nepal. We build for the details that matter in trade: advance terms, post-dated cheques, rupee-and-paisa accuracy and VAT records.
- **Facts:** Developed by Cloudocol Technologies · Starting with trading businesses in Nepal · Status *(per decision S3)*

**09 FAQ** (section 5 lists the questions and answers)

**10 Closing**
- **Heading:** Run your trade operations *from one connected workspace.*
- **Body:** See how Briznex connects deals, payments and tax records.
- **Button:** Learn about early access
- **Status:** Registration opens later. *(Optionally a second button, Request a demo, under decision S6.)*

**Footer.** Add one line: "Trade operations software for import, export and B2B trading businesses." The links stay as they are.

**SEO (home)**
- **Title:** "Briznex | Trade operations software for import, export and B2B trade"
- **Description:** "Proforma invoices, production and deliveries, payments and cheques, bank reconciliation and VAT records in one workspace. Built in Nepal by Cloudocol Technologies."

## 5. Page-by-page content

**/features**: "Everything a trade deal touches, in one workspace."
- The spec-sheet layout stays, regrouped into the three pillars plus Control.
- Each area gets a scope list taken from the reference wording in section 1, rephrased as benefits.
  - **Run each deal:**
    - Proforma invoices: create, revise and amend; PDF for your client; advance terms.
    - Production and deliveries: manufacturer, lead times and milestones; partial or full deliveries.
  - **Know where payments stand:**
    - Payments, cheques and expenses: receipts, payouts, post-dated cheques with due-date reminders, expenses with proof.
    - Bank reconciliation: CSV/XLS/XLSX statements, several accounts, matching statement lines to records.
  - **VAT and tax:** VAT sales and purchase registers, net VAT payable, income-tax estimates, PDF/Excel/CSV reports.
  - **Control:** roles, Owner's Vault, 2FA, reversal-only corrections, exact amounts.
- "What Briznex doesn't include today" is replaced by **"What we don't claim":** "Briznex doesn't file returns with the Inland Revenue Department or connect to CBMS. Reports are prepared for you and your accountant to review."
- **SEO:** "Proforma invoices, payments, bank reconciliation and VAT | Briznex".

**/solutions**: "For businesses that buy, make and ship goods."
- The aligned comparison sheet stays. Each segment has rows for situation, deals, money and tax.
- **Importers:** supplier payouts and post-dated cheques; incoming deliveries; VAT on purchases.
- **Exporters:** PIs with advance terms; production with manufacturers; client receivables in stages.
- **Wholesale and B2B traders:** many clients and deliveries; receivables; matching bank lines.
- **Growing trading teams:** roles so staff, accountant and owner each see their part.
- **Illustrations:** keep the line-drawing set. Add a port and container scene for import/export, and update the SKU tags to PI and cheque references.
- **SEO:** "For importers, exporters and B2B traders | Briznex".

**/about**: "Why we're building Briznex"
- **Story:** trade runs on quotes, cheques and bank lines spread across files and people. The pull quote becomes "Which deals are paid? Which cheques are due? What do we owe in VAT?"
- **Principles:** Every rupee traceable · Private where it matters · Built for local practice.
- **Status:** per decision S3.

**/early-access**: the layout and closed panel are unchanged.
- **Lede:** rewritten to the new positioning.
- **Offer terms:** "What registration will mean" stays as approved (D30).
- **Audience line:** importers, exporters, wholesalers and B2B traders.

**FAQ** (one source, shared by the homepage and /early-access)
- **What is Briznex?** Trade operations software for import, export and B2B trading businesses. It connects proforma invoices, production and deliveries, payments and cheques, bank reconciliation and VAT records in one workspace.
- **Who is it for?** Importers, exporters, wholesalers and other B2B trading businesses, starting in Nepal.
- **Is Briznex available?**
  - *Option A:* Briznex is in development. We haven't announced general availability or pricing.
  - *Option B:* Briznex is in use with selected businesses. We haven't announced general availability or pricing.
- **Does Briznex replace my accountant?** No. It keeps VAT registers and tax records organised and exports reports your accountant can review. It doesn't file returns for you.
- **Who can see our costs and margins?** Only the owner. Manufacturer costs and margins sit in the Owner's Vault, which staff and accountants can't open.
- **When will early-access registration open?** Registration opens later; we haven't set a date. Until then, this site doesn't collect any personal details.
- **Removed:** the existing answers saying billing and invoicing aren't included, and the IRD/CBMS answer. Both would become wrong; the IRD point moves to "What we don't claim".

## 6. Illustration requirements

All illustrations use synthetic data, in NPR with Nepali digit grouping. They use generic goods (for example "Cotton tote bags", "Steel cookware sets") and fictional parties ("Sample Export Co.", "Sample Manufacturing Pvt. Ltd."). Each is labelled as an illustrative preview with sample data. No dashboards or statistic tiles.

| Visual | Scenario | Replaces |
|---|---|---|
| Hero | A deal record: PI number and client, line items, advance terms, and a four-stage lifecycle (Quote → Finalised → Production → Delivered), with the advance received and the balance due | Concept illustration *(decision S7)* |
| Capability close-up 1 | PI header and lifecycle stages | Product record fields |
| Capability close-up 2 | Cheque schedule: due dates, payee type, status (scheduled, due, cleared) | Needs-attention stock list |
| Capability close-up 3 | VAT register summary: sales VAT, purchase VAT, net payable for a period | New |
| Showcase, 4 tabs | Deal · Payments and cheques · Bank reconciliation (statement lines with matched/pending markers) · VAT register | Catalogue and stock tabs |
| Workflow | Three steps, each with a small record: PI, a payment and cheque, a matched bank line | Foundation diagram |
| Control | A role matrix (Owner / Accountant / Staff × areas), with the Vault row shown locked for non-owners | New |
| Solutions | Line drawings: port and containers (new), factory and production, warehouse and delivery, office desk | Existing set, extended |

## 7. Information architecture

- **Navigation:** no change (Features · Solutions · About · CTA), so the bar stays pixel-identical. The reference's "Workflow" and "Security" are covered as homepage sections. A "Sign in" link would change the nav; I'm not proposing one (decision S6).
- **Homepage, in order:**
  1. Hero (understanding)
  2. Audience strip and statement (relevance)
  3. Capabilities and the dark showcase (exploration)
  4. Workflow (how it works)
  5. Control and confidentiality, then About (trust)
  6. FAQ and closing (next step)

  That's ten sections, each with one job. There's still no section per module.
- **/features:** grouped by the three pillars plus Control.
- **/solutions:** segments changed to importers, exporters, wholesale/B2B and growing teams.

## 8. Decisions needing your approval

| ID | Decision | Conflicts with | Recommendation |
|---|---|---|---|
| S1 | Reposition as **trade operations software for import, export and B2B trade** | D11 (audience), D33 (messaging), category "business management software" | Approve |
| S2 | **Expand the advertised scope** to invoicing (PIs), payments, cheques, expenses, bank reconciliation, VAT and tax reports, roles and security | D29 (billing and invoicing excluded), claims register CL-X, and the build guard in `scripts/check-output.ts`, which fails on "invoic\*", "accounting", "automat\*". These would become new claim IDs | Approve with S3 and S4 |
| S3 | **Readiness label.** **A**: intent wording, "in development". **B**: "in use with selected businesses". The reference shows a live app with demo bookings, but I can't verify which modules work | D28, CL-03 | **A**, until you confirm per module, with evidence, what's in use |
| S4 | **Tax wording.** Say "VAT registers and tax records" and "reports your accountant can review". Don't use "compliance", "audit-ready" or "IRD-approved" | Q-03, B-08 | Approve |
| S5 | **Security and integrity claims:** 2FA, roles, Owner's Vault, reversal-only corrections, paisa accuracy. They are specific and testable | No evidence on file | Approve only once engineering confirms each one |
| S6 | **Calls to action.** Add "Request a demo" (needs an approved contact address; B-02 is open) and/or a "Sign in" link to the app (changes the nav) | B-02; nav freeze | Defer both; keep "Learn about early access" |
| S7 | **Replace the hero concept illustration** (which you asked me to use) with a deal-record composition | Your 2026-12-08 instruction | Approve. The current illustration shows catalogue, shelf and stock, which no longer matches the product |
| S8 | **Exclude** client-identifying and confidential material from the reference: the sign-in screen's product categories, its figures and PI numbers, and its "Live Trade Snapshot" | — | Approve |
| S9 | **Domain conflict.** www.briznex.com currently serves the application and its sign-in. Publishing this marketing site to briznex.com, as planned for production (WP-09), would replace the app's entry point. The app needs its own host (for example app.briznex.com) before any production launch | D-series hosting plan, WP-09 | Decide before WP-09; no action now |
