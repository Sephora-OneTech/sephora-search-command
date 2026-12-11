import type { HubId } from './markets';

export type PersonaId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7';

export interface Persona {
  id: PersonaId;
  name: string;
  role: string;
  short: string;
  homeRoute: string;
  homeLabel: string;
  scopeHub?: HubId;
  scopeMarket?: string;
  goal: string;
  pain: string;
  actions: string[];
  timeInTool: string;
  team?: string;
  taskFilter?: string;
}

export const PERSONAS: Persona[] = [
  {
    id: 'P1', name: 'Isabelle Moreau', role: 'Global Head of Search & AEO', short: 'Global Head',
    homeRoute: '/command-center', homeLabel: 'Command Center',
    goal: 'Know where Sephora stands in search and AI answers across 30 markets; prove ROI; unblock global issues.',
    pain: '30 separate BrightEdge accounts; no single global picture; can’t tie SEO to revenue.',
    actions: ['Review global issues', 'Approve global tickets', 'Read the weekly digest', 'Check the impact tracker'],
    timeInTool: '15 min / week + email digest',
  },
  {
    id: 'P2', name: 'Omar Haddad', role: 'Regional SEO & E-com Manager · Middle East', short: 'Regional Manager',
    homeRoute: '/queue', homeLabel: 'Action Queue', scopeHub: 'ME',
    goal: 'Hit the region’s traffic and revenue targets; keep the local teams busy on the right things.',
    pain: 'Too many BrightEdge alerts, no prioritisation, chasing owners manually.',
    actions: ['Triage the weekly plan', 'Reassign or snooze', 'Approve content changes', 'Compare markets'],
    timeInTool: '30 min daily',
  },
  {
    id: 'P3', name: 'Léa Martin', role: 'Content & Merchandising Editor · sephora.fr', short: 'Content Editor',
    homeRoute: '/my-tasks', homeLabel: 'My Tasks', scopeHub: 'EU', scopeMarket: 'fr', team: 'Content',
    goal: 'Ship good PDP and category content quickly.',
    pain: 'Briefs arrive without evidence; legal claims rules are hard to remember.',
    actions: ['Open a task', 'Compare AI draft vs live page', 'Edit', 'Approve'],
    timeInTool: '5 min per task',
  },
  {
    id: 'P4', name: 'Daniel Kim', role: 'PIM / Product Feed Specialist', short: 'PIM Specialist',
    homeRoute: '/my-tasks', homeLabel: 'My Tasks · Attribute gaps', team: 'PIM/Feed', taskFilter: 'Attribute',
    goal: 'Complete and correct product attributes across markets and feeds (Productsup, Google, OpenAI).',
    pain: 'No view of which missing attributes actually cost AI citations.',
    actions: ['See attribute gaps by € impact', 'Bulk-approve attribute fixes'],
    timeInTool: '20 min, 3× per week',
  },
  {
    id: 'P5', name: 'Marco Rossi', role: 'Platform / Web Engineer', short: 'Platform Engineer',
    homeRoute: '/global-issues', homeLabel: 'Global Issues · Technical', team: 'Platform',
    goal: 'Fix template and technical problems once, globally.',
    pain: 'Gets the same bug as 12 separate tickets from 12 markets.',
    actions: ['Open the Jira epic', 'See the market rollout matrix', 'Find the release that caused it'],
    timeInTool: '10 min per epic',
  },
  {
    id: 'P6', name: 'Sofia Alvarez', role: 'Brand Partnerships Manager', short: 'Brand Partnerships',
    homeRoute: '/brands', homeLabel: 'Brand Scorecards',
    goal: 'Hold data-backed joint business planning with brands (Charlotte Tilbury, Fenty, Rhode…).',
    pain: 'Brand reviews rely on anecdote; no AI visibility data per brand.',
    actions: ['Export a brand scorecard', 'Request assets from the brand'],
    timeInTool: 'Before each JBP',
  },
  {
    id: 'P7', name: 'Aiden Clarke', role: 'Agent Ops Admin · Digital Ops', short: 'Agent Ops Admin',
    homeRoute: '/studio/agents', homeLabel: 'Agent Studio',
    goal: 'Keep the agents healthy, safe and correctly configured.',
    pain: 'Agents are a black box without logs, tiers or guardrails.',
    actions: ['Set schedules and autonomy tiers', 'Edit ownership map', 'Read run logs', 'Pause an agent'],
    timeInTool: 'Daily check, 10 min',
  },
];

export const personaById = (id: PersonaId) => PERSONAS.find(p => p.id === id)!;

export const TEAMS = ['SEO', 'Content', 'PIM/Feed', 'Platform', 'Legal'] as const;
export type Team = (typeof TEAMS)[number];

// weekly capacity per team (calm-by-default cap)
export const CAPACITY: Record<Team, number> = { SEO: 8, Content: 10, 'PIM/Feed': 6, Platform: 4, Legal: 3 };
