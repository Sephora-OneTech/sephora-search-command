// AI visibility, brands, wins, impact (S01, S07–S10)

export const ENGINES = ['ChatGPT', 'Perplexity', 'AI Overviews', 'Gemini', 'AI Mode', 'Copilot', 'Claude'] as const;

// 12-week AI mention share, Sephora vs competitors (global blend)
export const VIS_SERIES = Array.from({ length: 12 }, (_, i) => {
  const w = 39 + i;
  return {
    week: `W${w}`,
    Sephora: +(7.6 + i * 0.16 + Math.sin(i / 2) * 0.35).toFixed(1),
    Boots: +(15.2 + i * 0.13 + Math.cos(i / 3) * 0.4).toFixed(1),
    Nocibé: +(4.1 + (i > 7 ? (i - 7) * 1.4 : 0) + Math.sin(i) * 0.2).toFixed(1),
    'Space NK': +(6.4 - i * 0.03).toFixed(1),
    Douglas: +(11.8 - i * 0.05 + Math.sin(i / 2) * 0.3).toFixed(1),
  };
});

export const ENGINE_SHARE = [
  { engine: 'ChatGPT', Sephora: 10.2, best: 'Boots 17.1' },
  { engine: 'Perplexity', Sephora: 11.8, best: 'Boots 14.0' },
  { engine: 'AI Overviews', Sephora: 8.1, best: 'Boots 18.4' },
  { engine: 'Gemini', Sephora: 7.4, best: 'Douglas 12.9' },
  { engine: 'AI Mode', Sephora: 8.9, best: 'Boots 16.2' },
  { engine: 'Copilot', Sephora: 9.6, best: 'Boots 15.5' },
  { engine: 'Claude', Sephora: 10.9, best: 'Space NK 11.3' },
];

export const PROMPT_GROUPS = [
  { group: 'Parfum femme', prompts: 214, mention: 12.4, citations: 88, sentiment: 93, delta: 1.2, topUrl: '/shop/parfum-c301/' },
  { group: 'Lèvres · soin', prompts: 42, mention: 4.1, citations: 6, sentiment: 90, delta: -1.8, topUrl: '/p/rhode-peptide-lip-tint-P10052' },
  { group: 'Retrait & livraison', prompts: 61, mention: 22.0, citations: 41, sentiment: 78, delta: 0.4, topUrl: '/cgv.html' },
  { group: 'Fond de teint', prompts: 133, mention: 9.8, citations: 52, sentiment: 91, delta: -0.6, topUrl: '/shop/teint-c311/' },
  { group: 'Black Friday beauté', prompts: 58, mention: 6.2, citations: 14, sentiment: 88, delta: -3.4, topUrl: '/black-friday/' },
  { group: 'Soin visage · sérum', prompts: 176, mention: 8.7, citations: 61, sentiment: 94, delta: 0.9, topUrl: '/shop/serum-c405/' },
  { group: 'Marques coréennes', prompts: 49, mention: 14.9, citations: 22, sentiment: 95, delta: 2.6, topUrl: '/marques/k-beauty/' },
  { group: 'Rhode', prompts: 37, mention: 31.0, citations: 20, sentiment: 96, delta: 8.1, topUrl: '/marques/rhode/' },
  { group: 'Cadeaux Noël', prompts: 92, mention: 10.5, citations: 33, sentiment: 92, delta: 1.5, topUrl: '/idees-cadeaux/' },
  { group: 'Maquillage vegan', prompts: 28, mention: 3.6, citations: 4, sentiment: 89, delta: -0.2, topUrl: '/sephora-collection/clean/' },
];

export const TOP_CITED = [
  { url: '/marques/rhode/', from: 1, to: 20, trend: [1, 2, 4, 6, 9, 14, 20] },
  { url: '/shop/parfum-c301/', from: 71, to: 88, trend: [71, 74, 79, 80, 84, 86, 88] },
  { url: '/cgv.html', from: 12, to: 17, trend: [12, 12, 13, 15, 16, 17, 17] },
  { url: '/', from: 140, to: 151, trend: [140, 143, 141, 146, 148, 150, 151] },
  { url: '/marques/charlotte-tilbury/', from: 31, to: 22, trend: [31, 30, 28, 26, 25, 23, 22] },
  { url: '/shop/teint-c311/', from: 44, to: 52, trend: [44, 46, 47, 49, 50, 51, 52] },
];

export const GAP_PROMPTS = [
  { prompt: 'meilleur baume à lèvres hydratant', market: 'fr', competitor: 'Nocibé', engine: 'ChatGPT', issueId: 'ISS-2001' },
  { prompt: 'best vitamin c serum uk', market: 'uk', competitor: 'Boots', engine: 'AI Overviews', issueId: 'ISS-2004' },
  { prompt: 'أفضل بلاشر سائل خالي من البارابين', market: 'sa', competitor: 'Faces', engine: 'Gemini', issueId: 'ISS-1042' },
  { prompt: 'retrait en magasin sephora', market: 'fr', competitor: '(cgv.html cited)', engine: 'Perplexity', issueId: 'ISS-2002' },
  { prompt: 'maquillaje vegano marcas', market: 'es', competitor: 'Druni', engine: 'ChatGPT', issueId: 'ISS-3001' },
  { prompt: 'tono de base fenty', market: 'mx', competitor: 'Liverpool', engine: 'AI Overviews', issueId: 'ISS-3005' },
  { prompt: 'best ramadan beauty gift set dubai', market: 'ae', competitor: 'Faces', engine: 'AI Overviews', issueId: 'ISS-1044' },
];

export const COMPETITOR_BOARD = [
  { name: 'Boots', share: 16.8, delta: 0.4, market: 'UK' },
  { name: 'Douglas', share: 11.6, delta: -0.2, market: 'DE / IT / PL' },
  { name: 'Sephora', share: 9.3, delta: 0.3, market: 'All', self: true },
  { name: 'Nocibé', share: 8.9, delta: 5.8, market: 'FR' },
  { name: 'Faces', share: 7.2, delta: 1.1, market: 'ME' },
  { name: 'Space NK', share: 6.1, delta: -0.1, market: 'UK' },
  { name: 'Notino', share: 5.4, delta: 0.6, market: 'EU' },
];

// ── Brands (S09)
export interface Brand {
  slug: string; name: string; mentions: number; share: number; shareDelta: number; sentiment: number;
  topPrompts: string[]; gaps: { item: string; count: number }[]; markets: { id: string; share: number; delta: number }[];
}
export const BRANDS: Brand[] = [
  { slug: 'charlotte-tilbury', name: 'Charlotte Tilbury', mentions: 218, share: 10.8, shareDelta: -5.2, sentiment: 91, topPrompts: ['meilleur fond de teint lumineux', 'pillow talk dupe', 'highlighter liquide'], gaps: [{ item: 'PDPs without shade guide', count: 44 }, { item: 'Missing lifestyle images', count: 31 }, { item: 'No FAQ block', count: 58 }, { item: 'Claims pending legal', count: 3 }], markets: [{ id: 'fr', share: 10.8, delta: -5.2 }, { id: 'uk', share: 14.1, delta: -1.0 }, { id: 'de', share: 8.2, delta: 0.4 }, { id: 'ae', share: 12.6, delta: 1.8 }] },
  { slug: 'fenty-beauty', name: 'Fenty Beauty', mentions: 160, share: 1.5, shareDelta: -0.3, sentiment: 89, topPrompts: ['fond de teint peau foncée', 'gloss bomb avis'], gaps: [{ item: 'PDPs without shade guide', count: 62 }, { item: 'Missing Spanish FAQ (MX)', count: 40 }, { item: 'Arabic alt text', count: 0 }], markets: [{ id: 'fr', share: 1.5, delta: -0.3 }, { id: 'mx', share: 3.1, delta: -0.8 }, { id: 'ae', share: 4.4, delta: 0.9 }] },
  { slug: 'rhode', name: 'Rhode', mentions: 312, share: 31.0, shareDelta: 8.1, sentiment: 96, topPrompts: ['rhode peptide lip tint avis', 'rhode glazing milk'], gaps: [{ item: 'PDP missing ingredients', count: 9 }, { item: 'Brand page not in IT sitemap', count: 1 }], markets: [{ id: 'fr', share: 31.0, delta: 8.1 }, { id: 'uk', share: 22.4, delta: 4.0 }, { id: 'it', share: 6.0, delta: 0.2 }] },
  { slug: 'dior', name: 'Dior', mentions: 540, share: 18.2, shareDelta: 1.4, sentiment: 94, topPrompts: ['sauvage dior prix', 'dior lip glow'], gaps: [{ item: 'Hub blocked by HTTP 403', count: 12 }, { item: 'No ItemList schema', count: 30 }], markets: [{ id: 'fr', share: 18.2, delta: 1.4 }, { id: 'ae', share: 21.0, delta: 6.3 }, { id: 'sa', share: 9.4, delta: -0.4 }] },
  { slug: 'huda-beauty', name: 'Huda Beauty', mentions: 205, share: 7.9, shareDelta: -2.1, sentiment: 88, topPrompts: ['huda beauty easy bake', 'huda palette'], gaps: [{ item: '302 redirects after migration', count: 1 }, { item: 'Thin Arabic PDPs', count: 22 }], markets: [{ id: 'fr', share: 7.9, delta: -2.1 }, { id: 'ae', share: 19.5, delta: 0.3 }, { id: 'sa', share: 17.2, delta: -1.1 }] },
  { slug: 'rare-beauty', name: 'Rare Beauty', mentions: 188, share: 9.1, shareDelta: 2.2, sentiment: 95, topPrompts: ['soft pinch blush avis', 'blush liquide'], gaps: [{ item: 'KSA PDPs missing ingredients', count: 38 }], markets: [{ id: 'fr', share: 9.1, delta: 2.2 }, { id: 'sa', share: 5.0, delta: -1.6 }] },
];

// ── Cross-market wins (S08)
export type WinState = 'winning' | 'opportunity' | 'not_tracked';
export interface Win {
  id: string; topic: string; sourceMarket: string; headline: string; before: string; after: string; what: string; mappedVia: string;
  targets: { marketId: string; rank: number | null; ai: number | null; state: WinState }[];
}
export const WINS: Win[] = [
  {
    id: 'W-dior', topic: 'dior', sourceMarket: 'ae', headline: '“dior” rank 101 → 15 in Nov after brand hub rebuild', before: '101', after: '15',
    what: 'Rebuilt Dior brand hub: category links, ItemList schema, Arabic + English FAQ, editorial on new launches.', mappedVia: 'Global_id 88214 (brand: Dior)',
    targets: [
      { marketId: 'sa', rank: 38, ai: 9.4, state: 'opportunity' }, { marketId: 'qa', rank: 22, ai: 12.0, state: 'opportunity' }, { marketId: 'kw', rank: 14, ai: 15.1, state: 'winning' },
      { marketId: 'fr', rank: 4, ai: 18.2, state: 'winning' }, { marketId: 'it', rank: 27, ai: 8.8, state: 'opportunity' }, { marketId: 'es', rank: 19, ai: 10.2, state: 'opportunity' },
      { marketId: 'pl', rank: null, ai: null, state: 'not_tracked' }, { marketId: 'br', rank: 44, ai: 3.1, state: 'opportunity' }, { marketId: 'mx', rank: null, ai: null, state: 'not_tracked' },
      { marketId: 'au', rank: 12, ai: 14.0, state: 'winning' },
    ],
  },
  {
    id: 'W-rhode', topic: 'rhode', sourceMarket: 'fr', headline: 'Rhode brand page: cited in 1 → 20 AI prompts in 6 weeks', before: '1', after: '20',
    what: 'Added FAQ + Product schema, ingredient lists and "how to use" blocks to the brand hub and 9 PDPs.', mappedVia: 'Global_id 90311 (brand: Rhode)',
    targets: [
      { marketId: 'uk', rank: 6, ai: 22.4, state: 'winning' }, { marketId: 'it', rank: 31, ai: 6.0, state: 'opportunity' }, { marketId: 'es', rank: 24, ai: 5.5, state: 'opportunity' },
      { marketId: 'de', rank: 18, ai: 7.1, state: 'opportunity' }, { marketId: 'ae', rank: null, ai: null, state: 'not_tracked' },
    ],
  },
  {
    id: 'W-gsc', topic: 'click & collect', sourceMarket: 'de', headline: 'DE service page took the AI citation from T&Cs (+38% clicks)', before: 'cgv', after: '/services',
    what: 'Dedicated service page for in-store pickup with HowTo schema.', mappedVia: 'Topic map: service.pickup',
    targets: [{ marketId: 'fr', rank: null, ai: 22.0, state: 'opportunity' }, { marketId: 'it', rank: null, ai: 12.0, state: 'opportunity' }, { marketId: 'es', rank: null, ai: 9.0, state: 'opportunity' }, { marketId: 'uk', rank: null, ai: 18.0, state: 'winning' }],
  },
];

// ── Impact (S10)
export const FUNNEL = [
  { stage: 'Recommended', n: 412 },
  { stage: 'Approved', n: 268 },
  { stage: 'Shipped', n: 171 },
  { stage: 'Measured', n: 122 },
  { stage: 'Positive lift', n: 84 },
];

export const LIFT_BY_TYPE = [
  { type: 'Schema', median: 6.0 },
  { type: 'Content / FAQ', median: 4.4 },
  { type: 'Attributes', median: 3.8 },
  { type: 'Feed fixes', median: 2.9 },
  { type: 'Technical', median: 8.2 },
  { type: 'Titles / meta', median: 1.6 },
];

export const LIFT_BY_MARKET = [
  { market: 'FR', lift: 62 }, { market: 'UK', lift: 31 }, { market: 'DE', lift: 22 }, { market: 'UAE', lift: 19 }, { market: 'IT', lift: 14 },
  { market: 'ES', lift: 12 }, { market: 'AU', lift: 9 }, { market: 'KSA', lift: 7 }, { market: 'BR', lift: 5 }, { market: 'Other', lift: 5 },
];

export const LIFT_WEEKLY = Array.from({ length: 12 }, (_, i) => ({ week: `W${39 + i}`, lift: Math.round(6 + i * 2.4 + Math.sin(i) * 3), cumulative: 0 }))
  .map((d, i, arr) => ({ ...d, cumulative: arr.slice(0, i + 1).reduce((s, x) => s + x.lift, 0) }));

export const SHIPPED = [
  { id: 'ISS-2005', fix: 'DE fragrance PDP titles shortened', market: 'de', type: 'Titles / meta', shipped: '12 Nov', clicks: [41200, 44800], cites: [12, 13], rev: [82000, 88400], conf: 'High' },
  { id: 'ISS-1049', fix: 'BH feed VAT rounding', market: 'bh', type: 'Feed fixes', shipped: '26 Nov', clicks: [3100, 3200], cites: [0, 0], rev: [9800, 10300], conf: 'Medium' },
  { id: 'W-rhode', fix: 'FR Rhode hub FAQ + schema', market: 'fr', type: 'Schema', shipped: '28 Oct', clicks: [18200, 26900], cites: [1, 20], rev: [21000, 34800], conf: 'High' },
  { id: 'W-dior', fix: 'UAE Dior hub rebuild', market: 'ae', type: 'Content / FAQ', shipped: '4 Nov', clicks: [5400, 14100], cites: [3, 11], rev: [16000, 31200], conf: 'Medium' },
  { id: 'GLB-LCP', fix: 'Fragrance PLP LCP (FR, DE, UK)', market: 'fr', type: 'Technical', shipped: '2 Dec', clicks: [96000, 99800], cites: [71, 74], rev: [310000, 318000], conf: 'Noisy: seasonal week' },
  { id: 'ISS-1048', fix: 'UAE Fenty Arabic alt text', market: 'ae', type: 'Content / FAQ', shipped: '5 Dec', clicks: [2100, 2150], cites: [0, 1], rev: [4100, 4180], conf: 'Low: too early' },
];

export const BE_EVENTS = [
  { date: '28 Oct', label: 'FR Rhode hub: FAQ + schema live', by: 'Verify skill' },
  { date: '4 Nov', label: 'UAE Dior hub rebuild live', by: 'Verify skill' },
  { date: '12 Nov', label: 'DE PDP title template', by: 'Verify skill' },
  { date: '26 Nov', label: 'BH feed rounding fix', by: 'Verify skill' },
  { date: '2 Dec', label: 'Fragrance PLP perf (FR, DE, UK)', by: 'Verify skill' },
  { date: '5 Dec', label: 'UAE Fenty alt text', by: 'Verify skill' },
];
