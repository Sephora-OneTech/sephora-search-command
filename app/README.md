# Search Command: Sephora AEO agent platform (clickable mock)

A static mock of the UX spec (`../Sephora AEO Agent Platform UX Spec.md`). It is built on Meta's **Astryx** design system (`@astryxdesign/core` 0.7.22, `theme-neutral`) and restyled with a Sephora black-and-white editorial theme: a Fraunces serif for display text, Inter for the UI, a warm canvas background and one red accent for € at stake.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/ (relative paths, HashRouter: host anywhere)
```

## What's inside
- **13 screens (S01–S13)**: Command Center, Market, Action Queue (kanban + drag), Issue Detail (drawer or full page, editor mode), Approvals (J/K/A/E/R), Global Issues (rollout matrix), AI Visibility, Cross-Market Wins, Brand Scorecards, Impact Tracker, My Tasks, Agent Studio (5 tabs), Email digest and Jira mocks.
- **7 personas**: switch from the top bar or `/personas`. Each lands on its own home screen and scope.
- **User flows A–E**: `/flows` shows the weekly loop, each flow as a step lane, and a persona × screen map. **Guided demo** (top bar) walks each flow: it switches persona, scope and route, and highlights the next click.
- **Live behaviour (client-side)**: persona and market switching, kanban drag, approve, reassign, snooze and reject (with reason), a guardrail check that updates as you type, creating a global epic, pausing an agent (shows a banner), toasts.
- **States**: the Data / Loading / Empty / Error / Stale preview switch on Queue, Approvals and Global Issues.

## Code map
```
src/data/       markets (30 + US), personas, issues, ops (agents/runs/integrations), insights, flows
src/state/      store.tsx: persona, scope, issue mutations, paused agents, demo
src/components/ AppFrame (AppShell/SideNav/TopNav), IssueDetail, IssueDrawer, GuidedDemo, ui.tsx kit
src/pages/      one file per screen
src/index.css   Sephora theme: overrides on Astryx tokens + layout classes
```

Data points from the 11 Dec BrightEdge probe (FR, UK, UAE/KSA…) carry a "sample data" label. The other markets use generated values.

## Sign-in and landing
- Open http://localhost:5180 → `/login`. Use **Continue with Okta SSO** or any email + password (4+ chars). Typing a persona's email (e.g. `lea.martin@sephora.example`) signs in as that persona; otherwise the persona picked below the form is used.
- After sign-in you land on `/dashboard`. Sign out from the persona menu (top right).
- Brand icons: `src/components/BrandIcon.tsx` + `public/icons/*.svg` (from dashboardicons.com).
- Design system: `src/index.css` (taste-skill: Chivo, neutral ground, Sephora red accent, no violet).
