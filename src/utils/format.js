export const lakh = (n) => (n >= 100 ? `${(n / 100).toFixed(2)} Cr` : Number(n).toFixed(2));

export const price = (n) => `₹ ${lakh(n)} Lakh`;

export const priceRange = (m) => `₹ ${lakh(m.min)} – ${lakh(m.max)} Lakh`;

export const inr = (n) => '₹ ' + Math.round(n).toLocaleString('en-IN');

export const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/\+/g, '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const round2 = (n) => Math.round(n * 100) / 100;

export const onRoadPct = (isEV) => (isEV ? 0 : 0.09) + 0.035 + 0.01;

export const onRoadPrice = (exShowroomLakhs, isEV) =>
  exShowroomLakhs * (1 + onRoadPct(isEV));

export const emiOf = (principal, annualRate, months) => {
  const r = annualRate / 1200;
  return r ? (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1) : principal / months;
};
