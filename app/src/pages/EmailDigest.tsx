import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Selector } from '@astryxdesign/core/Selector';
import { useStore } from '../state/store';
import { PERSONAS, personaById, type PersonaId } from '../data/personas';
import { hubById } from '../data/markets';
import type { Issue } from '../data/issues';
import { eur } from '../lib/format';
import { PageHead, TierBadge } from '../components/ui';
import { BrandIcon } from '../components/BrandIcon';

export default function EmailDigest() {
  const { issueList, persona, setScope } = useStore();
  const nav = useNavigate();
  const [who, setWho] = useState<PersonaId>(persona.id === 'P1' ? 'P1' : persona.id);
  const p = personaById(who);

  const { heading, items, scope, total, count } = useMemo(() => {
    let pool: Issue[];
    let heading: string;
    let scope: { hub?: 'EU' | 'SEA' | 'ME' | 'LATAM' } = {};
    if (p.scopeHub && (p.id === 'P2')) {
      pool = issueList.filter(i => i.hub === p.scopeHub && !['verified', 'rejected'].includes(i.status));
      heading = `${hubById(p.scopeHub).id} hub`;
      scope = { hub: p.scopeHub };
    } else if (p.id === 'P3') {
      pool = issueList.filter(i => i.assignee === 'P3');
      heading = 'Your content tasks';
    } else if (p.id === 'P4') {
      pool = issueList.filter(i => i.team === 'PIM/Feed' && i.status === 'proposed');
      heading = 'PIM & feed';
    } else if (p.id === 'P5') {
      pool = issueList.filter(i => i.team === 'Platform');
      heading = 'Platform';
    } else {
      pool = issueList.filter(i => !['verified', 'rejected'].includes(i.status));
      heading = 'Global';
    }
    const sorted = [...pool].sort((a, b) => b.revenue - a.revenue);
    return { heading, items: sorted.slice(0, 5), scope, total: sorted.reduce((s, i) => s + i.revenue, 0), count: sorted.length };
  }, [p, issueList]);

  const target = p.id === 'P2' ? '/queue' : p.homeRoute;
  const review = () => { setScope(scope); nav(target); };

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <PageHead
        eyebrow="S13 · Static mock · Weekly email digest"
        title="Monday digest"
        sub="Sent by the Assign skill at 06:08 GST to each owner. One click goes straight to the right screen."
        right={<div style={{ width: 280 }}><Selector label="Preview digest for" size="sm" value={who} onChange={v => v && setWho(v as PersonaId)} options={PERSONAS.map(x => ({ value: x.id, label: `${x.id} · ${x.name}`, description: x.role }))} /></div>}
      />

      <div style={{ background: '#efefef', padding: '28px 16px', borderRadius: 12 }}>
        <div className="meta" style={{ maxWidth: 640, margin: '0 auto 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><BrandIcon name="gmail" size={16} /><b style={{ color: 'var(--ink)' }}>From:</b> Search Command agents &lt;agents@search-command.internal&gt;</span>
          <span><b style={{ color: 'var(--ink)' }}>To:</b> {p.name}</span>
          <span><b style={{ color: 'var(--ink)' }}>Subject:</b> {heading}: {count} items planned, {eur(total)} at stake · Week 50</span>
        </div>
        <div className="email">
          <div style={{ height: 10, background: 'repeating-linear-gradient(90deg, #111 0 8px, #fff 8px 16px)' }} />
          <div style={{ padding: '22px 28px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="wordmark"><span className="wordmark-mark" /><span className="wordmark-text">Search Command</span></span>
            <span className="label">Week 50 · 7–13 Dec 2026</span>
          </div>
          <div style={{ padding: '8px 28px 18px' }}>
            <p style={{ margin: '0 0 4px', fontSize: 14 }}>Good morning {p.name.split(' ')[0]},</p>
            <h1 className="display" style={{ fontSize: 26, margin: '10px 0 6px' }}>{heading}: {count} items planned, <span style={{ color: 'var(--accent)' }}>{eur(total)}</span> at stake</h1>
            <p className="meta" style={{ margin: 0 }}>Agents ran Mon 06:00 GST across your scope. Here are the top 5 by revenue impact.</p>
          </div>
          <div style={{ borderTop: '1px solid var(--line)' }}>
            {items.map((i, n) => (
              <div key={i.id} style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto', gap: 12, padding: '14px 28px', borderBottom: '1px solid var(--line)', alignItems: 'start' }}>
                <span className="rank">{n + 1}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.35 }}>{i.title}</span>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TierBadge tier={i.tier} compact />
                    <span className="label">{i.team} · {i.signal}</span>
                  </span>
                </div>
                <span className="money" style={{ fontSize: 15 }}>{eur(i.revenue)}</span>
              </div>
            ))}
            {items.length === 0 && <div style={{ padding: '18px 28px' }} className="meta">Nothing for you this week 🎉</div>}
          </div>
          <div style={{ padding: '22px 28px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
            <span data-demo="review-in-app" style={{ display: 'inline-block' }}>
              <button type="button" onClick={review} style={{ all: 'unset', cursor: 'pointer', background: '#111', color: '#fff', padding: '12px 22px', borderRadius: 4, fontWeight: 650, fontSize: 14, letterSpacing: '.02em' }}>
                Review in app →
              </button>
            </span>
            <span className="label">✦ Written by the Assign skill. Approvals stay with you: agents never write to CMS, PIM or feeds on their own.</span>
          </div>
          <div style={{ padding: '14px 28px', background: '#fafafa', borderTop: '1px solid var(--line)' }} className="label">
            You get this because you own {heading} items in the ownership map. Manage in Agent Studio › Ownership Map.
          </div>
        </div>
      </div>
    </div>
  );
}
