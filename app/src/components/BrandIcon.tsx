/**
 * Real full-colour brand icons (dashboardicons.com via the dashboard-icons MCP; Gemini from LobeHub, MIT),
 * stored locally in /public/icons. Services with no published icon get a lettered ink tile,
 * never a drawn look-alike of their logo.
 */
const FILES: Record<string, string> = {
  jira: 'jira', 'google analytics': 'google-analytics', ga: 'google-analytics', 'google search console': 'google-search-console', gsc: 'google-search-console',
  chatgpt: 'chatgpt', openai: 'openai', perplexity: 'perplexity', gemini: 'gemini', google: 'google', 'ai overviews': 'google', 'ai mode': 'google',
  claude: 'anthropic', anthropic: 'anthropic', copilot: 'microsoft-copilot', 'microsoft copilot': 'microsoft-copilot', gmail: 'gmail', email: 'gmail', 'email (digest)': 'gmail',
  okta: 'okta', microsoft: 'microsoft', slack: 'slack', chrome: 'google-chrome', cloudflare: 'cloudflare', akamai: 'akamai', confluence: 'confluence',
};

const TILE: Record<string, string> = {
  brightedge: 'BE', 'brightedge mcp': 'BE', 'brightedge service account': 'BE', 'brightedge crawler access': 'BE', 'ai agent insights': 'BE',
  akeneo: 'Ak', 'pim (akeneo)': 'Ak', pim: 'Ak', productsup: 'Ps', oncrawl: 'On', dcx: 'BE', 'site audit': 'BE', sov: 'BE',
  'ai brand presence': 'BE', 'aeo recs': 'BE', 'seo recs': 'BE',
};

export function iconFile(name: string): string | undefined {
  const k = name.toLowerCase().trim();
  if (FILES[k]) return FILES[k];
  const hit = Object.keys(FILES).find(f => k.startsWith(f));
  return hit ? FILES[hit] : undefined;
}

export function BrandIcon({ name, size = 18, framed, title }: { name: string; size?: number; framed?: boolean; title?: string }) {
  const file = iconFile(name);
  const k = name.toLowerCase().trim();
  if (file) {
    const box = framed ? size + 12 : size;
    return (
      <span className={`bi ${framed ? 'bi-framed' : ''}`} style={{ width: box, height: box }} title={title ?? name}>
        <img src={`${import.meta.env.BASE_URL}icons/${file}.svg`} alt={title ?? name} width={size} height={size} loading="lazy" />
      </span>
    );
  }
  const letters = TILE[k] ?? Object.entries(TILE).find(([t]) => k.startsWith(t))?.[1] ?? name.slice(0, 2);
  const box = framed ? size + 12 : size;
  return (
    <span className="bi bi-tile" style={{ width: box, height: box, fontSize: Math.max(9, box * 0.42) }} title={title ?? name} role="img" aria-label={title ?? name}>
      {letters}
    </span>
  );
}
