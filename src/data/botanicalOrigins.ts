export interface BotanicalOrigin {
  id: string;
  ingredient: string;
  region: string;
  country: string;
  countryIsoNumeric: string;
  coordinates: [number, number]; // [longitude, latitude]
  family: string;
  aromaProfile: string;
  harvestSeason: string;
  craftNote: string;
  productIds: string[];
}

export const ROOH_ATELIER_HUB = {
  name: 'Rooh Blending Atelier',
  region: 'North India · Heritage Attar Belt',
  coordinates: [77.21, 28.61] as [number, number],
};

export const BOTANICAL_ORIGINS: BotanicalOrigin[] = [
  {
    id: 'assam-oud',
    ingredient: 'Agarwood (Oud)',
    region: 'Assam & Northeast Forest Belt',
    country: 'India',
    countryIsoNumeric: '356',
    coordinates: [93.9, 26.2],
    family: 'Woody & Resinous',
    aromaProfile: 'Deep sweet-woody, warm earthy, lightly smoky resin',
    harvestSeason: 'Post-monsoon to winter distillation',
    craftNote:
      'Heartwood of mature Aquilaria trees naturally steeped in dark aromatic resin, slowly hydro-distilled in traditional copper vessels for enduring warmth.',
    productIds: ['white-oudh', 'rose-oudh'],
  },
  {
    id: 'pushkar-rose-tuberose',
    ingredient: 'Damask Rose & Rajnigandha',
    region: 'Pushkar & Kannauj Plains',
    country: 'India',
    countryIsoNumeric: '356',
    coordinates: [74.55, 26.49],
    family: 'Heritage Florals',
    aromaProfile: 'Dewy crimson rose petals & creamy evening tuberose',
    harvestSeason: 'Pre-dawn spring rose & cool dusk tuberose',
    craftNote:
      'Blossoms are hand-gathered before sunrise when essential oils peak, then gently steam-distilled to preserve delicate petal sweetness without alcohol.',
    productIds: ['rose-oudh', 'rajnigandha', 'rose-water'],
  },
  {
    id: 'mysuru-malabar',
    ingredient: 'Sandalwood, Vetiver & Cardamom',
    region: 'Mysuru & Western Ghats',
    country: 'India',
    countryIsoNumeric: '356',
    coordinates: [76.64, 12.3],
    family: 'Woods, Roots & Spice',
    aromaProfile: 'Creamy sandalwood, earthy khus vetiver, aromatic green cardamom',
    harvestSeason: 'Autumn spice pods & cool-season root cure',
    craftNote:
      'Sun-cured vetiver roots and smooth Mysore-style sandalwood serve as natural oil fixatives, anchoring Rooh attars on skin for 8 to 10 hours.',
    productIds: ['atlantic', 'qahwa', 'car-perfume'],
  },
  {
    id: 'calabria-mediterranean',
    ingredient: 'Bergamot, Neroli & Lavender',
    region: 'Calabria & Mediterranean Basin',
    country: 'Italy & France',
    countryIsoNumeric: '380',
    coordinates: [15.65, 38.11],
    family: 'Citrus & Herbal',
    aromaProfile: 'Sparkling bergamot rind, sunlit orange blossom, crisp lavender',
    harvestSeason: 'Winter citrus press & May neroli bloom',
    craftNote:
      'Cold-pressed green bergamot zest and steam-distilled bitter orange blossom bring bright, airy top-note lift without relying on alcohol carriers.',
    productIds: ['atlantic', 'paradoxe', 'lavender-oil', 'rosemary-spray'],
  },
  {
    id: 'arabian-highlands',
    ingredient: 'Roasted Qahwa & Golden Amber',
    region: 'Arabian Highlands & Incense Route',
    country: 'Yemen & Oman',
    countryIsoNumeric: '887',
    coordinates: [44.2, 15.35],
    family: 'Gourmand & Amber Resin',
    aromaProfile: 'Dark roasted Arabica coffee, glowing golden amber warmth',
    harvestSeason: 'Highland autumn harvest',
    craftNote:
      'Inspired by centuries-old spice and incense corridors linking Arabia and India, blending roasted qahwa aromatics with warm golden amber accords.',
    productIds: ['qahwa', 'musk-veil', 'paradoxe'],
  },
  {
    id: 'ceylon-cinnamon',
    ingredient: 'True Ceylon Cinnamon',
    region: 'Central Highlands & Southern Coast',
    country: 'Sri Lanka',
    countryIsoNumeric: '144',
    coordinates: [80.63, 7.29],
    family: 'Warm Spice',
    aromaProfile: 'Delicate sweet-woody spice with velvety bark warmth',
    harvestSeason: 'Biannual monsoon harvest',
    craftNote:
      'Paper-thin inner bark quills of Cinnamomum verum are hand-peeled and shade-dried, yielding a refined, silky spice rather than harsh heat.',
    productIds: ['qahwa'],
  },
  {
    id: 'madagascar-vanilla',
    ingredient: 'Bourbon Vanilla Bean',
    region: 'Sava Coastal Region',
    country: 'Madagascar',
    countryIsoNumeric: '450',
    coordinates: [50.16, -14.27],
    family: 'Creamy Gourmand',
    aromaProfile: 'Plush dark vanilla pod, soft caramelized praline finish',
    harvestSeason: 'Mid-year hand-curing & cedar conditioning',
    craftNote:
      'Hand-pollinated pods are sun-warmed and rested in wooden trunks for months until rich, creamy vanillin deepens their enveloping dry-down.',
    productIds: ['paradoxe', 'qahwa'],
  },
  {
    id: 'americas-tobacco-tonka',
    ingredient: 'Cured Tobacco Leaf & Tonka',
    region: 'Virginia & Orinoco Basin',
    country: 'Americas',
    countryIsoNumeric: '840',
    coordinates: [-78.4, 37.5],
    family: 'Smoky & Balsamic',
    aromaProfile: 'Aromatic sun-cured tobacco leaf, honeyed hay, warm tonka bean',
    harvestSeason: 'Late-summer air curing',
    craftNote:
      'Slow air-cured botanical leaf and frosted tonka beans contribute an earthy, lightly sweet smokiness that melts smoothly into skin musk.',
    productIds: ['tobacco-musk', 'qahwa'],
  },
];
