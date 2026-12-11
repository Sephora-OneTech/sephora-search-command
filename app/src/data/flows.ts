import type { PersonaId } from './personas';
import type { HubId } from './markets';
import type { FlowId } from '../state/store';

export interface FlowStep {
  title: string;
  body: string;
  screen: string; // S-id
  route: string;
  persona?: PersonaId;
  scope?: { hub?: HubId; market?: string } | 'global';
  openIssue?: string | null;
  target?: string; // CSS selector to highlight
}

export interface Flow {
  id: FlowId;
  name: string;
  who: string;
  personas: PersonaId[];
  duration: string;
  outcome: string;
  steps: FlowStep[];
}

export const FLOWS: Flow[] = [
  {
    id: 'A', name: 'Monday morning triage', who: 'Regional manager (P2)', personas: ['P2'], duration: '~3 min',
    outcome: 'Top ME item reassigned to PIM and sent to Jira as SEPH-AEO-1042',
    steps: [
      { screen: 'S13', title: 'Email digest arrives', body: '“ME hub: 9 items planned, €210K at stake”. Omar clicks Review in app.', route: '/mock/email-digest', persona: 'P2', openIssue: null, target: '[data-demo="review-in-app"]' },
      { screen: 'S03', title: 'Action Queue, filtered to ME', body: 'The agent’s weekly plan, sized to each team’s capacity. The top card is ranked by € at stake.', route: '/queue', persona: 'P2', scope: { hub: 'ME' }, openIssue: null, target: '[data-issue="ISS-1042"]' },
      { screen: 'S04', title: 'Open the top card', body: 'KSA Arabic PDPs miss the ingredient attribute and are not cited for 14 prompts. Evidence and probable cause sit one click away.', route: '/queue', persona: 'P2', scope: { hub: 'ME' }, openIssue: 'ISS-1042', target: '[data-demo="reassign"]' },
      { screen: 'S04', title: 'Reassign Content → PIM, then approve', body: 'The root cause is a PIM attribute, so Omar reassigns to PIM/Feed and clicks Approve & send to Jira.', route: '/queue', persona: 'P2', scope: { hub: 'ME' }, openIssue: 'ISS-1042', target: '[data-demo="approve-btn"]' },
      { screen: 'S03', title: 'Card moves to “In Jira”', body: 'Ticket SEPH-AEO-1042 is created with evidence, fix and acceptance criteria. The timeline records who approved.', route: '/queue', persona: 'P2', scope: { hub: 'ME' }, openIssue: null, target: '[data-issue="ISS-1042"]' },
    ],
  },
  {
    id: 'B', name: 'Content editor fixes a PDP', who: 'Content editor (P3)', personas: ['P3'], duration: '~2 min',
    outcome: 'Risky claim rewritten, guardrail ✅, status “Ready to publish”',
    steps: [
      { screen: 'S13', title: 'Arrives from the Jira link', body: 'SEPH-AEO-0998 links back to the app.', route: '/mock/jira-ticket', persona: 'P3', openIssue: null, target: '[data-demo="open-in-app"]' },
      { screen: 'S11', title: 'My Tasks', body: 'A simple personal list with due date, € and type.', route: '/my-tasks', persona: 'P3', openIssue: null, target: '[data-issue="ISS-2001"]' },
      { screen: 'S04', title: 'Task opens in editor mode', body: 'The diff editor is the main area; evidence is collapsed. The guardrail flags “Cliniquement prouvé” ⚠️.', route: '/my-tasks', persona: 'P3', openIssue: 'ISS-2001', target: '[data-demo="guardrail"]' },
      { screen: 'S04', title: 'Rewrite the line', body: 'Léa edits the sentence (e.g. “Hydrate visiblement les lèvres.”). The check turns ✅ as she types.', route: '/my-tasks', persona: 'P3', openIssue: 'ISS-2001', target: '[data-demo="editor"]' },
      { screen: 'S04', title: 'Approve → Ready to publish', body: 'Status and timeline update.', route: '/my-tasks', persona: 'P3', openIssue: 'ISS-2001', target: '[data-demo="editor-approve"]' },
    ],
  },
  {
    id: 'C', name: 'Global issue rolled up', who: 'Global head (P1) → Platform engineer (P5)', personas: ['P1', 'P5'], duration: '~2 min',
    outcome: 'One Jira epic instead of 12 tickets; P5 sees rollout matrix and suspected release',
    steps: [
      { screen: 'S01', title: 'Command Center flags it', body: '“HTTP 403 on core templates · 12 markets · €640K · 🔒”.', route: '/command-center', persona: 'P1', scope: 'global', openIssue: null, target: '[data-demo="top-issue-GLB-403"]' },
      { screen: 'S06', title: 'Open in Global Issues', body: 'The planner merged 12 market findings into one issue.', route: '/global-issues', persona: 'P1', scope: 'global', openIssue: 'GLB-403', target: '[data-demo="create-epic"]' },
      { screen: 'S06', title: 'Switch persona to P5', body: 'Marco sees the epic, the market × status rollout matrix and the suspected release 24.49.', route: '/global-issues', persona: 'P5', scope: 'global', openIssue: null, target: '[data-demo="rollout-matrix"]' },
    ],
  },
  {
    id: 'D', name: 'Proving ROI', who: 'Global head (P1)', personas: ['P1'], duration: '~1 min',
    outcome: '+€186K attributed lift (medium confidence) exported for the QBR',
    steps: [
      { screen: 'S10', title: 'Impact Tracker · last 30 days', body: 'Recommended → Approved → Shipped → Measured → Positive lift.', route: '/impact', persona: 'P1', scope: 'global', openIssue: null, target: '[data-demo="impact-filter"]' },
      { screen: 'S10', title: 'Read the headline', body: '+€186K attributed lift (medium confidence), with before/after per fix.', route: '/impact', persona: 'P1', scope: 'global', openIssue: null, target: '[data-demo="impact-headline"]' },
      { screen: 'S10', title: 'Export for QBR', body: 'PDF with funnel, lift by type and the shipped-fixes table.', route: '/impact', persona: 'P1', scope: 'global', openIssue: null, target: '[data-demo="impact-export"]' },
    ],
  },
  {
    id: 'E', name: 'Admin pauses an agent', who: 'Agent ops admin (P7)', personas: ['P7'], duration: '~1 min',
    outcome: 'LATAM agent paused; banner on all LATAM screens',
    steps: [
      { screen: 'S12', title: 'Run Log shows an error spike', body: 'LATAM: 6 errors in W50, “AI Agent Insights not enabled for account”.', route: '/studio/runs', persona: 'P7', scope: 'global', openIssue: null, target: '[data-demo="error-chart"]' },
      { screen: 'S12', title: 'Pause the LATAM hub agent', body: 'Flip the Pause toggle on the LATAM card.', route: '/studio/agents', persona: 'P7', scope: 'global', openIssue: null, target: '[data-demo="pause-latam"]' },
      { screen: 'S03', title: 'Banner on LATAM screens', body: '“LATAM agent paused by Admin” appears across the app.', route: '/queue', persona: 'P7', scope: { hub: 'LATAM' }, openIssue: null },
    ],
  },
];
