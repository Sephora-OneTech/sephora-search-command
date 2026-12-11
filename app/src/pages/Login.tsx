import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@astryxdesign/core/Avatar';
import { ArrowRight, Lock } from 'lucide-react';
import { useStore } from '../state/store';
import { PERSONAS, type PersonaId } from '../data/personas';
import { BrandIcon } from '../components/BrandIcon';
import { ENGINE_SHARE } from '../data/insights';

const emailOf = (name: string) =>
  `${name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '.')}@sephora.example`;

export default function Login() {
  const { signIn } = useStore();
  const nav = useNavigate();
  const [pick, setPick] = useState<PersonaId>('P1');
  const [email, setEmail] = useState(emailOf(PERSONAS[0].name));
  const [pw, setPw] = useState('');
  const [errs, setErrs] = useState<{ email?: string; pw?: string }>({});
  const [status, setStatus] = useState('');

  const choose = (id: PersonaId) => {
    setPick(id);
    setEmail(emailOf(PERSONAS.find(p => p.id === id)!.name));
    setErrs({});
  };

  const go = (id: PersonaId) => {
    signIn(id);
    nav('/dashboard', { replace: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errs = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Write a work email address with an @, like name@sephora.example';
    if (pw.length < 4) next.pw = 'Write your password: 4 characters or more (any text works in this demo)';
    setErrs(next);
    const n = Object.keys(next).length;
    if (n) {
      setStatus(`${n} field${n > 1 ? 's' : ''} to fix`);
      document.getElementById(next.email ? 'login-email' : 'login-pw')?.focus();
      return;
    }
    setStatus('Signing in');
    const match = PERSONAS.find(p => emailOf(p.name) === email.trim().toLowerCase());
    go(match?.id ?? pick);
  };

  return (
    <main className="login">
      <section className="login-form" aria-labelledby="login-h">
        <a href="#/login" className="wordmark" aria-label="Search Command">
          <span className="wordmark-mark" aria-hidden />
          <span className="wordmark-text">Search Command</span>
        </a>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, maxWidth: 420 }}>
          <div className="page-head" style={{ padding: 0 }}>
            <div>
              <h1 id="login-h" className="display" style={{ fontSize: 40 }}><span className="rise">Sign in</span></h1>
              <p className="meta" style={{ margin: 0, fontSize: 16 }}>Sephora’s search and AI-answer agents across 30 markets, in one weekly plan.</p>
            </div>
          </div>

          <button type="button" className="sso primary" onClick={() => go(pick)}>
            <span style={{ background: '#fff', borderRadius: 999, padding: 4, display: 'inline-grid' }}><BrandIcon name="okta" size={16} /></span>
            Continue with Okta SSO
          </button>

          <div className="or">or with email</div>

          <form onSubmit={submit} noValidate>
            <div className="login-field">
              <label htmlFor="login-email">Work email</label>
              <input id="login-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
                aria-invalid={!!errs.email} aria-describedby={errs.email ? 'err-email' : undefined} />
              {errs.email && <span className="field__error" id="err-email">{errs.email}</span>}
            </div>
            <div className="login-field">
              <label htmlFor="login-pw">Password</label>
              <input id="login-pw" type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)}
                aria-invalid={!!errs.pw} aria-describedby={errs.pw ? 'err-pw' : undefined} />
              {errs.pw && <span className="field__error" id="err-pw">{errs.pw}</span>}
            </div>
            <button type="submit" className="sso" style={{ marginTop: 4 }}>
              Sign in <ArrowRight size={16} />
            </button>
            <p className="label" role="status" style={{ margin: 0, minHeight: 18 }}>{status}</p>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="label">Demo: pick who you are signing in as</span>
            <div className="persona-pick" role="group" aria-label="Demo persona">
              {PERSONAS.map(p => (
                <button key={p.id} type="button" aria-pressed={pick === p.id} onClick={() => choose(p.id)}>
                  <Avatar name={p.name} size="sm" tooltip={false} />
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontWeight: 600, fontSize: 13.5 }}>{p.name}</span>
                    <span className="label" style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.short}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="label" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
          <Lock size={13} /> Sephora internal · sample data from the 11 Dec BrightEdge probe
        </p>
      </section>

      <section className="login-stage" aria-label="Product preview">
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
          <span style={{ fontSize: 13, color: '#9a9a9a' }}>Every Monday, 06:00 GST</span>
          <p className="display" style={{ color: '#fff', fontSize: 34, margin: 0 }}>
            Agents read 30 BrightEdge accounts. <span style={{ color: '#8a8a8a' }}>You approve the five fixes that move revenue.</span>
          </p>
        </div>

        <div className="app-frame enter-settle" role="img" aria-label="Preview of the Search Command dashboard">
          <div className="app-frame-bar"><i /><i /><i /><span className="label" style={{ marginLeft: 8 }}>search-command / dashboard</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--line)' }}>
            {[['Organic revenue', '€8.4M', '+12% vs last 4 wks'], ['AI mention share', '9.1%', '+1.9 pts'], ['At stake this week', '€1.24M', '17 open fixes']].map(([l, v, d], i) => (
              <div key={l} style={{ padding: '16px 18px', borderRight: i < 2 ? '1px solid var(--line)' : 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="label">{l}</span>
                <span className="kpi-value" style={{ fontSize: 26, color: i === 2 ? 'var(--accent)' : undefined }}>{v}</span>
                <span className="label pos" style={{ color: i === 2 ? 'var(--muted)' : undefined }}>{d}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ borderRight: '1px solid var(--line)' }}>
              <div className="panel-head" style={{ padding: '10px 18px' }}><span className="panel-title" style={{ fontSize: 13 }}>Sephora in AI answers</span></div>
              {ENGINE_SHARE.slice(0, 5).map(e => (
                <div key={e.engine} className="engine-row" style={{ padding: '8px 18px', gridTemplateColumns: '20px 1fr 70px 40px', fontSize: 13 }}>
                  <BrandIcon name={e.engine} size={16} />
                  <span>{e.engine}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ display: 'block', width: `${(e.Sephora / 14) * 100}%` }} /></span>
                  <span className="num" style={{ textAlign: 'right' }}>{e.Sephora}%</span>
                </div>
              ))}
            </div>
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, background: '#fafafa' }}>
              <span className="panel-title" style={{ fontSize: 13 }}>Waiting for you</span>
              {[['Fenty Beauty PDP · alt text in Arabic', '€48K', 'AE'], ['Rhode lip tint · FAQ block', '€31K', 'FR'], ['Price schema · 12 markets', '€640K', 'Global']].map(([t, v, m]) => (
                <div key={t} className="icard" style={{ cursor: 'default', padding: '10px 12px' }}>
                  <span className="icard-title" style={{ fontSize: 13 }}>{t}</span>
                  <span className="icard-foot"><span className="chip">{m}</span><span className="money-badge">{v}</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', color: '#9a9a9a', fontSize: 13 }}>
          <span>Connected to</span>
          {['Google Analytics', 'Google Search Console', 'Jira', 'ChatGPT', 'Perplexity', 'Gemini', 'Claude', 'Copilot'].map(n => (
            <span key={n} style={{ background: '#fff', borderRadius: 8, padding: 5, display: 'inline-grid' }}><BrandIcon name={n} size={18} /></span>
          ))}
        </div>
      </section>
    </main>
  );
}
