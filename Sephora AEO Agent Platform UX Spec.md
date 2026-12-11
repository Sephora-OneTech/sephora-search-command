# Sephora Search Intelligence Platform — UX Specification for Mock Site

**Working name:** Sephora Search Command (internal tool)
**Purpose of this doc:** Brief the team to build a clickable, visually complete **mock site** (static data, no live backend) that shows every major feature and how each persona uses it.
**Source of truth:** Architecture whiteboard "Sephora regional agent layer on BrightEdge" + live BrightEdge connector test on 11 Dec 2026.
**Version:** v0.1 — 11 Dec 2026

---

## 1. Product in one paragraph

Agents run every week across Sephora's 30 BrightEdge market accounts. They read SEO and AI-search (AEO) signals, find the root cause, rank each fix by revenue, and send work to the right team in each region through Jira and email. The platform is where people **see** what the agents found, **approve** what the agents want to do, **track** whether fixes worked, and **configure** how much the agents may do on their own.

**Design principle:** the agents do the work and the people decide. Every screen answers one of four questions:
1. What needs my attention now?
2. Why does the agent think so, and what is the evidence?
3. What will it cost or earn us?
4. Did the last fix work?

---

## 2. Design principles

| # | Principle | What it means in the UI |
|---|---|---|
| 1 | **Revenue first, score second** | Every issue card leads with € at stake, then the BrightEdge score. Default sort = revenue impact. |
| 2 | **Evidence on one click** | Every agent claim shows its source (BrightEdge module + platform link), the date of the data and a confidence level. |
| 3 | **Global → region → market → page** | One consistent drill-down path. Breadcrumb always visible. Market switcher always top-left. |
| 4 | **Fix once, not 30 times** | Issues that appear in many markets roll up into one "Global issue" with a market count badge. |
| 5 | **Autonomy is visible** | Every action shows its tier: 🤖 Auto, 👤 Needs approval, 🔒 Human only. |
| 6 | **Calm by default** | Teams get a weekly cap. The UI never shows 500 red items; it shows the top 10 for this week plus a "backlog" count. |
| 7 | **Honest uncertainty** | AI-search causes are probabilistic. Show "Probable cause · 72% confidence", never "Cause". |

---

## 3. Personas

Build the mock with a **persona switcher** in the top bar, so a demo can jump between views. Each persona lands on a different home screen.

### P1 — Global Head of Search & AEO (e.g. Sephora Global Omni)
- **Goal:** Know where Sephora stands in search and AI answers across 30 markets; prove ROI; unblock global issues.
- **Pain today:** BrightEdge has 30 separate accounts; no single global picture; can't tie SEO to revenue.
- **Lands on:** Global Command Center.
- **Key actions:** Review global issues, approve global tickets, read the weekly executive digest, check the impact tracker.
- **Time in tool:** 15 min/week + the email digest.

### P2 — Regional SEO / E-commerce Manager (e.g. Middle East lead)
- **Goal:** Hit the region's traffic and revenue targets; keep the local teams busy on the right things.
- **Pain today:** Too many BrightEdge alerts, no prioritisation, chasing owners manually.
- **Lands on:** Regional Action Queue (pre-filtered to their hub).
- **Key actions:** Triage the agent's weekly plan, reassign or snooze items, approve content changes, compare markets.
- **Time in tool:** 30 min daily.

### P3 — Content / Merchandising Editor (market level, e.g. sephora.fr)
- **Goal:** Ship good PDP and category content quickly.
- **Lands on:** My Tasks (also reached from the Jira link).
- **Key actions:** Open a task → see the AI draft vs the current page → edit → approve → done.
- **Time in tool:** 5 min per task.

### P4 — PIM / Product Feed Specialist
- **Goal:** Complete and correct product attributes across markets and feeds (Productsup, Google, OpenAI).
- **Lands on:** My Tasks filtered to "Attribute gap".
- **Key actions:** See which missing attributes cost AI citations; bulk-approve attribute fixes.

### P5 — Platform / Web Engineer
- **Goal:** Fix template and technical problems once, globally.
- **Lands on:** Global Issues → Technical.
- **Key actions:** See "HTTP 403 on 4 key page templates across 12 markets", open the Jira epic, see the release that caused it.

### P6 — Brand Partnerships Manager
- **Goal:** Hold data-backed joint business planning with brands (Charlotte Tilbury, Fenty, Rhode…).
- **Lands on:** Brand Scorecards.
- **Key actions:** Export a brand's AI visibility and content-gap report; request assets from the brand.

### P7 — Agent Ops Admin (Sephora digital ops)
- **Goal:** Keep the agents healthy, safe and correctly configured.
- **Lands on:** Agent Studio.
- **Key actions:** Set schedules, autonomy tiers, ownership map and claims guardrails; read run logs; pause an agent.

---

## 4. Information architecture

```
Top bar:  [Market switcher: Global ▾]  [Search]  [Persona switcher]  [🔔]  [Avatar]

Left nav
├── Command Center            (global home)
├── Action Queue              (this week's plan, by region/team)
├── Approvals            (badge: count)
├── Global Issues             (deduped across markets)
├── AI Visibility
│   ├── Prompts & Topics
│   ├── Citations
│   └── Competitors
├── Markets                   (30 market pages)
├── Cross-Market Wins
├── Brand Scorecards
├── Impact Tracker
├── My Tasks                  (P3/P4/P5)
└── Agent Studio              (admin)
    ├── Agents
    ├── Run Log
    ├── Ownership Map
    ├── Guardrails
    └── Integrations
```

**Market switcher values:** Global → 4 hubs (EU 16, SEA 6, ME 6, LATAM 2) → 30 markets. Switching changes the data scope of every screen. The breadcrumb shows the path, e.g. `Global › ME › UAE`.

---

## 5. Screens

Every screen spec below lists: purpose, layout, components and mock data. Screen IDs (S01…) are used in the build checklist.

### S01 — Command Center (Global home) · P1

**Purpose:** The weekly picture on one screen.

**Layout (desktop 1440):**
```
┌──────────────────────────────────────────────────────────────────────┐
│ Week 50 · 7–13 Dec 2026     Agents last ran: Mon 06:00 GST  ✓ 30/30 │
├────────────┬────────────┬────────────┬────────────┬──────────────────┤
│ € at stake │ AI mention │ Open fixes │ Fixes live │ Lift from fixes  │
│ €2.4M      │ share 9.3% │ 142 (↓18)  │ 37 this wk │ +€186K (30 days) │
├────────────┴────────────┴────────────┴────────────┴──────────────────┤
│  WORLD / HUB HEAT MAP (30 market tiles, colour = health score)       │
│  click a tile → Market page                                          │
├───────────────────────────────────┬──────────────────────────────────┤
│ TOP 5 GLOBAL ISSUES (by €)        │ AGENT ACTIVITY FEED              │
│ 1. HTTP 403 on core templates     │ 06:02 EU hub: 214 signals read   │
│    12 markets · €640K · 🔒        │ 06:05 Planner: 3 global merges   │
│ 2. Missing Product schema on PLPs │ 06:07 Assign: 41 Jira tickets    │
│    30 markets · €410K · 👤        │ 06:08 Email digest sent (18)     │
├───────────────────────────────────┴──────────────────────────────────┤
│ AI VISIBILITY vs COMPETITORS (line chart, 12 weeks, per engine)      │
└──────────────────────────────────────────────────────────────────────┘
```

**Components:** KPI tile (value, delta, sparkline, info tooltip with source), market heat tile, issue row, activity feed item, multi-line chart.

**Mock data (from the 11 Dec probe, where it exists):**
- UK AI mention share: Sephora 9.3%, Boots 16.8%, Space NK 6.1%
- FR AI sentiment: 92.1% positive
- FR organic revenue in Nov: €1.90M on 24,340 orders
- Nocibé FR share of voice: +186% month on month

### S02 — Market page · P1, P2

**Purpose:** Everything about one market, e.g. `Global › EU › France`.

**Sections (tabs):** Overview · Issues · AI Visibility · Competitors · Technical · Impact.

**Overview content:**
- Header: flag, domain (`sephora.fr`), BrightEdge account ID (320817), hub, owner (regional manager avatar), last agent run.
- KPI row: GSC clicks (2.1M/mo, +21%), organic revenue, AI mention %, open issues, health score.
- "Biggest movers" list: directories gaining or losing traffic (e.g. `/recherche/` −76K, `/huda-beauty/` −68K estimated visits).
- Competitor strip: Nocibé, Marionnaud, My Origines with SOV delta arrows.

**Middle East note:** 6 markets share `sephora.me`, but each market tab shows its own data (UAE uses `ae-en` URLs, KSA `sa-ar`). The mock must show this split clearly.

### S03 — Action Queue (Weekly Plan) · P2

**Purpose:** The agent's plan for this week, per region, sized to each team's capacity.

**Layout:** Kanban board. Columns = **Proposed → Approved → In Jira → In progress → Live → Verified**. Swimlanes = teams (SEO, Content, PIM/Feed, Platform, Legal).

**Header controls:** Hub/market filter, team filter, "Capacity" bar per team (e.g. Content FR: 8 / 10 slots used), "Backlog: 64 more" link.

**Issue card (component spec):**
```
┌─────────────────────────────────────┐
│ € 48K at stake        👤 Approval   │
│ PDP missing skin-type & ingredients │
│ sephora.fr · Rhode Peptide Lip Tint │
│ ◉◉◉◉○ 78% confidence                │
│ AI citation gap · Content team      │
│ [Agent: EU hub]          Due Wed    │
└─────────────────────────────────────┘
```

**Interactions:** Drag between columns; click → Issue Detail drawer (S04); bulk select → Approve / Reassign / Snooze / Reject (with reason, which feeds agent learning).

### S04 — Issue Detail (side drawer, full-page on mobile) · P2, P3, P4, P5

The most important screen in the product: it shows the agent's reasoning.

**Sections, top to bottom:**
1. **Header:** title, market, page URL, tier badge, € at stake, confidence, status, owner.
2. **What the agent found:** a 2–3 sentence plain-language summary.
3. **Evidence panel:** cards per signal, each with source module, date and a link "Open in BrightEdge ↗":
   - AI Brand Presence: prompt "meilleur baume à lèvres hydratant" → Sephora not cited; cited instead: competitor URL.
   - AEO Recommendation: competitor page has FAQ + Product schema.
   - GA: page revenue €12.4K in Nov.
4. **Probable root cause:** ranked list with confidence bars (e.g. PIM attribute missing 72%, thin reviews 18%, feed field dropped 10%).
5. **Proposed fix:** side-by-side **diff viewer** (current vs proposed copy, schema JSON-LD, attribute values). Editable.
6. **Guardrail check:** ✅ "No unapproved claims (FR rules)" or ⚠️ "'clinically proven' needs legal approval".
7. **Actions:** Approve & send to Jira · Edit then approve · Reassign · Snooze · Reject (reason required).
8. **Timeline:** detected → planned → approved by → Jira key → deployed → BrightEdge event logged → lift measured.

### S05 — Approvals Inbox · P1, P2, P3

**Purpose:** Everything waiting for a human decision, in one list.

**Layout:** Gmail-style list with a preview pane. Group by type: Content changes · Attribute writes · Feed writes · Global tickets · Claims (legal).

**Features:** keyboard shortcuts (A approve, E edit, R reject, J/K move), "approve all low-risk" with a confirmation that lists the items, SLA timer per item.

### S06 — Global Issues · P1, P5

**Purpose:** Issues the planner merged across markets.

**Table columns:** Issue · Type (Technical/Content/AEO/Feed) · Markets affected (chip list + count) · € at stake · Owner team · Jira epic · Status.

**Mock rows:**
| Issue | Markets | Type |
|---|---|---|
| BrightEdge crawler gets HTTP 403 on core pages (parfum-c301, Dior hub, Rhode) | 12 | Technical |
| No Product/Offer/AggregateRating schema on category pages | 30 | Technical |
| LCP 12.2s on fragrance category template | 9 | Technical |
| Returns-policy page (`cgv.html`) is the main AI citation for 17 prompts; content outdated | 1 (FR) → check all | AEO |

**Detail:** a market × status matrix (rows = markets, column = fixed or not), so P5 can see the rollout progress.

### S07 — AI Visibility · P1, P2, P6

Three tabs:
- **Prompts & Topics:** table of prompt groups (FR has 127 groups and 2,291 prompts) with mention %, citation count, sentiment and week delta. Filter by engine (ChatGPT, Perplexity, Google AI Overviews, Gemini, AI Mode, Copilot, Claude). Drill into a prompt to see which Sephora URL is cited and which competitors appear.
- **Citations:** which Sephora pages AI engines cite most, with trend (e.g. Rhode brand page: 1 → 20 cited prompts).
- **Competitors:** mention-share leaderboard by engine; "gap prompts" where a competitor is cited and Sephora isn't. Each gap has a "Create fix" button that opens S04.

### S08 — Cross-Market Wins · P1, P2

**Purpose:** Carry what works in one market to the others.

**Layout:** "Win card" on the left (e.g. "UAE: 'dior' rank 101 → 15 in Nov after brand hub rebuild"), and on the right a matrix of the same topic in the other markets, showing rank and AI mention with a status per market: ✅ already winning · 🟡 opportunity · 🔴 not tracked.

**Action:** "Replicate in selected markets" creates one task per market, with translation and local review.

**Note to show in UI:** each market tracks different keywords, so topics are matched through a keyword/Global_id map. Show a "mapped via" label.

### S09 — Brand Scorecards · P6

**Purpose:** A one-page report per third-party brand.

**Content:** AI mentions and share (e.g. Charlotte Tilbury FR: 218 mentions, 10.8% share, −5.2 pts), sentiment, top prompts, content gaps on Sephora PDPs, missing assets (images, claims, FAQs), market comparison.

**Actions:** Export PDF · "Request assets from brand" (prefilled email).
**Data rule shown in UI:** "Brand-safe view: competitor brand data hidden on export."

### S10 — Impact Tracker · P1

**Purpose:** Prove ROI.

**Content:**
- Funnel: Recommended → Approved → Shipped → Measured → Positive lift.
- Lift by fix type and by market (bar chart): e.g. "Schema fixes: +6% clicks median".
- Table of shipped fixes with before/after (GSC clicks, AI citations, revenue) and a confidence label ("noisy: seasonal week").
- Annotation timeline of BrightEdge events created by the agents.

### S11 — My Tasks · P3, P4, P5

**Purpose:** A simple personal list; people may arrive from a Jira or email link.

**Layout:** List of assigned items with due date, € and type. Opening one goes to S04 in "editor mode": the diff editor is the main area and the evidence is collapsed.

**Empty state:** "Nothing for you this week 🎉. The agents will plan again on Monday."

### S12 — Agent Studio · P7

**Tabs:**
1. **Agents:** cards for Global Orchestrator, EU hub, SEA hub, ME hub, LATAM hub, plus skills (Sense, Diagnose, Plan, Assign, Verify). Each shows status (running/idle/paused/error), last run, next run, signals read, actions taken and a **Pause** toggle.
2. **Run Log:** timeline per run with each step, the BrightEdge tools called and their results, errors (e.g. "AI Agent Insights not enabled for account"), duration and tokens.
3. **Ownership Map:** grid of market × issue type → team/owner/Jira project. Editable.
4. **Autonomy & Guardrails:** per action type, a 3-state selector 🤖 / 👤 / 🔒; claims rules per jurisdiction (EU, GCC, BR…) with blocked phrases; weekly capacity per team.
5. **Integrations:** status cards: BrightEdge MCP (30 accounts ✓, US ✗), Google Analytics via BrightEdge ✓, GSC ✓, Oncrawl ✗, Jira, Email, Productsup, PIM. Show the real gaps from the probe as "Not connected", so the mock doubles as a blocker list.

### S13 — Email digest & Jira ticket (static mock pages)

- **Weekly email digest** (HTML mock): per persona; top 5 items, € at stake, one-click "Review in app".
- **Jira ticket template:** title, market, URL, evidence summary, proposed fix, acceptance criteria, link back to S04, label `aeo-agent`.

---

## 6. Key user flows (build these as clickable paths)

### Flow A — Monday morning, regional manager (P2) · ~3 min demo
1. Email digest "ME hub: 9 items planned, €210K at stake" → **Review in app**.
2. Lands on S03 Action Queue filtered to ME.
3. Opens the top card → S04: "KSA Arabic PDPs missing ingredient attribute; not cited for 14 prompts".
4. Reviews the evidence → reassigns from Content to PIM → **Approve & send to Jira**.
5. Card moves to "In Jira" with ticket key `SEPH-AEO-1042`.

### Flow B — Content editor fixes a PDP (P3) · ~2 min
1. Jira link → S11 My Tasks → task opens in editor mode.
2. The guardrail flags "clinically proven" ⚠️ → editor rewrites the line → check turns ✅.
3. **Approve** → status "Ready to publish" → timeline updates.

### Flow C — Global issue rolled up (P1 → P5) · ~2 min
1. S01 shows "HTTP 403 on core templates · 12 markets".
2. P1 opens S06 → one Jira epic instead of 12 tickets → assigns to Platform.
3. Switch persona to P5 → sees the epic, the market rollout matrix and the suspected release.

### Flow D — Proving ROI (P1) · ~1 min
1. S10 Impact Tracker → filter "Last 30 days" → "+€186K attributed lift (medium confidence)" → export for QBR.

### Flow E — Admin pauses an agent (P7) · ~1 min
1. S12 → Run Log shows an error spike for the LATAM hub → **Pause** → banner on all LATAM screens: "LATAM agent paused by Admin".

---

## 7. Visual design system

**Tone:** premium, editorial and calm, in line with prestige beauty, without copying Sephora's brand assets. Use a neutral black-and-white base with one accent colour. Use **no Sephora logo** in the mock unless the client provides brand approval; use a text wordmark "Search Command".

### Colour tokens
| Token | Value | Use |
|---|---|---|
| `--ink` | #111111 | Primary text, primary buttons |
| `--paper` | #FFFFFF | Surfaces |
| `--canvas` | #F6F5F3 | App background (warm grey) |
| `--line` | #E6E3DF | Borders |
| `--muted` | #6B6661 | Secondary text |
| `--accent` | #C8102E | One accent: € at stake, primary highlights (use sparingly) |
| `--ok` | #1F7A4D | Positive delta, verified |
| `--warn` | #B26B00 | Needs approval, medium risk |
| `--risk` | #B42318 | Blocked, error, high risk |
| `--ai` | #5B4BDB | Agent-generated content marker |

**Rule:** anything an agent wrote or proposed has a small purple `✦ Agent` tag, so people always know what's AI.

### Typography
- Headings: a serif display font (e.g. *Fraunces* or *Playfair Display*) for page titles only.
- UI and data: *Inter*; tabular numbers for all metrics.
- Scale: 32 / 24 / 18 / 15 (body) / 13 (meta) / 12 (labels).

### Core components
KPI tile · Market tile (flag + health ring) · Issue card · Tier badge (🤖/👤/🔒) · Confidence meter (5 dots + %) · € badge · Evidence card (source logo, date, link) · Diff viewer · Guardrail check row · Agent status pill · Timeline · Capacity bar · Market × status matrix · Persona switcher · Market switcher with breadcrumb.

### States to mock for each list screen
Loading skeleton · Empty · Error ("BrightEdge data not available for this account": use the real AI Agent Insights message) · Stale data banner ("Data from week 49; agent run failed Mon").

### Responsive
Desktop first (1440). Tablet (1024): left nav collapses to icons. Mobile (390): only S05 Approvals, S11 My Tasks and S04 detail need to work on a phone, for quick approvals.

### Accessibility
WCAG 2.2 AA contrast; never use colour alone (tier badges carry icons and text); every chart has a table toggle; full keyboard support in S05.

---

## 8. Mock data model (static JSON)

```ts
Market   { id, name, hub, domain, brightedgeAccountId, owner, healthScore, kpis{} }
Issue    { id, title, type, marketIds[], url, revenueAtStake, confidence,
           tier: 'auto'|'approval'|'human', status, ownerTeam, jiraKey?,
           evidence: Evidence[], rootCauses: {label, pct}[], proposedFix: Diff,
           guardrail: {status, notes[]}, timeline: Event[] }
Evidence { source: 'AI Brand Presence'|'AEO Recs'|'SEO Recs'|'GSC'|'GA'|'DCX'|'SOV',
           summary, date, platformUrl }
Agent    { id, name, scope, status, lastRun, nextRun, signalsRead, actionsTaken }
Run      { id, agentId, started, steps: {tool, result, ms}[], errors[] }
Brand    { name, mentions, share, shareDelta, sentiment, gaps[] }
Win      { topic, sourceMarket, before, after, targets: {marketId, state}[] }
Persona  { id, name, role, homeRoute, scopeHub? }
```

**Markets list (all 30, with BrightEdge account IDs):**
EU (16): France 320817, Czech Republic 334580, Denmark 334581, Germany 334582, Greece 334583, Italy 334584, Poland 334585, Portugal 334586, Romania 334587, Spain 334588, Switzerland 334589, Sweden 334590, Turkey 334591, UK 334592, Croatia 334593, Belgium 334594.
SEA/ANZ (6): Singapore 320818, Australia 334575, New Zealand 334576, Philippines 334577, Thailand 334578, Malaysia 334579.
ME (6, shared domain sephora.me): UAE 334597, KSA 334598, Bahrain 334600, Qatar 334602, Kuwait 334603, Oman 334604.
LATAM (2): Brazil 334595, Mexico 334596.
Show **US** as a greyed-out tile labelled "Not in BrightEdge scope yet".

**Real data points to seed the mock with** (from the 11 Dec connector probe; label them "sample data"):
- FR: 127 prompt groups, 2,291 tracked prompts, 997 cited Sephora URLs, 14,410 URLs with AEO recommendations, 637 pages with SEO recommendations.
- FR: GSC 2.1M clicks/month (+21%); organic Nov €1.90M / 24,340 orders; homepage €545K in Nov.
- FR: `/shop/parfum-c301/`: 0 schema types (competitors have Product, Offer, AggregateRating, ItemList); LCP 12.2s, INP 389ms.
- FR: `cgv.html` cited for 17 prompts (e.g. "retrait en magasin").
- FR: Nocibé SOV +186% MoM; opportunities: 32 attack, 14 quick win; "black friday" is the top attack topic.
- FR AI Cube: Charlotte Tilbury 218 mentions, 10.8% share (−5.2 pts); Fenty 160 mentions, 1.5%.
- UK: AI mention share Sephora 9.3%, Boots 16.8%, Space NK 6.1%.
- UAE: "dior" rank 101 → 15 (Nov 2026); UAE 1,487 tracked keywords, KSA 1,484.

Fill the other markets with plausible generated values in the same ranges.

---

## 9. Mock site build notes for the team

**Stack:** Next.js (App Router) + Tailwind + shadcn/ui + Recharts + lucide icons. Static JSON in `/data`. No backend. Deploy to Vercel or similar for a shareable link.

**Routes:**
```
/                         → redirect by persona
/command-center           S01
/markets/[marketId]       S02
/queue                    S03
/issues/[issueId]         S04 (also as drawer over /queue)
/approvals                S05
/global-issues            S06
/ai-visibility/[tab]      S07
/wins                     S08
/brands/[brand]           S09
/impact                   S10
/my-tasks                 S11
/studio/[tab]             S12
/mock/email-digest        S13
/mock/jira-ticket         S13
```

**Fake behaviours to wire (client-side only):** persona switch, market switch, drag in kanban, approve/reject that changes status and timeline, guardrail check updating live as the editor types, Pause toggle showing a banner, toasts ("Sent to Jira · SEPH-AEO-1042").

**Demo mode:** a "Guided demo" button that walks Flows A–E with step tooltips. This is what we show to Satish and the Sephora team.

**Acceptance checklist:**
- [ ] All 13 screens built with real layouts, not lorem ipsum
- [ ] 7 personas switchable; each lands on its home screen
- [ ] Flows A–E clickable end to end
- [ ] Every agent claim shows evidence with source + date
- [ ] Tier badges and the `✦ Agent` tag used consistently
- [ ] Loading, empty, error and stale states on the queue, approvals and issues lists
- [ ] Approvals, My Tasks and Issue detail usable at 390px
- [ ] Integrations page shows the real gaps (US, Oncrawl, AI Agent Insights, service account)

**Suggested effort:** 1 designer + 2 front-end devs, ~3 weeks (week 1: design system + S01–S04; week 2: S05–S10; week 3: S11–S13, flows, guided demo, polish).

---

## 10. Open questions for Sephora

1. Who owns the region × issue type → team map? (Needed for S12 Ownership Map.)
2. Is the US market in a separate BrightEdge organisation?
3. Which Jira projects and email lists should the agents use per region?
4. Which actions may run on their own in phase 1 (tickets and email only?)
5. Is a service account available for the BrightEdge MCP, instead of a personal login?
6. Brand rules: may brand partners see their own scorecards directly?
