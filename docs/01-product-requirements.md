---
title: Product and website requirements
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G1
last_reviewed: 2026-12-07
sources: Phase 1 (2026-12-07)
---

# Product and website requirements

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

# PHASE 1: Product and Website Requirements

## 1.1 Executive summary

Briznex is a subscription business management platform from Cloudocol Technologies. It is under development, and no capability has been confirmed as available.

The website's first job is to:
- earn credibility honestly
- state clearly who Briznex is for
- check whether there is demand
- collect qualified early-access leads

It must not claim functionality that doesn't exist.

**Recommended initial focus:** B2B trading businesses (wholesalers and distributors, the "traders" in the existing concept) in Nepal.
- **Why this segment:** it fits the established concept best (products, inventory and trader management), and these businesses depend heavily on stock and credit.
- **Retailers and importers/exporters:** shown as secondary segments. Serving them well needs modules (POS, multi-currency, landed cost) that are currently future candidates.

**Key research finding:** in Nepal, billing is regulated.
- VAT is 13%, and registration thresholds apply.
- Several local competitors market billing that is IRD-compliant or synchronised with the Central Billing Monitoring System (CBMS).
- So "Billing and invoicing" must not be marketed in Nepal until Briznex's compliance status is known.

**Website scope:** an English, static, accessible marketing site with seven content pages, two legal pages and a 404 page. The one conversion is **Get Early Access**, which goes live only once a working, approved backend exists.

## 1.2 Product positioning (provisional; your approval needed)

- **Category:** a business management platform for trading businesses. Inventory is the starting point, not the limit.
- **Brand architecture:** Briznex is the product brand, endorsed as "a Cloudocol Technologies product".
- **Draft positioning statement** (internal and provisional; it depends on capability confirmation):
  > For wholesalers and distributors who run stock, suppliers and customer credit across spreadsheets, ledgers and disconnected tools, Briznex is a business management platform being built to bring products, inventory and day-to-day trading operations into one system, so owners can see what they hold, what is moving and what needs attention.
- **Messaging pillars** (hypotheses to test in Phase 4):
  1. **Visibility.** Know what you have and where it went (products, stock, movements).
  2. **Control.** Purchasing, sales and customer relationships connected to stock. *Candidate capabilities only.*
  3. **Room to grow.** One platform that expands with the business. *Vision; don't describe future modules as features.*
- **Differentiation hypotheses.** These are not claims. Each needs customer validation before it appears in copy:
  - Modern cloud experience compared with desktop-era tools.
  - Designed around South Asian trading workflows: credit sales, multiple units, local calendar and tax conventions.
  - International-grade product quality from a regional company.
- **Tagline** "Run smarter. Grow further.": Open. It needs brand and trademark clearance.

## 1.3 Target audience analysis

| Segment | Operational challenges | Purchase motivations | Likely objections | Decision process | Expected value from Briznex |
|---|---|---|---|---|---|
| **Wholesalers** | High SKU counts and volume. Stock spread across godowns. Credit sales to many retailers. Bulk purchasing with price swings. Manual ledgers | Reduce stock discrepancies and dead stock. Track who owes what. Grow without hiring more clerks | "Tally / our accountant already handles it." Switching cost. Data entry burden. Trust in cloud data. Price | Owner-led, often a family business. The accountant has a strong say. Relies on referrals. Wants a demo or hands-on trial | Accurate stock positions, movement history, connected purchasing and sales (candidate), customer credit visibility (candidate) |
| **Distributors** | Brand or principal relationships, schemes and targets. Route or territory sales. Batch and expiry tracking (FMCG, pharma). Reconciling returns | Visibility across the sales force and stock. Reporting to principals. Fewer write-offs from expiry | Industry-specific needs (batch/expiry). Integration with principals' systems | Owner or GM, plus accountant and operations lead. Longer evaluation | Same as wholesalers, plus reporting (candidate). Batch/expiry is a gap to validate |
| **Traders** (general) | Overlaps with wholesale. Smaller teams. Mixed B2B and B2C | Simplicity, affordability, mobile access | "Too complex for us." Cost | Owner alone, fast decision | Simple product and stock management. Best fit with the established concept |
| **Retailers** | Point-of-sale speed, barcode, footfall. Many small transactions | Faster checkout. Stock replenishment | Needs POS (future), hardware, offline mode | Owner. Often influenced by POS vendors | Low fit until POS exists. Secondary segment |
| **Importers / exporters** | Multi-currency, landed cost, customs documents, long lead times | Cost visibility per shipment | Needs specialised modules (future) | Owner plus finance; sometimes a customs agent | Low fit at launch. Secondary |
| **SMEs** (general) | Varied | Varied | Varied | Varied | *This is a business size, not a segment.* Used as a qualifier (small to mid-sized) rather than a target |

**Segment scoring (1 = low, 5 = high; this is a judgement and needs validation):**

| Criterion | Wholesale / distribution | Traders | Retail | Import / export |
|---|---|---|---|---|
| Fit with the established concept | 5 | 5 | 3 | 2 |
| How painful the problem is | 5 | 4 | 4 | 4 |
| Likely to pay for SaaS | 4 | 3 | 3 | 4 |
| Reachable through networks and associations | 4 | 4 | 4 | 3 |
| Product complexity needed at launch (5 = least) | 4 | 5 | 2 | 1 |
| **Total** | **22** | **21** | **16** | **14** |

**Recommendation:** primary segment = **B2B trading businesses: wholesalers and distributors, including general traders**, small to mid-sized, in Nepal first. Retail and import/export are mentioned as "also exploring". The brand identity stays international (D10).

## 1.4 Customer pain points (hypotheses to validate through early-access conversations)

| ID | Pain point | Related capabilities |
|---|---|---|
| PP-01 | Not knowing the true stock on hand. Book stock and physical stock don't match | CAP-02, CAP-03 |
| PP-02 | Product data, units and prices are inconsistent across staff and records | CAP-01 |
| PP-03 | No audit trail for stock in, out, damage and returns | CAP-03 |
| PP-04 | Reordering on instinct, leading to stock-outs or dead stock | CAP-02, CAP-05, CAP-09 |
| PP-05 | Customer credit (udharo) and receivables tracked in notebooks | CAP-06, CAP-08 |
| PP-06 | Supplier terms and purchase history scattered | CAP-04, CAP-05 |
| PP-07 | Owners can't get a business overview without asking the accountant | CAP-09 |
| PP-08 | Compliant billing (VAT, IRD/CBMS) handled in a separate tool from stock | CAP-08 (compliance not yet determined) |
| PP-09 | Desktop software tied to one PC or office | Platform (cloud). Mobile is Open |

## 1.5 Competitor positioning analysis

These sources are vendor pages and marketplace listings. Every point is unverified. **Competitors will not be named on the Briznex website at launch.**

| Group | Examples | Typical positioning | What it means for Briznex |
|---|---|---|---|
| Spreadsheets, paper ledgers, the accountant | Excel, notebooks | Free and familiar. **This is the real incumbent** | Copy must address switching effort and data migration, not only features |
| Established desktop accounting | Tally (TallyPrime; Tally e-Billing Nepal edition, says IRD compliant) | Trusted, accountant-led, compliance-first | Compete on day-to-day operations and usability, not accounting. Don't attack the incumbent |
| Local Nepali cloud ERP and billing | NitiERP (CBMS sync; a listing shows about USD 29/month), e-Accounting, Providhy, SmartBooks (Thulo), Karobar (mobile) | All-in-one with an "IRD/CBMS compliant" message. Local support | Compliance is **expected by default** for billing. Briznex needs a clear position here before mentioning billing |
| Global SaaS | Zoho Inventory/Books, Odoo (a third-party Nepal CBMS module exists), plus inventory-first tools | Broad, international, configurable | Possible gap: international-grade product quality combined with local trading workflows and compliance. *A hypothesis to validate* |

**Positioning gap to test:** a modern, opinionated tool for operations-first trading businesses that feels international but understands local practice. This includes Nepali (Bikram Sambat) dates, VAT, and credit sales.

## 1.6 Product capability register

Every entry is a **candidate for validating requirements**. None is marked Available.

**Readiness scale:** Concept → Validated requirement → In development → Beta → Available.

**Rules for what the website may say:**

| Readiness | What the website may say | Evidence needed |
|---|---|---|
| Available | Present tense ("Track stock…") | Working release that can be demonstrated, plus written sign-off from the product owner |
| Beta / In development | "In development" / "In early access" label | Roadmap commitment confirmed by the product owner |
| Validated requirement | "Planned" label | Approved roadmap entry |
| Concept | Not published as a feature | — |
| Future | Only a generic vision statement with no feature specifics | — |

**Table A: definition**

| ID | Module | Capability | Target user | Business problem | Business value |
|---|---|---|---|---|---|
| CAP-01 | Products | Product catalogue: items, SKUs, categories, units, prices | Owner, store staff | Inconsistent product data and pricing errors | One reliable source of product data |
| CAP-02 | Inventory | Stock levels on hand; low-stock indicators | Owner, store manager | Stock unknown or inaccurate | Fewer stock-outs and less over-stock |
| CAP-03 | Inventory | Tracking stock movements (in, out, adjustments, returns) with history | Store manager, owner | No audit trail; shrinkage | Accountability and reconciliation |
| CAP-04 | Purchasing | Supplier records, terms, contacts, history | Purchaser, owner | Supplier information scattered | Better negotiation and continuity |
| CAP-05 | Purchasing | Purchase management (orders, goods receipt updating stock) | Purchaser | Purchasing disconnected from stock | Reorder accuracy and cost control |
| CAP-06 | Sales | Customer records and credit balances | Owner, sales staff | Credit tracked in notebooks | Visibility of receivables |
| CAP-07 | Sales | Sales management (orders, dispatch, stock deduction) | Sales and dispatch staff | Sales disconnected from stock | Accurate stock and fulfilment |
| CAP-08 | Billing | Billing and invoicing (tax invoices, VAT, payments) | Accountant, owner | Separate billing tool; compliance burden | Billing connected to stock and customers |
| CAP-09 | Insights | Reports and analytics (stock valuation, sales, purchases, ageing) | Owner | No business overview | Better decisions |
| FUT-01 | Inventory | Managing multiple warehouses | Multi-location businesses | Stock across locations | Scalability |
| FUT-02 | Finance | Accounting | Accountant | Double entry across tools | Complete platform |
| FUT-03 | Retail | POS | Retailers | Checkout disconnected from stock | Retail segment |
| FUT-04 | Platform | Advanced automation | Operations | Repetitive work | Efficiency |
| FUT-05 | Platform | AI-assisted business operations | Owner | Information overload | Decision support |

**Table B: governance**

| ID | Proposed priority | Depends on | Readiness | Approval | Can it be published on the website? |
|---|---|---|---|---|---|
| CAP-01 | P1 (foundation) | — | Concept (established) | Pending | "In development" label only, after you confirm |
| CAP-02 | P1 | CAP-01 | Concept (established) | Pending | Same as above |
| CAP-03 | P1 | CAP-01, 02 | Concept (candidate) | Pending | Not until validated |
| CAP-04 | P2 | — | Concept (candidate) | Pending | Not until validated |
| CAP-05 | P2 | CAP-01, 02, 04 | Concept (candidate) | Pending | Not until validated |
| CAP-06 | P2 | — | Concept (candidate) | Pending | Not until validated |
| CAP-07 | P2 | CAP-01, 02, 06 | Concept (candidate) | Pending | Not until validated |
| CAP-08 | P2 (high regulatory risk) | CAP-06, 07; **IRD/CBMS compliance status** | Concept (candidate) | Pending | Not until validated **and** compliance confirmed for each market |
| CAP-09 | P2 | Data from CAP-01–08 | Concept (candidate) | Pending | Not until validated |
| FUT-01–04 | Future | Core modules | Future | Not approved | Generic vision only |
| FUT-05 | Future | Data and core modules | Future | Not approved | Generic vision only. **No AI claims** |

"Business management for traders" is the **positioning umbrella** (section 1.2), not a capability.

**Gaps found that weren't in the brief.** These are recorded as questions, not as register entries:
- users, roles and permissions
- data import (from spreadsheets or Tally)
- mobile access
- Nepali (Bikram Sambat) dates
- multiple units of measure
- batch and expiry tracking
- offline use
- data backup, security and data residency

## 1.7 Functional website requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Pages: Home, Features, Solutions, About, Get Early Access, Contact, Privacy Policy, Terms of Use, 404 | Must |
| FR-02 | Global header with main navigation and the primary call to action (CTA); global footer with product, company and legal links and the Cloudocol endorsement | Must |
| FR-03 | Capability content comes from the typed register, and every item shows its readiness label. **At build time, the site refuses to publish any capability that isn't eligible.** | Must |
| FR-04 | Early-access form (section 1.9). It is shown only when a working, approved endpoint is configured. If none is configured, the page shows the contact email instead of the form | Must (conditional) |
| FR-05 | Contact page with an approved email address and company details. No contact form at MVP | Must |
| FR-06 | Legal pages using text written or reviewed by counsel. Each carries a version and an effective date | Must |
| FR-07 | Each page has its own title, description, canonical URL, and Open Graph and Twitter metadata | Must |
| FR-08 | Custom 404 page with a real 404 status, navigation and `noindex` | Must |
| FR-09 | Cloudflare Web Analytics on production only, after the privacy review (D6) | Should (conditional) |
| FR-10 | Without JavaScript, all content and navigation work. If the form can't run (Turnstile needs JS), a message explains this and gives an email alternative | Must |
| FR-11 | Product visuals carry a visible label "Illustrative concept, not the final product" until real UI exists | Must |
| FR-12 | Solutions page CTA can pre-select the business type on the form (progressive enhancement; the canonical URL ignores the query) | Could |

## 1.8 Non-functional requirements

Targets are **objectives measured against defined conditions, not guarantees**. Lab tools vary from run to run, and automated accessibility tools find only part of the issues.

| ID | Area | Requirement / target |
|---|---|---|
| NFR-01 | Accessibility | WCAG 2.2 AA. Zero axe violations, plus a manual audit (keyboard, VoiceOver, NVDA, 200% and 400% zoom, 320 px reflow) |
| NFR-02 | Core Web Vitals (75th percentile of real users once there is traffic) | LCP ≤ 2.5 s (aim for ≤ 2.0 s), INP ≤ 200 ms, CLS ≤ 0.1 (aim for ≤ 0.05) |
| NFR-03 | Lighthouse lab test (mobile profile, median of 3 runs) | Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO 100 |
| NFR-04 | JavaScript weight | Measure the baseline in Phase 9. Target: no more than 150 KB compressed JS on content pages; only the early-access page loads Turnstile |
| NFR-05 | Responsiveness | 320 px to 1920 px+. Tested on mobile, tablet and desktop |
| NFR-06 | Browsers | Last 2 versions of Chrome, Edge, Firefox and Safari; iOS Safari; Android Chrome |
| NFR-07 | Security | Security headers and CSP (section 2.7). No secrets in the repository or in build output |
| NFR-08 | Privacy | Collect only the data needed. Consent recorded. Data retention defined. Privacy policy matches actual practice |
| NFR-09 | Maintainability | Strict TypeScript, linting, formatting, typed content modules, ADRs |
| NFR-10 | Reproducibility | Pinned versions, lockfile, frozen installs, pinned Node and pnpm |
| NFR-11 | Availability | Static files served from Cloudflare's CDN. No runtime dependencies for the pages themselves |
| NFR-12 | Ready for translation | No text hard-coded in components; `lang` set; URL scheme leaves room for `/ne/` later |
| NFR-13 | Content governance | All copy, claims and visuals approved before publishing (G4/G7) |

## 1.9 Lead-generation requirements (Get Early Access)

**Required fields:**
- Full name: 2–100 characters
- Work email: a valid address of at most 254 characters, stored in lower case
- Business name: 2–150 characters
- Business type: Wholesaler / Distributor / Trader / Retailer / Importer-Exporter / Manufacturer / Other
- Country: a list, with no country pre-selected
- Privacy acknowledgement and consent: required checkbox, linking to the Privacy Policy and stating the purpose

**Optional fields:**
- Phone with country code (E.164 format)
- Number of employees (in ranges)
- Current tool: Spreadsheets/paper / Accounting software / Other software / None
- "What would you most like to improve?": up to 500 characters
- A **separate** marketing opt-in checkbox, unticked by default

**Hidden fields:**
- Turnstile token
- Honeypot field
- Form version
- Source page path

No tracking IDs. UTM parameters are not collected unless you approve it.

**Validation:**
- In the browser: HTML constraints plus accessible messages. Each error is linked to its field, an error summary appears at the top, and focus moves to the summary.
- On the server, which has the final say: a strict schema, length limits, unknown fields rejected, body no larger than 10 KB, JSON content type only, and an Origin check.

**Consent and privacy:**
- Next to the submit button: purpose, how long data is kept, how to withdraw, and a link to the policy.
- Stored with each record: privacy policy version, form version and consent timestamp.
- The marketing opt-in is recorded separately.
- This approach follows the reported consent expectations of Nepal's Individual Privacy Act 2075 and Regulation 2077 (purpose, scope and retention). **Legal review is required.**

**Spam protection:**
- Cloudflare Turnstile, validated on the server through Siteverify. The server checks `success`, `hostname` and `action`. A token is used only once.
- Honeypot field.
- Rate limiting, using either the Workers rate-limit binding or a WAF rule (whichever is chosen at implementation).
- Origin allowlist.
- Requests are refused if Turnstile can't be verified.

**Submission handling:** see section 2.6. **The success message is shown only after the record has been stored durably.**

**Form states:**

| State | What the visitor sees |
|---|---|
| Idle | The form |
| Submitting | Button disabled, `aria-busy`, "Submitting…" |
| **Success** (stored) | "Thank you. We've received your request and will contact you at {email}." No timing promise unless you approve one |
| Validation error (400) | Message on each field, plus a summary |
| Verification failed (403) | "We couldn't verify your submission. Please try again." |
| Too many attempts (429) | "Please try again in a few minutes." |
| Server or network error (5xx, timeout) | "Your request was **not** sent. Please try again or email {address}." What the visitor typed is kept |
| Email already registered | Same success message as a new submission, so the response doesn't reveal which emails are registered. The existing record is updated |
| No JavaScript | Explanation plus the email alternative |
| Endpoint not configured | The form isn't shown |

**Internal notification:**
- An email is sent to an approved role inbox for each submission. The address is Open.
- A named person owns triage. The response target is Open (proposal: within 2 business days).

**Storage and retention (proposed):**
- Cloudflare D1 is the system of record.
- Leads are kept for 24 months after the last interaction, or until consent is withdrawn.
- Spam and invalid records are deleted within 30 days.
- No IP addresses are stored. Turnstile tokens are not kept.
- Final retention needs legal approval.

**Follow-up workflow (proposed):**
1. New record → notification
2. Triage against the qualification criteria for the primary segment
3. Personal email or phone contact
4. Discovery call
5. Invitation when early access opens

Lead status values: new / contacted / qualified / invited / declined / withdrawn. Deletion requests handled within 30 days.

## 1.10 MVP website scope

**At launch:**
- Home, Features, Solutions (one page), About, Get Early Access, Contact, Privacy Policy, Terms of Use, 404
- Capability content limited to items that are eligible to publish, with labels
- Product vision statement
- Endorsement by Cloudocol Technologies
- Early-access form, only after G13(c)

## 1.11 Out of scope (MVP)

- Pricing
- Blog or resources
- Help centre or documentation
- Sign-up, login, or any link to `app.briznex.com`
- Testimonials, customer logos and statistics
- Comparison pages
- Nepali translation
- Live chat
- Newsletter
- Careers
- CMS
- A/B testing
- Cookie consent banner (not needed if no non-essential cookies are used; confirm during the privacy review)
- Product screenshots (until a real UI exists)
- Calendar booking for demos
- Contact form
- Customer auto-reply email
- Admin interface for leads

## 1.12 Business success metrics

Targets will be set after **a 4-week baseline**. No invented targets.

| Metric | Definition | Source |
|---|---|---|
| Qualified early-access requests per month (**main metric**) | Submissions that meet the primary-segment criteria | D1 + triage |
| Visit-to-request rate | Requests ÷ visits to the Get Early Access page and the site | D1 ÷ Cloudflare Web Analytics (aggregate only) |
| Qualification rate | Qualified ÷ all valid submissions | Triage |
| Segment mix | Share by business type and country (tests the segment hypothesis) | D1 |
| Time to first response | Median hours from submission to first contact | Triage log |
| Discovery calls | Calls held ÷ qualified leads | Triage log |
| Spam rate | Spam ÷ stored records; target < 5% | D1 |
| Search visibility | Indexed pages, impressions for branded searches | Search Console (after G13) |
| Quality | 0 axe violations; Core Web Vitals pass | CI, CrUX |

## 1.13 Assumptions and open questions (Phase 1)

**Assumptions** (each to be confirmed or rejected):
- A1. The product will not be generally available before the site launches.
- A2. The primary market is Nepal and the copy is in English.
- A3. Early access is free and carries no obligation. Any benefits need approval.
- A4. Cloudocol can respond to leads within an agreed response target.

**Open questions:** see the consolidated list at the end (Q-01 to Q-24).

---
