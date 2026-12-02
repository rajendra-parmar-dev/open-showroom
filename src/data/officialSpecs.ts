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
} satisfies Record<string, OfficialSpecs>
