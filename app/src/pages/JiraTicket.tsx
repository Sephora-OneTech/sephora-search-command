import { useNavigate, useSearchParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { useStore } from '../state/store';
import { marketById } from '../data/markets';
import { STATUS_LABEL } from '../data/issues';
import { eur } from '../lib/format';
import { PageHead, AgentTag } from '../components/ui';
import { SiteLink } from '../components/ui';
import { BrandIcon } from '../components/BrandIcon';

export default function JiraTicket() {
  const [params] = useSearchParams();
  const { getIssue, openIssue } = useStore();
  const nav = useNavigate();
  const issue = getIssue(params.get('id') ?? 'ISS-2001') ?? getIssue('ISS-2001')!;
  const m = marketById(issue.marketIds[0]);
  const key = issue.jiraKey ?? 'SEPH-AEO-0998';

  const criteria = [
    issue.fix.kind === 'copy' ? 'Proposed copy published on the page in the target market language' : `Fix applied: ${issue.fix.label}`,
    'Guardrail check passes (no unapproved claims for the jurisdiction)',
    'BrightEdge event marker logged by the Verify skill',
    'AI citation for the target prompt group re-measured 14 days after release',
  ];

  const openInApp = () => { nav('/my-tasks'); setTimeout(() => openIssue(issue.id), 80); };

  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <PageHead eyebrow="S13 · Static mock · Jira ticket template" title="Jira ticket" sub="Created by the Assign skill. Every ticket links back to the agent’s reasoning in Search Command." />

      <div className="jira panel" style={{ width: '100%', overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <div style={{ padding: '10px 20px', borderBottom: '1px solid #dfe1e6', fontSize: 12.5, color: '#5e6c84', display: 'flex', gap: 6 }}>
          <BrandIcon name="jira" size={16} /><span>Projects</span>/<span>SEPH-AEO</span>/<b style={{ color: '#0052cc' }}>{key}</b>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 0 }}>
          <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 18, borderRight: '1px solid #dfe1e6' }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0, color: '#172b4d' }}>[{m?.code}] {issue.title}</h1>
            <div data-demo="open-in-app" style={{ alignSelf: 'flex-start' }}>
              <button type="button" onClick={openInApp} style={{ all: 'unset', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: '#111', color: '#fff', borderRadius: 4, fontSize: 13.5, fontWeight: 600 }}>
                Open in Search Command <ExternalLink size={14} />
              </button>
            </div>

            <section>
              <h3 style={{ fontSize: 14, color: '#172b4d', margin: '0 0 6px' }}>Description</h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#172b4d' }}>{issue.summary}</p>
            </section>

            <section>
              <h3 style={{ fontSize: 14, color: '#172b4d', margin: '0 0 6px' }}>Evidence summary <AgentTag /></h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: '#172b4d' }}>
                {issue.evidence.map((e, i) => <li key={i}><b>{e.source}</b> ({e.date}): {e.summary}</li>)}
              </ul>
              <p className="label" style={{ margin: '6px 0 0' }}>Probable cause: {issue.rootCauses[0].label} ({issue.rootCauses[0].pct}% confidence)</p>
            </section>

            <section>
              <h3 style={{ fontSize: 14, color: '#172b4d', margin: '0 0 6px' }}>Proposed fix · {issue.fix.label}</h3>
              <pre style={{ margin: 0, padding: 12, background: '#f4f5f7', borderRadius: 4, fontSize: 12.5, whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{issue.fix.proposed}</pre>
              {issue.guardrail.status === 'warn' && <p style={{ margin: '6px 0 0', fontSize: 13, color: '#974f0c' }}>⚠ {issue.guardrail.notes.join(' · ')}</p>}
            </section>

            <section>
              <h3 style={{ fontSize: 14, color: '#172b4d', margin: '0 0 6px' }}>Acceptance criteria</h3>
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', fontSize: 13.5, lineHeight: 1.9, color: '#172b4d' }}>
                {criteria.map(c => <li key={c}>☐ {c}</li>)}
              </ul>
            </section>
          </div>

          <aside style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, color: '#172b4d', background: '#fafbfc' }}>
            <div><span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 3, background: '#deebff', color: '#0747a6', fontWeight: 700, fontSize: 11.5, textTransform: 'uppercase' }}>{STATUS_LABEL[issue.status]}</span></div>
            {[
              ['Assignee', <span key="a" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Avatar name="Léa Martin" size="xsm" tooltip={false} /> Léa Martin</span>],
              ['Reporter', 'EU hub agent (✦ Agent)'],
              ['Team', issue.team],
              ['Market', `${m?.flag} ${m?.name}`],
              ['URL', <SiteLink key="u" url={issue.url} />],
              ['€ at stake', <span key="e" className="money">{eur(issue.revenue)}</span>],
              ['Due', issue.due],
              ['Labels', <span key="l" style={{ display: 'inline-flex', gap: 4 }}><span style={{ background: '#dfe1e6', padding: '1px 6px', borderRadius: 3 }}>aeo-agent</span><span style={{ background: '#dfe1e6', padding: '1px 6px', borderRadius: 3 }}>{issue.type.toLowerCase()}</span></span>],
            ].map(([k, v]) => (
              <div key={String(k)} style={{ display: 'grid', gridTemplateColumns: '84px 1fr', gap: 8 }}>
                <span style={{ color: '#5e6c84' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
