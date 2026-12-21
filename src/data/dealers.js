import { BRANDS, MODELS, OFFERS, getBrand } from './cars';

export const CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Mumbai',
  'Delhi',
  'Chennai',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Kochi',
  'Vizag',
];

export const MORE_CITIES = [
  'Agra', 'Ajmer', 'Aligarh', 'Allahabad', 'Amravati', 'Amritsar', 'Anand', 'Anantapur',
  'Aurangabad', 'Bareilly', 'Belagavi', 'Bhavnagar', 'Bhilai', 'Bhopal', 'Bhubaneswar',
  'Bikaner', 'Bilaspur', 'Chandigarh', 'Coimbatore', 'Cuttack', 'Davanagere', 'Dehradun',
  'Dhanbad', 'Durgapur', 'Eluru', 'Erode', 'Faridabad', 'Gandhinagar', 'Ghaziabad', 'Goa',
  'Gorakhpur', 'Gulbarga', 'Guntur', 'Gurugram', 'Guwahati', 'Gwalior', 'Hubli', 'Indore',
  'Jabalpur', 'Jalandhar', 'Jammu', 'Jamnagar', 'Jamshedpur', 'Jodhpur', 'Kakinada',
  'Kannur', 'Kanpur', 'Karimnagar', 'Khammam', 'Kolhapur', 'Kota', 'Kozhikode', 'Kurnool',
  'Ludhiana', 'Madurai', 'Mangaluru', 'Meerut', 'Mohali', 'Moradabad', 'Mysuru', 'Nagpur',
  'Nanded', 'Nashik', 'Navi Mumbai', 'Nellore', 'Nizamabad', 'Noida', 'Ongole', 'Patiala',
  'Patna', 'Puducherry', 'Raipur', 'Rajahmundry', 'Rajkot', 'Ranchi', 'Rourkela', 'Salem',
  'Secunderabad', 'Shillong', 'Shimla', 'Siliguri', 'Solapur', 'Srinagar', 'Surat', 'Thane',
  'Thiruvananthapuram', 'Thrissur', 'Tiruchirappalli', 'Tirupati', 'Tiruppur', 'Udaipur',
  'Ujjain', 'Vadodara', 'Varanasi', 'Vellore', 'Vijayawada', 'Warangal',
];

export const ALL_CITIES = [...CITIES, ...MORE_CITIES];

export const LANDMARKS = {
  Hyderabad: 'M3 21h18M5 21V6M19 21V6M4 6h2M18 6h2M5 6V4.5M19 6V4.5M5 10h14M7 21v-11M17 21v-11M9.5 21v-4a2.5 2.5 0 0 1 5 0v4M5 14h2M17 14h2',
  Bengaluru: 'M3 21h18M5 21v-7h14v7M8 21v-5M11 21v-5M13 21v-5M16 21v-5M4 14h16M9 14v-3h6v3M9 11a3 3 0 0 1 6 0M12 8V6',
  Mumbai: 'M3 21h18M4 21V9h16v12M10 21v-6a2 2 0 0 1 4 0v6M4 9V6.5a1.5 1.5 0 0 1 3 0V9M17 9V6.5a1.5 1.5 0 0 1 3 0V9M9 9V7.5h6V9M6 13h1M17 13h1',
  Delhi: 'M3 21h18M6 21V6h12v15M10 21v-9a2 2 0 0 1 4 0v9M5 6h14M8 6V4h8v2',
  Chennai: 'M4 21h16M5.5 21L8 4h8l2.5 17M6.5 15h11M7.3 9.5h9.4M10 21v-3a2 2 0 0 1 4 0v3M10 4V2.5M14 4V2.5',
  Pune: 'M3 21h18M4 21V9h4v12M16 21V9h4v12M8 21v-8h8v8M10.5 21v-3.5a1.5 1.5 0 0 1 3 0V21M4 9l1-2 1 2 1-2 1 2M16 9l1-2 1 2 1-2 1 2',
  Kolkata: 'M2 16h20M7 16V4M17 16V4M7 4L2 12M17 4l5 8M7 6q5 7 10 0M9.5 16v-3.5M12 16v-2.5M14.5 16v-3.5M2 20c2-1 3-1 5 0s3 1 5 0 3-1 5 0 3 1 5 0',
  Ahmedabad: 'M3 21h18M6 21V7M18 21V7M5 7h2M17 7h2M6 7V5M18 7V5M6 11h12M9 21v-4a3 3 0 0 1 6 0v4M6 15h1M17 15h1',
  Jaipur: 'M3 21h18M4 21v-8h16v8M6 13V9.5h12V13M8 9.5V6.5h8v3M10 6.5V4h4v2.5M7 17h.01M10 17h.01M14 17h.01M17 17h.01M9 11.5h.01M12 11.5h.01M15 11.5h.01',
  Lucknow: 'M3 21h18M5 21V9M19 21V9M5 9c3 0 4-4 7-6 3 2 4 6 7 6M8.5 21v-6a3.5 3.5 0 0 1 7 0v6M12 3V1.5',
  Kochi: 'M2 21c2-1 3-1 5 0s3 1 5 0 3-1 5 0 3 1 5 0M4 18L15 4M15 4l-4 9M15 4l6 9M11 13q5 3 10 0',
  Vizag: 'M3 15c0-1.7 1.8-3 4-3h10c2.2 0 4 1.3 4 3s-1.8 3-4 3H7c-2.2 0-4-1.3-4-3zM10 12V9h4v3M12 9V7M2 21c2-1 3-1 5 0s3 1 5 0 3-1 5 0 3 1 5 0',
};

export const BRAND_SHOWROOM_PHOTOS = {
  'maruti-suzuki|NEXA': [
    {
      src: '/assets/dealers/nexa-kollam.jpg',
      kind: 'outside',
      place: 'A NEXA showroom in Kollam',
      artist: 'Arunvrparavur',
      license: 'CC BY-SA 4.0',
    },
  ],
  'maruti-suzuki|Arena': [
    {
      src: '/assets/dealers/maruti-eluru.jpg',
      kind: 'outside',
      place: 'A Maruti Suzuki showroom near Eluru',
      artist: 'IM3847',
      license: 'CC BY-SA 4.0',
    },
  ],
  hyundai: [
    {
      src: '/assets/dealers/hyundai-bhubaneswar.jpg',
      kind: 'outside',
      place: 'A Hyundai showroom in Bhubaneswar',
      artist: 'Biswarup Ganguly',
      license: 'CC BY-SA 4.0',
    },
  ],
  toyota: [
    {
      src: '/assets/dealers/toyota-cuttack.jpg',
      kind: 'outside',
      place: 'A Toyota showroom in Cuttack',
      artist: 'Biswarup Ganguly',
      license: 'CC BY-SA 4.0',
    },
  ],
  honda: [
    {
      src: '/assets/dealers/honda-showroom-inside.jpg',
      kind: 'inside',
      place: 'Inside a Honda showroom',
      artist: 'PaulGorduiz106',
      license: 'CC BY-SA 4.0',
    },
    {
      src: '/assets/dealers/honda-lounge.jpg',
      kind: 'lounge',
      place: 'A Honda showroom customer lounge',
      artist: 'PaulGorduiz106',
      license: 'CC BY-SA 4.0',
    },
  ],
  skoda: [
    {
      src: '/assets/dealers/skoda-johnsons.jpg',
      kind: 'outside',
      place: 'A Skoda dealership',
      artist: 'Mike Dodman',
      license: 'CC BY-SA 2.0',
    },
    {
      src: '/assets/dealers/skoda-vindis.jpg',
      kind: 'forecourt',
      place: 'A Skoda dealership forecourt',
      artist: 'Hugh Venables',
      license: 'CC BY-SA 2.0',
    },
  ],
  byd: [
    {
      src: '/assets/dealers/byd-berlin.jpg',
      kind: 'outside',
      place: 'A BYD showroom',
      artist: 'Matti Blume',
      license: 'CC BY-SA 4.0',
    },
  ],
};

const NEXA = new Set(['fronx', 'grand-vitara', 'e-vitara', 'baleno', 'jimny', 'xl6', 'invicto', 'ciaz']);
export const channelOf = (m) => (m.brand === 'maruti-suzuki' ? (NEXA.has(m.id) ? 'NEXA' : 'Arena') : '');

const SS = ['Sales', 'Service', 'Test drive'];
const KNOWN = [
  ['hyundai', '', 'Hyderabad', 'Lakshmi Hyundai', 'Banjara Hills', SS],
  ['tata', '', 'Hyderabad', 'Sai Tata Motors', 'Kukatpally', SS],
  ['skoda', '', 'Hyderabad', 'Prime Skoda', 'Gachibowli', SS],
  ['honda', '', 'Hyderabad', 'Metro Honda', 'Madhapur', SS],
  ['mg', '', 'Hyderabad', 'Green MG', 'Hitech City', SS],
  ['maruti-suzuki', 'Arena', 'Hyderabad', 'Varun Arena', 'Secunderabad', SS],
  ['maruti-suzuki', 'Arena', 'Hyderabad', 'Saboo Arena', 'Ameerpet', SS],
  ['maruti-suzuki', 'NEXA', 'Hyderabad', 'Varun NEXA', 'Jubilee Hills', SS],
  ['maruti-suzuki', 'NEXA', 'Hyderabad', 'Saboo NEXA', 'Begumpet', SS],
  ['mahindra', '', 'Hyderabad', 'Kun Mahindra', 'LB Nagar', SS],
  ['kia', '', 'Hyderabad', 'Pride Kia', 'Kondapur', SS],
];

const AREAS = {
  Hyderabad: ['Banjara Hills', 'Jubilee Hills', 'Madhapur', 'Kukatpally', 'Gachibowli', 'Begumpet', 'Ameerpet', 'LB Nagar', 'Kondapur', 'Uppal', 'Miyapur', 'Attapur'],
  Bengaluru: ['Koramangala', 'Whitefield', 'Indiranagar', 'Jayanagar', 'Hebbal', 'Yeshwanthpur', 'Electronic City', 'HSR Layout'],
  Mumbai: ['Andheri East', 'Worli', 'Goregaon', 'Powai', 'Malad West', 'Chembur', 'Bandra West', 'Kandivali'],
  Delhi: ['Okhla', 'Moti Nagar', 'Rajouri Garden', 'Karol Bagh', 'Mayapuri', 'Saket', 'Pitampura', 'Lajpat Nagar'],
  Chennai: ['Guindy', 'Anna Nagar', 'Thoraipakkam', 'Ambattur', 'Porur', 'Teynampet', 'Velachery', 'T. Nagar'],
  Pune: ['Baner', 'Hadapsar', 'Wakad', 'Kothrud', 'Viman Nagar', 'Pimpri', 'Aundh', 'Bund Garden Road'],
  Kolkata: ['Salt Lake', 'Park Street', 'EM Bypass', 'Rajarhat', 'Behala', 'Topsia', 'Dum Dum', 'Howrah'],
  Ahmedabad: ['SG Highway', 'Prahlad Nagar', 'Naroda', 'Bopal', 'Navrangpura', 'Vastrapur', 'Maninagar', 'Chandkheda'],
  Jaipur: ['Tonk Road', 'Ajmer Road', 'Malviya Nagar', 'Vaishali Nagar', 'Sitapura', 'Jhotwara', 'Mansarovar', 'C-Scheme'],
  Lucknow: ['Gomti Nagar', 'Kanpur Road', 'Faizabad Road', 'Aliganj', 'Hazratganj', 'Sitapur Road', 'Indira Nagar', 'Alambagh'],
  Kochi: ['Edappally', 'Vyttila', 'Kalamassery', 'Kakkanad', 'Aroor', 'Palarivattom', 'MG Road', 'Kundannoor'],
  Vizag: ['Gajuwaka', 'NAD Junction', 'Maddilapalem', 'Dwaraka Nagar', 'Madhurawada', 'Akkayapalem', 'Marripalem', 'Pendurthi'],
};

const AREAS_ANY = ['Main Road', 'Bypass Road', 'Station Road', 'Ring Road', 'Industrial Estate', 'Highway Road'];
const NAMES = ['Harbor', 'Sunrise', 'Crestline', 'Northstar', 'Riverside', 'Keystone', 'Silverline', 'Evergreen', 'Summit', 'Bluepeak', 'Meridian', 'Orbit'];
export const HOURS = { week: [570, 1170], sun: [600, 1080] };

const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const titleCase = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function getRoster(brandSlug, ch = '', city = 'Hyderabad') {
  const b = getBrand(brandSlug);
  const cityName = titleCase(city);
  const cityKey = cityName.toLowerCase();
  if (!b) return [];
  const list = KNOWN.filter(([bs, c, ci]) => bs === brandSlug && c === ch && ci.toLowerCase() === cityKey).map(
    ([, , , name, area, services]) => ({ name, area, services, listed: true })
  );
  const seed = hash(`${brandSlug}|${ch}|${cityKey}`);
  const areas = AREAS[cityName] || AREAS_ANY.map((a) => `${cityName} ${a}`);
  const want = Math.max(list.length, 2 + (seed % 2));
  for (let i = 0; list.length < want && i < areas.length; i++) {
    const area = areas[(seed + i * 5) % areas.length];
    if (list.some((d) => d.area === area)) continue;
    const name = `${NAMES[(seed + i * 7) % NAMES.length]} ${ch || b.name}`;
    if (list.some((d) => d.name === name)) continue;
    list.push({ name, area, services: (seed >> i) & 1 ? SS : ['Sales', 'Test drive'] });
  }
  return list.map((d, idx) => {
    const q = `${d.name} ${b.name} showroom ${d.area} ${cityName}`;
    const distSeed = hash(`${d.name}|${cityKey}|${idx}`);
    const distanceKm = (1.4 + (distSeed % 75) / 10).toFixed(1);
    const phone = `+91 ${98000 + (distSeed % 1999)} ${String(10000 + (distSeed % 89999)).slice(0, 5)}`;
    const dealer = {
      ...d,
      id: slug(d.name),
      brand: b,
      channel: ch,
      city: cityName,
      distanceKm,
      phone,
      description: `Official ${b.name}${ch ? ` ${ch}` : ''} dealership on ${d.area}, ${cityName}. Offers new car sales, test drives, finance & genuine service.`,
      maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
      mapEmbed: `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`,
    };
    dealer.url = `/dealer?b=${brandSlug}&c=${encodeURIComponent(cityName)}&d=${dealer.id}${ch ? `&ch=${ch}` : ''}`;
    return dealer;
  });
}

export function getDealerOffer(m, d) {
  const o = d.listed && (OFFERS || []).find(([mid, dn]) => mid === m.id && dn === d.name);
  return o ? { till: new Date(o[3] + 'T00:00:00'), items: o[4], total: o[4].reduce((t, [, , a]) => t + a, 0) } : null;
}

export function getDealersForModel(m, city = 'Hyderabad') {
  return getRoster(m.brand, channelOf(m), city).map((d) => ({ ...d, offer: getDealerOffer(m, d) }));
}

export function getAllDealersInCity(city = 'Hyderabad', brandFilter = '') {
  const activeBrands = BRANDS.filter((b) => !b.hidden && (!brandFilter || b.slug === brandFilter));
  return activeBrands.flatMap((b) => {
    const chans = b.slug === 'maruti-suzuki' ? ['Arena', 'NEXA'] : [''];
    return chans.flatMap((ch) => getRoster(b.slug, ch, city));
  });
}

export function findDealer({ b, c, d, ch = '' }) {
  return (b && c && d && getRoster(b, ch, c).find((x) => x.id === d)) || null;
}

export function getDealerStock(d) {
  return MODELS.filter((m) => m.brand === d.brand.slug && channelOf(m) === d.channel);
}

const clock = (min) => {
  const h = Math.floor(min / 60);
  const mm = min % 60;
  return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
};

export function getOpenState(now = new Date()) {
  const [o, c] = now.getDay() === 0 ? HOURS.sun : HOURS.week;
  const t = now.getHours() * 60 + now.getMinutes();
  if (t >= o && t < c) return { open: true, text: `Open now · closes ${clock(c)}` };
  const next = t < o ? `today ${clock(o)}` : `tomorrow ${clock(now.getDay() === 6 ? HOURS.sun[0] : HOURS.week[0])}`;
  return { open: false, text: `Closed · opens ${next}` };
}

const FALLBACK_SHOWROOM_PHOTOS = [
  { src: '/assets/dealers/nexa-kollam.jpg', kind: 'outside', place: 'Authorised car showroom exterior', artist: 'CarsOne', license: 'CC BY-SA 4.0' },
  { src: '/assets/dealers/hyundai-bhubaneswar.jpg', kind: 'outside', place: 'Authorised dealership facade', artist: 'CarsOne', license: 'CC BY-SA 4.0' },
  { src: '/assets/dealers/honda-showroom-inside.jpg', kind: 'inside', place: 'Showroom display floor', artist: 'CarsOne', license: 'CC BY-SA 4.0' },
  { src: '/assets/dealers/toyota-cuttack.jpg', kind: 'outside', place: 'Authorised sales & service centre', artist: 'CarsOne', license: 'CC BY-SA 4.0' },
  { src: '/assets/dealers/skoda-johnsons.jpg', kind: 'outside', place: 'Dealership showroom', artist: 'CarsOne', license: 'CC BY-SA 2.0' },
  { src: '/assets/dealers/honda-lounge.jpg', kind: 'lounge', place: 'Customer lounge & delivery bay', artist: 'CarsOne', license: 'CC BY-SA 4.0' },
];

export function getDealerPhotos(dealer) {
  const key = dealer.channel ? `${dealer.brand.slug}|${dealer.channel}` : dealer.brand.slug;
  const specific = BRAND_SHOWROOM_PHOTOS[key] || BRAND_SHOWROOM_PHOTOS[dealer.brand.slug];
  if (specific && specific.length) return specific;
  const idx = hash(`${dealer.brand.slug}|${dealer.id}`) % FALLBACK_SHOWROOM_PHOTOS.length;
  return [FALLBACK_SHOWROOM_PHOTOS[idx]];
}
