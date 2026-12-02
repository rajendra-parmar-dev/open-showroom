/**
 * Each car's colours, named exactly as the maker lists them for India (sources
 * below, checked 2 December 2026). Makers don't publish colour codes, so the
 * hex values are close visual matches, not official values.
 */
export type ColourFinish = 'solid' | 'metallic' | 'pearl' | 'mica'
export type Colour = { name: string; hex: string; finish: ColourFinish }

export const CAR_COLOURS: Record<string, { colours: Colour[]; source: string }> = {
  fortuner: {
    source: 'https://www.toyotabharat.com/showroom/fortuner/index-fortuner.html',
    colours: [
      { name: 'Platinum White Pearl', hex: '#E9EAE6', finish: 'pearl' },
      { name: 'Sparkling Black Crystal Shine', hex: '#16171A', finish: 'pearl' },
      { name: 'Super White', hex: '#F1F2F0', finish: 'solid' },
      { name: 'Attitude Black', hex: '#101113', finish: 'mica' },
      { name: 'Avant-Garde Bronze', hex: '#6B5A48', finish: 'metallic' },
    ],
  },
  'land-cruiser-300': {
    source: 'https://www.toyotabharat.com/showroom/lc300/',
    colours: [
      { name: 'Precious White Pearl', hex: '#ECECE7', finish: 'pearl' },
      { name: 'Attitude Black', hex: '#101113', finish: 'mica' },
    ],
  },
  'innova-hycross': {
    source: 'https://www.toyotabharat.com/news/2024/tkm-introduces-new-innova-hycross-petrol-gx-o-grade.html',
    colours: [
      { name: 'Blackish Ageha Glass Flake', hex: '#1D2932', finish: 'metallic' },
      { name: 'Platinum White Pearl', hex: '#E9EAE6', finish: 'pearl' },
      { name: 'Attitude Black Mica', hex: '#101113', finish: 'mica' },
      { name: 'Sparkling Black Pearl Crystal Shine', hex: '#16171A', finish: 'pearl' },
      { name: 'Silver Metallic', hex: '#A8ACB0', finish: 'metallic' },
      { name: 'Super White', hex: '#F1F2F0', finish: 'solid' },
      { name: 'Avant Garde Bronze Metallic', hex: '#6B5A48', finish: 'metallic' },
    ],
  },
  hilux: {
    source: 'https://www.toyotabharat.com/news/2022/tkm-launches-indias-much-awaited-lifestyle-utility-vehicle-the-hilux.html',
    colours: [
      { name: 'Emotional Red', hex: '#9C1A22', finish: 'metallic' },
      { name: 'White Pearl', hex: '#EAEAE5', finish: 'pearl' },
      { name: 'Silver Metallic', hex: '#A8ACB0', finish: 'metallic' },
      { name: 'Super White', hex: '#F1F2F0', finish: 'solid' },
      { name: 'Grey Metallic', hex: '#5D6266', finish: 'metallic' },
    ],
  },
  'thar-roxx': {
    source: 'https://www.mahindra.com/news-room/press-release/en/mahindra-launches-the-suv-thar-roxx',
    colours: [
      { name: 'Deep Forest', hex: '#2E3A2D', finish: 'metallic' },
      { name: 'Everest White', hex: '#ECEDEB', finish: 'solid' },
      { name: 'Tango Red', hex: '#A11E25', finish: 'metallic' },
      { name: 'Battleship Grey', hex: '#596064', finish: 'solid' },
      { name: 'Nebula Blue', hex: '#2C4D77', finish: 'metallic' },
      { name: 'Burnt Sienna', hex: '#8A4B2C', finish: 'metallic' },
      { name: 'Stealth Black', hex: '#121314', finish: 'solid' },
    ],
  },
  punch: {
    source: 'https://cars.tatamotors.com/content/dam/tml/pv/products/punch/year-2025/ice/promoting-vc/brochures/jan-2025/punch-brochure.pdf',
    colours: [
      { name: 'Tornado Blue', hex: '#2D598A', finish: 'metallic' },
      { name: 'Orcus White', hex: '#EEEEEB', finish: 'solid' },
      { name: 'Calypso Red', hex: '#A2232A', finish: 'solid' },
      { name: 'Daytona Grey', hex: '#5B6064', finish: 'metallic' },
      { name: 'Tropical Mist', hex: '#7E9F97', finish: 'metallic' },
      { name: 'Meteor Bronze', hex: '#795D45', finish: 'metallic' },
    ],
  },
  creta: {
    source: 'https://www.hyundai.com/in/en/find-a-car/creta/exterior',
    colours: [
      { name: 'Robust Emerald Pearl', hex: '#234237', finish: 'pearl' },
      { name: 'Fiery Red', hex: '#AE161F', finish: 'metallic' },
      { name: 'Ranger Khaki', hex: '#7B7357', finish: 'solid' },
      { name: 'Abyss Black', hex: '#121316', finish: 'pearl' },
      { name: 'Atlas White', hex: '#EEEFED', finish: 'solid' },
      { name: 'Titan Grey', hex: '#5E6367', finish: 'metallic' },
    ],
  },
  'honda-city': {
    source: 'https://www.hondacarindia.com/press-release/honda-cars-india-launches-new-city-2017',
    colours: [
      { name: 'Modern Steel Metallic', hex: '#4C5156', finish: 'metallic' },
      { name: 'White Orchid Pearl', hex: '#EAE9E3', finish: 'pearl' },
      { name: 'Carnelian Red Pearl', hex: '#8D1A24', finish: 'pearl' },
      { name: 'Alabaster Silver Metallic', hex: '#B3B6B9', finish: 'metallic' },
      { name: 'Golden Brown Metallic', hex: '#6D5540', finish: 'metallic' },
    ],
  },
}
