---
title: Content strategy
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G4
last_reviewed: 2026-12-07
sources: Phase 4; Phase 8 section 8.5
---

# Content strategy

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

> **Superseded content:** Hero lede replaced by D91 (approved 2026-12-07); "Work email" label replaced by "Email address" (D96); optional-fields disclosure label replaced by D97; the home FAQ no longer repeats "Is registration free?"; early-access offer copy consolidated (D88). Cross-reference fix C-01: the claims register is section 4.23.

# PHASE 4: Website Content Strategy

## 4.0 Rules that govern all copy

1. **No feature is described as operational.** None is confirmed as implemented. Product statements use intent wording: "We're building…", "Briznex is being built to…".
   - Don't use "will" for capabilities, because it promises the feature will exist.
   - Present-tense feature wording becomes allowed only when that capability's readiness is **Available**, with evidence (Phase 1 rules).
2. **Pre-launch status is stated at site level, not repeated item by item.** Internal readiness labels are not shown. Instead, the status appears in:
   - the hero status line
   - the introduction on Features
   - the "Where we are now" section on About
   - the FAQ
   - a short statement in the footer
3. **No billing, invoicing, accounting, reporting/analytics, automation, integrations, AI, POS, multi-location, mobile app or compliance claims.** No certification or approval wording without documentary evidence.
4. **Describe the reader's situation conditionally ("If your stock lives in…") rather than stating market statistics.**
5. **No promises** of:
   - lifetime or free software
   - guaranteed beta access
   - launch dates
   - discounts
   - prices
   - feature availability
   - priority onboarding
6. **State plainly that registering is free and that Briznex will be a paid subscription product** (subscription SaaS model, approved project context).
7. **Concept visuals carry a visible label:** "Illustrative concept. Not the final product."

## 4.1 Product positioning statement (internal; not published as written)

> **For** traders, wholesalers, distributors and other trading businesses whose product and stock information is spread across spreadsheets, notebooks and separate tools, **Briznex** is business management software **being built to** give them one clear, reliable place to manage what they sell and what they hold.
>
> **Unlike** general accounting packages adapted for trading, Briznex **starts from** the daily work of a trading business: its products, its stock and the decisions that depend on them. It grows from that foundation **with input from the businesses that use it**.

Category language for the public site: **"business management software"**, made specific with **"for trading businesses"**. Inventory and stock are how we introduce it, not the whole category.

## 4.2 Brand narrative (for the About page; approved copy needed)

> Trading businesses buy, hold and sell goods every day, often across many products, suppliers and customers. When product details live in one place, stock counts in another and the rest in someone's memory, simple questions become hard to answer: *What do we have? Where is it? What should we order next?*
>
> We're building Briznex to make those questions easy to answer. We're starting with the foundation every trading business relies on: an organised product catalogue and a clear view of stock. We'll build outward from there, guided by the businesses that use it.
>
> Briznex is developed by Cloudocol Technologies. We're beginning with businesses in Nepal and building to a standard that works for trading businesses anywhere.

## 4.3 Customer value proposition

| Element | Content |
|---|---|
| Customer | Owners and managers of trading businesses (traders, wholesalers, distributors, trading SMEs) |
| Jobs to be done | Know what they sell and what they hold; keep product information consistent; decide what to buy or sell based on current stock |
| Pains | Records disagree; product details are scattered; stock isn't visible at a glance; time goes on reconciling; knowledge sits with one person |
| Intended gains (presented as intent, not as results) | One organised product catalogue; a structured way to manage stock; stock levels visible in one place |
| **Value proposition (public)** | **"One clear place for your products and stock."** Supporting line: *"Briznex is being built to replace scattered records with a single, reliable view of what your business sells and holds."* |

## 4.4 Primary and secondary messaging

- **Primary message:** *Briznex is business management software for trading businesses, being built to give you clear control of your products and stock.*
- **Secondary messages** (pillars, mapped to the approved brand attributes):

| Pillar | Message | Attributes | Evidence status |
|---|---|---|---|
| Clarity | See what you sell and what you hold, in one place | Operational clarity, control | Intent (CAP-01, CAP-02) |
| Reliability | One consistent record your team can trust | Reliability, credibility | Intent (CAP-01). This is a design principle, not a claim about performance |
| Simplicity | Built for everyday trading work, not accountants' workflows | Simplicity, efficiency | Intent (design principle) |
| Growth | A foundation built to grow with your business | Growth | **Vision only.** No future modules are named |

- **Proof layer:** none yet. Credibility comes from:
  - being transparent about the stage of development
  - Cloudocol's identity
  - specific, plain language
  - a clear explanation of what happens to the visitor's data

## 4.5 Brand personality

| Briznex is | Briznex is not |
|---|---|
| Clear: says exactly what it means | Vague or full of jargon |
| Dependable: careful with every claim | Over-promising, hype-driven |
| Practical: grounded in daily trading work | Abstract, "visionary" without substance |
| Composed: confident, calm, unhurried | Loud, urgent, scarcity-driven |
| Respectful: treats owners as experts in their business | Condescending, "we'll fix your chaos" |
| International: at home anywhere, alert to local practice | Parochial, or generic global-corporate |

## 4.6 Tone of voice

- **Principles:**
  - Plain words.
  - Short sentences, mostly under 20 words.
  - Active voice.
  - Second person ("your stock").
  - One idea per paragraph.
  - Specific nouns rather than adjectives.
- **Spelling: British English (proposed, D34).** Matches the stakeholder documents and South Asian usage. Avoid idioms that don't translate well.
- **Terminology (D35):**
  - "stock" in everyday copy; "inventory" for the category and SEO
  - "product catalogue"
  - "customers" and "suppliers"
  - "storage location" or "warehouse", not regional terms such as "godown"
  - "customer credit", not "udharo"
  - "business type"
  - "early access"
- **Words not to use:**
  - revolutionise, seamless, effortless, all-in-one, AI-powered, cutting-edge, best-in-class, world-class, game-changing, unlock, supercharge, leverage, robust, next-generation
  - "real-time" (until proven)
  - "trusted by" (until true)
  - "#1"
  - "certified", "compliant", "approved" (without evidence)
- **Formatting:** sentence-case headings; numerals for numbers; no exclamation marks; no emoji.

## 4.7 Messaging hierarchy

| Level | Purpose | Content |
|---|---|---|
| L1: Brand line | Memorable sign-off | "Run smarter. Grow further." (**provisional**, D32) |
| L2: Value proposition | What it is and why it matters | "One clear place for your products and stock." |
| L3: Positioning line | Category and audience | "Business management software for traders, wholesalers and distributors." |
| L4: Pillars | Reasons to care | Clarity · Reliability · Simplicity · Growth (vision) |
| L5: Capability descriptions | What we're building | Product catalogue · Inventory management · Stock-level visibility (intent wording) |
| L6: Status and terms | Honesty layer | Pre-launch status; free to register; paid subscription later; no guarantees |
| L7: Trust | Who and how | Cloudocol Technologies; privacy practices; contact |

**Tagline assessment.** "Run smarter. Grow further." is clear and fits the brand attributes. Weaknesses: "Run smarter" is a common phrase, so it is less distinctive and harder to protect as a trademark, and "Grow further" depends on future capability. It's provisional; use it **as a sign-off, not the hero headline**. Alternatives to test (not proposed as replacements):
- "Your business, in order."
- "Know what you hold."
- "Clarity for trading businesses."

Trademark and search clearance are required before it is final (Q-06).

## 4.8 Customer pain points (copy treatment)

Requirements differ within segments, so the copy doesn't assume the same needs for everyone. Relevance below is a hypothesis to validate (H = high, M = medium).

| ID | Pain (customer language) | Traders | Wholesalers | Distributors | Trading SMEs | Addressed by (intent) | Allowed in copy? |
|---|---|---|---|---|---|---|---|
| PP-01 | "Our stock figures don't match what's on the shelf." | M | H | H | M | Stock visibility, inventory | Yes |
| PP-02 | "Product names, codes and prices differ between people and files." | M | H | H | M | Catalogue | Yes |
| PP-03 | "Only one person really knows where everything is." | H | M | M | H | Catalogue, stock visibility | Yes |
| PP-04 | "We find out we're out of stock when a customer asks." | M | H | H | M | Stock visibility | Yes, as a situation only. No alert claims |
| PP-05 | "We spend hours reconciling records." | M | H | H | M | All three | Yes, without quantifying |
| PP-06 | Customer credit, supplier terms, billing | — | — | — | — | Not in approved scope | **No.** Logged as research topics |
| PP-07 | Batch and expiry, multiple locations, units | — | — | H | — | Not in approved scope | **No.** Used only as questions to customers on Solutions |

## 4.9 Content objectives for each page

| Page | Key message | Reader questions it must answer | Primary / secondary CTA | Success signal |
|---|---|---|---|---|
| Home | One clear place for your products and stock; in development | What is it? Who is it for? Is it available? What do I do next? | Get Early Access / Explore Briznex | CTA click-through |
| Features ("Explore Briznex" destination) | What we're building first, and why | What will it help with? What isn't it (yet)? | Get Early Access / Solutions | Scroll depth, then CTA |
| Solutions | We understand trading work, and that it varies | Is it for a business like mine? | Get Early Access (business type pre-selected) | CTA by segment |
| About | Who's building it, why, and how honestly | Can I trust these people? | Contact / Get Early Access | Contact or CTA |
| Get Early Access | What registering means and doesn't mean | Is it free? What happens next? What happens to my data? | Submit | Completed registrations |
| Contact | How to reach us | Who do I contact, and how? | Email / Get Early Access | Emails received |
| FAQ (on Early Access and Features) | Honest answers to likely objections | Billing? Price? Launch date? Nepal-only? | Get Early Access | — |

## 4.10 Conversion strategy

- **One primary action across the whole site:** Get Early Access.
  - It appears in the header, the hero, the end of each page and the footer.
  - Secondary action: "Explore Briznex", which links to Features.
- **Trust without social proof:**
  - transparent status
  - a named company
  - plain explanation of the offer
  - privacy explained in one sentence beside the form
  - visible contact details
- **Reducing friction:**
  - four required fields
  - a business-type selector
  - optional questions clearly marked optional
  - no account creation
  - no email confirmation loop at MVP
- **Honest framing of the offer** shown next to every main CTA:
  > "Free to register. No obligation. Briznex isn't available yet."
- **Segment routing:** Solutions CTAs pre-select the business type. This is progressive enhancement, and the canonical URL ignores the query.
- **Patterns we won't use:**
  - countdowns, scarcity ("only 50 spots")
  - pre-ticked boxes
  - exit pop-ups, confirm-shaming
  - forced newsletter sign-up
  - fake "join 1,000+ businesses" counters

## 4.11 SEO keyword architecture

Keyword clusters are hypotheses. Volumes are not verified: no keyword data tool was available in this session. Validate with Google Keyword Planner and other research before Phase 9, and with Search Console after G13.

| Cluster | Example terms | Search intent | Target page | Priority |
|---|---|---|---|---|
| Brand | briznex, briznex software | Navigational | Home | P1 |
| Category | business management software for traders; inventory management software; stock management software | Commercial investigation | Home, Features | P1 |
| Capability | product catalogue management; stock level tracking; inventory management for small business | Commercial and informational | Features | P2 |
| Segment | inventory software for wholesalers; distribution business software; software for trading business | Commercial | Solutions | P2 |
| Nepal modifier | inventory management software Nepal; stock management software Nepal; business software Nepal | Commercial, local | Home, Solutions (in natural copy, not doorway pages) | P2 |

**Terms to avoid until eligible:** billing or invoicing software, accounting software, POS, ERP, IRD-approved or CBMS-compliant software, AI inventory.

**Expectations:** pre-launch content is thin, so realistic aims are branded discoverability and correct indexing. Ranking for category terms will need post-launch content (blog, guides), which is outside the MVP.

**Page titles and meta descriptions (drafts):**

| Page | `<title>` | Meta description |
|---|---|---|
| Home | Briznex \| Business management software for trading businesses | Business management software in development for traders, wholesalers and distributors, starting with products and stock. Register for early access. |
| Features | Products, inventory and stock \| Briznex | What we're building first: an organised product catalogue, inventory management and clear stock levels for trading businesses. |
| Solutions | For traders, wholesalers and distributors \| Briznex | How Briznex is being built for the daily work of traders, wholesalers, distributors and growing trading businesses. |
| About | About us \| Briznex | Why Cloudocol Technologies is building Briznex, and where the product is today. |
| Early access | Get early access \| Briznex | Register your interest in Briznex for free. No obligation. Get product availability updates. |
| Contact | Contact \| Briznex | How to contact the Briznex team at Cloudocol Technologies. |

## 4.12 Three homepage messaging directions

### Direction 1: Business control and operational visibility
- **H1:** "Clear control of your products and stock."
- **Subhead:** "Briznex is business management software for traders, wholesalers and distributors. We're building it to bring your product catalogue and stock levels into one reliable place, so knowing what you have no longer depends on spreadsheets and memory."
- **Supporting line:** "Free to register. No obligation. Briznex isn't available yet."
- **Narrative arc:** scattered records → one clear view → what we're building first → who it's for → early access.

### Direction 2: Simplicity and everyday efficiency
- **H1:** "Everyday business management, made simple."
- **Subhead:** "Briznex is being built for the daily work of trading businesses: one straightforward place for your products and stock, instead of scattered files and notebooks."
- **Narrative arc:** daily friction → a simpler way → easy to adopt → early access.

### Direction 3: Growth and business scalability
- **H1:** "Run smarter. Grow further."
- **Subhead:** "Briznex is business management software for trading businesses with ambitions to grow, starting with a solid foundation for your products and stock."
- **Narrative arc:** ambition → foundation → platform vision → early access.

### Comparison (5 = strongest)

| Criterion | 1: Control | 2: Simplicity | 3: Growth |
|---|---|---|---|
| Every word traceable to approved scope | 5 | 4 | 2 (growth relies on future modules) |
| Relevance to the main pains (PP-01–05) | 5 | 4 | 2 |
| Credibility before launch | 5 | 4 | 2 |
| Distinctiveness | 4 | 2 ("simple" is a category cliché) | 2 (generic ambition) |
| International, premium B2B tone | 4 | 3 | 4 |
| Risk of over-claiming (5 = lowest risk) | 4 | 4 | 2 |
| Fit with SEO category terms | 5 | 3 | 2 |
| Fit with the tagline | 3 (tagline as sign-off) | 3 | 5 |
| **Total** | **35** | **27** | **21** |

**Recommendation: Direction 1 (Control and visibility),** using Direction 2's plain-language tone and the tagline as the closing sign-off from Direction 3 (D33).
- It's the only direction where the hero promise matches the approved scope exactly.
- It speaks to the most acute pain.
- It holds up without proof points.

Direction 3 becomes appropriate once growth-related capabilities exist.

## 4.13 Homepage copy (recommended direction)

> Every capability statement below uses intent wording. Text in [brackets] is pending an open question.

**1. Hero**
- Status line: *In development · Early access registration open*
- **H1:** Clear control of your products and stock.
- Body: Briznex is business management software for traders, wholesalers and distributors. We're building it to bring your product catalogue and stock levels into one reliable place, so knowing what you have no longer depends on spreadsheets and memory.
- Buttons: **[Get Early Access]** · [Explore Briznex]
- Note: Free to register. No obligation. Briznex isn't available yet.

**2. The problem**
- **H2:** When records disagree, every decision takes longer.
- *Product details in too many places.* If names, codes and prices differ between files and people, mistakes follow.
- *Stock you can't see at a glance.* If checking what's available means a phone call or a walk to the warehouse, decisions wait.
- *Time spent reconciling.* If your team spends hours matching records, that's time not spent serving customers.

**3. What we're building first**
- **H2:** Starting with the foundation.
- Intro: Every trading business depends on knowing what it sells and what it holds. That's where Briznex begins.
- **Product catalogue:** An organised, consistent record of the products you sell, so everyone works from the same information.
- **Inventory management:** A structured way to manage the stock your business holds.
- **Stock-level visibility:** Your stock levels in one place, so you can see what's available before you buy or sell.
- Small print: Briznex is in development. These describe what we're building, not features available today.
- Link: Explore Briznex →

**4. Concept visual** (only if Phase 7 approves one)
- Caption: Illustrative concept. Not the final product.

**5. Who it's for**
- **H2:** Built around the work of trading businesses.
- Traders · Wholesalers · Distributors · Growing trading businesses. One line each, from section 4.15.
- Line: No two trading businesses work exactly alike. Early-access conversations help us understand how yours works.
- Link: See solutions →

**6. How we're building it**
- **H2:** What guides our work.
- *Clarity first.* Every screen should answer a real business question.
- *Records you can rely on.* One consistent source of information, not another copy.
- *Simple to adopt.* Designed for the people who run the business every day.

**7. Early access**
- **H2:** Help shape Briznex.
- Body: Register your interest for free. We'll send relevant updates on product availability, and some businesses may be invited to give feedback or test early versions, subject to availability.
- Steps:
  1. Register with a few details about your business.
  2. We may contact you to learn how your business works.
  3. Hear from us as Briznex becomes available.
- Note: Registering doesn't commit you to anything. Briznex will be offered as a paid subscription.
- Button: **[Get Early Access]**

**8. Company**
- **H2:** From Cloudocol Technologies.
- Body: Briznex is developed by Cloudocol Technologies. [One approved, verifiable line about the company: Q-08.]
- Link: About us →

**9. Closing**
- **H2:** Run smarter. Grow further. *(provisional)*
- Body: Register for early access and follow Briznex as it develops.
- Buttons: **[Get Early Access]** · [Explore Briznex]

## 4.14 Features page copy (`/features`; the "Explore Briznex" destination)

- **H1:** What we're building first
- Intro: Briznex is business management software for trading businesses. It's in development and not yet available. This page describes what we're building first and why. It doesn't describe features you can use today.

**What do we sell? Product catalogue**
- A trading business runs on its product list. When that list is scattered across files and people, errors creep into orders, prices and stock counts.
- We're building Briznex to keep one organised, consistent record of your products that your whole team works from.

**What do we hold? Inventory management**
- Stock is often a trading business's biggest investment.
- We're building Briznex to give you a structured way to manage the stock your business holds, in place of separate spreadsheets and notebooks.

**What's available right now? Stock-level visibility**
- Good decisions start with knowing what's on hand.
- We're building Briznex to show your stock levels in one place, so checking availability doesn't depend on a phone call or a walk to the warehouse.

**Questions we're exploring with early users**
- How do you organise your products: by category, brand, supplier?
- Which units do you buy and sell in?
- Do you hold stock in more than one place?
- Do you track batches or expiry dates?
- Line: Your answers help decide what we build and in what order. Register for early access to take part.

**Where Briznex is heading**
- Briznex is intended to grow into a broader business management platform. We'll extend it into more areas of day-to-day operations based on what we learn from businesses like yours. We'll share specifics only when they're confirmed.

**What Briznex doesn't include today**
- Billing, invoicing and accounting aren't part of what we're building first. We don't make claims about these, or about regulatory compliance, until they're confirmed.

**CTA:** **[Get Early Access]** · [See who it's for]

## 4.15 Solutions page copy (`/solutions`)

- **H1:** For businesses that buy, hold and sell goods
- Intro: Briznex is being built for trading businesses. We know they don't all work the same way, so we're starting with what they share, products and stock, and learning what makes each one different.

| Segment | Common situation (conditional) | Where Briznex starts | What we want to learn |
|---|---|---|---|
| **Traders** | If you handle a varied range with a small team, product and stock knowledge often sits with one or two people | One shared product catalogue and visible stock levels | How you buy and sell day to day; how many people need access |
| **Wholesalers** | If you sell in volume across many products and customers, small record errors grow quickly | A consistent catalogue and a structured view of stock | Your units and pack sizes; how stock is counted and checked |
| **Distributors** | If you move stock for brands across a territory, you need to know what's on hand before you commit | Stock levels in one place | Locations, batches or expiry, and reporting needs (research only, no claims) |
| **Growing trading businesses** | If spreadsheets worked when you were smaller but now slow you down, you need a firmer foundation | One reliable place for products and stock | What's holding back your growth |

**Also exploring.**
- We're interested in how Briznex could serve retailers, importers and exporters. If that's your business, register and tell us how you work.

**CTA:** Each segment row has a link: *Get early access as a [segment]*. It pre-selects the business type on the form.

## 4.16 About page copy (`/about`)

- **H1:** Why we're building Briznex
- **Our story:** the brand narrative (section 4.2).
- **Who we are:**
  - Briznex is a product of Cloudocol Technologies.
  - [Registered name, location and an approved description of the company: Q-08.]
  - [Team: only if approved, Q-22.]
- **What guides our work:** the three principles from the homepage, each with a sentence of expansion.
- **Where we are now:**
  - Briznex is in development and not yet available.
  - We're working with early-access participants to understand how trading businesses operate.
  - We'll share product availability updates with registered businesses.
  - We haven't announced a launch date or pricing.
- **Where we're starting:**
  - We're beginning with businesses in Nepal.
  - Briznex is built to an international standard, for trading businesses wherever they operate.
- **CTA:** [Contact us] · [Get Early Access]

## 4.17 Contact page copy (`/contact`)

- **H1:** Contact us
- Body: For questions about Briznex, partnerships or media enquiries, email [address: Q-07].
- If you're interested in using Briznex, the best way to stay informed is to register for early access.
- **Company:** Cloudocol Technologies, [registered address and details: Q-08].
- **Response time:** [only if approved, Q-15].
- Privacy: When you email us, we use your details only to reply. See our Privacy Notice.

## 4.18 Early-access page copy (`/early-access`)

- **H1:** Get early access to Briznex
- Intro: Briznex is business management software for trading businesses, now in development. Register your interest to receive product availability updates and possibly help shape the product.

**What registering means**
- Free to register
- No obligation to buy
- Relevant updates on product availability
- A possible invitation to give feedback or test early versions, subject to availability

**What it doesn't mean**
- Registering doesn't guarantee access to a beta, a launch date, a discount, specific features or particular pricing.
- Briznex will be a paid subscription product. Registering is free; the software won't be.

[Form: see section 4.21]

**What happens next**
1. We record your registration.
2. We may contact you to learn about your business.
3. We'll update you as Briznex becomes available.

Then the FAQ (section 4.19).

## 4.19 Frequently asked questions

1. **What is Briznex?** Business management software for trading businesses, developed by Cloudocol Technologies. We're starting with product catalogue, inventory and stock-level visibility.
2. **Can I use Briznex now?** Not yet. Briznex is in development. Register for early access to receive availability updates.
3. **Who is it for?** Traders, wholesalers, distributors and other trading businesses. We're also learning about retail, import and export.
4. **Does it work for my type of business?** Trading businesses work in different ways, and we don't assume they all need the same things. Tell us about yours when you register.
5. **Does Briznex include billing, invoicing or accounting?** Not in what we're building first. We'll share information about other areas only once it's confirmed.
6. **Is Briznex approved by Nepal's Inland Revenue Department, or connected to CBMS?** Briznex doesn't currently include billing, and we make no compliance or approval claims. We'll publish compliance information only when it's confirmed and documented.
7. **Is registration free?** Yes. There's no cost and no obligation.
8. **Will Briznex be free?** No. Briznex will be offered as a paid subscription. Pricing hasn't been announced.
9. **Will I get beta access or a discount?** We can't guarantee either. Some registered businesses may be invited to give feedback or test early versions, subject to availability.
10. **When will Briznex launch?** We haven't announced a launch date. Registered businesses will receive availability updates.
11. **Is Briznex only for Nepal?** No. We're starting with businesses in Nepal and building Briznex for trading businesses internationally.
12. **What do you do with my information?** We use it to manage your registration and send you updates about Briznex availability. We send other news only if you opt in. See our Privacy Notice. [Final wording after legal review.]
13. **How do I unsubscribe or delete my details?** Use the link in any email, or email [address]. We'll confirm when your details have been deleted. [The 30-day processing commitment needs your approval.]
14. **Who's behind Briznex?** Cloudocol Technologies. See About us.

## 4.20 Navigation and footer content

**Header**
- Briznex logo (link to Home; accessible name "Briznex home")
- Features · Solutions · About · Contact
- **Get Early Access** button

**Mobile**
- Menu button: "Menu" / "Close menu"
- Compact button: "Early access"
- Skip link: "Skip to main content"

**Footer**
- **Product:** Features · Solutions · Get Early Access
- **Company:** About · Contact
- **Legal:** Privacy Notice · Terms of Use
- Statement: "Briznex is in development. Descriptions on this site set out what we're building and may change."
- Endorsement: "Briznex is a product of Cloudocol Technologies."
- © [year] [registered legal name: Q-08]. All rights reserved.

## 4.21 Form microcopy (revised form, D31)

| Field | Label | Help text | Required | Validation message |
|---|---|---|---|---|
| Full name | Full name | — | Yes | "Enter your full name." |
| Work email | Work email | We'll use this to send updates about your registration. | Yes | "Enter your email address." / "Enter an email address in the correct format, like name@business.com." |
| Business name | Business name | — | Yes | "Enter your business name." |
| Business type | Business type | Choose the closest match. | Yes | "Select your business type." |
| Phone | Phone number (optional) | Include your country code, for example +977. | No | "Enter a phone number with country code, like +977 98XXXXXXXX." *(Placeholder for an example format only; not a real number.)* |
| Challenges | What's your biggest challenge in managing your business today? (optional) | For example, keeping product information consistent or knowing your stock levels. Up to 500 characters. | No | "Keep your answer under 500 characters." (with a live counter announced politely) |

**Business type options:**
- Trader
- Wholesaler
- Distributor
- Retailer
- Importer or exporter
- Other trading business
- Other

**Privacy acknowledgement** (required, wording depends on legal basis, section 4.24):
- **Variant A (notice-based):** "I've read the [Privacy Notice] and understand how Cloudocol Technologies will use my details to manage my registration."
- **Variant B (consent-based, if counsel requires for Nepal):** "I agree to Cloudocol Technologies using my details to manage my registration, as described in the [Privacy Notice]."
- Error message: "Confirm you've read the Privacy Notice to continue."

**Marketing consent** (optional, separate, unticked):
- "Also send me occasional Briznex news, such as product updates and event invitations. I can unsubscribe at any time."

**Buttons and notes:**
- Submit button: **Register for early access**
- Busy state: "Registering…"
- Below the button: "Free. No obligation. We'll only use your details as described in our Privacy Notice."

## 4.22 Success and error messages

| State | Message |
|---|---|
| **Success** (shown only after storage succeeds) | **Heading:** "You're registered." **Body:** "Thank you, {first name}. We've received your early-access registration and will send relevant updates to {email}. Registration doesn't guarantee beta access, a launch date or pricing." **Link:** "Explore what we're building →" |
| Duplicate registration | Same success message, so the response doesn't reveal which emails are registered. The existing registration is updated |
| Error summary | "There's a problem with your registration" with a list of links to each field |
| Verification failed | "We couldn't confirm this registration came from a person. Please try again." |
| Too many attempts | "Too many attempts. Please wait a few minutes and try again." |
| Network failure | "We couldn't send your registration. Check your connection and try again. Your details are still in the form." |
| Server failure | "Something went wrong on our side, and your registration **wasn't saved**. Please try again in a few minutes, or email [address]." |
| JavaScript unavailable | "This form needs JavaScript to protect against spam. You can also register by emailing [address] with your name, business name and business type." |
| Endpoint not configured | The form isn't shown. Instead: "Registration opens soon. In the meantime, email [address]." |

## 4.23 Content publication eligibility (claims register)

Every factual statement on the site maps to a claim ID. Copy may be published only if its claim is **Eligible**.

| Claim | Statement (summary) | Source | Allowed wording | Status |
|---|---|---|---|---|
| CL-01 | Briznex is business management software | Project context | Present tense ("is") | Eligible |
| CL-02 | For traders, wholesalers, distributors and trading SMEs | D11 (approved) | Present tense | Eligible |
| CL-03 | Briznex is in development and not yet available | Status | Present tense | Eligible (required) |
| CL-04 | Product catalogue | CAP-01 (scope candidate) | Intent only | Eligible with intent wording |
| CL-05 | Inventory management | CAP-02 (scope candidate) | Intent only | Eligible with intent wording |
| CL-06 | Stock-level visibility | CAP-02 (scope candidate) | Intent only | Eligible with intent wording |
| CL-07 | Will be a paid subscription | Business model | Future, factual | Eligible |
| CL-08 | Early-access offer terms | D30 (approved) | As approved, no additions | Eligible |
| CL-09 | Developed by Cloudocol Technologies | Project context | Present tense | Eligible. Company details pending Q-08 |
| CL-10 | Starting in Nepal; international ambition | D10, D11 | Present tense | Eligible |
| CL-11 | Data handling statements | Phase 2 design | As approved by counsel | **Pending legal review** |
| CL-12 | Growth / broader platform | Vision | Generic vision only, no modules named | Eligible as vision |
| CL-X | Billing, invoicing, accounting, reports, automation, integrations, AI, POS, multi-location, mobile, compliance or certification, customer numbers, testimonials, screenshots | — | — | **Not allowed** |

**Review workflow:**
1. The author writes copy with claim IDs.
2. The product owner checks it against the capability register.
3. Counsel reviews claims CL-11 and the legal pages.
4. You approve (G4).
5. The claim IDs are stored in the content modules, and a build-time check enforces them (FR-03).

**Triggers for re-review:** a change in capability readiness, an offer change, a company-detail change, or a new market.

## 4.24 Lead processing: legal basis and handling (refines the Phase 1–2 design)

**Legal basis (proposal; counsel must confirm, D36):**
- **Nepal (Individual Privacy Act 2075, Regulation 2077):**
  - Secondary sources indicate consent is generally expected for collecting personal information.
  - Use a clear notice at the point of collection plus an affirmative act: submitting the form, documented by the required checkbox (Variant B if counsel prefers explicit consent).
  - Record the policy version and timestamp.
- **EU/UK GDPR, if it applies (international visitors):**
  - Processing a registration of interest can rely on **legitimate interests**: responding to an interest the person themselves expressed.
  - It may also rely on **steps at the data subject's request before a contract**.
  - **Marketing consent isn't needed to register.**
  - Electronic marketing beyond the registration needs separate, optional consent (ePrivacy/PECR).
- **Registration communications (D37):** the following are treated as part of fulfilling the request, not as marketing:
  - confirmation of registration (if introduced later)
  - follow-up about the registration
  - notices that early access or availability has opened
  - invitations to the feedback or testing the person registered for
  
  Anything broader (newsletters, promotions, events, other products) needs the optional marketing consent.
- **Turnstile and Cloudflare processing:** disclosed in the Privacy Notice.

**Submission handling (adds to section 2.6):**
- **Server-side validation:** unchanged. A strict schema covering the six fields plus the acknowledgement, the marketing flag and hidden fields (form version, notice version, source path).
- **Spam prevention:** unchanged (Turnstile Siteverify, honeypot, rate limit, Origin check). Requests are refused if verification can't be completed.
- **Duplicate handling (D40):**
  - Unique on the lower-cased, trimmed email.
  - Resubmitting updates the business details and keeps `created_at`.
  - It increments `submission_count` and adds an entry to `consent_events`.
  - **An unticked marketing box on a resubmission doesn't count as withdrawal.** Withdrawal happens only through unsubscribe or a request.
  - The response is the same as for a new registration.
- **Secure storage:**
  - D1 (production separate from staging).
  - No IP addresses or tokens stored.
  - Access limited to named Cloudflare members with 2FA.
  - Exports follow the runbook and are deleted after use.
- **Retention and deletion (proposal, legal review):**
  - Keep for 24 months after the last interaction, or until deletion is requested.
  - Spam and invalid records deleted within 30 days.
  - Deletion requests processed within 30 days, removing the D1 row, `consent_events` and copies of the notification.
  - A scheduled job deletes expired records.
- **Notification failures (D38): transactional outbox.**
  - The registration row is written with `notification_status = 'pending'`. The request returns success once the row is stored.
  - Notification is attempted with `ctx.waitUntil`, and the status becomes `sent` or `failed` (with an attempt count).
  - A **Cron Trigger** on the forms Worker (included in Workers' free plan; limits to verify at G12) retries `pending`/`failed` rows with backoff.
  - After 5 attempts the row is marked `stuck`. A daily digest reports counts of new, stuck and unnotified registrations. This digest is the recovery signal.
  - The runbook describes manually exporting stuck rows.
  - **A registration is never lost because the email failed.**
- **Personal data in notifications (D39):** notification emails contain only:
  - a reference ID
  - first name
  - business name and business type
  - the time

  Phone numbers and free text stay in D1. This keeps copies of personal data out of inboxes.
- **Email provider:** still Open (Q-12). The outbox design works whichever provider is chosen.

---

## 8.5 Content and claims mapping

- **Single sources:**
  - `src/content/claims.ts`: claim IDs and status
  - `src/content/home.ts`, `src/content/early-access.ts`: page copy with claim IDs per block
  - `src/content/faq.ts`: `{id, question, answer, claims[], pages: ('home'|'early-access')[]}`
  - `src/content/site.ts`: name, tagline, CTAs, `legalName`, `contactEmail`, typed `string | null`
- **Build-time guards (WP-02):**
  - Every rendered block references only `Eligible` claims.
  - `null` company fields stop their pages or components from rendering.
  - The production build fails if `[pending` or the placeholder class appears in `out/`.
  - The production build fails if forbidden-term regexes match (billing, invoic, accounting, IRD-approved, CBMS, AI-powered, integrat, automat, report…), with an allow-list for the FAQ's negative statements.
- **Categories (unchanged):** existing functionality = none; approved direction = CL-04–06 with intent wording; illustrative concepts = ConceptSheet only; unapproved = CL-X.
- **No** screenshots, testimonials, logos, statistics, compliance claims or unapproved legal text.
