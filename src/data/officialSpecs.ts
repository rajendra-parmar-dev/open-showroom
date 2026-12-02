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
} satisfies Record<string, OfficialSpecs>
