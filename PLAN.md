# Search Command: build plan

Clickable mock of the Sephora AEO agent platform (see `Sephora AEO Agent Platform UX Spec.md`), built on Meta's **Astryx** design system (`@astryxdesign/core`) and themed for Sephora.

## Stack
- Vite + React 19 + TypeScript (static SPA, no backend)
- `@astryxdesign/core` components (AppShell, SideNav, TopNav, Card, Table, Badge, Drawer, Tabs, Toast, Banner, Selector, Switch, ProgressBar…)
- Custom "Sephora" theme via CSS variable overrides on the Astryx tokens: ink black, paper white, warm canvas, one red accent (#C8102E), serif display headings and Figtree/Inter for the UI
- Recharts for charts; static JSON-like data in `src/data/`
- Text wordmark "Search Command" (no Sephora logo; see spec §7)

## Phases
1. **Foundation**: scaffold, Astryx install, Sephora theme tokens, app shell (left nav, market switcher, persona switcher, breadcrumb), router, global state (persona, market scope, issue statuses, paused agents, toasts)
2. **Mock data**: 30 markets plus greyed-out US, 7 personas, about 25 issues with evidence, root causes, diffs and timelines, agents and runs, brands, wins, impact data. Seeded with the real 11 Dec probe numbers, labelled "sample data"
3. **Screens S01–S13**: Command Center, Market, Action Queue (kanban), Issue Detail drawer, Approvals, Global Issues, AI Visibility, Cross-Market Wins, Brand Scorecards, Impact Tracker, My Tasks, Agent Studio, Email digest and Jira mocks
4. **User flows A–E**: wired as clickable paths, plus a **Guided demo** panel that walks each flow step by step (navigates, switches persona, highlights the next click)
5. **Flow map screen** (`/flows`): persona × screen journey map so the user flows are visible in the UI itself
6. **Polish**: tier badges, `✦ Agent` tags, confidence meter, loading, empty, error and stale states, and a 390px layout for Approvals, My Tasks and Issue

## Personas (from spec §3)
P1 Global Head of Search & AEO · P2 Regional Manager (ME) · P3 Content Editor (FR) · P4 PIM Specialist · P5 Platform Engineer · P6 Brand Partnerships · P7 Agent Ops Admin

## Status (11 Dec 2026)
- [x] Phase 1 Foundation: Astryx + Sephora theme, shell, store
- [x] Phase 2 Mock data seeded from the 11 Dec probe
- [x] Phase 3 Screens S01–S13
- [x] Phase 4 Flows A–E + guided demo (A, B, C, E clicked through end to end; D steps verified by route)
- [x] Phase 5 `/flows` journey map + `/personas`
- [~] Phase 6 Polish: states on Queue/Approvals/Global Issues and 390px Approvals done; next: deploy link, code-split bundle (1.2 MB), deeper Astryx-purity pass (custom CSS/divs → Astryx layout primitives)

## Phase 7 — Redesign, login, dashboard, real icons (11 Dec 2026) ✅
- [x] dashboard-icons MCP added (`claude mcp add --transport http dashboard-icons …`); 18 real full-colour SVGs in `app/public/icons/` (Jira, GA, GSC, ChatGPT, Perplexity, Gemini, Claude, Copilot, Google, Gmail, Okta, …). `components/BrandIcon.tsx` renders them; services with no published icon (BrightEdge, Akeneo, Productsup, Oncrawl) get a lettered ink tile.
- [x] taste-skill (`design-taste-frontend`) installed and applied: dealt type Chivo + Chivo Mono, neutral off-white ground, one accent (Sephora red), soft radius 8/12/20, **violet removed**, ink side rail, one card recipe, 2px card lift / 1px button step / .985 press, page-title entrance once, sentence-case labels (no tracked caps), nothing under 12px.
- [x] `/login`: Okta SSO + email form (labelled fields, errors under fields, status line), demo persona picker, product preview in an app frame. Auth gate on every route; session kept in sessionStorage; Sign out in the persona menu.
- [x] `/dashboard`: new landing after sign-in. Greeting, 4 KPIs, AI share trend, share by engine (real icons), top fixes, pipeline, hub health, agent health, all integrations. Scoped by the market switcher.
- [x] All pages re-skinned through the shared CSS; icons wired into AI Visibility, Market page, Studio integrations, evidence cards, Jira and email mocks. Drawer now closes on navigation.
- Checks: `tsc -b` clean · `vite build` OK · `astryx doctor` 26/0/0 · Playwright: login validation, P3 email sign-in, Flow B→C guided demo, 390px login, no console errors.
