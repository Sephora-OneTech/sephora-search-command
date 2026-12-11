export const eur = (n: number) => {
  const a = Math.abs(n);
  const s = a >= 1_000_000 ? `${(a / 1_000_000).toFixed(a >= 10_000_000 ? 0 : 2).replace(/\.?0+$/, '')}M` : a >= 1000 ? `${Math.round(a / 1000)}K` : `${a}`;
  return `${n < 0 ? '−' : ''}€${s}`;
};
export const compact = (n: number) => {
  const a = Math.abs(n);
  const s = a >= 1_000_000 ? `${(a / 1_000_000).toFixed(1).replace(/\.0$/, '')}M` : a >= 1000 ? `${(a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '')}K` : `${a}`;
  return `${n < 0 ? '−' : ''}${s}`;
};
export const int = (n: number) => n.toLocaleString('en-GB');
export const signed = (n: number, unit = '') => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}${unit}`;
export const pct = (n: number) => `${n.toFixed(1)}%`;
