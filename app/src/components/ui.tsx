import type { ReactNode } from 'react';
import { Bot, UserCheck, Lock, Sparkles, ExternalLink, Info } from 'lucide-react';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import type { Issue, Tier, TimelineEvent, Evidence } from '../data/issues';
import { STATUS_LABEL } from '../data/issues';
import { marketById } from '../data/markets';
import { eur } from '../lib/format';
import { useStore } from '../state/store';
import { BrandIcon } from './BrandIcon';
import { liveUrl } from '../lib/links';

/* ── Tier badge 🤖 / 👤 / 🔒 — never colour alone (icon + text) */
export function TierBadge({ tier, compact }: { tier: Tier; compact?: boolean }) {
  const map = {
    auto: { Icon: Bot, label: 'Auto', cls: 'tier-auto', tip: 'Agent may do this on its own' },
    approval: { Icon: UserCheck, label: 'Needs approval', cls: 'tier-approval', tip: 'A person must approve before the agent acts' },
    human: { Icon: Lock, label: 'Human only', cls: 'tier-human', tip: 'Agent proposes; a person must do it' },
  }[tier];
  return (
    <span className={`pill ${map.cls}`} title={map.tip}>
      <map.Icon size={12} strokeWidth={2.2} />
      {compact ? (tier === 'approval' ? 'Approval' : map.label) : map.label}
    </span>
  );
}

/* ── ✦ Agent tag — anything an agent wrote or proposed */
export function AgentTag({ label = 'Agent' }: { label?: string }) {
  return <span className="agent-tag"><Sparkles size={10} strokeWidth={2.4} />{label}</span>;
}

/* ── Confidence meter (5 dots + %) — "Probable cause · 72% confidence" */
export function Confidence({ value, showLabel }: { value: number; showLabel?: boolean }) {
  const on = Math.round(value / 20);
  return (
    <span className="conf" aria-label={`${value}% confidence`}>
      <span className="conf-dots">{[0, 1, 2, 3, 4].map(i => <span key={i} className={`conf-dot ${i < on ? 'on' : ''}`} />)}</span>
      {value}%{showLabel ? ' confidence' : ''}
    </span>
  );
}

export function Money({ value, suffix = ' at stake' }: { value: number; suffix?: string }) {
  return <span className="money-badge">{eur(value)}{suffix}</span>;
}

export function MarketChip({ id }: { id: string }) {
  const m = marketById(id);
  if (!m) return <span className="chip">{id.toUpperCase()}</span>;
  return <span className="chip" title={m.domain}>{m.flag} {m.code}</span>;
}

export function MarketChips({ ids, max = 6 }: { ids: string[]; max?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
      {ids.slice(0, max).map(id => <MarketChip key={id} id={id} />)}
      {ids.length > max && <span className="chip">+{ids.length - max}</span>}
    </span>
  );
}

export function StatusText({ status }: { status: Issue['status'] }) {
  const color: Record<string, string> = { proposed: '#646464', approved: '#0a0a0a', in_jira: '#1f5fbf', in_progress: '#B26B00', live: '#1F7A4D', verified: '#1F7A4D', snoozed: '#646464', rejected: '#B42318', ready: '#1F7A4D' };
  return (
    <span className="cell-state" style={{ color: color[status] }}>
      <span style={{ width: 7, height: 7, borderRadius: 7, background: color[status] }} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function SampleTag() {
  return <span className="sample-tag" title="Seeded from the 11 Dec 2026 BrightEdge connector probe">sample data</span>;
}

export function SourceTip({ text }: { text: string }) {
  return (
    <Tooltip content={text}>
      <span tabIndex={0} style={{ display: 'inline-flex', color: 'var(--muted)', cursor: 'help' }}><Info size={13} /></span>
    </Tooltip>
  );
}

/* ── Sparkline */
export function Spark({ data, color = '#0a0a0a', w = 80, h = 24 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - 2 - ((v - min) / (max - min || 1)) * (h - 4)}`).join(' ');
  return <svg width={w} height={h} aria-hidden><polyline points={pts} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

/* ── KPI tile */
export function Kpi({ label, value, delta, deltaGood, spark, accent, source, foot }: {
  label: string; value: ReactNode; delta?: string; deltaGood?: boolean; spark?: number[]; accent?: boolean; source?: string; foot?: ReactNode;
}) {
  return (
    <div className="kpi">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="eyebrow">{label}</span>
        {source && <SourceTip text={source} />}
      </div>
      <div className={`kpi-value ${accent ? 'accent' : ''}`}>{value}</div>
      <div className="kpi-foot">
        <span className={deltaGood === undefined ? '' : deltaGood ? 'pos' : 'neg'}>{delta ?? foot}</span>
        {spark && <Spark data={spark} color={accent ? '#C8102E' : '#0a0a0a'} />}
      </div>
    </div>
  );
}

/* ── Page head with serif display title */
export function PageHead({ eyebrow, title, sub, right }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="page-head">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="display display-xl"><span className="rise">{title}</span></h1>
        {sub && <span className="meta">{sub}</span>}
      </div>
      {right && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>{right}</div>}
    </div>
  );
}

export function Panel({ title, right, children, pad, className, id }: { title?: ReactNode; right?: ReactNode; children: ReactNode; pad?: boolean; className?: string; id?: string }) {
  return (
    <section className={`panel ${className ?? ''}`} id={id}>
      {title && <div className="panel-head"><h2 className="panel-title">{title}</h2>{right}</div>}
      <div className={pad ? 'panel-pad' : ''}>{children}</div>
    </section>
  );
}

/* ── Issue card (kanban / lists) */
export function IssueCard({ issue, onOpen, draggable, selected, onSelect }: {
  issue: Issue; onOpen: () => void; draggable?: boolean; selected?: boolean; onSelect?: (v: boolean) => void;
}) {
  const { flash } = useStore();
  const m = marketById(issue.marketIds[0]);
  return (
    <button
      type="button"
      className={`icard ${selected ? 'selected' : ''} ${flash === issue.id ? 'flash' : ''}`}
      draggable={draggable}
      data-issue={issue.id}
      onDragStart={e => { e.dataTransfer.setData('text/plain', issue.id); e.dataTransfer.effectAllowed = 'move'; }}
      onClick={e => { if (e.shiftKey || e.metaKey) { onSelect?.(!selected); } else onOpen(); }}
    >
      <div className="icard-top">
        <span className="money">{eur(issue.revenue)} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 11.5 }}>at stake</span></span>
        <TierBadge tier={issue.tier} compact />
      </div>
      <div className="icard-title">{issue.title}</div>
      <div className="icard-sub">{issue.global ? `${issue.marketIds.length} markets` : m?.domain} · {issue.page}</div>
      <Confidence value={issue.confidence} showLabel />
      <div className="icard-sub">{issue.signal} · {issue.team} team</div>
      <div className="icard-foot">
        <AgentTag label={issue.agent} />
        <span className="label">{issue.jiraKey ? <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><BrandIcon name="jira" size={12} />{issue.jiraKey}</span> : `Due ${issue.due}`}</span>
      </div>
    </button>
  );
}

/* ── Evidence card */
const SRC_ABBR: Record<string, string> = { 'AI Brand Presence': 'AI', 'AEO Recs': 'AEO', 'SEO Recs': 'SEO', GSC: 'GSC', GA: 'GA', DCX: 'DCX', SOV: 'SOV', 'Site Audit': 'SA', PIM: 'PIM' };
export function EvidenceCard({ ev }: { ev: Evidence }) {
  return (
    <div className="evidence">
      <div className="evidence-head">
        <span className="src"><BrandIcon name={ev.source === 'GA' ? 'Google Analytics' : ev.source === 'GSC' ? 'Google Search Console' : 'BrightEdge'} size={18} title={SRC_ABBR[ev.source]} />{ev.source === 'GA' || ev.source === 'GSC' ? `${ev.source === 'GA' ? 'Google Analytics' : 'Search Console'} via BrightEdge` : `BrightEdge · ${ev.source}`}</span>
        <span className="label">{ev.date}</span>
      </div>
      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{ev.title}</div>
      <div style={{ fontSize: 14, color: '#262626', lineHeight: 1.5 }}>{ev.summary}</div>
      {ev.detail && <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{ev.detail.map(d => <span key={d.label} className="label">{d.label}: <b style={{ color: 'var(--ink)' }}>{d.value}</b></span>)}</div>}
      <a className="link" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13 }} href="#" onClick={e => e.preventDefault()}>Open in BrightEdge <ExternalLink size={12} /></a>
    </div>
  );
}

export function RootCauses({ causes }: { causes: { label: string; pct: number }[] }) {
  return (
    <div>
      {causes.map((c, i) => (
        <div className="cause-row" key={c.label}>
          <span>{i === 0 && <b>Probable: </b>}{c.label}</span>
          <span className="cause-bar"><span className="cause-fill" style={{ width: `${c.pct}%`, opacity: i === 0 ? 1 : 0.45 }} /></span>
          <span className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{c.pct}%</span>
        </div>
      ))}
    </div>
  );
}

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="timeline">
      {events.map((e, i) => (
        <div key={i} className={`tl-item ${e.state}`}>
          <span className="tl-dot" />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
            <span><b style={{ fontWeight: e.state === 'pending' ? 400 : 600 }}>{e.label}</b>{e.who && <span className="meta"> · {e.who}</span>}</span>
            <span className="label num">{e.at ?? (e.state === 'pending' ? 'pending' : '')}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CapacityBar({ team, used, cap }: { team: string; used: number; cap: number }) {
  const full = used >= cap;
  return (
    <div className="cap">
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span style={{ fontWeight: 600 }}>{team}</span>
        <span className={`num ${full ? 'neg' : ''}`}>{used} / {cap} slots</span>
      </div>
      <div className="cap-bar"><div className={`cap-fill ${full ? 'full' : ''}`} style={{ width: `${Math.min(100, (used / cap) * 100)}%` }} /></div>
    </div>
  );
}

export function Dot({ color }: { color: string }) {
  return <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 8, background: color }} />;
}

/* ── Live link to a Sephora page (opens the real site in a new tab) */
export function SiteLink({ url, domain, label, inButton, muted, bold }: {
  url: string; domain?: string; label?: ReactNode; inButton?: boolean; muted?: boolean; bold?: boolean;
}) {
  const href = liveUrl(url, domain);
  const text = label ?? url;
  const style = { color: muted ? 'var(--muted)' : 'var(--ink)', wordBreak: 'break-all' as const, fontWeight: bold ? 700 : undefined, display: 'inline-flex', alignItems: 'center', gap: 4 };
  if (!href) return <span className="mono" style={{ ...style, display: 'inline' }} title="Internal system reference: no public page">{text}</span>;
  const icon = <ExternalLink size={12} aria-hidden style={{ flexShrink: 0 }} />;
  if (inButton) {
    const open = (e: { stopPropagation: () => void; preventDefault: () => void }) => { e.stopPropagation(); e.preventDefault(); window.open(href, '_blank', 'noopener'); };
    return (
      <span role="link" tabIndex={0} className="mono link" style={{ ...style, cursor: 'pointer', alignSelf: 'flex-start' }} title={`Open ${href}`}
        onClick={open} onKeyDown={e => { if (e.key === 'Enter') open(e); }}>
        {text}{icon}
      </span>
    );
  }
  return (
    <a className="mono link" href={href} target="_blank" rel="noopener noreferrer" style={{ ...style, alignSelf: 'flex-start' }} title={`Open ${href}`}>
      {text}{icon}
    </a>
  );
}
