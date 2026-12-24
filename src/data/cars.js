/* Brands: slug, name, logo key (assets/logos.js) or null, brand colour, variant tier names */
  const BRANDS = [
    { slug: 'maruti-suzuki', name: 'Maruti Suzuki', logo: 'suzuki', color: '#1e3a8a', tiers: ['LXi', 'VXi', 'ZXi', 'ZXi Plus'],
      about: 'India\'s largest carmaker. Its range runs from the entry-level Alto K10 to the Invicto strong-hybrid MPV, sold through Arena and NEXA showrooms.' },
    { slug: 'hyundai', name: 'Hyundai', logo: 'hyundai', color: '#002c5f', tiers: ['E', 'S', 'SX', 'SX (O)'], about: 'Popular for feature-rich SUVs and hatchbacks.' },
    { slug: 'tata', name: 'Tata', logo: 'tata', color: '#1c3f94', tiers: ['Smart', 'Pure', 'Creative', 'Fearless+'], about: 'Known for 5-star safety and India\'s widest EV range.' },
    { slug: 'mahindra', name: 'Mahindra', logo: 'mahindra', color: '#c8102e', tiers: ['MX1', 'MX3', 'AX5', 'AX7 L'], about: 'SUV specialist with rugged ICE SUVs and the new electric BE and XEV range.' },
    { slug: 'toyota', name: 'Toyota', logo: 'toyota', color: '#eb0a1e', tiers: ['G', 'GX', 'VX', 'ZX (O)'], about: 'Known for reliability and strong hybrids.' },
    { slug: 'kia', name: 'Kia', logo: 'kia', color: '#05141f', tiers: ['HTE', 'HTK', 'HTX', 'GTX+'], about: 'Design-led SUVs with long feature lists.' },
    { slug: 'honda', name: 'Honda', logo: 'honda', color: '#cc0000', tiers: ['SV', 'V', 'VX', 'ZX'], about: 'Refined petrol and hybrid sedans.' },
    { slug: 'mg', name: 'MG', logo: 'mg', color: '#8a1538', tiers: ['Excite', 'Exclusive', 'Essence', 'Essence Pro'], about: 'Tech-heavy cars and affordable EVs.' },
    { slug: 'skoda', name: 'Skoda', logo: 'skoda', color: '#0e3a2f', tiers: ['Classic', 'Signature', 'Prestige', 'Monte Carlo'], about: 'European driving dynamics and turbo-petrol engines.' },
    { slug: 'volkswagen', name: 'Volkswagen', logo: 'volkswagen', color: '#001e50', tiers: ['Comfortline', 'Highline', 'Topline', 'GT Plus'], about: 'Solid build and turbo-petrol performance.' },
    { slug: 'renault', name: 'Renault', logo: 'renault', color: '#111111', tiers: ['RXE', 'RXL', 'RXT', 'RXZ'], about: 'Value-focused hatchbacks and MPVs.' },
    { slug: 'byd', name: 'BYD', logo: null, mono: 'BYD', color: '#0f766e', tiers: ['Dynamic', 'Premium', 'Superior', 'Superior LR'], about: 'Global EV maker with premium electric cars.' },
    // Companies with no models in the catalogue yet: shown in the New Cars brand list only (hidden elsewhere).
    { slug: 'bmw', name: 'BMW', logo: 'bmw', color: '#0066b1', tiers: [], about: 'Sporty luxury sedans, SUVs and electric cars.', hidden: true, more: true },
    { slug: 'mercedes-benz', name: 'Mercedes-Benz', logo: 'mercedes', color: '#1a1a1a', tiers: [], about: 'Luxury sedans, SUVs and electric cars.', hidden: true, more: true },
    { slug: 'nissan', name: 'Nissan', logo: 'nissan', color: '#c3002f', tiers: [], about: 'Japanese carmaker known for compact SUVs.', hidden: true, more: true },
    { slug: 'jsw', name: 'JSW', logo: null, mono: 'JSW', color: '#00529b', tiers: [], about: 'Indian group moving into new-energy passenger cars.', hidden: true, more: true },
    { slug: 'audi', name: 'Audi', logo: 'audi', color: '#1a1a1a', tiers: [], about: 'German luxury sedans and SUVs.', hidden: true, more: true },
    { slug: 'land-rover', name: 'Land Rover', logo: 'landrover', color: '#005a2b', tiers: [], about: 'Luxury SUVs built for on-road and off-road use.', hidden: true, more: true },
    { slug: 'citroen', name: 'Citroen', logo: 'citroen', color: '#c8102e', tiers: [], about: 'French brand focused on ride comfort.', hidden: true, more: true },
    { slug: 'vinfast', name: 'VinFast', logo: null, mono: 'VF', color: '#1464f4', tiers: [], about: 'Vietnamese maker of electric cars.', hidden: true, more: true },
    { slug: 'jeep', name: 'Jeep', logo: 'jeep', color: '#3a4a1f', tiers: [], about: 'SUVs with an off-road heritage.', hidden: true, more: true },
    { slug: 'mini', name: 'Mini', logo: 'mini', color: '#111111', tiers: [], about: 'Premium small cars from the BMW Group.', hidden: true, more: true },
    { slug: 'lexus', name: 'Lexus', logo: null, mono: 'L', color: '#1a1a1a', tiers: [], about: 'Toyota’s luxury brand, known for hybrids.', hidden: true, more: true },
    { slug: 'porsche', name: 'Porsche', logo: 'porsche', color: '#8c1d18', tiers: [], about: 'Sports cars, SUVs and electric performance cars.', hidden: true, more: true },
    { slug: 'volvo', name: 'Volvo', logo: 'volvo', color: '#003057', tiers: [], about: 'Swedish premium brand known for safety.', hidden: true, more: true },
    { slug: 'lamborghini', name: 'Lamborghini', logo: 'lamborghini', color: '#8a6d00', tiers: [], about: 'Italian supercars and a performance SUV.', hidden: true, more: true },
    { slug: 'rolls-royce', name: 'Rolls-Royce', logo: 'rollsroyce', color: '#281432', tiers: [], about: 'Hand-finished ultra-luxury cars.', hidden: true, more: true },
    { slug: 'jaguar', name: 'Jaguar', logo: 'jaguar', color: '#1a1a1a', tiers: [], about: 'British luxury brand.', hidden: true, more: true },
    { slug: 'tesla', name: 'Tesla', logo: 'tesla', color: '#cc0000', tiers: [], about: 'American maker of electric cars.', hidden: true, more: true },
    { slug: 'ferrari', name: 'Ferrari', logo: 'ferrari', color: '#b30000', tiers: [], about: 'Italian sports cars and supercars.', hidden: true, more: true },
    { slug: 'force-motors', name: 'Force Motors', logo: null, mono: 'FM', color: '#b3202a', tiers: [], about: 'Indian maker of rugged SUVs and vans.', hidden: true, more: true },
    { slug: 'maserati', name: 'Maserati', logo: 'maserati', color: '#0c2340', tiers: [], about: 'Italian luxury performance cars.', hidden: true, more: true },
    { slug: 'denza', name: 'Denza', logo: null, mono: 'D', color: '#2b2b2b', tiers: [], about: 'BYD’s premium brand.', hidden: true, more: true },
    { slug: 'bentley', name: 'Bentley', logo: 'bentley', color: '#1f3d2b', tiers: [], about: 'British luxury grand tourers and SUVs.', hidden: true, more: true },
    { slug: 'aston-martin', name: 'Aston Martin', logo: 'astonmartin', color: '#00473f', tiers: [], about: 'British luxury sports cars and an SUV.', hidden: true, more: true },
    { slug: 'mclaren', name: 'McLaren', logo: 'mclaren', color: '#b85c00', tiers: [], about: 'British supercars.', hidden: true, more: true },
    { slug: 'isuzu', name: 'Isuzu', logo: null, mono: 'ISUZU', color: '#b8000f', tiers: [], about: 'Pick-ups and SUVs.', hidden: true, more: true },
    { slug: 'lotus', name: 'Lotus', logo: null, mono: 'LOTUS', color: '#1d5c2e', tiers: [], about: 'British sports cars and electric performance cars.', hidden: true, more: true },
    { slug: 'voltra', name: 'Voltra', logo: null, mono: 'V', color: '#1f8f7a', tiers: ['Core', 'Plus', 'Max', 'Max LR'], about: 'Advertiser (sample brand).', hidden: true },
  ];

  /* Models — compact rows.
   * eng: fuel code → [cc, bhp, Nm, mileage]  (E: [kWh, bhp, Nm, range km]; C mileage in km/kg)
   * dims: [length, width, height, wheelbase, ground clearance, boot L, tank L, kerb kg] */
  const F = { P: 'Petrol', D: 'Diesel', C: 'CNG', H: 'Hybrid', E: 'Electric' };
  const RAW = [
    // ---------------- Maruti Suzuki ----------------
    { id: 'dzire', b: 'maruti-suzuki', n: 'Dzire', body: 'sedan', min: 6.34, max: 9.44, r: 4.7, rv: 622, ncap: 5, seats: 5, color: '#9aa3ad', shape: 'sedan', tag: 'Bestseller',
      eng: { P: [1197, 80, 111.7, 24.79], C: [1197, 69, 101.8, 33.73] }, trans: ['MT', 'AMT'], dims: [3995, 1735, 1525, 2450, 163, 382, 37, 970], airbags: 6, wheel: 15,
      variants: [['LXi', 'P', 'MT', 6.34, 0], ['VXi', 'P', 'MT', 7.30, 1], ['VXi AMT', 'P', 'AMT', 7.75, 1], ['VXi CNG', 'C', 'MT', 8.21, 1], ['ZXi', 'P', 'MT', 8.31, 2], ['ZXi AMT', 'P', 'AMT', 8.76, 2], ['ZXi CNG', 'C', 'MT', 9.19, 2], ['ZXi Plus', 'P', 'MT', 8.99, 3], ['ZXi Plus AMT', 'P', 'AMT', 9.44, 3]],
      colors: [['Splendid Silver', '#aba6a3'], ['Bluish Black', '#141414'], ['Arctic White', '#ffffff'], ['Magma Grey', '#514D44'], ['Gallant Red', '#751604'], ['Alluring Blue', '#454752'], ['Nutmeg Brown', '#523827']], // CarWale swatches
      pros: ['5-star safety rating with 6 airbags as standard', 'Excellent fuel economy: 24.79 kmpl petrol and 33.73 km/kg CNG', 'Class-leading 382-litre boot', 'Top variant gets a sunroof and 360° camera'],
      cons: ['3-cylinder engine feels stretched at highway speeds', 'No turbo-petrol or diesel option', 'AMT gearbox is less smooth than a torque-converter automatic', 'Rear seat is comfortable for two adults, not three'] },
    { id: 'swift', b: 'maruti-suzuki', n: 'Swift', body: 'hatchback', min: 5.84, max: 8.70, r: 4.5, rv: 644, ncap: 0, seats: 5, color: '#b91c1c', shape: 'hatch', eng: { P: [1197, 80, 111.7, 24.8], C: [1197, 69, 101.8, 32.85] }, trans: ['MT', 'AMT'], dims: [3860, 1735, 1520, 2450, 163, 265, 37, 920], airbags: 6 },
    { id: 'brezza', b: 'maruti-suzuki', n: 'Brezza', body: 'suv', min: 7.55, max: 12.86, r: 4.4, rv: 87, ncap: 5, seats: 5, color: '#2563eb', shape: 'suv', eng: { P: [1462, 102, 136.8, 19.89], C: [1462, 87, 121.5, 25.51] }, trans: ['MT', 'AT'], dims: [3995, 1790, 1685, 2500, 198, 328, 48, 1120] },
    /* Fronx: full real-world structure (source: CarWale Fronx & price-in-Mumbai pages, Nov 2026). Three powertrains, five trims, 14 variants. */
    { id: 'fronx', b: 'maruti-suzuki', n: 'Fronx', body: 'suv', r: 4.6, rv: 1138, ncap: 0, seats: 5, color: '#1f3f8f', shape: 'suv', tag: 'Coupe SUV',
      engines: {
        '12P': { f: 'P', label: '1.2L Petrol', type: '1.2L K-series Dual Jet, Dual VVT, idle start-stop', cc: 1197, cyl: 4, bhp: 89, nm: 113, eff: { MT: 21.79, AMT: 22.89 }, gear: { MT: '5-speed manual', AMT: '5-speed AMT' } },
        '10T': { f: 'P', label: '1.0L Turbo Petrol', type: '1.0L Boosterjet turbo-petrol', cc: 998, cyl: 3, bhp: 99, nm: 147.6, eff: { MT: 21.5, AT: 20.01 }, gear: { MT: '5-speed manual', AT: '6-speed automatic (TC) with paddle shifters' } },
        C: { f: 'C', label: '1.2L CNG', type: '1.2L K-series, factory-fitted CNG (55 L water-equivalent cylinder)', cc: 1197, cyl: 4, bhp: 76, nm: 98.5, eff: { MT: 28.51 }, gear: { MT: '5-speed manual' } },
      },
      trans: ['MT', 'AMT', 'AT'], dims: [3995, 1765, 1550, 2520, 190, 308, 37, 975], tyres: '195/60 R16',
      trims: ['Sigma', 'Delta', 'Delta Plus', 'Zeta', 'Alpha'],
      variants: [
        ['Sigma 1.2L MT', '12P', 'MT', 6.95, 0], ['Sigma CNG MT', 'C', 'MT', 7.99, 0],
        ['Delta 1.2L MT', '12P', 'MT', 7.80, 1], ['Delta 1.2L AMT', '12P', 'AMT', 8.30, 1], ['Delta CNG MT', 'C', 'MT', 8.79, 1],
        ['Delta Plus 1.2L MT', '12P', 'MT', 8.20, 2], ['Delta Plus 1.2L AMT', '12P', 'AMT', 8.70, 2], ['Delta Plus 1.0L Turbo MT', '10T', 'MT', 9.02, 2],
        ['Zeta 1.0L Turbo MT', '10T', 'MT', 9.81, 3], ['Zeta 1.0L Turbo AT', '10T', 'AT', 11.09, 3],
        ['Alpha 1.0L Turbo MT', '10T', 'MT', 10.66, 4], ['Alpha 1.0L Turbo MT Dual Tone', '10T', 'MT', 10.80, 4],
        ['Alpha 1.0L Turbo AT', '10T', 'AT', 11.94, 4], ['Alpha 1.0L Turbo AT Dual Tone', '10T', 'AT', 12.08, 4],
      ],
      airbags: [2, 2, 2, 6, 6],
      trimAdds: [
        ['Halogen projector headlamps', 'Steel wheels with covers', 'Tilt steering', 'ABS with EBD', 'Gear-shift indicator (MT)'],
        ['7-inch SmartPlay Pro touchscreen', 'Wireless Android Auto & Apple CarPlay', 'Voice assistant & OTA updates', '4 speakers', 'Steering-mounted controls', 'Electric adjust & fold mirrors with indicators', 'NEXWave grille with chrome'],
        ['LED multi-reflector headlamps', 'LED daytime running lights', 'Auto headlamps with follow-me-home', '16-inch alloy wheels', '1.0L turbo-petrol option'],
        ['Side & curtain airbags (6 total)', 'Rear-view camera', 'Wireless charger', 'Push-button start with smart key', 'Rear AC vents', 'Height-adjustable driver seat', 'Tilt & telescopic steering', 'Front armrest', 'Suzuki Connect', 'Rear wiper & washer', '2 tweeters', 'Rear USB Type-A & Type-C', 'Connected LED tail lamps', 'Paddle shifters (AT)'],
        ['360° camera', 'Head-up display', '9-inch SmartPlay Pro+ touchscreen', 'Arkamys surround sound', 'Cruise control', 'Auto-dimming inside mirror', 'Auto-folding mirrors', 'Precision-cut alloy wheels', 'UV-cut glass', 'Leather-wrapped steering', 'Dual-tone paint option'],
      ],
      features: {
        safety: [
          ['ABS with EBD', [1, 1, 1, 1, 1]],
          ['Rear parking sensors', [1, 1, 1, 1, 1]],
          ['Rear-view camera', [0, 0, 0, 1, 1]],
          ['360° camera', [0, 0, 0, 0, 1]],
          ['Head-up display', [0, 0, 0, 0, 1]],
          ['Auto-dimming inside mirror', [0, 0, 0, 0, 1]],
          ['ISOFIX child-seat mounts', [1, 1, 1, 1, 1]],
        ],
        comfort: [
          ['Rear AC vents', [0, 0, 0, 1, 1]],
          ['Keyless entry', ['Remote key', 'Remote key', 'Remote key', 'Smart key + push start', 'Smart key + push start']],
          ['Outside mirrors', ['Manual', 'Electric adjust & fold', 'Electric adjust & fold', 'Electric adjust & fold', 'Auto-folding']],
          ['Driver seat height adjust', [0, 0, 0, 1, 1]],
          ['Front centre armrest', [0, 0, 0, 1, 1]],
          ['Steering adjust', ['Tilt', 'Tilt', 'Tilt', 'Tilt & telescopic', 'Tilt & telescopic']],
          ['Steering wheel', ['Urethane', 'Urethane', 'Urethane', 'Urethane', 'Leather-wrapped']],
          ['Cruise control', [0, 0, 0, 0, 1]],
          ['Wireless charger', [0, 0, 0, 1, 1]],
          ['Paddle shifters', [0, 0, 0, 'AT only', 'AT only']],
          ['Rear wiper & washer', [0, 0, 0, 1, 1]],
          ['Sunroof', [0, 0, 0, 0, 0]],
        ],
        infotainment: [
          ['Touchscreen', [0, '7-inch SmartPlay Pro', '7-inch SmartPlay Pro', '7-inch SmartPlay Pro', '9-inch SmartPlay Pro+']],
          ['Android Auto / Apple CarPlay', [0, 'Wireless', 'Wireless', 'Wireless', 'Wireless']],
          ['Speakers', [0, '4', '4', '4 + 2 tweeters', '4 + 2 tweeters, Arkamys tuned']],
          ['Steering-mounted controls', [0, 1, 1, 1, 1]],
          ['Over-the-air (OTA) updates', [0, 1, 1, 1, 1]],
          ['Connected-car tech', [0, 0, 0, 'Suzuki Connect', 'Suzuki Connect (40+ features)']],
          ['Rear USB charging', [0, 0, 0, 'Type-A + Type-C', 'Type-A + Type-C']],
        ],
        exterior: [
          ['Wheels', ['16-inch steel with covers', '16-inch steel with covers', '16-inch alloy', '16-inch alloy', '16-inch precision-cut alloy']],
          ['Headlamps', ['Halogen projector', 'Halogen projector', 'LED multi-reflector', 'LED multi-reflector', 'LED multi-reflector']],
          ['Automatic headlamps', [0, 0, 1, 1, 1]],
          ['LED daytime running lights', [0, 0, 1, 1, 1]],
          ['Connected LED tail lamps', [0, 0, 0, 1, 1]],
          ['UV-cut glass', [0, 0, 0, 0, 1]],
          ['Dual-tone paint option', [0, 0, 0, 0, 1]],
        ],
      },
      colors: [['Nexa Blue (Celestial)', '#264495'], ['Arctic White', '#F8F8F8'], ['Splendid Silver', '#C3CFEB'], ['Grandeur Grey', '#616E91'], ['Earthen Brown', '#78645D'], ['Opulent Red', '#9C110F'], ['Bluish Black', '#1c2130'],
        ['Earthen Brown with Bluish Black Roof', '#78645D', '#1c2130'], ['Splendid Silver with Bluish Black Roof', '#C3CFEB', '#1c2130'], ['Opulent Red with Bluish Black Roof', '#9C110F', '#1c2130']], // CarWale swatches
      pros: ['Distinctive coupe-SUV styling', 'Top variants are very well equipped: HUD, 360° camera, 9-inch screen', 'Comfortable, well-judged suspension', 'Choice of efficient 1.2L, punchy 1.0L turbo and CNG'],
      cons: ['Not yet crash-tested by Bharat NCAP or Global NCAP', '1.0L turbo feels sluggish below 2,500 rpm', 'Tight rear headroom and shoulder room', 'No ADAS or sunroof, even on the top variant'] },
    { id: 'baleno', b: 'maruti-suzuki', n: 'Baleno', body: 'hatchback', min: 6.10, max: 9.10, r: 3.7, rv: 61, ncap: 0, seats: 5, color: '#1d4ed8', shape: 'hatch', tiers: ['Sigma', 'Delta', 'Zeta', 'Alpha'], eng: { P: [1197, 82, 113, 22.94], C: [1197, 77, 98.5, 30.61] }, trans: ['MT', 'AMT'], dims: [3990, 1745, 1500, 2520, 170, 318, 37, 935] },
    { id: 'victoris', b: 'maruti-suzuki', n: 'Victoris', body: 'suv', min: 10.60, max: 19.99, r: 4.5, rv: 345, ncap: 5, seats: 5, color: '#0f766e', shape: 'suv', tag: 'New', eng: { P: [1462, 102, 136.8, 21.18], C: [1462, 87, 121.5, 27.02], H: [1490, 114, 141, 28.65] }, trans: ['MT', 'AT'], dims: [4360, 1795, 1655, 2600, 210, 373, 45, 1250], airbags: 6 },
    { id: 'grand-vitara', b: 'maruti-suzuki', n: 'Grand Vitara', body: 'suv', min: 10.77, max: 19.72, r: 4.5, rv: 838, ncap: 0, seats: 5, color: '#334155', shape: 'suv', tiers: ['Sigma', 'Delta', 'Zeta', 'Alpha'], eng: { P: [1462, 102, 136.8, 21.11], C: [1462, 87, 121.5, 26.6], H: [1490, 114, 141, 27.97] }, trans: ['MT', 'AT'], dims: [4345, 1795, 1645, 2600, 210, 373, 45, 1200] },
    { id: 'ertiga', b: 'maruti-suzuki', n: 'Ertiga', body: 'muv', min: 8.95, max: 13.25, r: 4.6, rv: 907, ncap: 3, seats: 7, color: '#57534e', shape: 'suv', eng: { P: [1462, 102, 136.8, 20.51], C: [1462, 87, 121.5, 26.11] }, trans: ['MT', 'AT'], dims: [4395, 1735, 1690, 2740, 185, 209, 45, 1150] },
    { id: 'xl6', b: 'maruti-suzuki', n: 'XL6', body: 'muv', min: 11.62, max: 14.78, r: 4.5, rv: 368, ncap: 3, seats: 6, color: '#44403c', shape: 'suv', tiers: ['Zeta', 'Alpha', 'Alpha Plus', 'Alpha Plus DT'], eng: { P: [1462, 102, 136.8, 20.97], C: [1462, 87, 121.5, 26.32] }, trans: ['MT', 'AT'], dims: [4445, 1775, 1755, 2740, 185, 209, 45, 1200] },
    { id: 'wagon-r', b: 'maruti-suzuki', n: 'Wagon R', body: 'hatchback', min: 4.99, max: 6.95, r: 4.5, rv: 719, ncap: 1, seats: 5, color: '#0369a1', shape: 'hatch', eng: { P: [1197, 89, 113, 24.43], C: [998, 56, 82.1, 34.05] }, trans: ['MT', 'AMT'], dims: [3655, 1620, 1675, 2435, 165, 341, 32, 830] },
    { id: 'alto-k10', b: 'maruti-suzuki', n: 'Alto K10', body: 'hatchback', min: 3.70, max: 5.45, r: 4.6, rv: 681, ncap: 2, seats: 5, color: '#dc2626', shape: 'hatch', eng: { P: [998, 66, 89, 24.39], C: [998, 56, 82.1, 33.85] }, trans: ['MT', 'AMT'], dims: [3530, 1490, 1520, 2380, 160, 214, 27, 740] },
    { id: 'celerio', b: 'maruti-suzuki', n: 'Celerio', body: 'hatchback', min: 4.70, max: 6.73, r: 4.0, rv: 469, ncap: 3, seats: 5, color: '#ea580c', shape: 'hatch', eng: { P: [998, 66, 89, 26.68], C: [998, 56, 82.1, 35.6] }, trans: ['MT', 'AMT'], dims: [3695, 1655, 1555, 2435, 170, 313, 32, 820] },
    { id: 's-presso', b: 'maruti-suzuki', n: 'S-Presso', body: 'hatchback', min: 3.50, max: 5.25, r: 4.4, rv: 275, ncap: 0, seats: 5, color: '#f59e0b', shape: 'hatch', eng: { P: [998, 66, 89, 25.3], C: [998, 56, 82.1, 32.73] }, trans: ['MT', 'AMT'], dims: [3565, 1520, 1567, 2380, 180, 240, 27, 760] },
    { id: 'jimny', b: 'maruti-suzuki', n: 'Jimny', body: 'suv', min: 12.69, max: 14.96, r: 3.7, rv: 359, ncap: 0, seats: 4, color: '#4d7c0f', shape: 'suv', drive: '4WD', tiers: ['Zeta', 'Zeta Plus', 'Alpha', 'Alpha Dual Tone'], eng: { P: [1462, 103, 134.2, 16.94] }, trans: ['MT', 'AT'], dims: [3985, 1645, 1720, 2590, 210, 208, 40, 1210], airbags: 6 },
    { id: 'e-vitara', b: 'maruti-suzuki', n: 'e Vitara', body: 'suv', min: 13.61, max: 20.50, r: 4.3, rv: 82, ncap: 5, seats: 5, color: '#0e7490', shape: 'sleek', tag: 'New', tiers: ['Delta', 'Zeta', 'Alpha', 'Alpha LR'], eng: { E: [61, 172, 189, 543] }, trans: ['EV'], dims: [4275, 1800, 1635, 2700, 185, 306, 0, 1700], airbags: 7 },
    { id: 'eeco', b: 'maruti-suzuki', n: 'Eeco', body: 'muv', min: 5.31, max: 6.60, r: 4.6, rv: 346, ncap: 0, seats: 7, color: '#a8a29e', shape: 'suv', eng: { P: [1197, 80, 104.4, 19.71], C: [1197, 71, 95, 26.78] }, trans: ['MT'], dims: [3675, 1475, 1825, 2350, 160, 540, 32, 935], airbags: 6 },
    { id: 'invicto', b: 'maruti-suzuki', n: 'Invicto', body: 'muv', min: 25.27, max: 29.22, r: 4.5, rv: 85, ncap: 5, seats: 7, color: '#1f2937', shape: 'suv', tiers: ['Zeta Plus', 'Zeta Plus 8S', 'Alpha Plus', 'Alpha Plus O'], eng: { H: [1987, 184, 188, 23.24] }, trans: ['MT'], dims: [4755, 1850, 1795, 2850, 185, 239, 52, 1650], airbags: 6 },

    // ---------------- Other brands ----------------
    { id: 'voltra-x7', b: 'voltra', n: 'X7', body: 'suv', min: 21.5, max: 27.9, r: 4.7, rv: 212, ncap: 5, seats: 5, color: '#1f8f7a', shape: 'sleek', sponsored: true, eng: { E: [72, 201, 310, 520] }, trans: ['EV'], dims: [4400, 1860, 1640, 2760, 190, 480, 0, 1850], airbags: 7 },
    { id: 'creta', b: 'hyundai', n: 'Creta', body: 'suv', min: 11.11, max: 20.50, r: 4.6, rv: 1530, ncap: 0, seats: 5, color: '#2b5fae', shape: 'suv', tag: 'Bestseller', eng: { P: [1497, 113, 143.8, 17.4], D: [1493, 114, 250, 21.8] }, trans: ['MT', 'CVT'], dims: [4330, 1790, 1635, 2610, 190, 433, 50, 1300], airbags: 6 },
    { id: 'i20', b: 'hyundai', n: 'i20', body: 'hatchback', min: 7.04, max: 11.25, r: 4.3, rv: 540, ncap: 0, seats: 5, color: '#be123c', shape: 'hatch', eng: { P: [1197, 82, 114.7, 20.35] }, trans: ['MT', 'IVT'], dims: [3995, 1775, 1505, 2580, 170, 311, 37, 1000], airbags: 6 },
    { id: 'nexon', b: 'tata', n: 'Nexon', body: 'suv', min: 8.00, max: 15.80, r: 4.5, rv: 1210, ncap: 5, seats: 5, color: '#c2410c', shape: 'suv', eng: { P: [1199, 118, 170, 17.4], D: [1497, 113, 260, 23.2], C: [1199, 99, 170, 24] }, trans: ['MT', 'AMT', 'DCT'], dims: [3995, 1804, 1620, 2498, 208, 382, 44, 1250], airbags: 6 },
    { id: 'nexon-ev', b: 'tata', n: 'Nexon EV', body: 'suv', min: 12.49, max: 17.19, r: 4.5, rv: 488, ncap: 5, seats: 5, color: '#0f766e', shape: 'suv', eng: { E: [45, 142, 215, 489] }, trans: ['EV'], dims: [3994, 1811, 1616, 2498, 190, 350, 0, 1400], airbags: 6 },
    { id: 'punch', b: 'tata', n: 'Punch', body: 'suv', min: 6.13, max: 10.32, r: 4.3, rv: 930, ncap: 5, seats: 5, color: '#ca8a04', shape: 'hatch', eng: { P: [1199, 87, 115, 20.09], C: [1199, 72, 103, 26.99] }, trans: ['MT', 'AMT'], dims: [3827, 1742, 1615, 2445, 187, 366, 37, 1000] },
    { id: 'xuv3xo', b: 'mahindra', n: 'XUV 3XO', body: 'suv', min: 7.79, max: 15.49, r: 4.4, rv: 610, ncap: 5, seats: 5, color: '#7c3aed', shape: 'suv', tag: 'New', eng: { P: [1197, 129, 230, 18.89], D: [1497, 115, 300, 20.6] }, trans: ['MT', 'AT'], dims: [3990, 1821, 1647, 2600, 201, 364, 42, 1300], airbags: 6 },
    { id: 'scorpio-n', b: 'mahindra', n: 'Scorpio-N', body: 'suv', min: 13.99, max: 24.89, r: 4.5, rv: 1120, ncap: 5, seats: 7, color: '#1e293b', shape: 'suv', drive: 'RWD / 4WD', eng: { P: [1997, 200, 380, 12.1], D: [2184, 172, 400, 15.4] }, trans: ['MT', 'AT'], dims: [4662, 1917, 1857, 2750, 187, 460, 57, 2000] },
    { id: 'be6', b: 'mahindra', n: 'BE 6', body: 'suv', min: 18.90, max: 26.90, r: 4.6, rv: 301, ncap: 5, seats: 5, color: '#4338ca', shape: 'sleek', tag: 'New', tiers: ['Pack One', 'Pack Two', 'Pack Three', 'Pack Three Select'], eng: { E: [79, 282, 380, 682] }, trans: ['EV'], dims: [4371, 1907, 1627, 2775, 207, 455, 0, 2000], airbags: 7 },
    { id: 'hycross', b: 'toyota', n: 'Innova Hycross', body: 'muv', min: 19.94, max: 31.34, r: 4.6, rv: 702, ncap: 0, seats: 7, color: '#334155', shape: 'suv', eng: { P: [1987, 172, 205, 16.13], H: [1987, 184, 188, 23.24] }, trans: ['CVT'], dims: [4755, 1850, 1795, 2850, 185, 300, 52, 1600], airbags: 6 },
    { id: 'seltos', b: 'kia', n: 'Seltos', body: 'suv', min: 11.13, max: 20.51, r: 4.5, rv: 980, ncap: 0, seats: 5, color: '#9a3412', shape: 'suv', eng: { P: [1497, 113, 144, 17.0], D: [1493, 114, 250, 20.7] }, trans: ['MT', 'IVT'], dims: [4365, 1800, 1645, 2610, 190, 433, 50, 1300], airbags: 6 },
    { id: 'city', b: 'honda', n: 'City', body: 'sedan', min: 11.82, max: 16.35, r: 4.5, rv: 860, ncap: 0, seats: 5, color: '#475569', shape: 'sedan', eng: { P: [1498, 119, 145, 18.4], H: [1498, 124, 253, 27.13] }, trans: ['MT', 'CVT'], dims: [4583, 1748, 1489, 2600, 165, 506, 40, 1110], airbags: 6 },
    { id: 'windsor', b: 'mg', n: 'Windsor EV', body: 'hatchback', min: 13.99, max: 15.99, r: 4.4, rv: 415, ncap: 0, seats: 5, color: '#0369a1', shape: 'sleek', eng: { E: [38, 134, 200, 332] }, trans: ['EV'], dims: [4295, 1850, 1677, 2700, 186, 604, 0, 1550], airbags: 6 },
    { id: 'slavia', b: 'skoda', n: 'Slavia', body: 'sedan', min: 10.69, max: 18.69, r: 4.5, rv: 520, ncap: 5, seats: 5, color: '#15803d', shape: 'sedan', eng: { P: [1498, 148, 250, 19.36] }, trans: ['MT', 'DSG'], dims: [4541, 1752, 1507, 2651, 179, 521, 45, 1240], airbags: 6 },
  ];

  // Upcoming cars (expected dates/prices; SAMPLE data). min = expected starting price in ₹ lakh.
  // kind: 'new' (all-new model) | 'gen' (new generation) | 'facelift' | 'edition' (special edition)
  const UPCOMING = [
    { b: 'maruti-suzuki', name: 'New Ertiga', date: 'Feb 2027', price: '₹ 10.00 Lakh*', min: 10.00, color: '#57534e', shape: 'suv', body: 'muv', fuels: ['Petrol', 'CNG'], kind: 'gen', note: 'Next-generation 7-seater with a new platform, bigger cabin and a strong-hybrid option expected.' },
    { b: 'maruti-suzuki', name: 'XL6 Facelift', date: 'Feb 2027', price: '₹ 11.52 Lakh*', min: 11.52, color: '#44403c', shape: 'suv', body: 'muv', fuels: ['Petrol', 'CNG'], kind: 'facelift', note: 'Refreshed styling, a larger touchscreen and ventilated captain seats in the middle row.' },
    { b: 'maruti-suzuki', name: '7-Seater EV MPV', date: 'Feb 2027', price: '₹ 14.00 Lakh*', min: 14.00, color: '#0e7490', shape: 'suv', body: 'muv', fuels: ['Electric'], kind: 'new', note: 'Maruti\'s first electric people-mover, expected to share parts with the e Vitara.' },
    { b: 'tata', name: 'Sierra EV', date: 'Jan 2027', price: '₹ 20.00 Lakh*', min: 20.00, color: '#b45309', shape: 'suv', body: 'suv', fuels: ['Electric'], kind: 'new', note: 'The Sierra name returns as an electric SUV with a 500 km+ claimed range.' },
    { b: 'hyundai', name: 'Ioniq Compact', date: 'Feb 2027', price: '₹ 18.00 Lakh*', min: 18.00, color: '#0e7490', shape: 'sleek', body: 'suv', fuels: ['Electric'], kind: 'new', note: 'A locally built compact electric crossover aimed below the Creta Electric.' },
    { b: 'mahindra', name: 'XEV 7e', date: 'Mar 2027', price: '₹ 22.00 Lakh*', min: 22.00, color: '#3f3f46', shape: 'suv', body: 'suv', fuels: ['Electric'], kind: 'new', note: 'Three-row electric SUV on the INGLO platform, based on the XUV 700 shape.' },
    { b: 'maruti-suzuki', name: 'Fronx Facelift', date: 'Apr 2027', price: '₹ 7.00 Lakh*', min: 7.00, color: '#9f1239', shape: 'suv', body: 'suv', fuels: ['Petrol', 'CNG', 'Hybrid'], kind: 'facelift', note: 'Mid-life update, with Maruti\'s in-house strong-hybrid system expected for the first time.' },
    { b: 'kia', name: 'Midsize Sedan', date: 'May 2027', price: '₹ 12.00 Lakh*', min: 12.00, color: '#1d4ed8', shape: 'sedan', body: 'sedan', fuels: ['Petrol'], kind: 'new', note: 'A new sedan to take on the City, Verna and Slavia.' },
    { b: 'maruti-suzuki', name: 'Grand Vitara Phantom Blaq', date: 'Dec 2027', price: '₹ 20.22 Lakh*', min: 20.22, color: '#111827', shape: 'suv', body: 'suv', fuels: ['Petrol', 'Hybrid'], kind: 'edition', note: 'All-black special edition of the top strong-hybrid variant.' },
    { b: 'maruti-suzuki', name: 'Sub-compact SUV', date: 'Mar 2028', price: '₹ 5.50 Lakh*', min: 5.50, color: '#ea580c', shape: 'hatch', body: 'suv', fuels: ['Petrol', 'CNG'], kind: 'new', note: 'An entry-level SUV-styled small car positioned below the Fronx.' },
  ];

  /* Feature ladder by trim tier (0 = base … 3 = top). Used for variant specs & comparisons. */
  const TIER_FEATURES = {
    safety: [
      ['ABS with EBD', [1, 1, 1, 1]],
      ['Electronic stability control (ESP)', [1, 1, 1, 1]],
      ['Hill hold assist', [0, 1, 1, 1]],
      ['Rear parking sensors', [1, 1, 1, 1]],
      ['Rear parking camera', [0, 0, 1, 1]],
      ['360° camera', [0, 0, 0, 1]],
      ['ISOFIX child-seat mounts', [1, 1, 1, 1]],
      ['Tyre pressure monitor (TPMS)', [1, 1, 1, 1]],
    ],
    comfort: [
      ['Air conditioning', ['Manual', 'Manual', 'Automatic climate', 'Automatic climate']],
      ['Rear AC vents', [0, 1, 1, 1]],
      ['Power windows', ['Front & rear', 'Front & rear', 'All, driver auto-down', 'All, driver auto-down']],
      ['Outside mirrors', ['Manual, black', 'Electric, body colour', 'Electric, auto-fold', 'Electric, auto-fold']],
      ['Driver seat', ['6-way manual', '8-way, height adjust', '8-way, height adjust', '8-way, height adjust']],
      ['Keyless entry', ['Central locking', 'Remote key', 'Smart key + push start', 'Smart key + push start']],
      ['Cruise control', [0, 0, 1, 1]],
      ['Sunroof', [0, 0, 0, 'Electric sunroof']],
      ['Wireless charger', [0, 0, 1, 1]],
      ['Steering adjust', ['Tilt', 'Tilt', 'Tilt & telescopic', 'Tilt & telescopic']],
    ],
    infotainment: [
      ['Touchscreen', [0, '7-inch', '9-inch', '9-inch HD']],
      ['Android Auto / Apple CarPlay', [0, 'Wired', 'Wireless', 'Wireless']],
      ['Speakers', ['2', '4', '4 + 2 tweeters', 'Premium 6-speaker']],
      ['Steering-mounted controls', [0, 1, 1, 1]],
      ['Connected-car tech', [0, 0, 1, 1]],
    ],
    exterior: [
      ['Wheels', ['Steel', 'Steel with covers', 'Alloy', 'Diamond-cut alloy']],
      ['Headlamps', ['Halogen', 'Halogen projector', 'LED projector', 'LED projector']],
      ['LED daytime running lights', [0, 1, 1, 1]],
      ['Fog lamps', [0, 0, 'LED', 'LED']],
    ],
  };

  const TRANS = { MT: 'Manual', AMT: 'Automatic (AMT)', AT: 'Automatic (TC)', CVT: 'Automatic (CVT)', IVT: 'Automatic (IVT)', DCT: 'Automatic (DCT)', DSG: 'Automatic (DSG)', eCVT: 'Automatic (e-CVT)', EV: 'Automatic' };
  const BODY = { hatchback: 'Hatchback', sedan: 'Sedan', suv: 'SUV', muv: 'MUV / MPV' };

  const slug = (s) => s.toLowerCase().replace(/\+/g, '-plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const round2 = (n) => Math.round(n * 100) / 100;

  /* Auto-generate a believable variant ladder when a model has no explicit list */
  function genVariants(m, tiers) {
    const fuels = Object.keys(m.eng);
    const manual = m.trans.includes('MT') ? 'MT' : m.trans[0];
    const auto = m.trans.find((t) => t !== 'MT');
    const combos = [];
    const add = (tier, fuel, tr, extra) => combos.push({ tier, fuel, tr, raw: [0, 1, 2, 2.8][tier] + extra });
    if (fuels[0] === 'E') {
      [0, 1, 2, 3].forEach((t) => add(t, 'E', 'EV', 0));
    } else {
      [0, 1, 2, 3].forEach((t) => {
        fuels.forEach((f) => {
          if (f === 'C' && (t === 0 || t === 3)) return;
          if (f === 'H') { if (t >= 2) add(t, 'H', 'eCVT', 2.4); return; }
          if (f === 'D' && t === 0) return;
          const base = f === 'D' ? 1.2 : f === 'C' ? 0.8 : 0;
          if (manual === 'MT' && !(t === 3 && auto && f === fuels[0] && fuels.length > 2)) add(t, f, 'MT', base);
          if (auto && f !== 'C' && t >= 1) add(t, f, auto, base + 0.5);
          if (manual !== 'MT' && t === 0) add(t, f, manual, base);
        });
      });
    }
    const lo = Math.min(...combos.map((c) => c.raw)), hi = Math.max(...combos.map((c) => c.raw));
    return combos.map((c) => {
      const suffix = [c.tr !== 'MT' && c.tr !== 'EV' && c.tr !== 'eCVT' ? c.tr : '', c.fuel === 'C' ? 'CNG' : c.fuel === 'D' ? 'Diesel' : c.fuel === 'H' ? 'Hybrid' : ''].filter(Boolean).join(' ');
      const price = hi === lo ? m.min : m.min + ((c.raw - lo) / (hi - lo)) * (m.max - m.min);
      return [tiers[c.tier] + (suffix ? ' ' + suffix : ''), c.fuel, c.tr, round2(price), c.tier];
    });
  }

  const brandBySlug = Object.fromEntries(BRANDS.map((b) => [b.slug, b]));
  const DEFAULT_COLOURS = [['Pearl White', '#eef0f2'], ['Silky Silver', '#c9ccd1'], ['Granite Grey', '#5a5d63'], ['Midnight Black', '#1c2230']];

  /* Normalise engines: rich `engines` map (multiple engines per fuel) or the compact `eng` rows */
  function buildEngines(r) {
    if (r.engines) return Object.entries(r.engines).map(([key, e]) => ({ key, fuelCode: e.f, label: e.label, type: e.type, cc: e.cc, cyl: e.cyl, bhp: e.bhp, nm: e.nm, eff: e.eff, gear: e.gear || {} }));
    return Object.entries(r.eng).map(([f, e]) => (f === 'E'
      ? { key: f, fuelCode: f, label: `${e[0]} kWh Electric`, kwh: e[0], bhp: e[1], nm: e[2], range: e[3], eff: e[3], gear: {} }
      : { key: f, fuelCode: f, label: `${(e[0] / 1000).toFixed(1)}L ${F[f]}`, cc: e[0], bhp: e[1], nm: e[2], eff: e[3], gear: {} }));
  }
  const effFor = (eng, tr) => (typeof eng.eff === 'object' ? eng.eff[tr] ?? Object.values(eng.eff)[0] : eng.eff);
  const span = (arr, unit) => { const lo = Math.min(...arr), hi = Math.max(...arr); return `${lo}${lo !== hi ? '–' + hi : ''} ${unit}`; };

  const DEFAULT_GALLERY = {
    dashboard: [
      { url: '/assets/parts/dashboard-1.jpg', title: 'Cockpit & Dual-Tone Dashboard Overview' },
      { url: '/assets/parts/dashboard-2.jpg', title: 'Driver Steering Cockpit & Center Console' },
    ],
    infotainment: [
      { url: '/assets/parts/infotainment-1.jpg', title: 'Wide HD Touchscreen Infotainment Display' },
      { url: '/assets/parts/infotainment-2.jpg', title: 'Touchscreen Audio & Connected Display' },
      { url: '/assets/rolls/rolls-28.jpg', title: 'Full Digital Instrument Cluster' },
    ],
    seats: [
      { url: '/assets/parts/seats-2.jpg', title: 'Premium Leather Lounge Seats & Rear Armrest' },
      { url: '/assets/parts/seats-1.jpg', title: 'Spacious 60:40 Split Rear Passenger Seats' },
    ],
    acAndControls: [
      { url: '/assets/parts/ac-1.jpg', title: 'Automatic Climate Control Panel & AC Vents' },
      { url: '/assets/parts/dashboard-2.jpg', title: 'Dual-Zone Climate Dials & Steering Controls' },
    ],
    highlights: [
      { url: '/assets/parts/sunroof-1.jpg', title: 'Panoramic Electric Sunroof & Cabin View' },
      { url: '/assets/parts/boot-1.jpg', title: 'Deep Flat-Floor Boot Space & Parcel Tray' },
    ],
  };

  const MODELS = RAW.map((r) => {
    const brand = brandBySlug[r.b];
    const engines = buildEngines(r);
    const fuelCodes = [...new Set(engines.map((e) => e.fuelCode))];
    const m = {
      id: r.id, brand: r.b, brandName: brand.name, name: r.n, full: `${brand.name} ${r.n}`, body: r.body,
      rating: r.r, reviews: r.rv, ncap: r.ncap, seats: r.seats, color: r.color, shape: r.shape,
      tag: r.tag, sponsored: !!r.sponsored, engines, trans: r.trans, drive: r.drive || 'FWD', dims: r.dims, tyres: r.tyres,
      airbags: r.airbags || (r.ncap >= 5 ? 6 : [2, 2, 6, 6]), pros: r.pros, cons: r.cons,
      trims: r.trims || r.tiers || brand.tiers, features: r.features || null, trimAdds: r.trimAdds || null,
      fuels: fuelCodes.map((k) => F[k]), isEV: fuelCodes.includes('E'),
      colors: r.colors || [[`Signature ${r.n}`, r.color], ...DEFAULT_COLOURS],
      gallery: r.gallery || DEFAULT_GALLERY,
    };
    const list = r.variants || genVariants(r, m.trims);
    m.variants = list
      .map(([name, ek, tr, price, tier]) => {
        const engine = engines.find((e) => e.key === ek) || engines.find((e) => e.fuelCode === ek);
        const mil = effFor(engine, tr);
        return {
          id: `${r.id}--${slug(name)}`, model: m, name, engine, fuel: F[engine.fuelCode], fuelCode: engine.fuelCode,
          trans: tr, transName: TRANS[tr], gearText: engine.gear[tr] || TRANS[tr], price, tier, trim: m.trims[tier],
          mileage: mil, mileageText: engine.fuelCode === 'E' ? `${mil} km` : engine.fuelCode === 'C' ? `${mil} km/kg` : `${mil} kmpl`,
        };
      })
      .sort((a, b) => a.price - b.price);
    m.min = r.min ?? m.variants[0].price;
    m.max = r.max ?? m.variants[m.variants.length - 1].price;
    m.powerText = span(engines.map((e) => e.bhp), 'bhp');
    if (m.isEV) m.effText = `${engines[0].range} km range`;
    else {
      const liquid = m.variants.filter((v) => v.fuelCode !== 'C').map((v) => v.mileage);
      m.effText = liquid.length ? span(liquid, 'kmpl') : span(m.variants.map((v) => v.mileage), 'km/kg');
    }
    m.transText = [...new Set(m.variants.map((v) => (v.trans === 'MT' ? 'Manual' : 'Automatic')))].join(' / ');
    return m;
  });

  const VARIANTS = Object.fromEntries(MODELS.flatMap((m) => m.variants.map((v) => [v.id, v])));

  /* ---------- dealer offers (SAMPLE; replace with dealer feed) — used by offers.html and model pages ---------- */
  const OFFER_TYPES = { cash: 'Cash discount', exchange: 'Exchange bonus', corporate: 'Corporate offer', accessories: 'Free accessories', service: 'Free service / warranty', ev: 'EV benefits' };
  // [modelId, dealer, area, validTill (YYYY-MM-DD), [[type, label, amount ₹]]]
  const OFFERS = [
    ['creta', 'Lakshmi Hyundai', 'Banjara Hills', '2026-12-31', [['cash', 'Cash discount', 25000], ['exchange', 'Exchange bonus', 20000], ['corporate', 'Corporate offer', 10000]]],
    ['nexon', 'Sai Tata Motors', 'Kukatpally', '2026-12-31', [['cash', 'Cash discount', 15000], ['exchange', 'Exchange bonus', 20000], ['service', '3-year service pack', 10000]]],
    ['slavia', 'Prime Skoda', 'Gachibowli', '2026-12-15', [['cash', 'Year-end benefit', 80000], ['exchange', 'Loyalty bonus', 40000]]],
    ['city', 'Metro Honda', 'Madhapur', '2026-12-31', [['cash', 'Cash discount', 30000], ['accessories', 'Accessories kit', 18000], ['exchange', 'Exchange bonus', 20000]]],
    ['windsor', 'Green MG', 'Hitech City', '2026-12-20', [['ev', 'Free home charger + installation', 35000], ['ev', '1 year free public charging', 15000]]],
    ['dzire', 'Varun Arena', 'Secunderabad', '2026-12-31', [['cash', 'Cash discount', 15000], ['exchange', 'Exchange bonus', 15000]]],
    ['fronx', 'Varun NEXA', 'Jubilee Hills', '2026-12-31', [['cash', 'Cash discount (Turbo variants)', 30000], ['exchange', 'Exchange bonus', 15000], ['corporate', 'Corporate offer', 5000]]],
    ['grand-vitara', 'Saboo NEXA', 'Begumpet', '2026-12-10', [['cash', 'Cash discount (Hybrid)', 75000], ['service', 'Extended warranty', 25000], ['exchange', 'Exchange bonus', 25000]]],
    ['swift', 'Varun Arena', 'Secunderabad', '2026-12-31', [['cash', 'Cash discount', 20000], ['exchange', 'Exchange bonus', 15000]]],
    ['wagon-r', 'Saboo Arena', 'Ameerpet', '2026-12-05', [['cash', 'Cash discount', 35000], ['exchange', 'Exchange bonus', 15000], ['corporate', 'Rural/corporate offer', 5000]]],
    ['nexon-ev', 'Sai Tata Motors', 'Kukatpally', '2026-12-31', [['ev', 'Green bonus', 50000], ['ev', 'Free 7.2 kW charger', 30000]]],
    ['scorpio-n', 'Kun Mahindra', 'LB Nagar', '2026-12-08', [['accessories', 'Accessories pack', 25000], ['exchange', 'Exchange bonus', 25000]]],
    ['seltos', 'Pride Kia', 'Kondapur', '2026-12-31', [['cash', 'Cash discount', 20000], ['corporate', 'Corporate offer', 15000]]],
    ['ertiga', 'Saboo Arena', 'Ameerpet', '2026-12-31', [['exchange', 'Exchange bonus', 20000], ['service', 'Free 2-year service', 8000]]],
    ['punch', 'Sai Tata Motors', 'Kukatpally', '2026-12-31', [['cash', 'Cash discount', 15000], ['exchange', 'Exchange bonus', 10000]]],
  ];

  
export const BRAND_DISPLAY_ORDER = [
  'maruti-suzuki',
  'rolls-royce',
  'ferrari',
  'lamborghini',
  'bentley',
  'aston-martin',
  'maserati',
  'porsche',
  'land-rover',
  'mercedes-benz',
  'bmw',
  'audi',
  'mclaren',
  'jaguar',
  'lotus',
  'lexus',
  'volvo',
  'tesla',
  'mini',
  'jeep',
  'byd',
  'denza',
  'mg',
  'volkswagen',
  'skoda',
  'isuzu',
  'vinfast',
  'toyota',
  'honda',
  'mahindra',
  'kia',
  'hyundai',
  'tata',
  'citroen',
  'nissan',
  'force-motors',
  'renault',
  'jsw',
];

export const getOrderedBrands = () => {
  const publicBrands = BRANDS.filter((b) => b.slug !== 'voltra');
  const bySlug = Object.fromEntries(publicBrands.map((b) => [b.slug, b]));
  const ordered = BRAND_DISPLAY_ORDER.map((slug) => bySlug[slug]).filter(Boolean);
  const seen = new Set(BRAND_DISPLAY_ORDER);
  const remaining = publicBrands.filter((b) => !seen.has(b.slug));
  return [...ordered, ...remaining];
};

export { BRANDS, MODELS, UPCOMING, TIER_FEATURES, TRANS, BODY, VARIANTS, OFFERS, OFFER_TYPES };
export const getBrand = (s) => brandBySlug[s];
export const getModel = (id) => MODELS.find((m) => m.id === id);
export const getVariant = (id) => VARIANTS[id];
