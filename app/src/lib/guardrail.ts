import { CLAIMS_RULES } from '../data/ops';

const REGION_FOR_HUB: Record<string, string> = { EU: 'EU (FR rules)', ME: 'GCC', SEA: 'SG (HSA)', LATAM: 'BR (ANVISA)', Global: 'EU (FR rules)' };

// Phrases checked live as the editor types (spec Flow B)
const EXTRA: Record<string, string[]> = {
  'EU (FR rules)': ['cliniquement prouvé', 'cliniquement prouvée', 'clinically proven'],
};

export function checkClaims(text: string, hub: string) {
  const region = REGION_FOR_HUB[hub] ?? 'EU (FR rules)';
  const rules = CLAIMS_RULES.find(r => r.region === region)?.blocked ?? [];
  const all = [...new Set([...rules, ...(EXTRA[region] ?? [])])];
  const lower = text.toLowerCase();
  const hits = all.filter(p => lower.includes(p.toLowerCase()));
  return { region, hits, ok: hits.length === 0 };
}
