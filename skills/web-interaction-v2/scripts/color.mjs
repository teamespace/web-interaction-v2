// color.mjs — tiny colour helpers for palette.mjs (hex → OKLCH, WCAG contrast, ground class).
// check.mjs keeps its own in-page copy of oklch()/contrast() because it runs inside the browser.

export function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** sRGB (0..1 each) → { l, c, h } in OKLCH (l 0..1, c ~0..0.37, h degrees). */
export function oklch([r, g, b]) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** The ground rule (references/grounds.md). Muddy = low-chroma mid-tone: OKLCH L 0.45–0.85 and C < 0.03. */
export const isMuddy = ({ l, c }) => l >= 0.45 && l <= 0.85 && c < 0.03;

/** Ground class: dark (near-black), deep (dark saturated colour), light (clean off-white), tinted (pale colour),
 *  field (bright saturated colour over the whole page, creativity 4–5), mid (anything else). */
export function groundClass({ l, c }) {
  if (isMuddy({ l, c })) return 'muddy';
  if (l < 0.35) return c >= 0.04 ? 'deep' : 'dark';
  if (c >= 0.08) return 'field';
  if (l >= 0.85) return c >= 0.03 ? 'tinted' : 'light';
  return 'mid';
}

/** sRGB (0..1) ↔ OKLab, for mixing the way CSS color-mix(in oklab, …) does. */
const toLab = ([r, g, b]) => {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, A, B]) => {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const g = (c) => { c = Math.min(1, Math.max(0, c)); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
  return [g(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), g(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
};
/** color-mix(in oklab, a, b t): t = share of b (0..1). Hex in, hex out. */
export function mixHex(a, b, t) {
  const A = toLab(hexToRgb(a)), B = toLab(hexToRgb(b));
  return rgbToHex(fromLab(A.map((v, i) => v + (B[i] - v) * t)));
}
export const rgbToHex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
