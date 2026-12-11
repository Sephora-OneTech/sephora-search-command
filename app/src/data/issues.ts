import type { Team } from './personas';

export type Tier = 'auto' | 'approval' | 'human';
export type IssueType = 'Technical' | 'Content' | 'AEO' | 'Feed' | 'Attribute';
export type Status =
  | 'proposed' | 'approved' | 'in_jira' | 'in_progress' | 'live' | 'verified'
  | 'snoozed' | 'rejected' | 'ready';

export const KANBAN: { id: Status; label: string }[] = [
  { id: 'proposed', label: 'Proposed' },
  { id: 'approved', label: 'Approved' },
  { id: 'in_jira', label: 'In Jira' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'live', label: 'Live' },
  { id: 'verified', label: 'Verified' },
];

export const STATUS_LABEL: Record<Status, string> = {
  proposed: 'Proposed', approved: 'Approved', in_jira: 'In Jira', in_progress: 'In progress',
  live: 'Live', verified: 'Verified', snoozed: 'Snoozed', rejected: 'Rejected', ready: 'Ready to publish',
};

export type EvidenceSource = 'AI Brand Presence' | 'AEO Recs' | 'SEO Recs' | 'GSC' | 'GA' | 'DCX' | 'SOV' | 'Site Audit' | 'PIM';

export interface Evidence {
  source: EvidenceSource;
  title: string;
  summary: string;
  date: string;
  detail?: { label: string; value: string }[];
}

export interface FixDiff {
  kind: 'copy' | 'schema' | 'attribute' | 'ticket';
  label: string;
  current: string;
  proposed: string;
}

export interface TimelineEvent {
  label: string;
  who?: string;
  at?: string;
  state: 'done' | 'pending' | 'new';
}

export interface Issue {
  id: string;
  title: string;
  type: IssueType;
  marketIds: string[];
  hub: 'EU' | 'SEA' | 'ME' | 'LATAM' | 'Global';
  url: string;
  page: string;
  revenue: number;
  confidence: number;
  tier: Tier;
  status: Status;
  team: Team;
  signal: string;
  agent: string;
  due: string;
  jiraKey?: string;
  assignee?: string;
  global?: boolean;
  summary: string;
  evidence: Evidence[];
  rootCauses: { label: string; pct: number }[];
  fix: FixDiff;
  guardrail: { status: 'ok' | 'warn'; notes: string[] };
  timeline: TimelineEvent[];
  approvalGroup?: 'Content changes' | 'Attribute writes' | 'Feed writes' | 'Global tickets' | 'Claims (legal)';
  slaHours?: number;
  release?: string;
}

const tl = (...done: [string, string?, string?][]): TimelineEvent[] => {
  const base = done.map(([label, who, at]) => ({ label, who, at, state: 'done' as const }));
  const all = ['Detected', 'Planned', 'Approved', 'Jira ticket', 'Deployed', 'BrightEdge event logged', 'Lift measured'];
  const pending = all.slice(base.length).map(label => ({ label, state: 'pending' as const }));
  return [...base, ...pending];
};

export const ISSUES: Issue[] = [
  // ───────────── Flow A: ME hub, KSA ingredient attribute ─────────────
  {
    id: 'ISS-1042', title: 'KSA Arabic PDPs missing ingredient attribute; not cited for 14 prompts',
    type: 'Attribute', marketIds: ['sa'], hub: 'ME', url: 'sephora.me/sa-ar/p/rare-beauty-soft-pinch-liquid-blush', page: 'Rare Beauty Soft Pinch Liquid Blush (+37 PDPs)',
    revenue: 62000, confidence: 78, tier: 'approval', status: 'proposed', team: 'Content', signal: 'AI citation gap', agent: 'ME hub', due: 'Wed',
    summary: 'For 14 Arabic prompts about ingredient-safe makeup, ChatGPT and Google AI Overviews cite Faces and Namshi instead of Sephora. 38 KSA PDPs have an empty "المكونات" (ingredients) attribute in PIM, while the EN versions have it. Competitor pages expose ingredients as structured data.',
    evidence: [
      { source: 'AI Brand Presence', title: 'Prompt: "أفضل بلاشر سائل خالي من البارابين"', summary: 'Sephora not cited in 14 / 14 runs. Cited instead: faces.com/sa-ar (9), namshi.com (5).', date: '8 Dec 2026', detail: [{ label: 'Engines', value: 'ChatGPT, AI Overviews, Gemini' }, { label: 'Prompts affected', value: '14' }] },
      { source: 'PIM', title: 'Attribute completeness · sa-ar', summary: '"ingredients_ar" empty on 38 of 412 makeup PDPs; "ingredients_en" filled on all 38.', date: '9 Dec 2026' },
      { source: 'AEO Recs', title: 'Recommendation: add ingredient list + Product schema', summary: 'Competitor PDP has full INCI list and Product.additionalProperty markup.', date: '8 Dec 2026' },
      { source: 'GA', title: 'Revenue on affected PDPs', summary: '€41.2K organic revenue in Nov across 38 PDPs; −12% vs Oct.', date: '1 Dec 2026' },
    ],
    rootCauses: [{ label: 'PIM attribute "ingredients_ar" missing', pct: 72 }, { label: 'Thin Arabic reviews', pct: 18 }, { label: 'Feed field dropped by Productsup', pct: 10 }],
    fix: { kind: 'attribute', label: 'PIM attribute write · ingredients_ar (38 SKUs)', current: 'ingredients_ar: —\ningredients_en: Water, Dimethicone, Propanediol, Glycerin…\nschema: Product (no additionalProperty)', proposed: 'ingredients_ar: ماء، ديميثيكون، بروبانيديول، جلسرين…\ningredients_en: Water, Dimethicone, Propanediol, Glycerin…\nschema: Product + additionalProperty[ingredients]' },
    guardrail: { status: 'ok', notes: ['No unapproved claims (GCC rules)', 'Translation via approved glossary v4'] },
    timeline: tl(['Detected', 'ME hub agent · Sense', 'Mon 06:02'], ['Planned', 'Global orchestrator', 'Mon 06:05']),
    approvalGroup: 'Attribute writes', slaHours: 30,
  },
  {
    id: 'ISS-1043', title: 'UAE hreflang points ae-en PDPs to sa-ar; duplicate Arabic pages indexed',
    type: 'Technical', marketIds: ['ae', 'sa'], hub: 'ME', url: 'sephora.me/ae-en/brands/dior', page: 'Brand & PDP templates',
    revenue: 38000, confidence: 84, tier: 'human', status: 'proposed', team: 'SEO', signal: 'Indexing', agent: 'ME hub', due: 'Thu',
    summary: 'Since release 24.48, hreflang on ae-en points to sa-ar alternates. Google indexes the sa-ar page for UAE queries, which lowers CTR (wrong currency SAR).',
    evidence: [
      { source: 'Site Audit', title: 'hreflang mismatch', summary: '1,214 ae-en URLs with hreflang="ar-AE" pointing to /sa-ar/.', date: '9 Dec 2026' },
      { source: 'GSC', title: 'CTR drop · UAE', summary: 'CTR on brand queries 6.1% → 4.3% since 26 Nov.', date: '10 Dec 2026' },
    ],
    rootCauses: [{ label: 'Template regression in release 24.48', pct: 81 }, { label: 'CDN cache of old sitemap', pct: 19 }],
    fix: { kind: 'ticket', label: 'Template fix (human only)', current: '<link rel="alternate" hreflang="ar-AE" href="/sa-ar/…">', proposed: '<link rel="alternate" hreflang="ar-AE" href="/ae-ar/…">\n<link rel="alternate" hreflang="ar-SA" href="/sa-ar/…">' },
    guardrail: { status: 'ok', notes: ['Technical change: no claims'] },
    timeline: tl(['Detected', 'ME hub agent', 'Mon 06:02'], ['Planned', 'Global orchestrator', 'Mon 06:05']),
    approvalGroup: 'Global tickets', slaHours: 48, release: '24.48',
  },
  {
    id: 'ISS-1044', title: 'UAE “Ramadan gift sets” category has 40 words of copy; AI cites Faces',
    type: 'Content', marketIds: ['ae'], hub: 'ME', url: 'sephora.me/ae-en/gifts/ramadan', page: 'Ramadan gift sets (category)',
    revenue: 29000, confidence: 69, tier: 'approval', status: 'proposed', team: 'Content', signal: 'AI citation gap', agent: 'ME hub', due: 'Fri',
    summary: 'Seasonal demand starts in 9 weeks. Category copy is thin and has no FAQ; AI Overviews cite faces.com for 6 gifting prompts.',
    evidence: [{ source: 'AI Brand Presence', title: 'Prompt: "best ramadan beauty gift set dubai"', summary: 'Sephora cited 0 / 6 runs; Faces 5 / 6.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'Thin category copy, no FAQ', pct: 66 }, { label: 'Missing ItemList schema', pct: 34 }],
    fix: { kind: 'copy', label: 'Category intro + FAQ', current: 'Discover our Ramadan gift sets.', proposed: 'Celebrate Ramadan with curated beauty gift sets, from oud fragrances to skincare rituals. Free gift wrapping and same-day delivery in Dubai.\n\nFAQ: What are the best Ramadan gifts for her? …' },
    guardrail: { status: 'ok', notes: ['No unapproved claims (GCC rules)'] },
    timeline: tl(['Detected', 'ME hub agent', 'Mon 06:02'], ['Planned', 'Global orchestrator', 'Mon 06:05']),
    approvalGroup: 'Content changes', slaHours: 52,
  },
  {
    id: 'ISS-1045', title: 'KSA AI sentiment on “delivery” turned negative (61% positive)', type: 'AEO', marketIds: ['sa'], hub: 'ME',
    url: 'sephora.me/sa-ar/help/delivery', page: 'Delivery help page', revenue: 15000, confidence: 58, tier: 'approval', status: 'approved', team: 'Content',
    signal: 'AI sentiment', agent: 'ME hub', due: 'Fri',
    summary: 'AI answers mention "slow delivery to Riyadh" based on an outdated help page that still says 5–7 days.',
    evidence: [{ source: 'AI Brand Presence', title: 'Sentiment · delivery topic', summary: '61% positive (−14 pts in 4 weeks).', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'Outdated delivery page', pct: 64 }, { label: 'Third-party review sites', pct: 36 }],
    fix: { kind: 'copy', label: 'Help page update', current: 'Delivery within 5–7 working days.', proposed: 'Next-day delivery in Riyadh, Jeddah and Dammam; 2–3 days elsewhere in KSA.' },
    guardrail: { status: 'ok', notes: ['Delivery SLA verified with ops table'] },
    timeline: tl(['Detected', 'ME hub agent', 'Mon 06:02'], ['Planned', 'Global orchestrator', 'Mon 06:05'], ['Approved', 'Omar Haddad', 'Mon 09:12']),
  },
  {
    id: 'ISS-1046', title: 'Kuwait feed: GTIN missing on 212 SKUs; dropped from Google Shopping', type: 'Feed', marketIds: ['kw'], hub: 'ME',
    url: 'productsup › kw-google', page: 'Google Merchant feed', revenue: 18000, confidence: 88, tier: 'approval', status: 'in_jira', team: 'PIM/Feed', jiraKey: 'SEPH-AEO-1031',
    signal: 'Feed error', agent: 'ME hub', due: 'Tue',
    summary: 'Productsup mapping dropped gtin for the KW channel after a template change.',
    evidence: [{ source: 'PIM', title: 'Feed diagnostics', summary: '212 items disapproved: "Missing GTIN".', date: '7 Dec 2026' }],
    rootCauses: [{ label: 'Productsup mapping change', pct: 90 }, { label: 'Supplier data', pct: 10 }],
    fix: { kind: 'attribute', label: 'Feed mapping', current: 'gtin ← (unmapped)', proposed: 'gtin ← pim.ean13' },
    guardrail: { status: 'ok', notes: ['Feed write needs approval'] },
    timeline: tl(['Detected', 'ME hub agent', 'Mon 06:02'], ['Planned', 'Global orchestrator', 'Mon 06:05'], ['Approved', 'Omar Haddad', 'Mon 08:40'], ['Jira ticket', 'SEPH-AEO-1031', 'Mon 08:41']),
    approvalGroup: 'Feed writes',
  },
  {
    id: 'ISS-1047', title: 'Qatar PDPs have no FAQ schema; competitors win “how to use” prompts', type: 'AEO', marketIds: ['qa'], hub: 'ME',
    url: 'sephora.me/qa-en/p/*', page: 'PDP template · QA', revenue: 21000, confidence: 64, tier: 'approval', status: 'in_progress', team: 'SEO', jiraKey: 'SEPH-AEO-1029',
    signal: 'AEO rec', agent: 'ME hub', due: 'Thu',
    summary: 'FAQ blocks exist in EN but are not marked up on QA pages.', evidence: [{ source: 'AEO Recs', title: 'FAQPage markup missing', summary: '1,920 QA PDPs.', date: '6 Dec 2026' }],
    rootCauses: [{ label: 'Locale flag off for FAQ schema', pct: 77 }, { label: 'Other', pct: 23 }],
    fix: { kind: 'schema', label: 'JSON-LD', current: '— none —', proposed: '{ "@type": "FAQPage", "mainEntity": [ … ] }' },
    guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Omar Haddad'], ['Jira ticket', 'SEPH-AEO-1029']),
  },
  {
    id: 'ISS-1048', title: 'UAE Fenty Beauty PDP images missing alt text (Arabic)', type: 'Content', marketIds: ['ae'], hub: 'ME',
    url: 'sephora.me/ae-ar/brands/fenty-beauty', page: 'Fenty Beauty PDPs', revenue: 12000, confidence: 71, tier: 'auto', status: 'live', team: 'Content', jiraKey: 'SEPH-AEO-1018',
    signal: 'Accessibility', agent: 'ME hub', due: '—',
    summary: 'Auto-generated alt text deployed via approved template.', evidence: [{ source: 'Site Audit', title: 'Missing alt', summary: '640 images.', date: '2 Dec 2026' }],
    rootCauses: [{ label: 'Asset import without alt', pct: 100 }],
    fix: { kind: 'copy', label: 'Alt text', current: 'alt=""', proposed: 'alt="فينتي بيوتي - كريم أساس Pro Filt’r"' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Auto (🤖 tier)'], ['Jira ticket', 'SEPH-AEO-1018'], ['Deployed', 'CMS', 'Fri 14:20']),
  },
  {
    id: 'ISS-1049', title: 'Bahrain feed price mismatch vs site (VAT rounding)', type: 'Feed', marketIds: ['bh'], hub: 'ME',
    url: 'productsup › bh-google', page: 'Google Merchant feed', revenue: 9000, confidence: 82, tier: 'approval', status: 'verified', team: 'PIM/Feed', jiraKey: 'SEPH-AEO-1004',
    signal: 'Feed error', agent: 'ME hub', due: '—', summary: 'Fixed and verified: disapprovals back to 0.', evidence: [{ source: 'PIM', title: 'Price mismatch', summary: '88 items.', date: '24 Nov 2026' }],
    rootCauses: [{ label: 'VAT rounding', pct: 100 }], fix: { kind: 'attribute', label: 'Feed rule', current: 'round(price)', proposed: 'round(price, 3)' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Omar Haddad'], ['Jira ticket', 'SEPH-AEO-1004'], ['Deployed'], ['BrightEdge event logged'], ['Lift measured', 'Verify skill', '+3.1% clicks']),
  },
  {
    id: 'ISS-1050', title: 'Oman: 0 prompts tracked; AI visibility unknown', type: 'AEO', marketIds: ['om'], hub: 'ME',
    url: 'BrightEdge › 334604 › AI Catalyst', page: 'Account setup', revenue: 6000, confidence: 90, tier: 'human', status: 'proposed', team: 'SEO',
    signal: 'Coverage gap', agent: 'ME hub', due: 'Fri', summary: 'The OM account has keywords but no prompt groups. Suggest copying the UAE prompt set (mapped via Global_id).',
    evidence: [{ source: 'AI Brand Presence', title: 'No prompts', summary: 'Account 334604 has 0 prompt groups.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'Account not configured', pct: 100 }], fix: { kind: 'ticket', label: 'Setup task', current: '0 prompt groups', proposed: 'Import 74 prompt groups from UAE (mapped via Global_id)' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Global tickets', slaHours: 70,
  },

  // ───────────── Flow B: FR content editor, Rhode PDP ─────────────
  {
    id: 'ISS-2001', title: 'PDP missing skin-type & ingredients copy; not cited for lip-balm prompts', type: 'Content', marketIds: ['fr'], hub: 'EU',
    url: 'sephora.fr/p/rhode-peptide-lip-tint-P10052', page: 'Rhode Peptide Lip Tint', revenue: 48000, confidence: 78, tier: 'approval', status: 'approved', team: 'Content', jiraKey: 'SEPH-AEO-0998', assignee: 'P3',
    signal: 'AI citation gap', agent: 'EU hub', due: 'Wed',
    summary: 'For "meilleur baume à lèvres hydratant", AI engines cite Nocibé and Notino. Their pages answer skin type, ingredients and how to use; ours has a 2-line description. The agent drafted new copy for review.',
    evidence: [
      { source: 'AI Brand Presence', title: 'Prompt: "meilleur baume à lèvres hydratant"', summary: 'Sephora not cited in 11 / 12 runs. Cited instead: nocibe.fr/rhode-peptide-lip-tint, notino.fr.', date: '8 Dec 2026', detail: [{ label: 'Prompt group', value: 'Lèvres · soin (42 prompts)' }] },
      { source: 'AEO Recs', title: 'Competitor page structure', summary: 'Competitor page has FAQ + Product schema, ingredients list and skin-type section.', date: '8 Dec 2026' },
      { source: 'GA', title: 'Page revenue', summary: '€12.4K in Nov; conversion 4.1%.', date: '1 Dec 2026' },
    ],
    rootCauses: [{ label: 'Thin PDP copy (no ingredients / skin type)', pct: 72 }, { label: 'Thin reviews (14)', pct: 18 }, { label: 'Feed field dropped', pct: 10 }],
    fix: {
      kind: 'copy', label: 'PDP description · FR',
      current: 'Un baume teinté pour des lèvres sublimées.\nDisponible en 6 teintes.',
      proposed: 'Un baume teinté aux peptides qui hydrate et repulpe visiblement les lèvres. Cliniquement prouvé pour hydrater pendant 24h.\n\nPour quel type de peau ? Tous types de lèvres, y compris sèches et sensibles.\nIngrédients clés : peptides, beurre de karité, extrait de babassu.\nConseil d’utilisation : appliquer seul ou sur un rouge à lèvres.',
    },
    guardrail: { status: 'warn', notes: ['"Cliniquement prouvé" (clinically proven) needs legal approval under FR claims rules'] },
    timeline: tl(['Detected', 'EU hub agent · Sense', 'Mon 06:01'], ['Planned', 'Global orchestrator', 'Mon 06:05'], ['Approved', 'Camille Laurent', 'Mon 10:02'], ['Jira ticket', 'SEPH-AEO-0998', 'Mon 10:02']),
    approvalGroup: 'Content changes', slaHours: 20,
  },
  {
    id: 'ISS-2002', title: 'cgv.html is the main AI citation for 17 prompts; content outdated', type: 'AEO', marketIds: ['fr'], hub: 'EU',
    url: 'sephora.fr/cgv.html', page: 'Conditions générales de vente', revenue: 35000, confidence: 74, tier: 'approval', status: 'proposed', team: 'Content',
    signal: 'Wrong page cited', agent: 'EU hub', due: 'Thu',
    summary: 'For "retrait en magasin" and 16 other service prompts, AI cites the T&Cs page, which still describes the 2024 click & collect rules. A dedicated service page would be cited instead.',
    evidence: [{ source: 'AI Brand Presence', title: 'Citations of cgv.html', summary: 'Cited for 17 prompts (e.g. "retrait en magasin sephora").', date: '8 Dec 2026' }, { source: 'SEO Recs', title: 'No service hub page', summary: 'No /services/ page targets click & collect.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'No dedicated service page', pct: 70 }, { label: 'Outdated T&Cs content', pct: 30 }],
    fix: { kind: 'copy', label: 'New page: /services/retrait-en-magasin', current: '(no page)', proposed: 'Retrait en magasin gratuit en 2h dans 300+ boutiques Sephora…' },
    guardrail: { status: 'ok', notes: ['No claims'] }, timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Content changes', slaHours: 44,
  },
  {
    id: 'ISS-2003', title: 'Charlotte Tilbury FR: AI share down 5.2 pts; PDPs lack shade guidance', type: 'Content', marketIds: ['fr'], hub: 'EU',
    url: 'sephora.fr/marques/charlotte-tilbury', page: 'Charlotte Tilbury brand hub', revenue: 31000, confidence: 61, tier: 'approval', status: 'in_progress', team: 'Content', jiraKey: 'SEPH-AEO-0987', assignee: 'P3',
    signal: 'AI share drop', agent: 'EU hub', due: 'Fri',
    summary: 'Share of AI mentions for Charlotte Tilbury FR fell from 16.0% to 10.8%. Competitor pages include shade-matching guidance.',
    evidence: [{ source: 'AI Brand Presence', title: 'AI Cube · Charlotte Tilbury', summary: '218 mentions, 10.8% share (−5.2 pts).', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'No shade guidance', pct: 58 }, { label: 'Brand assets outdated', pct: 42 }],
    fix: { kind: 'copy', label: 'Shade guide block', current: '—', proposed: 'Trouvez votre teinte Airbrush Flawless : 44 nuances…' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Camille Laurent'], ['Jira ticket', 'SEPH-AEO-0987']),
  },
  {
    id: 'ISS-2004', title: 'UK: Boots cited 2× more for “best vitamin c serum”', type: 'AEO', marketIds: ['uk'], hub: 'EU',
    url: 'sephora.co.uk/shop/skincare/serums', page: 'Serums category', revenue: 27000, confidence: 66, tier: 'approval', status: 'proposed', team: 'Content',
    signal: 'Competitor gap', agent: 'EU hub', due: 'Thu',
    summary: 'UK AI mention share is 9.3% vs Boots 16.8%. Our serum category has no comparison content.',
    evidence: [{ source: 'AI Brand Presence', title: 'UK mention share', summary: 'Sephora 9.3%, Boots 16.8%, Space NK 6.1%.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'No comparison / guide content', pct: 63 }, { label: 'Fewer reviews', pct: 37 }],
    fix: { kind: 'copy', label: 'Guide block', current: '—', proposed: 'How to choose a vitamin C serum: concentration, stability, skin type…' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Content changes', slaHours: 60,
  },
  {
    id: 'ISS-2005', title: 'DE: PDP titles truncated in SERP for 1,100 fragrance SKUs', type: 'Content', marketIds: ['de'], hub: 'EU',
    url: 'sephora.de/p/*', page: 'Fragrance PDPs', revenue: 14000, confidence: 72, tier: 'auto', status: 'verified', team: 'SEO', jiraKey: 'SEPH-AEO-0950',
    signal: 'SEO rec', agent: 'EU hub', due: '—', summary: 'Shortened titles shipped; CTR +0.8 pts.', evidence: [{ source: 'SEO Recs', title: 'Title length', summary: '1,100 titles > 65 chars.', date: '10 Nov 2026' }],
    rootCauses: [{ label: 'Template concatenation', pct: 100 }], fix: { kind: 'copy', label: 'Title template', current: '{brand} {name} {size} {type} | Sephora Deutschland', proposed: '{brand} {name} {type} | Sephora' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Auto'], ['Jira ticket', 'SEPH-AEO-0950'], ['Deployed'], ['BrightEdge event logged'], ['Lift measured', 'Verify skill', '+0.8 pts CTR']),
  },
  {
    id: 'ISS-2006', title: 'IT: Rhode brand page not in sitemap', type: 'Technical', marketIds: ['it'], hub: 'EU', url: 'sephora.it/marchi/rhode', page: 'Rhode brand page',
    revenue: 11000, confidence: 92, tier: 'auto', status: 'in_jira', team: 'SEO', jiraKey: 'SEPH-AEO-1035', signal: 'Indexing', agent: 'EU hub', due: 'Tue',
    summary: 'New brand page missing from sitemap-brands.xml.', evidence: [{ source: 'Site Audit', title: 'Sitemap', summary: 'URL absent.', date: '9 Dec 2026' }],
    rootCauses: [{ label: 'Sitemap job filter', pct: 100 }], fix: { kind: 'ticket', label: 'Sitemap', current: '—', proposed: '<url><loc>https://www.sephora.it/marchi/rhode</loc></url>' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Auto (🤖 tier)'], ['Jira ticket', 'SEPH-AEO-1035']),
  },
  {
    id: 'ISS-2007', title: 'FR: Huda Beauty directory −68K visits after URL migration', type: 'Technical', marketIds: ['fr'], hub: 'EU', url: 'sephora.fr/huda-beauty/', page: 'Huda Beauty directory',
    revenue: 44000, confidence: 76, tier: 'human', status: 'proposed', team: 'SEO', signal: 'Traffic drop', agent: 'EU hub', due: 'Wed',
    summary: '302 redirects instead of 301 after the brand URL migration; equity not passed.', evidence: [{ source: 'GSC', title: 'Clicks', summary: '−68K estimated visits MoM.', date: '9 Dec 2026' }],
    rootCauses: [{ label: '302 instead of 301', pct: 76 }, { label: 'Seasonality', pct: 24 }], fix: { kind: 'ticket', label: 'Redirect rule', current: '302 /huda-beauty/* → /marques/huda-beauty/*', proposed: '301 /huda-beauty/* → /marques/huda-beauty/*' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Global tickets', slaHours: 26,
  },
  // P4 attribute items
  {
    id: 'ISS-3001', title: 'ES/IT/PT: "vegan" attribute missing on 520 SKUs; not cited for vegan-makeup prompts', type: 'Attribute', marketIds: ['es', 'it', 'pt'], hub: 'EU',
    url: 'PIM › attribute: is_vegan', page: '520 SKUs', revenue: 33000, confidence: 70, tier: 'approval', status: 'proposed', team: 'PIM/Feed', assignee: 'P4',
    signal: 'Attribute gap', agent: 'EU hub', due: 'Thu', summary: 'The FR catalogue has is_vegan for the same Global_ids; ES/IT/PT do not.',
    evidence: [{ source: 'PIM', title: 'Completeness', summary: 'is_vegan empty on 520 SKUs in 3 markets.', date: '9 Dec 2026' }, { source: 'AI Brand Presence', title: 'Prompt: "maquillaje vegano"', summary: 'Sephora cited 1 / 10.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'Attribute not propagated from FR master', pct: 70 }, { label: 'Feed mapping', pct: 30 }],
    fix: { kind: 'attribute', label: 'Attribute write (bulk)', current: 'is_vegan: —', proposed: 'is_vegan: true (copied from FR via Global_id)' }, guardrail: { status: 'ok', notes: ['Source of truth: FR master PIM'] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Attribute writes', slaHours: 40,
  },
  {
    id: 'ISS-3002', title: 'OpenAI product feed: "skin_type" not mapped for 6 SEA markets', type: 'Feed', marketIds: ['sg', 'au', 'nz', 'ph', 'th', 'my'], hub: 'SEA',
    url: 'productsup › openai-sea', page: 'OpenAI shopping feed', revenue: 26000, confidence: 67, tier: 'approval', status: 'proposed', team: 'PIM/Feed', assignee: 'P4',
    signal: 'Feed gap', agent: 'SEA hub', due: 'Fri', summary: 'ChatGPT shopping answers filter by skin type; our feed omits the field.',
    evidence: [{ source: 'PIM', title: 'Feed schema', summary: 'skin_type unmapped in 6 channels.', date: '9 Dec 2026' }],
    rootCauses: [{ label: 'Feed mapping missing', pct: 85 }, { label: 'Attribute sparse in PIM', pct: 15 }],
    fix: { kind: 'attribute', label: 'Feed mapping', current: 'skin_type ← (unmapped)', proposed: 'skin_type ← pim.skin_type[]' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Feed writes', slaHours: 55,
  },
  {
    id: 'ISS-3003', title: 'BR: "shade_hex" missing on 1,300 foundation SKUs', type: 'Attribute', marketIds: ['br'], hub: 'LATAM', url: 'PIM › shade_hex', page: '1,300 SKUs',
    revenue: 19000, confidence: 63, tier: 'approval', status: 'proposed', team: 'PIM/Feed', assignee: 'P4', signal: 'Attribute gap', agent: 'LATAM hub', due: 'Fri',
    summary: 'Shade finder prompts favour Beleza na Web, whose feed exposes shade colour.', evidence: [{ source: 'PIM', title: 'Completeness', summary: 'shade_hex 12% complete.', date: '9 Dec 2026' }],
    rootCauses: [{ label: 'Attribute missing', pct: 80 }, { label: 'Image quality', pct: 20 }], fix: { kind: 'attribute', label: 'Attribute write', current: 'shade_hex: —', proposed: 'shade_hex: extracted from swatch images (✦ Agent)' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Attribute writes', slaHours: 66,
  },
  {
    id: 'ISS-3004', title: 'AU: price & availability stale in Google feed for 90 SKUs', type: 'Feed', marketIds: ['au'], hub: 'SEA', url: 'productsup › au-google', page: 'Google Merchant feed',
    revenue: 8000, confidence: 86, tier: 'auto', status: 'in_progress', team: 'PIM/Feed', jiraKey: 'SEPH-AEO-1022', signal: 'Feed error', agent: 'SEA hub', due: 'Tue', summary: 'Feed refresh job runs daily instead of hourly.',
    evidence: [{ source: 'PIM', title: 'Feed diagnostics', summary: '90 mismatches.', date: '9 Dec 2026' }], rootCauses: [{ label: 'Schedule', pct: 100 }], fix: { kind: 'attribute', label: 'Schedule', current: 'daily', proposed: 'hourly' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Auto'], ['Jira ticket', 'SEPH-AEO-1022']),
  },
  {
    id: 'ISS-3005', title: 'MX: Fenty Beauty PDPs lack Spanish FAQ; AI cites Liverpool', type: 'AEO', marketIds: ['mx'], hub: 'LATAM', url: 'sephora.com.mx/fenty-beauty', page: 'Fenty Beauty PDPs',
    revenue: 13000, confidence: 59, tier: 'approval', status: 'proposed', team: 'Content', signal: 'AI citation gap', agent: 'LATAM hub', due: 'Fri', summary: 'AI answers cite liverpool.com.mx for Fenty shade questions.',
    evidence: [{ source: 'AI Brand Presence', title: 'Prompt: "tono de base fenty"', summary: 'Sephora cited 2 / 10.', date: '8 Dec 2026' }], rootCauses: [{ label: 'No FAQ', pct: 59 }, { label: 'Other', pct: 41 }],
    fix: { kind: 'copy', label: 'FAQ', current: '—', proposed: '¿Cómo encuentro mi tono de Pro Filt’r? …' }, guardrail: { status: 'ok', notes: [] }, timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Content changes', slaHours: 70,
  },
  {
    id: 'ISS-3006', title: 'SG: "sunscreen for oily skin" prompts cite Watsons; PDP lacks SPF claims review', type: 'Content', marketIds: ['sg'], hub: 'SEA', url: 'sephora.sg/categories/sunscreen', page: 'Sunscreen category',
    revenue: 17000, confidence: 62, tier: 'approval', status: 'proposed', team: 'Legal', signal: 'Claims review', agent: 'SEA hub', due: 'Thu',
    summary: 'The proposed copy includes "dermatologist recommended"; needs legal review under SG HSA rules.', evidence: [{ source: 'AI Brand Presence', title: 'Prompt group: sunscreen', summary: 'Watsons cited 7 / 10.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'Missing skin-type guidance', pct: 62 }, { label: 'Other', pct: 38 }], fix: { kind: 'copy', label: 'Category copy', current: 'Shop sunscreen.', proposed: 'Lightweight, oil-free sunscreens for oily skin. Dermatologist recommended SPF 50 formulas…' },
    guardrail: { status: 'warn', notes: ['"Dermatologist recommended" needs legal approval (SG HSA)'] }, timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Claims (legal)', slaHours: 18,
  },
];

// ───────────── Global issues (deduped across markets by the orchestrator) ─────────────
export const ALL_MARKET_IDS = ['fr','cz','dk','de','gr','it','pl','pt','ro','es','ch','se','tr','uk','hr','be','sg','au','nz','ph','th','my','ae','sa','bh','qa','kw','om','br','mx'];

export const GLOBAL_ISSUES: Issue[] = [
  {
    id: 'GLB-403', title: 'BrightEdge crawler gets HTTP 403 on core page templates', type: 'Technical', global: true,
    marketIds: ['fr','de','it','es','uk','pl','be','ch','ae','sa','br','mx'], hub: 'Global', url: 'sephora.fr/shop/parfum-c301/', page: 'parfum-c301 · Dior hub · Rhode brand page (4 templates)',
    revenue: 640000, confidence: 91, tier: 'human', status: 'proposed', team: 'Platform', signal: 'Crawl blocked', agent: 'Global orchestrator', due: 'Wed',
    summary: 'Since 3 Dec the BrightEdge crawler receives HTTP 403 on 4 core templates in 12 markets, so the agents cannot read content or schema for 31% of revenue pages. The pattern matches the bot-protection rule shipped in release 24.49.',
    evidence: [
      { source: 'Site Audit', title: 'Crawl status', summary: '403 on 4 templates × 12 markets (18,400 URLs).', date: '9 Dec 2026' },
      { source: 'DCX', title: 'Page performance', summary: 'No data since 3 Dec for parfum-c301.', date: '9 Dec 2026' },
      { source: 'GA', title: 'Revenue on affected templates', summary: '€2.07M organic in Nov across 12 markets.', date: '1 Dec 2026' },
    ],
    rootCauses: [{ label: 'WAF bot rule in release 24.49 blocks BrightEdge UA', pct: 83 }, { label: 'Akamai geo rule', pct: 17 }],
    fix: { kind: 'ticket', label: 'Allowlist BrightEdge crawler (human only)', current: 'WAF rule 1187: block UA ~ /bot|crawler/ (except Googlebot, Bingbot)', proposed: 'WAF rule 1187: + allow "BrightEdge Crawler" from 64.15.x.x/24' },
    guardrail: { status: 'ok', notes: ['Security review required (🔒 tier)'] },
    timeline: tl(['Detected', '12 hub runs', 'Mon 06:02'], ['Planned', 'Global orchestrator · merged 12 → 1', 'Mon 06:05']),
    approvalGroup: 'Global tickets', slaHours: 22, release: '24.49',
  },
  {
    id: 'GLB-SCHEMA', title: 'No Product / Offer / AggregateRating schema on category pages', type: 'Technical', global: true, marketIds: ALL_MARKET_IDS, hub: 'Global',
    url: 'sephora.fr/shop/parfum-c301/', page: 'PLP template (all markets)', revenue: 410000, confidence: 80, tier: 'approval', status: 'in_jira', team: 'Platform', jiraKey: 'SEPH-AEO-880',
    signal: 'AEO rec', agent: 'Global orchestrator', due: 'Sprint 51',
    summary: '/shop/parfum-c301/ has 0 schema types; competitors expose Product, Offer, AggregateRating and ItemList. AEO recommendations exist for 14,410 FR URLs alone.',
    evidence: [{ source: 'AEO Recs', title: 'Schema gap', summary: 'FR: 14,410 URLs with AEO recommendations.', date: '8 Dec 2026' }],
    rootCauses: [{ label: 'PLP template has no JSON-LD', pct: 88 }, { label: 'Other', pct: 12 }],
    fix: { kind: 'schema', label: 'JSON-LD on PLP', current: '— none —', proposed: '{\n  "@type": "ItemList",\n  "itemListElement": [{ "@type": "Product", "offers": {…}, "aggregateRating": {…} }]\n}' },
    guardrail: { status: 'ok', notes: [] }, timeline: tl(['Detected'], ['Planned'], ['Approved', 'Isabelle Moreau'], ['Jira ticket', 'SEPH-AEO-880']),
  },
  {
    id: 'GLB-LCP', title: 'LCP 12.2s on fragrance category template', type: 'Technical', global: true, marketIds: ['fr','de','it','es','uk','pl','ae','sa','au'], hub: 'Global',
    url: 'sephora.fr/shop/parfum-c301/', page: 'Fragrance PLP template', revenue: 220000, confidence: 77, tier: 'human', status: 'in_progress', team: 'Platform', jiraKey: 'SEPH-AEO-874',
    signal: 'Core Web Vitals', agent: 'Global orchestrator', due: 'Sprint 51', summary: 'LCP 12.2s and INP 389ms on the fragrance PLP; hero carousel loads 14 MB of images.',
    evidence: [{ source: 'DCX', title: 'CWV', summary: 'LCP 12.2s, INP 389ms (FR).', date: '9 Dec 2026' }], rootCauses: [{ label: 'Unoptimised hero carousel', pct: 77 }, { label: 'Third-party tags', pct: 23 }],
    fix: { kind: 'ticket', label: 'Perf fix', current: 'carousel: 14 MB eager', proposed: 'carousel: AVIF, lazy, fetchpriority=high on first slide' }, guardrail: { status: 'ok', notes: [] },
    timeline: tl(['Detected'], ['Planned'], ['Approved', 'Isabelle Moreau'], ['Jira ticket', 'SEPH-AEO-874']),
  },
  {
    id: 'GLB-CGV', title: 'Returns-policy / T&Cs pages are the main AI citation for service prompts', type: 'AEO', global: true, marketIds: ['fr'], hub: 'Global',
    url: 'sephora.fr/cgv.html', page: 'cgv.html (1 market → check all)', revenue: 95000, confidence: 68, tier: 'approval', status: 'proposed', team: 'Content',
    signal: 'Wrong page cited', agent: 'Global orchestrator', due: 'Fri', summary: 'Seen in FR (17 prompts). The agent will check all 30 markets next run.',
    evidence: [{ source: 'AI Brand Presence', title: 'cgv.html citations', summary: '17 prompts.', date: '8 Dec 2026' }], rootCauses: [{ label: 'No service pages', pct: 68 }, { label: 'Other', pct: 32 }],
    fix: { kind: 'ticket', label: 'Service page template', current: '—', proposed: 'Global service-page template × 30 markets' }, guardrail: { status: 'ok', notes: [] }, timeline: tl(['Detected'], ['Planned']), approvalGroup: 'Global tickets', slaHours: 50,
  },
];

// rollout state per market for global issues (P5 matrix)
export type Rollout = 'fixed' | 'in_progress' | 'not_started' | 'blocked';
export const ROLLOUT: Record<string, Record<string, Rollout>> = {
  'GLB-403': { fr: 'not_started', de: 'not_started', it: 'not_started', es: 'not_started', uk: 'not_started', pl: 'not_started', be: 'not_started', ch: 'not_started', ae: 'not_started', sa: 'not_started', br: 'blocked', mx: 'not_started' },
  'GLB-SCHEMA': Object.fromEntries(ALL_MARKET_IDS.map((m, i) => [m, i < 6 ? 'fixed' : i < 14 ? 'in_progress' : 'not_started'])) as Record<string, Rollout>,
  'GLB-LCP': { fr: 'fixed', de: 'fixed', it: 'in_progress', es: 'in_progress', uk: 'fixed', pl: 'not_started', ae: 'not_started', sa: 'not_started', au: 'in_progress' },
  'GLB-CGV': { fr: 'not_started' },
};

export const ALL_ISSUES = [...GLOBAL_ISSUES, ...ISSUES];
