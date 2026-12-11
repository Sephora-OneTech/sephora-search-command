import { useEffect, useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  KanbanSquare, Inbox, Globe2, Sparkles, MessageSquareQuote, Quote, Swords, Map, Repeat2, BadgeCheck,
  TrendingUp, ListChecks, Bot, ScrollText, Users2, ShieldCheck, Plug, Bell, Workflow, UserRound, PlayCircle, Mail, Ticket, Home as HomeIcon, Radar, LogOut,
} from 'lucide-react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { TopNav } from '@astryxdesign/core/TopNav';
import { Selector } from '@astryxdesign/core/Selector';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { useStore } from '../state/store';
import { PERSONAS } from '../data/personas';
import { HUBS, MARKETS, hubById, marketById, type HubId } from '../data/markets';
import { IssueDrawer } from './IssueDrawer';
import { GuidedDemo } from './GuidedDemo';

const I = (C: typeof Bell) => <Icon icon={C} size="sm" />;

export function AppFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const { persona, setPersona, scope, setScope, issueList, pausedAgents, setDemo, demo, signOut, openIssue } = useStore();

  // close the issue drawer when the user navigates (the guided demo drives it itself)
  useEffect(() => { if (!demo) openIssue(null); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const approvals = issueList.filter(i => i.approvalGroup && i.status === 'proposed').length;
  const myTasks = issueList.filter(i => (persona.id === 'P3' && i.assignee === 'P3' && i.status !== 'ready') || (persona.id === 'P4' && i.assignee === 'P4' && i.status === 'proposed')).length;

  const item = (label: string, path: string, icon: typeof Bell, end?: ReactNode, match?: string) => (
    <SideNavItem
      key={path}
      label={label}
      icon={I(icon)}
      href={`#${path}`}
      isSelected={pathname === path || (!!match && pathname.startsWith(match))}
      endContent={end}
    />
  );

  /* market switcher: Global → 4 hubs → 30 markets */
  const scopeValue = scope.market ? `m:${scope.market}` : scope.hub ? `h:${scope.hub}` : 'global';
  const scopeOptions = useMemo(() => [
    { value: 'global', label: '🌐 Global · 30 markets' },
    { type: 'divider' as const },
    ...HUBS.map(h => ({
      type: 'section' as const,
      title: `${h.name} hub`,
      options: [
        { value: `h:${h.id}`, label: `All ${h.name} (${h.count})` },
        ...MARKETS.filter(m => m.hub === h.id).map(m => ({ value: `m:${m.id}`, label: `${m.flag} ${m.name}`, description: m.domain })),
      ],
    })),
    { type: 'divider' as const },
    { value: 'us', label: '🇺🇸 United States', description: 'Not in BrightEdge scope yet', disabled: true },
  ], []);

  const onScope = (v: string | null) => {
    if (!v || v === 'global') return setScope({});
    if (v.startsWith('h:')) return setScope({ hub: v.slice(2) as HubId });
    const m = marketById(v.slice(2))!;
    setScope({ hub: m.hub, market: m.id });
    if (pathname.startsWith('/markets/')) nav(`/markets/${m.id}`);
  };

  const crumbs = (
    <Breadcrumbs variant="supporting" separator="›">
      <BreadcrumbItem onClick={() => setScope({})} isCurrent={!scope.hub}>Global</BreadcrumbItem>
      {scope.hub && <BreadcrumbItem onClick={() => setScope({ hub: scope.hub })} isCurrent={!scope.market}>{scope.hub}</BreadcrumbItem>}
      {scope.market && <BreadcrumbItem href={`#/markets/${scope.market}`} isCurrent>{marketById(scope.market)?.name}</BreadcrumbItem>}
    </Breadcrumbs>
  );

  const latamPaused = pausedAgents.latam;
  const inLatam = scope.hub === 'LATAM';

  const banner = (
    <>
      {latamPaused && (
        <Banner container="section" status="warning" title="LATAM agent paused by Admin" description={`Aiden Clarke paused the LATAM hub agent. BR and MX data is frozen at week 49 and no new tickets will be created.`} endContent={<Button size="sm" label="Open Agent Studio" href="#/studio/agents" />} />
      )}
      {!latamPaused && inLatam && (
        <Banner container="section" status="error" title="Stale data · Data from week 49; agent run failed Mon" description="AI Agent Insights not enabled for account 334595 (BR) and 334596 (MX)." endContent={<Button size="sm" label="View run log" href="#/studio/runs" />} />
      )}
    </>
  );

  return (
    <AppShell
      variant="section"
      banner={latamPaused || inLatam ? banner : undefined}
      topNav={
        <TopNav
          heading={
            <a href="#/dashboard" className="wordmark" aria-label="Search Command home">
              <span className="wordmark-mark" aria-hidden />
              <span className="wordmark-text">Search Command</span>
            </a>
          }
          startContent={
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginLeft: 12 }}>
              <div style={{ width: 230 }} data-demo="market-switcher">
                <Selector label="Market scope" isLabelHidden size="sm" hasSearch value={scopeValue} onChange={onScope} options={scopeOptions} />
              </div>
              <div className="hide-mobile">{crumbs}</div>
            </div>
          }
          endContent={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="hide-mobile">
                <Button size="sm" variant={demo ? 'primary' : 'secondary'} label="Guided demo" icon={I(PlayCircle)} onClick={() => setDemo(demo ? null : { flow: 'A', step: 0 })} />
              </span>
              <IconButton size="sm" variant="ghost" label="Notifications" icon={I(Bell)} tooltip="3 new: digest sent, LATAM run failed, 2 approvals due" />
              <div data-demo="persona-switcher">
                <DropdownMenu
                  menuWidth={320}
                  alignment="end"
                  button={{ label: persona.short, size: 'sm', variant: 'secondary', icon: <Avatar name={persona.name} size="xsm" tooltip={false} /> }}
                  header={<div style={{ padding: '8px 12px 4px' }} className="eyebrow">Switch persona</div>}
                  items={[
                    ...PERSONAS.map(p => ({
                      id: p.id,
                      label: `${p.id} · ${p.name}`,
                      description: `${p.role} → ${p.homeLabel}`,
                      icon: <Avatar name={p.name} size="sm" tooltip={false} />,
                      endContent: p.id === persona.id ? <Badge label="Current" /> : undefined,
                      onClick: () => { setPersona(p.id); nav(p.homeRoute); },
                    })),
                    { id: 'logout', label: 'Sign out', description: 'Back to the sign-in screen', icon: <Icon icon={LogOut} size="sm" />, onClick: () => { signOut(); nav('/login'); } },
                  ]}
                />
              </div>
            </div>
          }
        />
      }
      sideNav={
        <SideNav collapsible={{ hasButton: true }}>
          <SideNavSection title={`${persona.id} · ${persona.short}`} subtitle={scope.market ? marketById(scope.market)?.domain : scope.hub ? `${hubById(scope.hub).name} hub` : 'All 30 markets'}>
            {item('Dashboard', '/dashboard', HomeIcon)}
            {item('Command Center', '/command-center', Radar)}
            {item('Action Queue', '/queue', KanbanSquare)}
            {item('Approvals', '/approvals', Inbox, approvals ? <Badge variant="red" label={String(approvals)} /> : undefined)}
            {item('Global Issues', '/global-issues', Globe2)}
          </SideNavSection>
          <SideNavSection title="Insight">
            <SideNavItem label="AI Visibility" icon={I(Sparkles)} isSelected={pathname.startsWith('/ai-visibility')} collapsible={{ defaultIsCollapsed: !pathname.startsWith('/ai-visibility') }}>
              {item('Prompts & Topics', '/ai-visibility/prompts', MessageSquareQuote)}
              {item('Citations', '/ai-visibility/citations', Quote)}
              {item('Competitors', '/ai-visibility/competitors', Swords)}
            </SideNavItem>
            {item('Markets', `/markets/${scope.market ?? 'fr'}`, Map, undefined, '/markets')}
            {item('Cross-Market Wins', '/wins', Repeat2)}
            {item('Brand Scorecards', '/brands', BadgeCheck, undefined, '/brands')}
            {item('Impact Tracker', '/impact', TrendingUp)}
          </SideNavSection>
          <SideNavSection title="Work">
            {item('My Tasks', '/my-tasks', ListChecks, myTasks ? <Badge label={String(myTasks)} /> : undefined)}
            <SideNavItem label="Agent Studio" icon={I(Bot)} isSelected={pathname.startsWith('/studio')} collapsible={{ defaultIsCollapsed: !pathname.startsWith('/studio') }}>
              {item('Agents', '/studio/agents', Bot)}
              {item('Run Log', '/studio/runs', ScrollText, pausedAgents.latam ? undefined : <Badge variant="red" label="1" />)}
              {item('Ownership Map', '/studio/ownership', Users2)}
              {item('Guardrails', '/studio/guardrails', ShieldCheck)}
              {item('Integrations', '/studio/integrations', Plug)}
            </SideNavItem>
          </SideNavSection>
          <SideNavSection title="Demo & UX">
            {item('Personas', '/personas', UserRound)}
            {item('User Flows', '/flows', Workflow)}
            {item('Email digest', '/mock/email-digest', Mail)}
            {item('Jira ticket', '/mock/jira-ticket', Ticket)}
          </SideNavSection>
        </SideNav>
      }
    >
      {children}
      <IssueDrawer />
      <GuidedDemo />
    </AppShell>
  );
}
