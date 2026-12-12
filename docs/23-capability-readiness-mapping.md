---
status: approved (2026-12-09); implemented on feat/briznex-deployment-readiness
owner: product
approval_gate: G4 (content) and product scope
last_reviewed: 2026-12-09
---

# Capability and readiness mapping

Source: the public landing page of https://www.briznex.com, read on 2026-12-09. Nothing behind sign-in was accessed.

Readiness was option A (D185) and is now **market-ready (D193)**: capabilities are described in the present tense; the "Readiness" column below records the original evidence review. Statements use intent wording ("is being built to…"). "Reference evidence" means the landing page *describes* the capability; it is not verification that the capability works.

| Pillar | Capability | Business benefit | Reference evidence | Readiness | Claim | Published where |
|---|---|---|---|---|---|---|
| Trade operations | Proforma invoices: create, revise, share as PDF | One record per deal, from quote to delivery | Landing page: "Proforma Invoices & Lifecycle" | In development (not verified) | CL-13 | Home hero, pillars, showcase tab 1, workflow step 1; /features 01 |
| Trade operations | Production and order tracking with manufacturers | Know where production stands without phoning the factory | "Production, Deliveries & Inventory": lead times, milestones | In development (not verified) | CL-13 | Pillars, showcase tab 1; /features 01; /solutions (exporters) |
| Trade operations | Supplier and delivery coordination, partial or full deliveries | Deliveries recorded against each order | Same section: "record partial or full deliveries" | In development (not verified) | CL-13 | Pillars; /features 01; /solutions (distributors) |
| Payments | Client receipts, supplier payouts | Every payment tied to its deal | "Payments, Cheques & Expenses" | In development (not verified) | CL-14 | Pillars, showcase tab 2, workflow step 2; /features 02 |
| Payments | Post-dated cheques with due dates | Cheques on schedule | Same section: "post-dated cheque schedules" | In development (not verified) | CL-14 | Hero (linked record), showcase tab 2; /features 02; /solutions (importers) |
| Payments | Expenses with proof attached | Costs recorded with evidence | Same section | In development (not verified) | CL-14 | Showcase tab 2; /features 02 |
| Payments | Bank statement import and matching | Know which payments the bank confirms | "Bank Statements & Reconciliation": CSV/XLS/XLSX import and matching | In development (not verified). "Automatic" not claimed | CL-14 | Hero, showcase tab 3, workflow step 3; /features 02 |
| VAT and tax | VAT sales and purchase registers, net VAT position | Records kept with the deals they come from | "VAT & Tax Compliance" | In development (not verified). Compliance **not** claimed | CL-15 | Hero, showcase tab 4; /features 03 |
| VAT and tax | Tax records, estimates and reports | Records your accountant can review | Same section: income-tax estimates, PDF/Excel/CSV reports | In development (not verified). Audit readiness and filing **not** claimed | CL-15 | Pillars; /features 03; FAQ |
| Control | Owner, Accountant and Staff roles | Each person sees their part of the work | "Role Permissions & Owner's Vault"; "Multi-Role Access" | In development (not verified) | CL-16 | Pillars, "Built for teams" matrix; /features 04; FAQ |
| Control | Owner's Vault for costs and margins | Margins stay with the owner | Same section | In development (not verified) | CL-16 | "Built for teams"; /features 04; FAQ |
| Control | Two-factor authentication | Security | "Two-Factor Auth" (TOTP) | **Not published:** needs engineering evidence | CL-17 | — (blocked by guard) |
| Integrity | Append-only ledgers, reversal-only corrections | Traceable records | "Append-Only Ledgers" | **Not published:** needs evidence | CL-17 | — (blocked by guard) |
| Integrity | Exact paisa calculations, server-verified totals | Accurate totals | "Exact Paisa Math" | **Not published:** needs evidence | CL-17 | — (blocked by guard) |
| Roadmap | Product catalogue, inventory, stock levels | Know what you hold | Sign-in page subtitle mentions inventory management | Roadmap (intent only) | CL-04 to CL-06 | /features "Also on our roadmap" only |

## Excluded from the site

- The sign-in page's product categories, which appear to describe one client's business.
- All figures, PI numbers and percentages shown on the reference.
- The "Live Trade Snapshot" panel.
- The reference's demo email address and sign-in links (D191).

## How the guards enforce this

- `content/claims.ts`: CL-13 to CL-17. CL-17 has status `pending-evidence` and cannot be published.
- `scripts/check-output.ts`: fails the build on ERP, sales "invoice" (anything other than "proforma invoice"), accounting, compliance, audit-ready, IRD-approved, CBMS, automation, auto-matching, two-factor/2FA, append-only and paisa. The only exceptions are sentences flagged as negative statements.
- `content/home.test.ts` and `faq.test.ts` check:
  - the approved headline and lede
  - the four pillars and their scope
  - the four showcase tabs
  - that the sample data reconciles
  - that no compliance, approval or security claims appear
