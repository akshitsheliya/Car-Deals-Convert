import { BODY, MODELS, TIER_FEATURES } from '../data/cars';
import { price } from './format';

const yes = (v) => v === 1 || v === true;

export function specGroups(v) {
  const m = v.model;
  const e = v.engine;
  const t = v.tier;
  const [len, wid, hei, wb, gc, boot, tank, kerb] = m.dims;
  const airbags = Array.isArray(m.airbags) ? m.airbags[Math.min(t, m.airbags.length - 1)] : m.airbags;
  const row = (label, text, num, better) => ({ label, text: String(text), num, better });
  const feat = (label, val) =>
    val === 0 || val === false
      ? { label, text: '—', flag: 'no' }
      : yes(val)
      ? { label, text: 'Yes', flag: 'yes' }
      : { label, text: String(val), flag: 'yes' };
  const ladder = (k) =>
    ((m.features && m.features[k]) || TIER_FEATURES[k]).map(([label, vals]) =>
      feat(label, vals[Math.min(t, vals.length - 1)])
    );

  const engine = m.isEV
    ? [
        row('Battery capacity', `${e.kwh} kWh`, e.kwh, 'high'),
        row('Claimed range', `${e.range} km`, e.range, 'high'),
        row('Max power', `${e.bhp} bhp`, e.bhp, 'high'),
        row('Max torque', `${e.nm} Nm`, e.nm, 'high'),
        row('Transmission', v.gearText),
        row('Drivetrain', m.drive),
      ]
    : [
        ...(e.type ? [row('Engine type', e.type)] : []),
        row('Displacement', `${e.cc} cc${e.cyl ? `, ${e.cyl}-cylinder` : ''}`, e.cc),
        row('Max power', `${e.bhp} bhp`, e.bhp, 'high'),
        row('Max torque', `${e.nm} Nm`, e.nm, 'high'),
        row('Transmission', v.gearText),
        row('Drivetrain', m.drive),
        row('Mileage (ARAI)', v.mileageText, v.fuelCode === 'C' ? undefined : v.mileage, v.fuelCode === 'C' ? undefined : 'high'),
      ];

  return [
    {
      key: 'overview',
      title: 'Overview',
      rows: [
        row('Ex-showroom price', price(v.price), v.price, 'low'),
        row('Trim', v.trim),
        row('Engine', e.label),
        row('Fuel type', v.fuel),
        row('Body type', BODY[m.body]),
        row('Seating capacity', `${m.seats} seats`, m.seats),
      ],
    },
    { key: 'engine', title: m.isEV ? 'Battery & performance' : 'Engine & transmission', rows: engine },
    {
      key: 'dimensions',
      title: 'Dimensions & capacity',
      rows: [
        row('Length', `${len} mm`, len),
        row('Width', `${wid} mm`, wid),
        row('Height', `${hei} mm`, hei),
        row('Wheelbase', `${wb} mm`, wb, 'high'),
        row('Ground clearance', `${gc} mm`, gc, 'high'),
        row('Boot space', `${boot} L`, boot, 'high'),
        ...(m.tyres ? [row('Tyre size', m.tyres)] : []),
        ...(m.isEV ? [] : [row('Fuel tank', `${tank} L`, tank)]),
        row('Kerb weight', `${kerb} kg`, kerb),
      ],
    },
    {
      key: 'safety',
      title: 'Safety',
      rows: [
        row('NCAP crash rating', m.ncap ? `${m.ncap}-star` : 'Not tested', m.ncap, 'high'),
        row('Airbags', airbags, airbags, 'high'),
        ...ladder('safety'),
      ],
    },
    { key: 'comfort', title: 'Comfort & convenience', rows: ladder('comfort') },
    { key: 'infotainment', title: 'Infotainment', rows: ladder('infotainment') },
    { key: 'exterior', title: 'Exterior', rows: ladder('exterior') },
    {
      key: 'warranty',
      title: 'Warranty',
      rows: [row('Standard warranty', m.isEV ? '3 yr / 1,00,000 km; battery 8 yr / 1,60,000 km' : '3 yr / 1,00,000 km')],
    },
  ];
}

export function analyseModel(m) {
  const ALL = MODELS;
  const pct = (vals, v) => {
    const n = vals.length;
    if (n < 2) return 0.5;
    return (vals.filter((x) => x < v).length + 0.5 * (vals.filter((x) => x === v).length - 1)) / (n - 1);
  };
  const maxBhp = (x) => Math.max(...x.engines.map((e) => e.bhp));
  const bestEff = (x) => Math.max(0, ...x.variants.filter((v) => v.fuelCode !== 'C' && v.fuelCode !== 'E').map((v) => v.mileage));
  const topVariant = (x) => x.variants[x.variants.length - 1];
  const featureRows = (v) =>
    specGroups(v)
      .filter((g) => ['safety', 'comfort', 'infotainment', 'exterior'].includes(g.key))
      .flatMap((g) => g.rows.filter((r) => r.flag));
  const featCount = (x) => featureRows(topVariant(x)).filter((r) => r.flag !== 'no').length;
  const airbagsMax = (x) => (Array.isArray(x.airbags) ? Math.max(...x.airbags) : x.airbags);
  const safetyRaw = (x) =>
    ({ 0: 0.35, 1: 0.4, 2: 0.45, 3: 0.6, 4: 0.8, 5: 1 }[x.ncap || 0]) * 0.7 + Math.min(1, airbagsMax(x) / 6) * 0.3;
  const comfortRaw = (x) =>
    (x.dims[3] / 3000) * 0.6 +
    (featureRows(topVariant(x)).filter((r) => r.flag !== 'no').length / Math.max(1, featureRows(topVariant(x)).length)) * 0.4;
  const valueRaw = (x) => (featCount(x) + maxBhp(x) / 25 + safetyRaw(x) * 10) / x.min;
  const effRaw = (x) => (x.isEV ? x.engines[0].range : bestEff(x));

  const RAW = {
    performance: ALL.map(maxBhp),
    efficiencyICE: ALL.filter((x) => !x.isEV && bestEff(x)).map(bestEff),
    efficiencyEV: ALL.filter((x) => x.isEV).map((x) => x.engines[0].range),
    comfort: ALL.map(comfortRaw),
    features: ALL.map(featCount),
    safety: ALL.map(safetyRaw),
    value: ALL.map(valueRaw),
  };

  const toScore = (p) => Math.round((3 + 2 * p) * 10) / 10;
  const effP = m.isEV ? pct(RAW.efficiencyEV, effRaw(m)) : bestEff(m) ? pct(RAW.efficiencyICE, effRaw(m)) : 0.5;
  const cats = [
    ['performance', 'Performance', toScore(pct(RAW.performance, maxBhp(m)))],
    ['efficiency', m.isEV ? 'Range' : 'Mileage', toScore(effP)],
    ['comfort', 'Comfort & space', toScore(pct(RAW.comfort, comfortRaw(m)))],
    ['features', 'Features', toScore(pct(RAW.features, featCount(m)))],
    ['safety', 'Safety', toScore(pct(RAW.safety, safetyRaw(m)))],
    ['value', 'Value for money', toScore(pct(RAW.value, valueRaw(m)))],
  ];
  const score = Object.fromEntries(cats.map(([k, , s]) => [k, s]));
  const ranked = [...cats].sort((a, b) => b[2] - a[2]);
  const expert10 = Math.round((cats.reduce((s, c) => s + c[2], 0) / cats.length) * 2 * 10) / 10;

  const E = m.engines;
  const e0 = E[0];
  const [len, , , wb, , boot] = m.dims;
  const effLine = m.isEV
    ? `Its ${e0.kwh} kWh battery is rated for ${e0.range} km on a charge, ${score.efficiency >= 4.2 ? 'among the longest ranges in our catalogue' : 'enough for most daily driving'}.`
    : `Claimed mileage is ${m.effText}, ${score.efficiency >= 4.3 ? 'one of the best figures in its class' : score.efficiency >= 3.7 ? 'competitive for its class' : 'behind the most frugal rivals'}${m.fuels.includes('CNG') ? ', and a factory CNG option cuts running costs further' : ''}${m.fuels.includes('Hybrid') ? ', helped by a strong-hybrid option' : ''}.`;
  const perfLine = `${E.length > 1 ? `Buyers choose between ${E.length} powertrains (${E.map((e) => e.label).join(', ')})` : `It uses ${m.isEV ? `an electric motor with a ${e0.kwh} kWh battery` : `a ${e0.label}`}`}, with up to ${maxBhp(m)} bhp: ${score.performance >= 4.3 ? 'strong performance for the price' : score.performance >= 3.6 ? 'adequate for city and highway use' : 'enough in town, but stretched with a full load on the highway'}.`;
  const safeLine = m.ncap
    ? `It carries a ${m.ncap}-star NCAP rating and up to ${airbagsMax(m)} airbags.`
    : `It hasn't been crash-tested by NCAP yet, though it offers up to ${airbagsMax(m)} airbags.`;
  const spaceLine = `At ${len.toLocaleString('en-IN')} mm long with a ${wb.toLocaleString('en-IN')} mm wheelbase, ${m.seats} seats and a ${boot}-litre boot, ${score.comfort >= 4.2 ? 'it is one of the roomier choices in our list' : score.comfort >= 3.6 ? 'space is sensible for a family' : 'it suits city use more than long family trips'}.`;
  const headline = `${ranked[0][1]} and ${ranked[1][1].toLowerCase()} stand out${ranked[5][2] < 3.7 ? `, but ${ranked[5][1].toLowerCase()} trails rivals` : ''}`;

  return { cats, score, ranked, expert10, headline, lines: [perfLine, effLine, spaceLine, safeLine] };
}

const NAMES = ['Arjun Mehta', 'Priya Nair', 'Rohan Kulkarni', 'Sneha Reddy', 'Vikram Sharma', 'Ananya Iyer', 'Karthik Rao', 'Meera Joshi'];
const CITIES = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Pune'];

export function getSampleReviews(m) {
  const seed = [...m.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return [0, 1, 2].map((i) => {
    const v = m.variants[(seed + i) % m.variants.length];
    const rating = Math.min(5, Math.max(3.5, Math.round((m.rating + (i === 1 ? -0.3 : 0.2)) * 2) / 2));
    return {
      id: `sample-${m.id}-${i}`,
      sample: true,
      author: NAMES[(seed + i * 3) % NAMES.length],
      city: CITIES[(seed + i * 2) % CITIES.length],
      variant: v.name,
      rating,
      date: ['Oct 2026', 'Nov 2026', 'Dec 2026'][i],
      km: ((seed + i * 17) % 18 + 2) * 1000,
      title: [
        `Smooth daily drive and solid ${m.isEV ? 'range' : 'fuel efficiency'}`,
        `Great value in the ${v.trim} trim`,
        `Comfortable ${m.seats}-seater for city and weekend trips`,
      ][i],
      body: `Bought the ${m.full} ${v.name} (${price(v.price)} ex-showroom). ${m.isEV ? `Real-world range easily covers my daily commute.` : `Getting reliable mileage in city traffic and stable highway manners.`} Cabin feels well put together for the segment.`,
      helpful: 4 + ((seed + i) % 19),
    };
  });
}
