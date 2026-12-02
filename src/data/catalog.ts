export type ProductCategory = 'attar' | 'care';
export type FragranceIntensity = 'Light' | 'Moderate' | 'Intense';

export interface LifecycleStage {
  label: 'Top Notes' | 'Heart Notes' | 'Base Notes';
  windowLabel: string;
  startHour: number;
  endHour: number;
  notes: string;
  impression: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  orderName: string;
  category: ProductCategory;
  family: string;
  intensity: FragranceIntensity;
  volume?: string;
  price: number;
  mrp: number;
  notes: string;
  description: string;
  image: string;
  alt: string;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  lifecycle: [LifecycleStage, LifecycleStage, LifecycleStage];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type GiftWrapOptionId =
  | 'signature-box'
  | 'festive-ribbon'
  | 'silk-potli'
  | 'royal-brass-hamper';

export interface GiftWrapOption {
  id: GiftWrapOptionId;
  name: string;
  subtitle: string;
  price: number;
  details: string;
}

export interface OrderGiftSettings {
  wrapOptionId: GiftWrapOptionId;
  recipientName: string;
  senderName: string;
  occasion: string;
  note: string;
  hidePriceReceipt: boolean;
}

export const GIFT_WRAP_OPTIONS: GiftWrapOption[] = [
  {
    id: 'signature-box',
    name: 'Signature Presentation Box',
    subtitle: 'Included with every order',
    price: 0,
    details:
      'Matte smoked-obsidian box lined with satin and our gold-foil thank-you card.',
  },
  {
    id: 'festive-ribbon',
    name: 'Ivory Cotton Wrap & Gold Ribbon',
    subtitle: 'Refined birthday & everyday gifting',
    price: 99,
    details:
      'Textured handmade cotton paper tied with a champagne-gold satin ribbon and botanical seal.',
  },
  {
    id: 'silk-potli',
    name: 'Embroidered Raw Silk Potli',
    subtitle: 'Traditional festive keepsake',
    price: 149,
    details:
      'Reusable deep botanical-green and gold-zari drawstring potli pouch crafted for celebrations.',
  },
  {
    id: 'royal-brass-hamper',
    name: 'Heirloom Rose-Petal Gift Box',
    subtitle: 'Bespoke collector presentation',
    price: 249,
    details:
      'Rigid collector box layered with dried Kannauj rose petals, gold tissue, and calligraphy card sleeve.',
  },
];

export const DEFAULT_GIFT_SETTINGS: OrderGiftSettings = {
  wrapOptionId: 'signature-box',
  recipientName: '',
  senderName: '',
  occasion: '',
  note: '',
  hidePriceReceipt: false,
};

export function getGiftWrapOption(id: GiftWrapOptionId): GiftWrapOption {
  return (
    GIFT_WRAP_OPTIONS.find((opt) => opt.id === id) ?? GIFT_WRAP_OPTIONS[0]
  );
}

export const BRAND_PHONE_RAW = '919899606900';
export const BRAND_PHONE_DISPLAY = '+91 98996 06900';
export const BRAND_TAGLINE = 'Khushboo Jo Dil Chhoo Le';
export const BRAND_INSTAGRAM_URL =
  'https://www.instagram.com/roohbyrashmi?cnvx=MXUxenpyNDN1aDNjcg==';
export const BRAND_INSTAGRAM_HANDLE = '@roohbyrashmi';
export const BRAND_INSTAGRAM_ICON_SRC = '/images/instagram-icon.png';

export const SUBSCRIPTION_PRODUCT_ID = 'attar-of-the-month-sub';
export const SUBSCRIPTION_MONTHLY_PRICE = 649;
export const SUBSCRIPTION_MONTHLY_MRP = 1499;

export type SubscriptionPreference =
  | 'seasonal'
  | 'oud-woods'
  | 'floral-musk'
  | 'fresh-spice';

export const SUBSCRIPTION_PREFERENCES: {
  id: SubscriptionPreference;
  label: string;
  detail: string;
}[] = [
  {
    id: 'seasonal',
    label: 'Seasonal Curation',
    detail: "Matched each month to the season's climate",
  },
  {
    id: 'oud-woods',
    label: 'Oud & Woods',
    detail: 'Deep agarwood, smoky resin & warm timber',
  },
  {
    id: 'floral-musk',
    label: 'Florals & Musk',
    detail: 'Damask rose, tuberose, jasmine & skin musk',
  },
  {
    id: 'fresh-spice',
    label: 'Fresh & Spice',
    detail: 'Bergamot citrus, roasted qahwa & cardamom',
  },
];

export function createSubscriptionProduct(
  featuredAttar: Product,
  monthName: string,
  preference: SubscriptionPreference
): Product {
  const prefLabel =
    SUBSCRIPTION_PREFERENCES.find((p) => p.id === preference)?.label ??
    'Seasonal Curation';

  return {
    id: SUBSCRIPTION_PRODUCT_ID,
    sku: 'ROOH-SUB-MONTHLY-6ML',
    name: 'Attar of the Month Subscription',
    orderName: `Attar of the Month Subscription (Monthly 6 ml · ${prefLabel} · Starts with ${featuredAttar.name})`,
    category: 'attar',
    family: `${monthName} Edit · ${prefLabel}`,
    intensity: featuredAttar.intensity,
    volume: '6 ml / month',
    price: SUBSCRIPTION_MONTHLY_PRICE,
    mrp: SUBSCRIPTION_MONTHLY_MRP,
    notes: featuredAttar.notes,
    description: `Curated monthly 6 ml non-alcoholic attar delivery starting with ${featuredAttar.name}. Pause, skip, or change your scent preference anytime on WhatsApp.`,
    image: featuredAttar.image,
    alt: `${featuredAttar.name} featured for the Rooh Attar of the Month subscription`,
    rating: featuredAttar.rating,
    reviewCount: featuredAttar.reviewCount,
    reviews: featuredAttar.reviews,
    lifecycle: featuredAttar.lifecycle,
  };
}

export const PRODUCTS: Product[] = [
  {
    id: 'atlantic',
    sku: 'ROOH-ATTAR-ATLANTIC-6ML',
    name: 'Atlantic Attar',
    orderName: 'Atlantic Attar 6 ml',
    category: 'attar',
    family: 'Fresh Aquatic',
    intensity: 'Light',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Bergamot, lemon, lavender, cedarwood, vetiver, sandalwood.',
    description:
      'A refreshing non-alcoholic attar inspired by ocean breezes: crisp citrus over herbal accords and a smooth woody base.',
    image: '/images/atlantic-attar.jpg',
    alt: 'Atlantic attar in a blue and gold faceted bottle beside its presentation box',
    rating: 4.8,
    reviewCount: 34,
    reviews: [
      {
        id: 'atl-1',
        author: 'Rohan Malhotra',
        location: 'Gurugram',
        rating: 5,
        comment:
          'Wore this through a humid 9-hour office day and the citrus-vetiver dry-down stayed crisp without ever feeling heavy.',
        date: 'October 2026',
      },
      {
        id: 'atl-2',
        author: 'Siddharth Nair',
        location: 'Bengaluru',
        rating: 5,
        comment:
          'Rare to find an alcohol-free attar this clean and breezy. Two light rolls on the wrists last well past dinner.',
        date: 'September 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Bergamot, crisp lemon zest',
        impression: 'Opens with an invigorating coastal citrus lift that feels airy and clean.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Fresh lavender, cool herbal accords',
        impression: 'Settles into a composed aromatic heart ideal for warm Indian afternoons.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Cedarwood, earthy vetiver, smooth sandalwood',
        impression: 'Finishes close to the skin with a dry, refined woody trail.',
      },
    ],
  },
  {
    id: 'musk-veil',
    sku: 'ROOH-ATTAR-MUSKVEIL-6ML',
    name: 'Musk Veil Attar',
    orderName: 'Musk Veil Attar 6 ml',
    category: 'attar',
    family: 'Floral Musk',
    intensity: 'Moderate',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Soft florals, smooth musk, warm amber.',
    description:
      'Delicate florals enriched with sensual musk and a warm amber finish. Graceful, subtle luxury.',
    image: '/images/musk-veil-attar.jpg',
    alt: 'Musk Veil attar in a round gold bottle resting inside an open gift box',
    rating: 4.9,
    reviewCount: 41,
    reviews: [
      {
        id: 'mv-1',
        author: 'Neha Verma',
        location: 'New Delhi',
        rating: 5,
        comment:
          'Soft, skin-close, and refined—three colleagues asked what perfume I was wearing within an hour of applying it.',
        date: 'November 2026',
      },
      {
        id: 'mv-2',
        author: 'Priya Kulkarni',
        location: 'Pune',
        rating: 5,
        comment:
          'The warm amber and musk settle like cashmere on the skin. Arrived in a lovely gift box with a handwritten-style card.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Delicate white petals, airy floral mist',
        impression: 'Greets the skin with a whisper-soft, luminous floral opening.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Soft florals, velvety skin musk',
        impression: 'Melts into your natural warmth for an effortless, cashmere-like veil.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Smooth musk, golden warm amber',
        impression: 'Lingers quietly for hours with an intimate, softly glowing dry-down.',
      },
    ],
  },
  {
    id: 'paradoxe',
    sku: 'ROOH-ATTAR-PARADOXE-6ML',
    name: 'Paradoxe Attar',
    orderName: 'Paradoxe Attar 6 ml',
    category: 'attar',
    family: 'Sweet Floral',
    intensity: 'Moderate',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Neroli, orange blossom, jasmine, bergamot, amber, vanilla.',
    description:
      'Clean, sweet and warm florals lifted by bergamot, settling into amber and soft vanilla. Elegant and feminine.',
    image: '/images/paradoxe-attar.jpg',
    alt: 'Paradoxe floral attar in a gold lattice bottle styled with jasmine flowers',
    rating: 4.9,
    reviewCount: 47,
    reviews: [
      {
        id: 'px-1',
        author: 'Ananya Deshmukh',
        location: 'Mumbai',
        rating: 5,
        comment:
          'Bright jasmine and neroli at first, then a creamy vanilla-amber warmth that lingered on my dupatta until the next morning.',
        date: 'November 2026',
      },
      {
        id: 'px-2',
        author: 'Ritika Sen',
        location: 'Kolkata',
        rating: 5,
        comment:
          'Gifted this to my sister for her anniversary—the gold lattice bottle looks bespoke and the scent feels genuinely high-end.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Sparkling bergamot, bright neroli',
        impression: 'Lifts immediately with sunlit citrus blossom and crisp elegance.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Orange blossom, radiant jasmine petals',
        impression: 'Blooms into a lush, clean floral bouquet that draws warm compliments.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Golden amber, soft creamy vanilla',
        impression: 'Rests in a gently sweet, velvet amber trail lasting well into the night.',
      },
    ],
  },
  {
    id: 'white-oudh',
    sku: 'ROOH-ATTAR-WHITEOUDH-6ML',
    name: 'White Oudh Attar',
    orderName: 'White Oudh Attar 6 ml',
    category: 'attar',
    family: 'Woody Oud',
    intensity: 'Intense',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Agarwood (oud), warm earthy and smoky woods.',
    description:
      'Built on the rich essence of agarwood: a bold, deep, sweet-woody aroma that suits daily wear and special occasions.',
    image: '/images/white-oudh-attar.jpg',
    alt: 'White Oudh attar in a cream presentation box with a Rooh thank you card',
    rating: 4.9,
    reviewCount: 53,
    reviews: [
      {
        id: 'wo-1',
        author: 'Vikramaditya Singh',
        location: 'Jaipur',
        rating: 5,
        comment:
          'Smooth agarwood with zero harsh synthetic bite. Balanced enough for daytime meetings yet rich enough for evening gatherings.',
        date: 'November 2026',
      },
      {
        id: 'wo-2',
        author: 'Farhan Siddiqui',
        location: 'Lucknow',
        rating: 5,
        comment:
          'Easily holds 9+ hours on pulse points. My second bottle already—ordering on WhatsApp took under two minutes.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Smooth aromatic wood, light resinous spice',
        impression: 'Opens tailored and clean without any sharp alcohol sting.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Agarwood (oud), warm earthy timber',
        impression: 'Unfolds into a bold, sweet-woody heart suited for both work and evenings.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Deep smoky woods, enduring agarwood resin',
        impression: 'Anchors firmly to pulse points with a noble, long-lingering warmth.',
      },
    ],
  },
  {
    id: 'rose-oudh',
    sku: 'ROOH-ATTAR-ROSEOUDH-6ML',
    name: 'Rose Oudh Attar',
    orderName: 'Rose Oudh Attar 6 ml',
    category: 'attar',
    family: 'Rose and Oud',
    intensity: 'Intense',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Fresh rose, oud, warm woody and lightly smoky notes.',
    description:
      'Fresh roses meet the depth of oud, with warm, woody and slightly smoky notes. Timeless and luxurious.',
    image: '/images/rose-oudh-attar.jpg',
    alt: 'Rose Oudh attar roll-on bottle beside a red rose, agarwood chips, and matte black box',
    rating: 5.0,
    reviewCount: 62,
    reviews: [
      {
        id: 'ro-1',
        author: 'Meera Kapoor',
        location: 'Chandigarh',
        rating: 5,
        comment:
          'Wore Rose Oudh to a family wedding and received nonstop compliments. The fresh rose softens the smoky oud beautifully.',
        date: 'November 2026',
      },
      {
        id: 'ro-2',
        author: 'Kabir Bhatia',
        location: 'New Delhi',
        rating: 5,
        comment:
          'Truly lives up to Khushboo Jo Dil Chhoo Le. One tiny roll behind the ears projects gracefully all evening.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Dewy fresh rose petals',
        impression: 'Bursts open with lush crimson petals—vibrant, romantic, and bright.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Velvet damask rose, warm agarwood (oud)',
        impression: 'Balances petal softness against deep woody oud in timeless harmony.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Smoky oud, warm resinous woods',
        impression: 'Settles into an opulent, lightly smoky trail that endures past midnight.',
      },
    ],
  },
  {
    id: 'tobacco-musk',
    sku: 'ROOH-ATTAR-TOBACCOSMUSK-6ML',
    name: 'Tobacco Musk Attar',
    orderName: 'Tobacco Musk Attar 6 ml',
    category: 'attar',
    family: 'Smoky Tobacco',
    intensity: 'Intense',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Tobacco, smooth musk, earthy and slightly sweet.',
    description:
      'A rich tobacco aroma softened with musk. Warm, smoky and bold for those who like intense, classy scents.',
    image: '/images/tobacco-musk-attar.jpg',
    alt: 'Tobacco Musk attar nested in a black satin-lined gift box',
    rating: 4.8,
    reviewCount: 39,
    reviews: [
      {
        id: 'tm-1',
        author: 'Arjun Chatterjee',
        location: 'Mumbai',
        rating: 5,
        comment:
          'Deep, smoky, and understatedly sweet—feels like a bespoke winter evening fragrance at a fraction of boutique prices.',
        date: 'November 2026',
      },
      {
        id: 'tm-2',
        author: 'Devansh Joshi',
        location: 'Ahmedabad',
        rating: 5,
        comment:
          'The satin-lined black presentation box makes it feel ultra-luxury. Longevity easily crosses 10 hours on cool nights.',
        date: 'September 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Aromatic cured tobacco leaf, subtle spice',
        impression: 'Makes a confident, warm entrance with rich botanical tobacco depth.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Earthy tobacco, gently sweet resin',
        impression: 'Deepens into a distinguished, honeyed warmth built for cool evenings.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Smooth musk, smoky warm base',
        impression: 'Softens seamlessly into sensual musk that stays unmistakable for hours.',
      },
    ],
  },
  {
    id: 'rajnigandha',
    sku: 'ROOH-ATTAR-RAJNIGANDHA-6ML',
    name: 'Rajnigandha Attar',
    orderName: 'Rajnigandha Attar 6 ml',
    category: 'attar',
    family: 'Tuberose',
    intensity: 'Moderate',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Tuberose with creamy, fresh, lightly sweet white florals.',
    description:
      'Inspired by tuberose flowers: a creamy, soothing white floral that is graceful and captivating.',
    image: '/images/rajnigandha-attar.jpg',
    alt: 'Rajnigandha attar in a blue and gold bottle with fresh tuberose blooms',
    rating: 4.9,
    reviewCount: 36,
    reviews: [
      {
        id: 'rj-1',
        author: 'Sunita Rao',
        location: 'Hyderabad',
        rating: 5,
        comment:
          'Smells exactly like fresh rajnigandha blooms on a cool evening—creamy, natural, and completely gentle on sensitive skin.',
        date: 'November 2026',
      },
      {
        id: 'rj-2',
        author: 'Kavita Iyer',
        location: 'Chennai',
        rating: 5,
        comment:
          'Ordered one for my mother and ended up keeping a second bottle for myself. Serene, authentic white floral.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Fresh green stem, luminous white petals',
        impression: 'Captures the crisp dewiness of freshly plucked evening blooms.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Creamy tuberose (Rajnigandha)',
        impression: 'Blooms into a serene, velvety white-floral heart that feels utterly natural.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Lightly sweet nectar, soft floral skin trail',
        impression: 'Rests in a gentle, soothing botanical sweetness close to the skin.',
      },
    ],
  },
  {
    id: 'qahwa',
    sku: 'ROOH-ATTAR-QAHWA-6ML',
    name: 'Khamrah Qahwa Attar',
    orderName: 'Khamrah Qahwa Attar 6 ml',
    category: 'attar',
    family: 'Coffee and Spice',
    intensity: 'Intense',
    volume: '6 ml',
    price: 749,
    mrp: 1499,
    notes: 'Roasted coffee, cinnamon, cardamom, praline, vanilla, tonka bean.',
    description:
      'Roasted coffee, warm cinnamon and cardamom over praline and vanilla. Deep, comforting and irresistible.',
    image: '/images/khamrah-qahwa-attar.jpg',
    alt: 'Khamrah Qahwa attar styled with roasted coffee beans, cinnamon sticks, and cardamom',
    rating: 4.9,
    reviewCount: 49,
    reviews: [
      {
        id: 'qh-1',
        author: 'Zoya Khan',
        location: 'Noida',
        rating: 5,
        comment:
          'The roasted coffee and cardamom opening is addictive, and the praline-vanilla dry-down feels warm and cozy all night.',
        date: 'November 2026',
      },
      {
        id: 'qh-2',
        author: 'Manish Agarwal',
        location: 'Jaipur',
        rating: 5,
        comment:
          'Instant favorite for festive dinners. Rich gourmand spice without being overly sugary, and lasts effortlessly.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Roasted coffee, green cardamom, warm cinnamon',
        impression: 'Envelops you immediately in spiced Arabic qahwa warmth.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Caramelized praline, toasted coffee heart',
        impression: 'Softens into rich, comforting gourmand depth without turning cloying.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Creamy vanilla, warm tonka bean',
        impression: 'Holds an irresistible, plush vanilla-spice trail through late evenings.',
      },
    ],
  },
  {
    id: 'lavender-oil',
    sku: 'ROOH-OIL-LAVENDER-10ML',
    name: 'Lavender Essential Oil',
    orderName: 'Lavender Essential Oil 10 ml',
    category: 'care',
    family: 'Aromatherapy',
    intensity: 'Moderate',
    volume: '10 ml',
    price: 299,
    mrp: 599,
    notes: 'Pure distilled lavender blossoms.',
    description:
      'Pure lavender essential oil for diffusers and aromatherapy, to unwind after a long day.',
    image: '/images/lavender-essential-oil.jpg',
    alt: 'Rooh lavender essential oil amber bottle beside an aromatherapy diffuser',
    rating: 4.8,
    reviewCount: 28,
    reviews: [
      {
        id: 'lv-1',
        author: 'Shruti Menon',
        location: 'Kochi',
        rating: 5,
        comment:
          'Just four drops in my bedside diffuser fill the bedroom with a calm, herbal lavender aroma—no artificial chemical edge.',
        date: 'October 2026',
      },
      {
        id: 'lv-2',
        author: 'Nikhil Bansal',
        location: 'New Delhi',
        rating: 5,
        comment:
          'Pure and potent oil. Has become part of our nightly wind-down routine after long workdays.',
        date: 'September 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Fresh herbal lavender mist',
        impression: 'Diffuses quickly to clear the air with crisp, natural botanical brightness.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Pure distilled lavender blossoms',
        impression: 'Fills the room with a calm, restorative floral steadiness.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Soft herbaceous dry-down',
        impression: 'Leaves linens and spaces subtly serene through the night.',
      },
    ],
  },
  {
    id: 'car-perfume',
    sku: 'ROOH-CAR-PERFUME',
    name: 'Car Perfume',
    orderName: 'Car Perfume',
    category: 'care',
    family: 'Drive-in Fragrance',
    intensity: 'Moderate',
    price: 499,
    mrp: 999,
    notes: 'Warm signature cabin fragrance diffused through a hand-finished wooden cap.',
    description:
      'A premium car perfume with a hand-finished wooden cap that keeps your drive smelling fresh.',
    image: '/images/car-perfume.jpg',
    alt: 'Rooh glass car perfume bottle with a hand-finished wooden diffuser cap',
    rating: 4.9,
    reviewCount: 33,
    reviews: [
      {
        id: 'cp-1',
        author: 'Aditya Khanna',
        location: 'Noida',
        rating: 5,
        comment:
          'Replaced synthetic gel fresheners with this wooden-cap diffuser—the cabin smells like a boutique lounge even in traffic.',
        date: 'November 2026',
      },
      {
        id: 'cp-2',
        author: 'Saurabh Tiwari',
        location: 'Indore',
        rating: 5,
        comment:
          'Looks tasteful hanging from the mirror and diffuses steadily for weeks without causing headaches.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Crisp cabin freshness',
        impression: 'Refreshes the interior immediately upon stepping into the car.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Balanced botanical aroma via wooden cap',
        impression: 'Releases a steady, composed trail warmed gently by airflow.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Smooth warm wood undertones',
        impression: 'Maintains a refined, inviting cabin ambiance ride after ride.',
      },
    ],
  },
  {
    id: 'rose-water',
    sku: 'ROOH-CARE-ROSEWATER-100ML',
    name: 'Rose Water Spray',
    orderName: 'Rose Water Spray 100 ml',
    category: 'care',
    family: 'Pure and Refreshing',
    intensity: 'Light',
    volume: '100 ml',
    price: 199,
    mrp: 399,
    notes: 'Pure steam-distilled rose water.',
    description:
      'A refreshing rose water mist for face and skin. Pure, light and naturally fragrant.',
    image: '/images/rose-water-spray.jpg',
    alt: 'Rooh rose water mist spray bottle alongside a fresh pink rose',
    rating: 4.8,
    reviewCount: 44,
    reviews: [
      {
        id: 'rw-1',
        author: 'Pooja Sethi',
        location: 'New Delhi',
        rating: 5,
        comment:
          'Fine, cooling mist with an authentic garden-rose scent. Leaves my skin calm and hydrated after cleansing.',
        date: 'November 2026',
      },
      {
        id: 'rw-2',
        author: 'Tanvi Joshi',
        location: 'Pune',
        rating: 5,
        comment:
          'Zero stickiness and genuinely gentle. I keep a bottle on my desk for a midday refresh.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Cool steam-distilled rose mist',
        impression: 'Delivers an instant, dewy botanical refresh on clean skin.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Delicate fresh rose petals',
        impression: 'Leaves a feather-light floral veil that hydrates without heaviness.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Clean natural skin finish',
        impression: 'Evaporates softly, leaving skin calm and naturally comforted.',
      },
    ],
  },
  {
    id: 'rosemary-spray',
    sku: 'ROOH-CARE-ROSEMARY-100ML',
    name: 'Rosemary Hair Spray',
    orderName: 'Rosemary Hair Spray 100 ml',
    category: 'care',
    family: 'Hair Care',
    intensity: 'Light',
    volume: '100 ml',
    price: 349,
    mrp: 699,
    notes: 'Fresh botanical rosemary infusion.',
    description:
      'A rosemary hair spray for a healthier-feeling scalp and stronger-looking hair, naturally.',
    image: '/images/rosemary-hair-spray.jpg',
    alt: 'Rooh rosemary hair spray bottle styled on natural travertine marble',
    rating: 4.9,
    reviewCount: 37,
    reviews: [
      {
        id: 'rm-1',
        author: 'Divya Sharma',
        location: 'Jaipur',
        rating: 5,
        comment:
          'Light, non-greasy herbal mist that absorbs cleanly into the scalp. Noticed fresher roots and far less breakage in a month.',
        date: 'November 2026',
      },
      {
        id: 'rm-2',
        author: 'Aarti Gupta',
        location: 'Gurugram',
        rating: 5,
        comment:
          'Smells like fresh rosemary leaves rather than synthetic perfume, and leaves zero oily residue.',
        date: 'October 2026',
      },
    ],
    lifecycle: [
      {
        label: 'Top Notes',
        windowLabel: '0 – 1.5 hrs',
        startHour: 0,
        endHour: 1.5,
        notes: 'Crisp crushed rosemary leaves',
        impression: 'Invigorates the scalp immediately with a clean green herbal mist.',
      },
      {
        label: 'Heart Notes',
        windowLabel: '1.5 – 5.5 hrs',
        startHour: 1.5,
        endHour: 5.5,
        notes: 'Fresh botanical rosemary infusion',
        impression: 'Absorbs lightly with an earthy, spa-like freshness.',
      },
      {
        label: 'Base Notes',
        windowLabel: '5.5 – 10 hrs',
        startHour: 5.5,
        endHour: 10,
        notes: 'Subtle clean herbal trace',
        impression: 'Leaves hair feeling weightless, fresh, and naturally conditioned.',
      },
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Is the attar alcohol free?',
    answer: 'Yes. Our attars are non-alcoholic perfume oils.',
  },
  {
    question: 'How long does it last?',
    answer: 'Around 8 to 10 hours, depending on skin and weather.',
  },
  {
    question: 'How do I apply it?',
    answer:
      'Roll a little on clean pulse points such as the wrists and neck. A small amount goes a long way.',
  },
  {
    question: 'How do I order and pay?',
    answer:
      'Add your choices to your order and tap send. It opens WhatsApp with your list ready, and we confirm the address, delivery time and payment options with you.',
  },
  {
    question: 'Can I gift it?',
    answer:
      'Yes. Every attar comes in a presentation box. Mention a gift note on WhatsApp and we will add it.',
  },
];

export function getProductRatingStats(
  product: Product,
  addedReviews: ProductReview[] = []
): { rating: number; reviewCount: number; allReviews: ProductReview[] } {
  const allReviews = [...addedReviews, ...product.reviews];
  if (addedReviews.length === 0) {
    return {
      rating: product.rating,
      reviewCount: product.reviewCount,
      allReviews,
    };
  }

  const baseSum = product.rating * product.reviewCount;
  const addedSum = addedReviews.reduce((sum, r) => sum + r.rating, 0);
  const reviewCount = product.reviewCount + addedReviews.length;
  const rating = Math.round(((baseSum + addedSum) / reviewCount) * 10) / 10;

  return { rating, reviewCount, allReviews };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_PHONE_RAW}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppUrl(product: Product, quantity = 1): string {
  const line = `${quantity} x ${product.orderName} - ${formatINR(product.price * quantity)}`;
  return buildWhatsAppUrl(
    `Hello Rooh by Rashmi, I would like to order:\n${line}\nPlease share delivery and payment details.`
  );
}

export function buildOrderMessage(
  items: { product: Product; quantity: number }[],
  customerName: string,
  deliveryAddress: string,
  giftSettings?: OrderGiftSettings
): string {
  const itemsTotal = items.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const selectedWrap = giftSettings
    ? getGiftWrapOption(giftSettings.wrapOptionId)
    : undefined;
  const giftWrapFee = selectedWrap ? selectedWrap.price : 0;
  const grandTotal = itemsTotal + giftWrapFee;

  const lines = items.map(({ product, quantity }) => {
    const isSub = product.id === SUBSCRIPTION_PRODUCT_ID;
    const priceSuffix = isSub ? '/mo' : '';
    return `${quantity} x ${product.orderName} - ${formatINR(product.price * quantity)}${priceSuffix}`;
  });
  const hasSubscription = items.some(
    ({ product }) => product.id === SUBSCRIPTION_PRODUCT_ID
  );
  const parts = [
    'Hello Rooh by Rashmi, I would like to order:',
    ...lines,
  ];
  if (selectedWrap) {
    const hasCustomGiftInput =
      selectedWrap.price > 0 ||
      Boolean(giftSettings?.note.trim()) ||
      Boolean(giftSettings?.recipientName.trim()) ||
      Boolean(giftSettings?.occasion.trim()) ||
      Boolean(giftSettings?.hidePriceReceipt);

    if (hasCustomGiftInput) {
      parts.push(
        `Gift Wrapping: ${selectedWrap.name} (${
          selectedWrap.price > 0 ? formatINR(selectedWrap.price) : 'Complimentary'
        })`
      );
    }
  }
  parts.push(`Total: ${formatINR(grandTotal)}`);
  if (hasSubscription) {
    parts.push('Subscription note: Monthly curated delivery (flexible pause/skip on WhatsApp).');
  }
  if (giftSettings) {
    if (giftSettings.occasion.trim()) {
      parts.push(`Gift Occasion: ${giftSettings.occasion.trim()}`);
    }
    if (giftSettings.recipientName.trim()) {
      parts.push(`Gift For: ${giftSettings.recipientName.trim()}`);
    }
    if (giftSettings.senderName.trim()) {
      parts.push(`Gift From: ${giftSettings.senderName.trim()}`);
    }
    if (giftSettings.note.trim()) {
      parts.push(`Gift Card Message: "${giftSettings.note.trim()}"`);
    }
    if (giftSettings.hidePriceReceipt) {
      parts.push('Gift Receipt: Please omit prices from the packing slip.');
    }
  }
  if (customerName.trim()) {
    parts.push(`Name: ${customerName.trim()}`);
  }
  if (deliveryAddress.trim()) {
    parts.push(`Address: ${deliveryAddress.trim()}`);
  }
  parts.push('Please confirm delivery and payment details.');
  return parts.join('\n');
}
