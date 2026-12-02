import { PRODUCTS, Product } from './catalog';

export type WeatherConditionId = 'warm' | 'humid' | 'mild' | 'cool';

export interface WeatherConditionOption {
  id: WeatherConditionId;
  label: string;
  shortLabel: string;
  climateCue: string;
  oilBehavior: string;
  applicationTip: string;
  expectedLongevity: string;
  preferredIds: [string, string, string];
  roleLabels: [string, string, string];
  whyItWorks: string;
}

export interface MonthCalendarEntry {
  monthIndex: number; // 0 = Jan ... 11 = Dec
  shortName: string;
  fullName: string;
  seasonName: string;
  defaultWeather: WeatherConditionId;
  climateSummary: string;
  primaryProductId: string;
  secondaryProductIds: [string, string];
  roleLabels: [string, string, string];
  editorialNote: string;
  applicationTip: string;
  expectedLongevity: string;
}

export const WEATHER_CONDITIONS: Record<
  WeatherConditionId,
  WeatherConditionOption
> = {
  warm: {
    id: 'warm',
    label: 'Sunny & Warm',
    shortLabel: 'Sunny & Warm',
    climateCue: '28°C – 40°C · High heat & bright sun',
    oilBehavior:
      'Body warmth amplifies perfume oils quickly, making airy citrus, green herbs, and sheer musks feel crisp rather than heavy.',
    applicationTip:
      'Apply 1 light glide to inner wrists and behind the ears; let the citrus-herbal top breathe naturally.',
    expectedLongevity: '7 to 8 hours',
    preferredIds: ['atlantic', 'musk-veil', 'rajnigandha'],
    roleLabels: ['Daytime Signature', 'Office & Airy Wear', 'Cool Evening Bloom'],
    whyItWorks:
      'Crisp bergamot, lemon, and smooth vetiver cut cleanly through dry heat while sheer white florals stay composed indoors.',
  },
  humid: {
    id: 'humid',
    label: 'Humid & Rainy',
    shortLabel: 'Humid & Rainy',
    climateCue: '24°C – 32°C · Monsoon moisture & damp air',
    oilBehavior:
      'Moisture in the air softens dense resins and lets creamy white florals, earthy vetiver, and balanced woods bloom gracefully.',
    applicationTip:
      'Dab lightly on dry pulse points and collarbone; alcohol-free oil resists washing out in damp humidity.',
    expectedLongevity: '8 to 9 hours',
    preferredIds: ['rajnigandha', 'atlantic', 'white-oudh'],
    roleLabels: ['Rain-Drenched Floral', 'Crisp Daytime Lift', 'Dry Woody Anchor'],
    whyItWorks:
      'Dewy tuberose and earthy vetiver harmonize with rain-cooled air, while smooth agarwood adds composed warmth without cloying sweetness.',
  },
  mild: {
    id: 'mild',
    label: 'Breezy & Mild',
    shortLabel: 'Breezy & Mild',
    climateCue: '18°C – 27°C · Gentle breeze & golden evenings',
    oilBehavior:
      'Moderate temperatures reveal all three stages—top, heart, and base—at an unhurried, balanced pace.',
    applicationTip:
      'Roll once across wrists and neck for daywear; add a second touch at dusk for an effortless sunset trail.',
    expectedLongevity: '8 to 10 hours',
    preferredIds: ['paradoxe', 'musk-veil', 'rose-oudh'],
    roleLabels: ['All-Day Radiance', 'Second-Skin Silk', 'Evening Transition'],
    whyItWorks:
      'Luminous neroli, jasmine, and golden amber unfold slowly in mild air, moving smoothly from sunlit afternoons to dinner.',
  },
  cool: {
    id: 'cool',
    label: 'Cool & Crisp',
    shortLabel: 'Cool & Crisp',
    climateCue: '6°C – 18°C · Winter air & festive nights',
    oilBehavior:
      'Cool air slows oil evaporation, rewarding rich oud, spiced coffee, amber, and smoky tobacco with plush 10-hour depth.',
    applicationTip:
      'Apply generously to warm pulse points—neck, wrists, and scarf collar—to unlock full resinous projection.',
    expectedLongevity: '9 to 10+ hours',
    preferredIds: ['rose-oudh', 'qahwa', 'tobacco-musk'],
    roleLabels: ['Festive & Evening Hero', 'Cozy Spiced Warmth', 'Late-Night Statement'],
    whyItWorks:
      'Velvet damask rose, agarwood, roasted qahwa, and cured tobacco thrive in crisp air, wrapping the wearer in inviting warmth.',
  },
};

export const WEATHER_LIST: WeatherConditionOption[] = [
  WEATHER_CONDITIONS.warm,
  WEATHER_CONDITIONS.humid,
  WEATHER_CONDITIONS.mild,
  WEATHER_CONDITIONS.cool,
];

export const SCENT_CALENDAR_MONTHS: MonthCalendarEntry[] = [
  {
    monthIndex: 0,
    shortName: 'Jan',
    fullName: 'January',
    seasonName: 'Deep Winter',
    defaultWeather: 'cool',
    climateSummary: 'Crisp mornings, foggy twilight, and hearth-warm nights',
    primaryProductId: 'tobacco-musk',
    secondaryProductIds: ['qahwa', 'white-oudh'],
    roleLabels: ['Winter Signature', 'Cozy Hearth Spice', 'Daytime Wood'],
    editorialNote:
      'Cold January air slows fragrance diffusion, making cured tobacco, roasted cardamom-coffee, and smooth agarwood bloom with refined warmth.',
    applicationTip:
      'Apply on neck pulse points and inner wrists before stepping into crisp air; wool scarves hold the base for days.',
    expectedLongevity: '9 to 10+ hours',
  },
  {
    monthIndex: 1,
    shortName: 'Feb',
    fullName: 'February',
    seasonName: 'Early Spring',
    defaultWeather: 'mild',
    climateSummary: 'Sun-warmed afternoons with cool, romantic evenings',
    primaryProductId: 'rose-oudh',
    secondaryProductIds: ['paradoxe', 'musk-veil'],
    roleLabels: ['Romantic Evening Hero', 'Sunlit Floral', 'Soft Daily Veil'],
    editorialNote:
      'As winter softens into spring, fresh damask rose paired with warm oud bridges sunny days and lingering evening breezes.',
    applicationTip:
      'One light glide on wrists for daytime clarity; refresh at the collarbone before evening dinners.',
    expectedLongevity: '8 to 10 hours',
  },
  {
    monthIndex: 2,
    shortName: 'Mar',
    fullName: 'March',
    seasonName: 'Spring Blossom',
    defaultWeather: 'mild',
    climateSummary: 'Blooming gardens, golden mornings, and gentle warmth',
    primaryProductId: 'paradoxe',
    secondaryProductIds: ['rajnigandha', 'atlantic'],
    roleLabels: ['Spring Bouquet Hero', 'Evening White Floral', 'Morning Citrus'],
    editorialNote:
      'March invites radiant orange blossom, bergamot, and jasmine—clean, uplifted florals resting gently over soft amber and vanilla.',
    applicationTip:
      'Roll softly on inner wrists and pulse behind the ears to keep the citrus-floral opening airy.',
    expectedLongevity: '8 to 9 hours',
  },
  {
    monthIndex: 3,
    shortName: 'Apr',
    fullName: 'April',
    seasonName: 'Early Summer',
    defaultWeather: 'warm',
    climateSummary: 'Rising daytime warmth and bright dry afternoons',
    primaryProductId: 'atlantic',
    secondaryProductIds: ['musk-veil', 'paradoxe'],
    roleLabels: ['Crisp Heat Relief', 'Sheer Office Musk', 'Sunset Floral'],
    editorialNote:
      'Bright bergamot, lemon zest, and cool lavender cut cleanly through April warmth before settling into dry cedarwood and vetiver.',
    applicationTip:
      'Keep application light—two small touches on cool pulse points deliver crisp freshness all workday.',
    expectedLongevity: '7 to 8 hours',
  },
  {
    monthIndex: 4,
    shortName: 'May',
    fullName: 'May',
    seasonName: 'Peak Summer',
    defaultWeather: 'warm',
    climateSummary: 'High summer heat calling for crisp, weightless clarity',
    primaryProductId: 'atlantic',
    secondaryProductIds: ['rajnigandha', 'musk-veil'],
    roleLabels: ['High-Heat Essential', 'Cool Night Floral', 'Skin-Close Cashmere'],
    editorialNote:
      'In peak heat, alcohol-free citrus and vetiver stay refreshing on skin without sharp evaporation, while rajnigandha shines after sunset.',
    applicationTip:
      'Apply right after a cool shower on moisturized wrists; avoid over-applying in midday sun.',
    expectedLongevity: '7 to 8 hours',
  },
  {
    monthIndex: 5,
    shortName: 'Jun',
    fullName: 'June',
    seasonName: 'Pre-Monsoon Heat',
    defaultWeather: 'warm',
    climateSummary: 'Sultry afternoons giving way to first breeze and showers',
    primaryProductId: 'musk-veil',
    secondaryProductIds: ['atlantic', 'rajnigandha'],
    roleLabels: ['Effortless Skin Veil', 'Coastal Citrus', 'Twilight Bloom'],
    editorialNote:
      'When sultry days demand subtlety, Musk Veil wraps the skin in whisper-soft florals and smooth musk that never feel overpowering.',
    applicationTip:
      'Roll gently on wrists and lower neck for a quiet, linen-fresh aura through warm afternoons.',
    expectedLongevity: '8 to 9 hours',
  },
  {
    monthIndex: 6,
    shortName: 'Jul',
    fullName: 'July',
    seasonName: 'Monsoon Arrival',
    defaultWeather: 'humid',
    climateSummary: 'First rains, petrichor earth, and lush humid evenings',
    primaryProductId: 'rajnigandha',
    secondaryProductIds: ['atlantic', 'white-oudh'],
    roleLabels: ['Monsoon Evening Hero', 'Rain-Fresh Citrus', 'Earthy Wood'],
    editorialNote:
      'Nothing echoes monsoon twilight like creamy fresh rajnigandha (tuberose)—natural, serene, and luminous against rain-cooled air.',
    applicationTip:
      'Dab onto dry skin at the wrists and collarbone; pure perfume oil clings cleanly even in high humidity.',
    expectedLongevity: '8 to 9 hours',
  },
  {
    monthIndex: 7,
    shortName: 'Aug',
    fullName: 'August',
    seasonName: 'Lush Monsoon',
    defaultWeather: 'humid',
    climateSummary: 'Overcast skies, steady showers, and damp green air',
    primaryProductId: 'white-oudh',
    secondaryProductIds: ['rajnigandha', 'musk-veil'],
    roleLabels: ['Composed Woody Hero', 'Dewy White Floral', 'Soft Indoor Musk'],
    editorialNote:
      'Smooth agarwood and earthy dry timber ground damp August weather with tailored warmth that feels poised from office hours to evening tea.',
    applicationTip:
      'One measured glide on each wrist warms slowly against rain-cooled skin.',
    expectedLongevity: '8 to 10 hours',
  },
  {
    monthIndex: 8,
    shortName: 'Sep',
    fullName: 'September',
    seasonName: 'Retreating Monsoon',
    defaultWeather: 'humid',
    climateSummary: 'Sunbreaks after rain with warm, humid golden afternoons',
    primaryProductId: 'paradoxe',
    secondaryProductIds: ['white-oudh', 'atlantic'],
    roleLabels: ['Sunlit Transition', 'Grounded Agarwood', 'Daytime Freshness'],
    editorialNote:
      'As skies clear in September, sparkling bergamot and orange blossom over golden amber capture the lift of bright post-rain afternoons.',
    applicationTip:
      'Apply lightly to pulse points before midday; its amber-vanilla dry-down blooms smoothly by evening.',
    expectedLongevity: '8 to 9 hours',
  },
  {
    monthIndex: 9,
    shortName: 'Oct',
    fullName: 'October',
    seasonName: 'Festive Autumn',
    defaultWeather: 'mild',
    climateSummary: 'Pleasant evenings, celebratory gatherings, and crisp nightfall',
    primaryProductId: 'rose-oudh',
    secondaryProductIds: ['qahwa', 'paradoxe'],
    roleLabels: ['Festive Celebration Hero', 'Spiced Evening Glow', 'Daytime Elegance'],
    editorialNote:
      'Festive October nights call for timeless splendor—dewy damask rose woven into lightly smoky oud for unforgettable evening presence.',
    applicationTip:
      'Layer on wrists, behind ears, and near traditional silk weaves for an opulent evening trail.',
    expectedLongevity: '9 to 10 hours',
  },
  {
    monthIndex: 10,
    shortName: 'Nov',
    fullName: 'November',
    seasonName: 'Crisp Early Winter',
    defaultWeather: 'cool',
    climateSummary: 'Cool twilight air, wedding season, and candlelit dinners',
    primaryProductId: 'qahwa',
    secondaryProductIds: ['rose-oudh', 'tobacco-musk'],
    roleLabels: ['November Signature', 'Wedding & Soirée', 'Smoky Evening Depth'],
    editorialNote:
      'Roasted Arabic coffee, green cardamom, cinnamon, and caramelized praline come alive in November chill—deep, comforting, and magnetic.',
    applicationTip:
      'Roll onto warm neck and wrist pulse points 10 minutes before heading out so spiced top notes settle richly.',
    expectedLongevity: '9 to 10+ hours',
  },
  {
    monthIndex: 11,
    shortName: 'Dec',
    fullName: 'December',
    seasonName: 'Winter Solstice',
    defaultWeather: 'cool',
    climateSummary: 'Cold winter evenings, wool layers, and year-end soirées',
    primaryProductId: 'qahwa',
    secondaryProductIds: ['tobacco-musk', 'rose-oudh'],
    roleLabels: ['Fireside Gourmand Hero', 'Velvet Smoke & Musk', 'Timeless Rose Oud'],
    editorialNote:
      'December rewards our richest oils—spiced qahwa vanilla, smoky cured tobacco, and velvet rose oud that linger effortlessly past midnight.',
    applicationTip:
      'Apply generously to pulse points and lightly near cuffs or shawls for an enveloping 10-hour winter aura.',
    expectedLongevity: '9 to 10+ hours',
  },
];

export interface ResolvedCalendarRecommendation {
  month: MonthCalendarEntry;
  activeWeather: WeatherConditionOption;
  isWeatherOverridden: boolean;
  primaryProduct: Product;
  secondaryProducts: Product[];
  roleLabels: [string, string, string];
  editorialReason: string;
  applicationTip: string;
  expectedLongevity: string;
}

function getProductOrFallback(id: string): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

export function resolveScentCalendarRecommendation(
  monthIndex: number,
  weatherOverride: WeatherConditionId | null
): ResolvedCalendarRecommendation {
  const safeIndex = ((monthIndex % 12) + 12) % 12;
  const month = SCENT_CALENDAR_MONTHS[safeIndex];
  const isWeatherOverridden =
    weatherOverride !== null && weatherOverride !== month.defaultWeather;
  const activeWeather =
    WEATHER_CONDITIONS[weatherOverride ?? month.defaultWeather];

  if (isWeatherOverridden) {
    const [p1, p2, p3] = activeWeather.preferredIds;
    return {
      month,
      activeWeather,
      isWeatherOverridden: true,
      primaryProduct: getProductOrFallback(p1),
      secondaryProducts: [getProductOrFallback(p2), getProductOrFallback(p3)],
      roleLabels: activeWeather.roleLabels,
      editorialReason: `For ${activeWeather.label.toLowerCase()} conditions in ${month.fullName}: ${activeWeather.whyItWorks}`,
      applicationTip: activeWeather.applicationTip,
      expectedLongevity: activeWeather.expectedLongevity,
    };
  }

  return {
    month,
    activeWeather,
    isWeatherOverridden: false,
    primaryProduct: getProductOrFallback(month.primaryProductId),
    secondaryProducts: [
      getProductOrFallback(month.secondaryProductIds[0]),
      getProductOrFallback(month.secondaryProductIds[1]),
    ],
    roleLabels: month.roleLabels,
    editorialReason: month.editorialNote,
    applicationTip: month.applicationTip,
    expectedLongevity: month.expectedLongevity,
  };
}
