export type HubId = 'EU' | 'SEA' | 'ME' | 'LATAM';

export interface Market {
  id: string; // ISO-ish code, lowercase
  name: string;
  code: string;
  flag: string;
  hub: HubId;
  domain: string;
  beId: number; // BrightEdge account id
  health: number; // 0-100
  gscClicks: number; // monthly
  gscDelta: number; // %
  organicRev: number; // € last month
  orders: number;
  aiShare: number; // % AI mention share
  aiShareDelta: number; // pts wow
  sentiment: number; // % positive
  openIssues: number;
  keywords: number;
  prompts: number;
  promptGroups: number;
  real?: boolean; // seeded with 11 Dec probe data
}

export interface Hub {
  id: HubId;
  name: string;
  owner: string;
  agent: string;
  count: number;
}

export const HUBS: Hub[] = [
  { id: 'EU', name: 'Europe', owner: 'Camille Laurent', agent: 'EU hub agent', count: 16 },
  { id: 'SEA', name: 'SEA / ANZ', owner: 'Priya Nair', agent: 'SEA hub agent', count: 6 },
  { id: 'ME', name: 'Middle East', owner: 'Omar Haddad', agent: 'ME hub agent', count: 6 },
  { id: 'LATAM', name: 'LATAM', owner: 'Lucía Ortega', agent: 'LATAM hub agent', count: 2 },
];

// deterministic pseudo-random so the mock is stable across reloads
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type Raw = [id: string, name: string, flag: string, hub: HubId, domain: string, beId: number, size: number];

const RAW: Raw[] = [
  ['fr', 'France', '🇫🇷', 'EU', 'sephora.fr', 320817, 1],
  ['cz', 'Czech Republic', '🇨🇿', 'EU', 'sephora.cz', 334580, 0.12],
  ['dk', 'Denmark', '🇩🇰', 'EU', 'sephora.dk', 334581, 0.1],
  ['de', 'Germany', '🇩🇪', 'EU', 'sephora.de', 334582, 0.45],
  ['gr', 'Greece', '🇬🇷', 'EU', 'sephora.gr', 334583, 0.11],
  ['it', 'Italy', '🇮🇹', 'EU', 'sephora.it', 334584, 0.55],
  ['pl', 'Poland', '🇵🇱', 'EU', 'sephora.pl', 334585, 0.32],
  ['pt', 'Portugal', '🇵🇹', 'EU', 'sephora.pt', 334586, 0.14],
  ['ro', 'Romania', '🇷🇴', 'EU', 'sephora.ro', 334587, 0.13],
  ['es', 'Spain', '🇪🇸', 'EU', 'sephora.es', 334588, 0.48],
  ['ch', 'Switzerland', '🇨🇭', 'EU', 'sephora.ch', 334589, 0.16],
  ['se', 'Sweden', '🇸🇪', 'EU', 'sephora.se', 334590, 0.12],
  ['tr', 'Turkey', '🇹🇷', 'EU', 'sephora.com.tr', 334591, 0.22],
  ['uk', 'United Kingdom', '🇬🇧', 'EU', 'sephora.co.uk', 334592, 0.6],
  ['hr', 'Croatia', '🇭🇷', 'EU', 'sephora.hr', 334593, 0.06],
  ['be', 'Belgium', '🇧🇪', 'EU', 'sephora.be', 334594, 0.18],
  ['sg', 'Singapore', '🇸🇬', 'SEA', 'sephora.sg', 320818, 0.2],
  ['au', 'Australia', '🇦🇺', 'SEA', 'sephora.com.au', 334575, 0.42],
  ['nz', 'New Zealand', '🇳🇿', 'SEA', 'sephora.nz', 334576, 0.08],
  ['ph', 'Philippines', '🇵🇭', 'SEA', 'sephora.ph', 334577, 0.12],
  ['th', 'Thailand', '🇹🇭', 'SEA', 'sephora.co.th', 334578, 0.15],
  ['my', 'Malaysia', '🇲🇾', 'SEA', 'sephora.my', 334579, 0.14],
  ['ae', 'UAE', '🇦🇪', 'ME', 'sephora.me/ae-en', 334597, 0.3],
  ['sa', 'Saudi Arabia', '🇸🇦', 'ME', 'sephora.me/sa-ar', 334598, 0.34],
  ['bh', 'Bahrain', '🇧🇭', 'ME', 'sephora.me/bh-en', 334600, 0.04],
  ['qa', 'Qatar', '🇶🇦', 'ME', 'sephora.me/qa-en', 334602, 0.06],
  ['kw', 'Kuwait', '🇰🇼', 'ME', 'sephora.me/kw-en', 334603, 0.07],
  ['om', 'Oman', '🇴🇲', 'ME', 'sephora.me/om-en', 334604, 0.03],
  ['br', 'Brazil', '🇧🇷', 'LATAM', 'sephora.com.br', 334595, 0.4],
  ['mx', 'Mexico', '🇲🇽', 'LATAM', 'sephora.com.mx', 334596, 0.36],
];

const rnd = seeded(50);

export const MARKETS: Market[] = RAW.map(([id, name, flag, hub, domain, beId, size]) => {
  const r = () => rnd();
  const base: Market = {
    id, name, flag, hub, domain, beId,
    code: id.toUpperCase(),
    health: Math.round(48 + r() * 42),
    gscClicks: Math.round(2_100_000 * size * (0.85 + r() * 0.3)),
    gscDelta: Math.round(-8 + r() * 30),
    organicRev: Math.round(1_900_000 * size * (0.8 + r() * 0.4)),
    orders: Math.round(24_340 * size * (0.8 + r() * 0.4)),
    aiShare: +(4 + r() * 10).toFixed(1),
    aiShareDelta: +(-2 + r() * 4).toFixed(1),
    sentiment: +(78 + r() * 16).toFixed(1),
    openIssues: Math.round(2 + size * 14 + r() * 6),
    keywords: Math.round(900 + size * 2400 + r() * 400),
    prompts: Math.round(300 + size * 1900 + r() * 200),
    promptGroups: Math.round(20 + size * 100 + r() * 10),
  };
  return base;
});

// --- real data points from the 11 Dec connector probe (labelled "sample data") ---
const patch = (id: string, p: Partial<Market>) => Object.assign(MARKETS.find(m => m.id === id)!, p, { real: true });
patch('fr', { gscClicks: 2_100_000, gscDelta: 21, organicRev: 1_900_000, orders: 24_340, sentiment: 92.1, promptGroups: 127, prompts: 2291, health: 64, aiShare: 8.4, openIssues: 21 });
patch('uk', { aiShare: 9.3, aiShareDelta: -0.6, health: 58 });
patch('ae', { keywords: 1487, health: 71 });
patch('sa', { keywords: 1484, health: 52 });
patch('br', { health: 49 });
patch('mx', { health: 55 });

export const US_PLACEHOLDER = { id: 'us', name: 'United States', flag: '🇺🇸', domain: 'sephora.com', note: 'Not in BrightEdge scope yet' };

export const marketById = (id: string) => MARKETS.find(m => m.id === id);
export const marketsInHub = (hub: HubId) => MARKETS.filter(m => m.hub === hub);
export const hubById = (id: HubId) => HUBS.find(h => h.id === id)!;

export const healthColor = (h: number) => (h >= 75 ? '#1F7A4D' : h >= 60 ? '#6E8B3D' : h >= 50 ? '#B26B00' : '#B42318');
export const healthLabel = (h: number) => (h >= 75 ? 'Healthy' : h >= 60 ? 'Fair' : h >= 50 ? 'Watch' : 'At risk');

// FR "biggest movers" (probe) + competitor strip
export const FR_MOVERS = [
  { dir: '/recherche/', delta: -76000 },
  { dir: '/huda-beauty/', delta: -68000 },
  { dir: '/shop/parfum-c301/', delta: -41000 },
  { dir: '/rhode/', delta: 52000 },
  { dir: '/shop/maquillage-c302/', delta: 33000 },
  { dir: '/sephora-collection/', delta: 18000 },
];
export const FR_COMPETITORS = [
  { name: 'Nocibé', sov: 14.2, delta: 186 },
  { name: 'Marionnaud', sov: 9.8, delta: -4 },
  { name: 'My Origines', sov: 6.1, delta: 12 },
  { name: 'Notino', sov: 11.4, delta: 7 },
];
