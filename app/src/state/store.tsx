import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useToast } from '@astryxdesign/core/Toast';
import { ALL_ISSUES, type Issue, type Status, type TimelineEvent } from '../data/issues';
import { PERSONAS, personaById, type PersonaId, type Team } from '../data/personas';
import type { HubId } from '../data/markets';

export interface Scope { hub?: HubId; market?: string }

export interface DemoState { flow: FlowId; step: number }
export type FlowId = 'A' | 'B' | 'C' | 'D' | 'E';

interface Store {
  personaId: PersonaId;
  persona: ReturnType<typeof personaById>;
  setPersona: (id: PersonaId) => void;
  authed: boolean;
  signIn: (id: PersonaId) => void;
  signOut: () => void;
  scope: Scope;
  setScope: (s: Scope) => void;
  issues: Record<string, Issue>;
  issueList: Issue[];
  getIssue: (id: string) => Issue | undefined;
  moveIssue: (id: string, status: Status) => void;
  approve: (id: string, opts?: { edited?: string }) => void;
  reassign: (id: string, team: Team) => void;
  snooze: (id: string) => void;
  reject: (id: string, reason: string) => void;
  editorApprove: (id: string, text: string) => void;
  createEpic: (id: string) => void;
  pausedAgents: Record<string, boolean>;
  togglePause: (agentId: string) => void;
  drawerIssue: string | null;
  openIssue: (id: string | null) => void;
  demo: DemoState | null;
  setDemo: (d: DemoState | null) => void;
  flash: string | null;
  notify: (msg: string, type?: 'info' | 'error') => void;
}

const Ctx = createContext<Store | null>(null);

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

function stamp() {
  const d = new Date();
  return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function markTimeline(tl: TimelineEvent[], label: string, who: string, at = stamp()): TimelineEvent[] {
  return tl.map(e => (e.label === label ? { ...e, state: 'new', who, at } : e));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const showToast = useToast();
  const saved = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('sc.persona')) as PersonaId | null;
  const [personaId, setPersonaId] = useState<PersonaId>(saved ?? 'P1');
  const [authed, setAuthed] = useState<boolean>(!!saved);
  const [scope, setScope] = useState<Scope>(() => {
    const p = PERSONAS.find(x => x.id === (saved ?? 'P1'))!;
    return { hub: p.scopeHub, market: p.id === 'P3' ? p.scopeMarket : undefined };
  });
  const [issues, setIssues] = useState<Record<string, Issue>>(() => Object.fromEntries(ALL_ISSUES.map(i => [i.id, clone(i)])));
  const [pausedAgents, setPaused] = useState<Record<string, boolean>>({});
  const [drawerIssue, setDrawerIssue] = useState<string | null>(null);
  const [demo, setDemo] = useState<DemoState | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const persona = personaById(personaId);

  const notify = useCallback((msg: string, type: 'info' | 'error' = 'info') => {
    showToast({ body: msg, type });
  }, [showToast]);

  const patch = useCallback((id: string, fn: (i: Issue) => Issue) => {
    setIssues(prev => (prev[id] ? { ...prev, [id]: fn(prev[id]) } : prev));
    setFlash(id);
    window.setTimeout(() => setFlash(f => (f === id ? null : f)), 1500);
  }, []);

  const setPersona = useCallback((id: PersonaId) => {
    const p = PERSONAS.find(x => x.id === id)!;
    setPersonaId(id);
    setScope({ hub: p.scopeHub, market: p.id === 'P3' ? p.scopeMarket : undefined });
    if (sessionStorage.getItem('sc.persona')) sessionStorage.setItem('sc.persona', id);
  }, []);

  const signIn = useCallback((id: PersonaId) => {
    sessionStorage.setItem('sc.persona', id);
    setPersona(id);
    setAuthed(true);
  }, [setPersona]);

  const signOut = useCallback(() => {
    sessionStorage.removeItem('sc.persona');
    setAuthed(false);
    setDemo(null);
    setDrawerIssue(null);
  }, []);

  const moveIssue = useCallback((id: string, status: Status) => {
    patch(id, i => ({ ...i, status }));
  }, [patch]);

  const approve = useCallback((id: string, opts?: { edited?: string }) => {
    const num = id.replace(/\D/g, '');
    const key = `SEPH-AEO-${num.length >= 4 ? num : '1' + num.padStart(3, '0')}`;
    const who = personaById(personaId).name;
    patch(id, i => {
      let tl = markTimeline(i.timeline, 'Approved', who);
      tl = markTimeline(tl, 'Jira ticket', i.jiraKey ?? key);
      return {
        ...i,
        status: 'in_jira',
        jiraKey: i.jiraKey ?? key,
        fix: opts?.edited ? { ...i.fix, proposed: opts.edited } : i.fix,
        timeline: tl,
      };
    });
    const k = issues[id]?.jiraKey ?? key;
    notify(`Sent to Jira · ${k}`);
  }, [patch, personaId, issues, notify]);

  const reassign = useCallback((id: string, team: Team) => {
    patch(id, i => ({ ...i, team }));
    notify(`Reassigned to ${team}`);
  }, [patch, notify]);

  const snooze = useCallback((id: string) => {
    patch(id, i => ({ ...i, status: 'snoozed' }));
    notify('Snoozed until next Monday’s plan');
  }, [patch, notify]);

  const reject = useCallback((id: string, reason: string) => {
    patch(id, i => ({ ...i, status: 'rejected' }));
    notify(`Rejected · “${reason}” sent to agent learning`);
  }, [patch, notify]);

  const editorApprove = useCallback((id: string, text: string) => {
    const who = personaById(personaId).name;
    patch(id, i => ({
      ...i,
      status: 'ready',
      fix: { ...i.fix, proposed: text },
      guardrail: { status: 'ok', notes: ['Checked live as the editor typed'] },
      timeline: [...i.timeline.filter(e => e.state !== 'pending'), { label: 'Edited & approved · Ready to publish', who, at: stamp(), state: 'new' }, ...i.timeline.filter(e => e.state === 'pending' && e.label !== 'Approved' && e.label !== 'Jira ticket')],
    }));
    notify('Approved · Ready to publish');
  }, [patch, personaId, notify]);

  const createEpic = useCallback((id: string) => {
    const who = personaById(personaId).name;
    patch(id, i => {
      let tl = markTimeline(i.timeline, 'Approved', who);
      tl = markTimeline(tl, 'Jira ticket', 'SEPH-AEO-900 (epic)');
      return { ...i, status: 'in_jira', jiraKey: 'SEPH-AEO-900', team: 'Platform', timeline: tl };
    });
    notify('1 Jira epic created instead of 12 tickets · SEPH-AEO-900 → Platform');
  }, [patch, personaId, notify]);

  const togglePause = useCallback((agentId: string) => {
    const nowPaused = !pausedAgents[agentId];
    setPaused(p => ({ ...p, [agentId]: nowPaused }));
    notify(`${agentId.toUpperCase()} agent ${nowPaused ? 'paused' : 'resumed'}`);
  }, [notify, pausedAgents]);

  const value = useMemo<Store>(() => ({
    personaId, persona, setPersona, authed, signIn, signOut, scope, setScope,
    issues, issueList: Object.values(issues), getIssue: (id: string) => issues[id],
    moveIssue, approve, reassign, snooze, reject, editorApprove, createEpic,
    pausedAgents, togglePause,
    drawerIssue, openIssue: setDrawerIssue,
    demo, setDemo, flash, notify,
  }), [personaId, persona, setPersona, authed, signIn, signOut, scope, issues, moveIssue, approve, reassign, snooze, reject, editorApprove, createEpic, pausedAgents, togglePause, drawerIssue, demo, flash, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside provider');
  return s;
}

/** Issues filtered to the current market scope */
export function useScopedIssues() {
  const { issueList, scope } = useStore();
  return useMemo(() => issueList.filter(i => {
    if (scope.market) return i.marketIds.includes(scope.market);
    if (scope.hub) return i.hub === scope.hub;
    return true;
  }), [issueList, scope]);
}
