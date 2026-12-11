/**
 * Turns the short page references in the sample data ("sephora.fr/p/…", "/shop/parfum-c301/")
 * into live, clickable Sephora URLs.
 *
 * The sample data uses illustrative paths. Where a short path did not match the live site,
 * LIVE maps it to the real page (found via search and opened in a browser, 11 Dec 2026). Wildcard paths ("/p/*")
 * open the market's home. Non-web references (Productsup feeds, PIM attributes,
 * BrightEdge settings) have no public URL and return null.
 */
const LIVE: Record<string, string> = {
  // France
  'sephora.fr/p/rhode-peptide-lip-tint-P10052': 'https://www.sephora.fr/p/peptide-lip-tint---un-effet-glaze-nourrissant-P1000209342.html',
  'sephora.fr/marques/rhode': 'https://www.sephora.fr/rhode/RHODE-HubPage.html',
  'sephora.fr/marques/charlotte-tilbury': 'https://www.sephora.fr/marques/de-a-a-z/charlotte-tilbury-tilbu/',
  'sephora.fr/huda-beauty': 'https://www.sephora.fr/huda-beauty/HUDA-HubPage.html',
  'sephora.fr/shop/teint-c311': 'https://www.sephora.fr/shop/maquillage/teint-c342/',
  'sephora.fr/shop/serum-c405': 'https://www.sephora.fr/shop/soin-visage/type-de-soin/serum-c299903/',
  'sephora.fr/marques/k-beauty': 'https://www.sephora.fr/soin-k-beauty/',
  'sephora.fr/sephora-collection/clean': 'https://www.sephora.fr/selection-clean-at-sephora/',
  // Middle East (sephora.me): shared domain, locale path per market
  'sephora.me/ae-en/brands/dior': 'https://www.sephora.me/ae-en/brands/dior/DIOR',
  'sephora.me/ae-ar/brands/fenty-beauty': 'https://www.sephora.me/ae-en/brands',
  'sephora.me/sa-ar/p/rare-beauty-soft-pinch-liquid-blush': 'https://www.sephora.me/sa-en/p/soft-pinch-liquid-blush/P10017094',
  'sephora.me/ae-en/gifts/ramadan': 'https://www.sephora.me/ae-en/',
  'sephora.me/sa-ar/help/delivery': 'https://www.sephora.me/sa-ar/',
  // Other markets
  'sephora.co.uk/shop/skincare/serums': 'https://www.sephora.co.uk/skin/serums',
  'sephora.it/marchi/rhode': 'https://www.sephora.it/marche/dalla-a-alla-z/rhode-rhode/',
  'sephora.com.mx/fenty-beauty': 'https://www.sephora.com.mx/categories/marcas/fenty-beauty',
  'sephora.sg/categories/sunscreen': 'https://www.sephora.sg/categories/skincare/suncare',
};

const norm = (s: string) => s.trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

/** Live URL for a page reference, or null when it is not a public web page. */
export function liveUrl(ref: string, defaultDomain = 'sephora.fr'): string | null {
  if (!ref) return null;
  let r = ref.trim();
  if (r.includes('›')) return null;                       // "productsup › kw-google", "PIM › …", "BrightEdge › …"
  if (r.startsWith('/')) r = `${defaultDomain}${r}`;       // bare path → market domain
  if (!/^(www\.)?sephora\.[a-z.]+(\/|$)/i.test(norm(r) + '/')) return null;
  const key = norm(r);
  if (LIVE[key]) return LIVE[key];
  const star = key.indexOf('*');
  if (star >= 0) {                                          // "sephora.de/p/*" → market home
    const base = key.slice(0, star).replace(/\/p\/?$/, '').replace(/\/+$/, '');
    return `https://www.${base}/`;
  }
  return `https://www.${r.replace(/^https?:\/\//, '').replace(/^www\./, '')}`;
}

/** Market home page from a domain like "sephora.me/ae-en". */
export const domainUrl = (domain: string) => `https://www.${norm(domain)}/`;
