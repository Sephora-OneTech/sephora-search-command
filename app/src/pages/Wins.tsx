import { useMemo, useState } from 'react';
import { CheckCircle2, CircleDot, CircleSlash, Link2, Copy } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { WINS, type WinState } from '../data/insights';
import { marketById } from '../data/markets';
import { useStore } from '../state/store';
import { AgentTag, PageHead, Panel, SampleTag } from '../components/ui';
import { domainUrl } from '../lib/links';

const STATE: Record<WinState, { label: string; color: string; Icon: typeof CheckCircle2; emoji: string }> = {
  winning: { label: 'Already winning', color: '#1F7A4D', Icon: CheckCircle2, emoji: '✅' },
  opportunity: { label: 'Opportunity', color: '#B26B00', Icon: CircleDot, emoji: '🟡' },
  not_tracked: { label: 'Not tracked', color: '#B42318', Icon: CircleSlash, emoji: '🔴' },
};

export default function Wins() {
  const { notify } = useStore();
  const [winId, setWinId] = useState(WINS[0].id);
  const win = WINS.find(w => w.id === winId)!;
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [confirm, setConfirm] = useState(false);

  const chosen = useMemo(() => win.targets.filter(t => selected[`${win.id}:${t.marketId}`]), [win, selected]);
  const src = marketById(win.sourceMarket)!;

  const selectAllOpps = () => {
    const next = { ...selected };
    win.targets.forEach(t => { next[`${win.id}:${t.marketId}`] = t.state === 'opportunity'; });
    setSelected(next);
  };

  return (
    <div className="page">
      <PageHead eyebrow="S08 · Cross-Market Wins" title="Carry what works to other markets" sub="A win in one market becomes a task list for the others, with translation and local review." right={<SampleTag />} />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 380px) 1fr', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="eyebrow">Wins this quarter ({WINS.length})</span>
          {WINS.map(w => {
            const m = marketById(w.sourceMarket)!;
            const active = w.id === winId;
            const opps = w.targets.filter(t => t.state === 'opportunity').length;
            return (
              <button key={w.id} type="button" className={`persona-card ${active ? 'current' : ''}`} onClick={() => setWinId(w.id)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="chip">{m.flag} {m.name}</span>
                  <AgentTag label="Verified lift" />
                </div>
                <div className="display display-md" style={{ lineHeight: 1.3 }}>{m.code}: {w.headline}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span className="num" style={{ fontSize: 22, color: 'var(--muted)', textDecoration: 'line-through' }}>{w.before}</span>
                  <span style={{ color: 'var(--muted)' }}>→</span>
                  <span className="num" style={{ fontSize: 28, fontWeight: 700, color: 'var(--ok)' }}>{w.after}</span>
                </div>
                <span className="meta">Topic “{w.topic}” · {opps} market opportunities</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Panel pad>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="eyebrow">What worked in {src.name}</span>
              <span style={{ fontSize: 14, lineHeight: 1.55 }}>{win.what}</span>
              <span className="chip" style={{ alignSelf: 'flex-start' }}><Link2 size={12} /> Mapped via {win.mappedVia}</span>
              <span className="label">Each market tracks different keywords, so topics are matched through the keyword / Global_id map.</span>
            </div>
          </Panel>

          <Panel
            title={`“${win.topic}” in other markets`}
            right={<div style={{ display: 'flex', gap: 8 }}><Button size="sm" variant="ghost" label="Select all opportunities" onClick={selectAllOpps} /></div>}
          >
            <div className="scroll-x">
              <table className="matrix">
                <thead>
                  <tr><th style={{ width: 40 }} /><th>Market</th><th style={{ textAlign: 'right' }}>Organic rank</th><th style={{ textAlign: 'right' }}>AI mention</th><th>Status</th><th>Mapped via</th></tr>
                </thead>
                <tbody>
                  {win.targets.map(t => {
                    const m = marketById(t.marketId)!;
                    const s = STATE[t.state];
                    const key = `${win.id}:${t.marketId}`;
                    return (
                      <tr key={t.marketId}>
                        <td>
                          <CheckboxInput label={`Select ${m.name}`} isLabelHidden size="sm" value={!!selected[key]} isDisabled={t.state === 'winning'} disabledMessage="Already winning" onChange={v => setSelected(p => ({ ...p, [key]: v }))} />
                        </td>
                        <td><span style={{ fontWeight: 600 }}>{m.flag} {m.name}</span> <a className="label link" href={domainUrl(m.domain)} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)' }}>{m.domain}</a></td>
                        <td className="num" style={{ textAlign: 'right' }}>{t.rank ?? '—'}</td>
                        <td className="num" style={{ textAlign: 'right' }}>{t.ai != null ? `${t.ai}%` : '—'}</td>
                        <td><span className="cell-state" style={{ color: s.color }}><s.Icon size={14} /> {s.emoji} {s.label}</span></td>
                        <td className="label">{t.state === 'not_tracked' ? 'No keyword match' : win.mappedVia.split(' (')[0]}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderTop: '1px solid var(--line)', gap: 12, flexWrap: 'wrap' }}>
              <span className="meta">{chosen.length} selected · one task per market, with translation and local review</span>
              <Button variant="primary" label={chosen.length ? `Replicate in ${chosen.length} selected market${chosen.length === 1 ? '' : 's'}` : 'Replicate in selected markets'} icon={<Icon icon={Copy} />} isDisabled={!chosen.length} onClick={() => setConfirm(true)} />
            </div>
          </Panel>
        </div>
      </div>

      <Dialog isOpen={confirm} onOpenChange={setConfirm} width={480}>
        <DialogHeader title={`Replicate “${win.topic}” win`} subtitle={`Source: ${src.name} · ${win.mappedVia}`} onOpenChange={setConfirm} />
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14 }}>The agent will create these tasks:</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {chosen.map(t => {
              const m = marketById(t.marketId)!;
              return <div key={t.marketId} className="chip" style={{ height: 'auto', padding: '6px 10px', justifyContent: 'space-between' }}><span>{m.flag} {m.name}: rebuild “{win.topic}” page</span><span className="label">translate → local review → Jira</span></div>;
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button label="Cancel" variant="ghost" onClick={() => setConfirm(false)} />
            <Button label={`Create ${chosen.length} tasks`} variant="primary" onClick={() => {
              notify(`Created ${chosen.length} tasks with translation + local review`);
              setConfirm(false);
              setSelected(p => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith(win.id))));
            }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
