/**
 * Manufacturer-published specifications for the real cars, copied from each
 * maker's own Indian website (checked 2 December 2026). Prices are left out on
 * purpose: they change often and vary by city.
 */
export type OfficialSpecs = {
  rows: { label: string; value: string }[]
  source: { label: string; href: string }
  checked: string
}

export const OFFICIAL_SPECS = {
  punch: {
    rows: [
      { label: 'Engine', value: '1.2 L Revotron petrol, 3 cylinders, 1199 cc' },
      { label: 'Power', value: '87.8 PS @ 6000 rpm' },
      { label: 'Torque', value: '115 Nm @ 3250 rpm' },
      { label: 'Gearbox', value: '5-speed manual or 5-speed AMT' },
      { label: 'Length × width × height', value: '3876 × 1742 × 1615 mm' },
      { label: 'Wheelbase', value: '2445 mm' },
      { label: 'Ground clearance', value: '193 mm (unladen)' },
      { label: 'Boot space', value: '366 L (petrol)' },
    ],
    source: { label: 'Tata Motors: Punch specifications', href: 'https://cars.tatamotors.com/punch/ice/specifications.html' },
    checked: '2 December 2026',
  },
  swift: {
    rows: [
      { label: 'Engine', value: '1.2 L Z-Series petrol, 3 cylinders, 1197 cc' },
      { label: 'Power', value: '81.58 PS (60 kW) @ 5700 rpm' },
      { label: 'Torque', value: '111.7 Nm @ 4300 rpm' },
      { label: 'Gearbox', value: '5-speed manual or 5-speed AGS (AMT)' },
      { label: 'Length × width × height', value: '3860 × 1735 × 1520 mm' },
      { label: 'Wheelbase', value: '2450 mm' },
      { label: 'Ground clearance', value: '163 mm' },
      { label: 'Turning radius', value: '4.8 m' },
      { label: 'Fuel tank', value: '37 L' },
    ],
    source: { label: 'Maruti Suzuki: Swift', href: 'https://www.marutisuzuki.com/swift' },
    checked: '2 December 2026',
  },
  fortuner: {
    rows: [
      { label: 'Engines', value: '2.8 L diesel (2755 cc) or 2.7 L petrol (2694 cc)' },
      { label: 'Power', value: 'Diesel 204 PS (150 kW); petrol 166 PS (122 kW)' },
      { label: 'Torque', value: 'Diesel 420 Nm (MT) or 500 Nm (AT) @ 1600–2800 rpm; petrol 245 Nm @ 4000 rpm' },
      { label: 'Length × width × height', value: '4795 × 1855 × 1835 mm' },
      { label: 'Wheelbase', value: '2745 mm' },
      { label: 'Turning radius', value: '5.8 m' },
      { label: 'Fuel tank', value: '80 L' },
    ],
    source: { label: 'Toyota Kirloskar Motor: Fortuner', href: 'https://www.toyotabharat.com/showroom/fortuner/' },
    checked: '2 December 2026',
  },
  camry: {
    rows: [
      { label: 'Engine', value: '2.5 L petrol hybrid, 4 cylinders' },
      { label: 'Engine power', value: '137 kW (187 PS) @ 6000 rpm' },
      { label: 'Engine torque', value: '221 Nm @ 3600–5200 rpm' },
      { label: 'System output', value: '169 kW (230 PS)' },
      { label: 'Length × width × height', value: '4920 × 1840 × 1455 mm' },
      { label: 'Wheelbase', value: '2825 mm' },
    ],
    source: { label: 'Toyota Kirloskar Motor: Camry Hybrid specifications', href: 'https://www.toyotabharat.com/showroom/camry/specifications.html' },
    checked: '2 December 2026',
  },
  hilux: {
    rows: [
      { label: 'Engine', value: '2.8 L turbo diesel, 4 cylinders' },
      { label: 'Power', value: '204 hp' },
      { label: 'Torque', value: '420 Nm (MT) or 500 Nm (AT)' },
      { label: 'Length × width × height', value: '5320 × 1855 × 1815 mm' },
      { label: 'Wheelbase', value: '3085 mm' },
      { label: 'Turning radius', value: '6.3 m' },
      { label: 'Fuel tank', value: '80 L' },
    ],
    source: { label: 'Toyota Kirloskar Motor: Hilux', href: 'https://www.toyotabharat.com/showroom/hilux/' },
    checked: '2 December 2026',
  },
  landCruiser300: {
    rows: [
      { label: 'Engine', value: '3.3 L twin-turbo V6 diesel (3346 cc)' },
      { label: 'Gearbox', value: '10-speed automatic' },
      { label: 'Power', value: '227 kW @ 4000 rpm' },
      { label: 'Torque', value: '700 Nm @ 1600–2600 rpm' },
      { label: 'Length', value: '4985 mm (ZX), 4965 mm (GR-S)' },
      { label: 'Width', value: '1980 mm (ZX), 1990 mm (GR-S)' },
      { label: 'Wheelbase', value: '2850 mm' },
      { label: 'Ground clearance', value: '230 mm' },
      { label: 'Fuel tank', value: '80 L' },
    ],
    source: { label: 'Toyota Kirloskar Motor: Land Cruiser 300 brochure', href: 'https://www.toyotabharat.com/documents/brochures/e-brochure-lc-300.pdf' },
    checked: '2 December 2026',
  },
  tharRoxx: {
    rows: [
      { label: 'Petrol engine', value: '2.0 L mStallion TGDi: 119 kW / 330 Nm (MT), 130 kW @ 5000 rpm / 380 Nm (AT)' },
      { label: 'Diesel engine', value: '2.2 L mHawk, 4x4: 111.9 kW / 330 Nm (MT), 128.6 kW / 370 Nm (AT)' },
      { label: 'Length', value: '4428 mm (without spare wheel)' },
      { label: 'Width', value: '1870 mm' },
      { label: 'Height', value: '1923 mm' },
      { label: 'Wheelbase', value: '2850 mm' },
      { label: 'Track, front and rear', value: '1580 mm' },
    ],
    source: { label: 'Mahindra: Thar ROXX owner’s manual and 4x4 price release', href: 'https://auto.mahindra.com/press-release/prices-for-4x4-variants-of-thar-roxx-announced.html' },
    checked: '2 December 2026',
  },
  innovaHycross: {
    rows: [
      { label: 'Engine', value: '2.0 L TNGA petrol, 4 cylinders, 1987 cc' },
      { label: 'Petrol power and torque', value: '128 kW (174 PS), 205 Nm' },
      { label: 'Strong hybrid', value: 'System output 137 kW (186 PS), e-Drive transmission' },
      { label: 'Length × width × height', value: '4755 × 1845 × 1790 mm' },
      { label: 'Wheelbase', value: '2850 mm' },
      { label: 'Fuel tank', value: '52 L' },
    ],
    source: { label: 'Toyota Kirloskar Motor: Innova Hycross', href: 'https://www.toyotabharat.com/showroom/innova/features-specs.html' },
    checked: '2 December 2026',
  },
  creta: {
    rows: [
      { label: '1.5 MPi petrol', value: '1497 cc, 84.4 kW (115 PS) @ 6300 rpm, 143.8 Nm @ 4500 rpm' },
      { label: '1.5 CRDi diesel', value: '1493 cc, 85 kW (116 PS), 250 Nm @ 1500–2750 rpm' },
      { label: '1.5 turbo GDi petrol', value: '1482 cc, 117.5 kW (160 PS), 253 Nm @ 1500–3500 rpm' },
      { label: 'Length × width × height', value: '4330 × 1790 × 1635 mm (with roof rails)' },
      { label: 'Wheelbase', value: '2610 mm' },
      { label: 'Fuel tank', value: '50 L' },
    ],
    source: { label: 'Hyundai India: Creta specifications', href: 'https://www.hyundai.com/in/en/find-a-car/creta/specification' },
    checked: '2 December 2026',
  },
  // The 3D model is the 4th-generation City, so these are Honda India's figures for that car.
  city: {
    rows: [
      { label: 'Generation', value: '4th generation (2017 update)' },
      { label: 'Engine', value: '1.5 L i-VTEC petrol' },
      { label: 'Power', value: '119 PS @ 6600 rpm' },
      { label: 'Torque', value: '145 Nm @ 4600 rpm' },
      { label: 'Gearbox', value: '5-speed manual or CVT with 7-speed paddle shifters' },
    ],
    source: { label: 'Honda Cars India: New City 2017 launch', href: 'https://www.hondacarindia.com/press-release/honda-cars-india-launches-new-city-2017' },
    checked: '2 December 2026',
  },
} satisfies Record<string, OfficialSpecs>
