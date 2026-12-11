// Agents, runs, integrations, ownership, guardrails (Agent Studio · S12)

export type AgentStatus = 'running' | 'idle' | 'paused' | 'error';

export interface Agent {
  id: string;
  name: string;
  kind: 'orchestrator' | 'hub' | 'skill';
  scope: string;
  status: AgentStatus;
  lastRun: string;
  nextRun: string;
  signalsRead: number;
  actionsTaken: number;
  errorRate: number; // % last 7 runs
  description: string;
}

export const AGENTS: Agent[] = [
  { id: 'global', name: 'Global orchestrator', kind: 'orchestrator', scope: '30 markets', status: 'idle', lastRun: 'Mon 06:05 GST', nextRun: 'Mon 15 Dec 06:00', signalsRead: 1284, actionsTaken: 64, errorRate: 0, description: 'Weekly plan · merges same issue across markets → one global ticket · ranks by GA revenue · caps team load' },
  { id: 'eu', name: 'EU hub agent', kind: 'hub', scope: '16 markets · FR, UK, DE, IT, ES, PL +10', status: 'idle', lastRun: 'Mon 06:01', nextRun: 'Mon 06:00', signalsRead: 642, actionsTaken: 31, errorRate: 0, description: 'Runs the 5-skill pipeline over 16 BrightEdge accounts' },
  { id: 'sea', name: 'SEA hub agent', kind: 'hub', scope: '6 markets · AU, NZ, SG, MY, TH, PH', status: 'idle', lastRun: 'Mon 06:02', nextRun: 'Mon 06:00', signalsRead: 214, actionsTaken: 11, errorRate: 4, description: 'Runs the 5-skill pipeline over 6 BrightEdge accounts' },
  { id: 'me', name: 'ME hub agent', kind: 'hub', scope: '6 markets on sephora.me · UAE, KSA, QA, KW, BH, OM', status: 'running', lastRun: 'Mon 06:02', nextRun: 'Mon 06:00', signalsRead: 251, actionsTaken: 14, errorRate: 0, description: 'Shared domain; splits data by locale path (ae-en, sa-ar…)' },
  { id: 'latam', name: 'LATAM hub agent', kind: 'hub', scope: '2 markets · BR, MX', status: 'error', lastRun: 'Mon 06:03 (failed)', nextRun: 'Mon 06:00', signalsRead: 38, actionsTaken: 2, errorRate: 57, description: 'Runs the 5-skill pipeline over 2 BrightEdge accounts' },
];

export const SKILLS = [
  { id: 'sense', n: 1, name: 'Sense', desc: 'Pull BrightEdge per account: AI citations, recs, GSC, GA', tools: ['ai_brand_presence', 'aeo_recommendations', 'seo_recommendations', 'gsc_performance', 'ga_revenue'] },
  { id: 'diagnose', n: 2, name: 'Diagnose', desc: 'Root cause: page, PIM attribute, feed or template', tools: ['site_audit', 'pim_lookup', 'feed_diagnostics'] },
  { id: 'plan', n: 3, name: 'Plan', desc: 'Rank by revenue, dedupe across markets, fit team capacity', tools: ['global_id_map', 'capacity_table'] },
  { id: 'assign', n: 4, name: 'Assign', desc: 'Owner map → Jira ticket + email digest', tools: ['jira.create_issue', 'email.send_digest'] },
  { id: 'verify', n: 5, name: 'Verify', desc: 'Log event, measure lift, feed next week’s plan', tools: ['brightedge.create_event', 'lift_model'] },
];

export interface RunStep { skill: string; tool: string; result: string; ms: number; ok: boolean }
export interface Run { id: string; agentId: string; started: string; duration: string; tokens: string; status: 'ok' | 'partial' | 'failed'; steps: RunStep[]; errors: string[] }

export const RUNS: Run[] = [
  {
    id: 'run-5021', agentId: 'latam', started: 'Mon 8 Dec 06:00', duration: '3m 12s', tokens: '182K', status: 'failed',
    steps: [
      { skill: 'Sense', tool: 'ai_brand_presence(334595)', result: 'Error: AI Agent Insights not enabled for account', ms: 840, ok: false },
      { skill: 'Sense', tool: 'ai_brand_presence(334596)', result: 'Error: AI Agent Insights not enabled for account', ms: 790, ok: false },
      { skill: 'Sense', tool: 'seo_recommendations(334595)', result: '412 recs', ms: 2210, ok: true },
      { skill: 'Sense', tool: 'gsc_performance(334595)', result: 'HTTP 429 rate limited (retry 3/3)', ms: 9020, ok: false },
      { skill: 'Diagnose', tool: 'pim_lookup(br)', result: '1,300 SKUs shade_hex empty', ms: 1840, ok: true },
      { skill: 'Plan', tool: 'capacity_table', result: 'skipped: incomplete signals', ms: 12, ok: false },
    ],
    errors: ['AI Agent Insights not enabled for account 334595', 'AI Agent Insights not enabled for account 334596', 'GSC HTTP 429 rate limited'],
  },
  {
    id: 'run-5020', agentId: 'me', started: 'Mon 8 Dec 06:00', duration: '4m 48s', tokens: '311K', status: 'ok',
    steps: [
      { skill: 'Sense', tool: 'ai_brand_presence(334597..334604)', result: '251 signals across 6 locales', ms: 48200, ok: true },
      { skill: 'Diagnose', tool: 'pim_lookup(sa-ar)', result: 'ingredients_ar empty on 38 PDPs', ms: 3100, ok: true },
      { skill: 'Plan', tool: 'capacity_table', result: '9 items fit ME capacity', ms: 40, ok: true },
      { skill: 'Assign', tool: 'jira.create_issue', result: '3 tickets (auto tier)', ms: 1900, ok: true },
      { skill: 'Assign', tool: 'email.send_digest', result: 'ME hub digest → 6 recipients', ms: 600, ok: true },
      { skill: 'Verify', tool: 'brightedge.create_event', result: '2 events logged', ms: 800, ok: true },
    ],
    errors: [],
  },
  {
    id: 'run-5019', agentId: 'eu', started: 'Mon 8 Dec 06:00', duration: '11m 02s', tokens: '1.21M', status: 'partial',
    steps: [
      { skill: 'Sense', tool: 'ai_brand_presence(16 accounts)', result: '642 signals', ms: 302000, ok: true },
      { skill: 'Sense', tool: 'site_audit(320817)', result: 'HTTP 403 on 4 templates (crawler blocked)', ms: 12000, ok: false },
      { skill: 'Diagnose', tool: 'pim_lookup(fr)', result: '38 root causes', ms: 22000, ok: true },
      { skill: 'Plan', tool: 'global_id_map', result: '3 cross-market merges', ms: 900, ok: true },
      { skill: 'Assign', tool: 'jira.create_issue', result: '22 tickets', ms: 8000, ok: true },
      { skill: 'Verify', tool: 'lift_model', result: '11 fixes measured', ms: 4200, ok: true },
    ],
    errors: ['Site audit blocked by HTTP 403 (see GLB-403)'],
  },
  {
    id: 'run-5018', agentId: 'global', started: 'Mon 8 Dec 06:04', duration: '1m 40s', tokens: '204K', status: 'ok',
    steps: [
      { skill: 'Plan', tool: 'merge_cross_market', result: '3 global merges (403, schema, LCP)', ms: 21000, ok: true },
      { skill: 'Plan', tool: 'rank_by_revenue', result: '142 open fixes ranked · top 10 per team', ms: 3000, ok: true },
      { skill: 'Assign', tool: 'jira.create_issue', result: '41 tickets', ms: 18000, ok: true },
      { skill: 'Assign', tool: 'email.send_digest', result: '18 digests sent', ms: 4000, ok: true },
    ],
    errors: [],
  },
];

// LATAM error spike (last 7 runs) for the run-log chart
export const ERROR_SERIES = [
  { run: 'W44', EU: 0, SEA: 0, ME: 0, LATAM: 0 },
  { run: 'W45', EU: 1, SEA: 0, ME: 0, LATAM: 0 },
  { run: 'W46', EU: 0, SEA: 1, ME: 0, LATAM: 1 },
  { run: 'W47', EU: 0, SEA: 0, ME: 0, LATAM: 0 },
  { run: 'W48', EU: 1, SEA: 0, ME: 0, LATAM: 2 },
  { run: 'W49', EU: 1, SEA: 0, ME: 0, LATAM: 4 },
  { run: 'W50', EU: 1, SEA: 0, ME: 0, LATAM: 6 },
];

export const ACTIVITY = [
  { t: '06:00', text: 'Weekly run started for 30 accounts', who: 'Global orchestrator' },
  { t: '06:02', text: 'EU hub: 214 signals read from FR, UK, DE', who: 'EU hub' },
  { t: '06:02', text: 'ME hub: 251 signals read across 6 locales', who: 'ME hub' },
  { t: '06:03', text: 'LATAM hub: run failed (AI Agent Insights not enabled)', who: 'LATAM hub', error: true },
  { t: '06:05', text: 'Planner: 3 global merges (403, schema, LCP)', who: 'Global orchestrator' },
  { t: '06:07', text: 'Assign: 41 Jira tickets created', who: 'Assign skill' },
  { t: '06:08', text: 'Email digest sent to 18 owners', who: 'Assign skill' },
  { t: '06:10', text: 'Verify: 11 fixes measured, +€22K lift this week', who: 'Verify skill' },
];

export type IntegrationState = 'connected' | 'partial' | 'not_connected';
export const INTEGRATIONS: { name: string; state: IntegrationState; detail: string; kind: string }[] = [
  { name: 'BrightEdge MCP', state: 'partial', kind: 'Data', detail: '30 market accounts ✓ · US (sephora.com) ✗ not in this login' },
  { name: 'BrightEdge service account', state: 'not_connected', kind: 'Auth', detail: 'Connector runs as a personal login. Agents need a service account.' },
  { name: 'AI Agent Insights', state: 'not_connected', kind: 'Data', detail: 'Not enabled for BR (334595) and MX (334596)' },
  { name: 'Google Analytics (via BrightEdge)', state: 'connected', kind: 'Data', detail: 'Revenue by page, 30 accounts' },
  { name: 'Google Search Console', state: 'connected', kind: 'Data', detail: 'Clicks & impressions, 30 accounts' },
  { name: 'Oncrawl', state: 'not_connected', kind: 'Data', detail: 'Not enabled: log-file and crawl data unavailable' },
  { name: 'Jira', state: 'connected', kind: 'Action', detail: 'Project SEPH-AEO · label aeo-agent' },
  { name: 'Email (digest)', state: 'connected', kind: 'Action', detail: '18 recipients · Mondays 06:08 GST' },
  { name: 'Productsup', state: 'partial', kind: 'Action', detail: 'Read ✓ · write needs approval gate' },
  { name: 'PIM (Akeneo)', state: 'partial', kind: 'Action', detail: 'Read ✓ · write needs approval gate' },
  { name: 'BrightEdge crawler access', state: 'not_connected', kind: 'Access', detail: 'HTTP 403 on core pages: needs allowlisting' },
];

export const ISSUE_TYPES = ['Technical', 'Content', 'AEO', 'Feed', 'Attribute'] as const;

export const OWNERSHIP: Record<string, Record<string, { team: string; owner: string; jira: string }>> = {
  EU: { Technical: { team: 'Platform', owner: 'Marco Rossi', jira: 'WEB' }, Content: { team: 'Content FR/EU', owner: 'Léa Martin', jira: 'CNT-EU' }, AEO: { team: 'SEO EU', owner: 'Camille Laurent', jira: 'SEO-EU' }, Feed: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' }, Attribute: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' } },
  SEA: { Technical: { team: 'Platform', owner: 'Marco Rossi', jira: 'WEB' }, Content: { team: 'Content SEA', owner: 'Mei Tan', jira: 'CNT-SEA' }, AEO: { team: 'SEO SEA', owner: 'Priya Nair', jira: 'SEO-SEA' }, Feed: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' }, Attribute: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' } },
  ME: { Technical: { team: 'Platform ME', owner: 'Karim Saleh', jira: 'WEB-ME' }, Content: { team: 'Content ME', owner: 'Noor Al-Amin', jira: 'CNT-ME' }, AEO: { team: 'SEO ME', owner: 'Omar Haddad', jira: 'SEO-ME' }, Feed: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' }, Attribute: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' } },
  LATAM: { Technical: { team: 'Platform', owner: 'Marco Rossi', jira: 'WEB' }, Content: { team: 'Content LATAM', owner: 'Ana Souza', jira: 'CNT-LA' }, AEO: { team: 'SEO LATAM', owner: 'Lucía Ortega', jira: 'SEO-LA' }, Feed: { team: 'PIM/Feed', owner: '— unassigned —', jira: '?' }, Attribute: { team: 'PIM/Feed', owner: 'Daniel Kim', jira: 'PIM' } },
};

export const AUTONOMY_DEFAULT: { action: string; tier: 'auto' | 'approval' | 'human' }[] = [
  { action: 'Create Jira ticket', tier: 'auto' },
  { action: 'Send email digest', tier: 'auto' },
  { action: 'Log BrightEdge event marker', tier: 'auto' },
  { action: 'CMS copy change', tier: 'approval' },
  { action: 'PIM attribute write', tier: 'approval' },
  { action: 'Product feed write', tier: 'approval' },
  { action: 'Schema / JSON-LD change', tier: 'approval' },
  { action: 'Template / WAF / redirect change', tier: 'human' },
  { action: 'Health or efficacy claim', tier: 'human' },
];

export const CLAIMS_RULES = [
  { region: 'EU (FR rules)', blocked: ['cliniquement prouvé', 'clinically proven', 'guérit', 'anti-âge garanti'] },
  { region: 'GCC', blocked: ['halal certified (unless verified)', 'whitening', 'clinically proven'] },
  { region: 'SG (HSA)', blocked: ['dermatologist recommended', 'cures acne'] },
  { region: 'BR (ANVISA)', blocked: ['cura', 'clinicamente comprovado'] },
];
