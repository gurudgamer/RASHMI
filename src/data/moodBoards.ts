import coastalBreezeImg from '../assets/images/mood_coastal_breeze.webp';
import warmSunsetImg from '../assets/images/mood_warm_sunset.webp';
import botanicalGardenImg from '../assets/images/mood_botanical_garden.webp';
import crimsonOudImg from '../assets/images/mood_crimson_oud.webp';
import smokyWoodsImg from '../assets/images/mood_smoky_woods.webp';
import spicedQahwaImg from '../assets/images/mood_spiced_qahwa.webp';

export interface MoodSwatch {
  name: string;
  hex: string;
  noteLink: string;
}

export interface MoodFrame {
  id: 'primary' | 'echo';
  label: string;
  title: string;
  image: string;
  alt: string;
  caption: string;
  linkedNotes: string;
}

export interface FragranceMoodProfile {
  productId: string;
  vibeTitle: string;
  vibeTagline: string;
  timeOfDay: string;
  texturePairing: string;
  sensoryMood: string;
  frames: [MoodFrame, MoodFrame];
  swatches: [MoodSwatch, MoodSwatch, MoodSwatch, MoodSwatch];
}

export const MOOD_BOARDS: Record<string, FragranceMoodProfile> = {
  atlantic: {
    productId: 'atlantic',
    vibeTitle: 'Sunlit Coastal Terrace',
    vibeTagline: 'Crisp Mediterranean morning · Sea breeze & crushed citrus',
    timeOfDay: 'Morning coast to warm afternoon',
    texturePairing: 'Washed white linen & sunlit travertine',
    sensoryMood: 'Breezy, composed, quietly energizing',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Coastal Citrus & Driftwood',
        image: coastalBreezeImg,
        alt: 'Sunlit travertine sea terrace overlooking azure ocean water with halved bergamot, lemon peel, lavender sprigs, and bleached cedarwood',
        caption:
          'Sun-warmed limestone overlooking deep azure water, fresh bergamot zest, wild lavender, and bleached cedarwood catching an airy linen breeze.',
        linkedNotes: 'Bergamot, lemon, lavender, cedarwood',
      },
      {
        id: 'echo',
        label: 'Herbal Dry-Down',
        title: 'Shaded Botanical Courtyard',
        image: botanicalGardenImg,
        alt: 'Tranquil heritage sandstone courtyard garden with fresh green herbs and cool morning dew',
        caption:
          'As the citrus lift softens, cool green herbs and dewy stone echo the composed vetiver and smooth sandalwood dry-down.',
        linkedNotes: 'Lavender, vetiver, sandalwood',
      },
    ],
    swatches: [
      { name: 'Azure Sea', hex: '#2B627B', noteLink: 'Aquatic breeze opening' },
      { name: 'Bergamot Peel', hex: '#89A84F', noteLink: 'Crisp bergamot & lemon' },
      { name: 'Wild Lavender', hex: '#8C77A6', noteLink: 'Cool herbal heart' },
      { name: 'Bleached Cedar', hex: '#C9B69A', noteLink: 'Cedarwood & sandalwood' },
    ],
  },
  'musk-veil': {
    productId: 'musk-veil',
    vibeTitle: 'Golden Hour Cashmere',
    vibeTagline: 'Warm sunset light · Ivory silk & glowing skin musk',
    timeOfDay: 'Late afternoon into intimate evening',
    texturePairing: 'Brushed ivory cashmere & warm marble',
    sensoryMood: 'Intimate, graceful, softly luminous',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Warm Sunset Silk & Amber',
        image: warmSunsetImg,
        alt: 'Golden-hour sunset casting amber light over draped ivory cashmere silk, glowing amber resin stones, and white floral petals',
        caption:
          'Late-afternoon amber sunlight streaming across draped ivory cashmere and glowing golden resin, echoing a whisper-soft, skin-close veil.',
        linkedNotes: 'Soft florals, smooth musk, warm amber',
      },
      {
        id: 'echo',
        label: 'Petal Opening',
        title: 'Twilight Courtyard Petals',
        image: botanicalGardenImg,
        alt: 'Serene courtyard garden at soft dusk with luminous white petals and gentle stone arches',
        caption:
          'Delicate white petals in cool dusk air capture the clean, airy floral opening before it melts into warm amber.',
        linkedNotes: 'Soft florals, delicate white petals',
      },
    ],
    swatches: [
      { name: 'Ivory Cashmere', hex: '#F2E9DC', noteLink: 'Velvety skin musk' },
      { name: 'Golden Amber', hex: '#D49B42', noteLink: 'Warm amber dry-down' },
      { name: 'White Petal', hex: '#E8DDD0', noteLink: 'Soft floral opening' },
      { name: 'Warm Sand', hex: '#A98F79', noteLink: 'Smooth skin trail' },
    ],
  },
  paradoxe: {
    productId: 'paradoxe',
    vibeTitle: 'Warm Sunset Blossom',
    vibeTagline: 'Sun-drenched neroli · Luminous jasmine & velvet vanilla',
    timeOfDay: 'Golden hour to celebratory dinners',
    texturePairing: 'Draped ivory silk & honed travertine',
    sensoryMood: 'Radiant, warm, effortlessly feminine',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Sunset Jasmine & Golden Amber',
        image: warmSunsetImg,
        alt: 'Warm golden sunset over draped silk, white jasmine petals, orange blossom, translucent amber stones, and vanilla pods',
        caption:
          'Honeyed sunset light across sunlit orange blossom, fresh jasmine petals, translucent amber stones, and rich vanilla pods.',
        linkedNotes: 'Neroli, orange blossom, jasmine, amber, vanilla',
      },
      {
        id: 'echo',
        label: 'Citrus Opening',
        title: 'Mediterranean Citrus Lift',
        image: coastalBreezeImg,
        alt: 'Crisp sunlit coastal stone ledge with fresh bergamot citrus and billowing white linen',
        caption:
          'A sparkling burst of bergamot and sunlit coastal air keeps the sweet floral-vanilla heart luminous rather than heavy.',
        linkedNotes: 'Bergamot, neroli',
      },
    ],
    swatches: [
      { name: 'Jasmine Petal', hex: '#F5EFE6', noteLink: 'Radiant jasmine & orange blossom' },
      { name: 'Sunlit Amber', hex: '#D88A2C', noteLink: 'Warm golden amber' },
      { name: 'Neroli Leaf', hex: '#6A7F46', noteLink: 'Crisp bergamot & neroli' },
      { name: 'Vanilla Pod', hex: '#4A3327', noteLink: 'Creamy vanilla dry-down' },
    ],
  },
  'white-oudh': {
    productId: 'white-oudh',
    vibeTitle: 'Resinous Timber Study',
    vibeTagline: 'Hand-carved agarwood · Late-afternoon sun over brass',
    timeOfDay: 'Tailored daytime to formal evenings',
    texturePairing: 'Raw tussar linen & aged walnut wood',
    sensoryMood: 'Grounded, noble, quietly commanding',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Carved Agarwood & Raw Resin',
        image: smokyWoodsImg,
        alt: 'Grained dark agarwood and warm sandalwood timber blocks with golden resin on a burnished brass tray in late afternoon sun',
        caption:
          'Richly grained agarwood and warm timber blocks resting alongside raw golden resin on burnished brass and woven linen.',
        linkedNotes: 'Agarwood (oud), warm earthy woods',
      },
      {
        id: 'echo',
        label: 'Evening Dry-Down',
        title: 'Smoldering Incense Depth',
        image: crimsonOudImg,
        alt: 'Dark marbled agarwood oud chips releasing a delicate wisp of aromatic smoke in warm candlelight',
        caption:
          'As evening arrives, the dry woody heart deepens into a smooth, softly smoky agarwood trail.',
        linkedNotes: 'Oud, smoky woods',
      },
    ],
    swatches: [
      { name: 'Aged Agarwood', hex: '#4A3527', noteLink: 'Deep oud core' },
      { name: 'Timber Grain', hex: '#B9834E', noteLink: 'Warm earthy woods' },
      { name: 'Raw Linen', hex: '#D2B78F', noteLink: 'Clean aromatic opening' },
      { name: 'Burnished Brass', hex: '#9C7A3C', noteLink: 'Resinous golden finish' },
    ],
  },
  'rose-oudh': {
    productId: 'rose-oudh',
    vibeTitle: 'Candlelit Rose & Oud',
    vibeTagline: 'Velvet damask petals · Smoldering agarwood on obsidian',
    timeOfDay: 'Weddings, soirées & cool evenings',
    texturePairing: 'Crushed crimson velvet & hammered brass',
    sensoryMood: 'Opulent, romantic, deeply memorable',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Damask Rose & Incense Smoke',
        image: crimsonOudImg,
        alt: 'Deep crimson damask roses beside dark marbled oud wood chips in an antique brass bowl with fragrant smoke and candlelight on obsidian stone',
        caption:
          'Dew-kissed crimson damask roses resting beside marbled agarwood chips and a ribbon of aromatic incense smoke in warm candlelight.',
        linkedNotes: 'Fresh rose, oud, smoky notes',
      },
      {
        id: 'echo',
        label: 'Woody Anchor',
        title: 'Heritage Timber & Resin',
        image: smokyWoodsImg,
        alt: 'Dark carved agarwood and warm timber blocks resting on an antique brass platter over raw linen',
        caption:
          'Dry aromatic heartwood and warm golden resin ground the plush rose opening well past midnight.',
        linkedNotes: 'Oud, warm woody notes',
      },
    ],
    swatches: [
      { name: 'Crimson Damask', hex: '#8E1B32', noteLink: 'Dewy fresh rose petals' },
      { name: 'Smoked Obsidian', hex: '#241D1A', noteLink: 'Lightly smoky finish' },
      { name: 'Marbled Oud', hex: '#6B4C35', noteLink: 'Rich agarwood depth' },
      { name: 'Candlelight Brass', hex: '#D4B26A', noteLink: 'Warm resinous glow' },
    ],
  },
  'tobacco-musk': {
    productId: 'tobacco-musk',
    vibeTitle: 'Velvet Smoke & Brass',
    vibeTagline: 'Cured aromatic leaf · Honeyed resin & dark walnut shadows',
    timeOfDay: 'Cool autumn evenings & winter nights',
    texturePairing: 'Tailored wool, dark walnut & antique brass',
    sensoryMood: 'Bold, distinguished, quietly magnetic',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Cured Tobacco Leaf & Resin',
        image: smokyWoodsImg,
        alt: 'Cured golden-brown aromatic tobacco leaves, raw golden resin, and dark timber blocks on an antique brass tray in warm afternoon light',
        caption:
          'Sun-cured botanical tobacco leaves, amber resin tears, and dark grained woods bathed in late-afternoon shadows across hammered brass.',
        linkedNotes: 'Tobacco, earthy and slightly sweet',
      },
      {
        id: 'echo',
        label: 'Evening Glow',
        title: 'Candlelit Warmth',
        image: spicedQahwaImg,
        alt: 'Warm candlelit dark travertine table with glowing brass and rich dark aromatic tones',
        caption:
          'Warm evening candlelight mirrors the subtle sweet undertone as rich tobacco softens into smooth, sensual musk.',
        linkedNotes: 'Smooth musk, lightly sweet warmth',
      },
    ],
    swatches: [
      { name: 'Cured Tobacco', hex: '#8C5A2B', noteLink: 'Aromatic tobacco leaf' },
      { name: 'Dark Walnut', hex: '#3A291F', noteLink: 'Smoky evening depth' },
      { name: 'Honeyed Resin', hex: '#C89B54', noteLink: 'Subtle sweet warmth' },
      { name: 'Smoked Musk', hex: '#7B6B5D', noteLink: 'Smooth musk base' },
    ],
  },
  rajnigandha: {
    productId: 'rajnigandha',
    vibeTitle: 'Moonlit Botanical Garden',
    vibeTagline: 'Heritage sandstone courtyard · Dewy evening tuberose',
    timeOfDay: 'Cool dusk, festive nights & calm rituals',
    texturePairing: 'Handloom ivory mulmul & carved sandstone',
    sensoryMood: 'Serene, poetic, naturally radiant',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Twilight Rajnigandha Courtyard',
        image: botanicalGardenImg,
        alt: 'Heritage Indian sandstone courtyard garden at soft twilight with blooming creamy white rajnigandha tuberose stalks and stone fountain',
        caption:
          'Creamy white rajnigandha stalks blooming beside a still courtyard fountain as cool evening dew settles across carved sandstone.',
        linkedNotes: 'Tuberose, fresh white florals',
      },
      {
        id: 'echo',
        label: 'Creamy Dry-Down',
        title: 'Soft Ivory Silk',
        image: warmSunsetImg,
        alt: 'Soft draped ivory fabric warmed by golden light beside delicate white blossoms',
        caption:
          'A gently sweet, velvety warmth captures the soothing natural nectar that lingers close to the skin.',
        linkedNotes: 'Creamy, lightly sweet white florals',
      },
    ],
    swatches: [
      { name: 'Tuberose Ivory', hex: '#F4F0E4', noteLink: 'Creamy rajnigandha petals' },
      { name: 'Garden Stem', hex: '#3D5A3E', noteLink: 'Fresh plucked green stem' },
      { name: 'Carved Sandstone', hex: '#CBB493', noteLink: 'Warm courtyard stone' },
      { name: 'Twilight Blue', hex: '#6E7F91', noteLink: 'Cool evening air' },
    ],
  },
  qahwa: {
    productId: 'qahwa',
    vibeTitle: 'Spiced Qahwa Evening',
    vibeTagline: 'Candlelit brass dallah · Roasted coffee, cardamom & praline',
    timeOfDay: 'Festive dinners & cozy winter nights',
    texturePairing: 'Hammered brass & dark carved travertine',
    sensoryMood: 'Inviting, spiced, deeply comforting',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Roasted Coffee, Cardamom & Praline',
        image: spicedQahwaImg,
        alt: 'Dark roasted Arabic coffee beans, cracked green cardamom pods, cinnamon bark, vanilla pods, and caramelized praline beside a brass coffee pot in candlelight',
        caption:
          'Glossy roasted coffee beans, cracked green cardamom, Ceylon cinnamon bark, and amber praline glowing beside an antique brass dallah.',
        linkedNotes: 'Roasted coffee, cinnamon, cardamom, praline, vanilla, tonka bean',
      },
      {
        id: 'echo',
        label: 'Warm Finish',
        title: 'Toasted Wood & Resin',
        image: smokyWoodsImg,
        alt: 'Richly grained warm woods and golden resin on antique brass in warm amber shadow',
        caption:
          'Toasted, softly resinous warmth keeps the rich praline and creamy tonka-vanilla trail refined rather than sugary.',
        linkedNotes: 'Vanilla, tonka bean',
      },
    ],
    swatches: [
      { name: 'Roasted Qahwa', hex: '#3B2418', noteLink: 'Dark roasted coffee' },
      { name: 'Green Cardamom', hex: '#7F8F5B', noteLink: 'Crushed cardamom pod' },
      { name: 'Cinnamon Bark', hex: '#A45B2A', noteLink: 'Warm spiced cinnamon' },
      { name: 'Amber Praline', hex: '#C98A32', noteLink: 'Caramelized praline & vanilla' },
    ],
  },
  'lavender-oil': {
    productId: 'lavender-oil',
    vibeTitle: 'Twilight Herbal Sanctuary',
    vibeTagline: 'Dewy violet lavender · Quiet courtyard stillness',
    timeOfDay: 'Bedside evenings & unhurried weekends',
    texturePairing: 'Crisp cotton percale & hand-thrown clay',
    sensoryMood: 'Restorative, tranquil, clear-headed',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Evening Lavender Courtyard',
        image: botanicalGardenImg,
        alt: 'Serene heritage courtyard garden at dusk with fresh violet lavender stems and verdant botanicals',
        caption:
          'Freshly harvested violet lavender stems resting in cool dusk air, evoking a calm, restorative evening diffuser ritual.',
        linkedNotes: 'Pure distilled lavender blossoms',
      },
      {
        id: 'echo',
        label: 'Fresh Lift',
        title: 'Sun-Warmed Coastal Lavender',
        image: coastalBreezeImg,
        alt: 'Fresh wild purple lavender sprigs resting on sunlit travertine stone with airy white linen',
        caption:
          'Crisp herbal clarity clears the air without synthetic sharpness, leaving linens and rooms effortlessly calm.',
        linkedNotes: 'Lavender',
      },
    ],
    swatches: [
      { name: 'Distilled Lavender', hex: '#7A6799', noteLink: 'Pure lavender blossoms' },
      { name: 'Botanical Leaf', hex: '#4A664C', noteLink: 'Fresh herbal mist' },
      { name: 'Weathered Stone', hex: '#D5C7B2', noteLink: 'Clean diffuser calm' },
      { name: 'Evening Slate', hex: '#2A3441', noteLink: 'Restful night ambiance' },
    ],
  },
  'car-perfume': {
    productId: 'car-perfume',
    vibeTitle: 'Warm Cedarwood Lounge',
    vibeTagline: 'Hand-finished timber · Sunlit late-afternoon drive',
    timeOfDay: 'Daily commutes & scenic highway drives',
    texturePairing: 'Hand-turned wood & woven linen',
    sensoryMood: 'Composed, inviting, effortlessly fresh',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Artisanal Timber & Warm Light',
        image: smokyWoodsImg,
        alt: 'Smooth grained warm wood blocks and woven linen bathed in crisp late-afternoon sunlight',
        caption:
          'Smooth hand-finished timber warming gently in afternoon sunbeams, mirroring the steady diffusion through its natural wooden cap.',
        linkedNotes: 'Warm signature cabin fragrance, wooden cap',
      },
      {
        id: 'echo',
        label: 'Open-Road Lift',
        title: 'Crisp Coastal Air',
        image: coastalBreezeImg,
        alt: 'Breezy sunlit coastal terrace overlooking calm blue sea with sheer white linen',
        caption:
          'An airy, clean top lift keeps cabin air refreshing even through long city drives.',
        linkedNotes: 'Fresh cabin lift',
      },
    ],
    swatches: [
      { name: 'Diffuser Wood', hex: '#8F623B', noteLink: 'Hand-finished wooden cap' },
      { name: 'Woven Linen', hex: '#C9B9A3', noteLink: 'Clean cabin freshness' },
      { name: 'Cabin Espresso', hex: '#3B312B', noteLink: 'Warm wood undertones' },
      { name: 'Warm Brass', hex: '#B89352', noteLink: 'Refined lounge warmth' },
    ],
  },
  'rose-water': {
    productId: 'rose-water',
    vibeTitle: 'Dewy Rose Courtyard',
    vibeTagline: 'Chilled morning damask petals · Pure botanical hydrosol',
    timeOfDay: 'Post-cleanse mornings & midday refresh',
    texturePairing: 'Chilled apothecary glass & soft cotton',
    sensoryMood: 'Cooling, pure, delicately floral',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Dew-Kissed Garden Roses',
        image: botanicalGardenImg,
        alt: 'Blush pink garden roses covered in fine dew droplets beside a sandstone courtyard fountain',
        caption:
          'Blush damask roses glistening with fine morning dew in a shaded stone courtyard—pure, cooling, and feather-light on clean skin.',
        linkedNotes: 'Pure steam-distilled rose water',
      },
      {
        id: 'echo',
        label: 'Skin Finish',
        title: 'Soft Silk Comfort',
        image: warmSunsetImg,
        alt: 'Soft draped ivory fabric bathed in gentle light with delicate white petals',
        caption:
          'Evaporates cleanly with zero stickiness, leaving a calm, softly hydrated botanical veil.',
        linkedNotes: 'Fresh rose petals',
      },
    ],
    swatches: [
      { name: 'Blush Rose', hex: '#E7B9C0', noteLink: 'Steam-distilled rose petals' },
      { name: 'Fresh Calyx', hex: '#47684A', noteLink: 'Natural garden stem' },
      { name: 'Pure Hydrosol', hex: '#F3ECE1', noteLink: 'Cooling fine mist' },
      { name: 'Courtyard Stone', hex: '#C5AD91', noteLink: 'Clean skin finish' },
    ],
  },
  'rosemary-spray': {
    productId: 'rosemary-spray',
    vibeTitle: 'Morning Herb Apothecary',
    vibeTagline: 'Crushed green rosemary · Crisp botanical vitality',
    timeOfDay: 'Morning scalp care & post-wash ritual',
    texturePairing: 'Raw travertine marble & botanical glass',
    sensoryMood: 'Invigorating, green, cleanly weightless',
    frames: [
      {
        id: 'primary',
        label: 'Primary Vibe',
        title: 'Dewy Rosemary Sanctuary',
        image: botanicalGardenImg,
        alt: 'Lush fresh green rosemary sprigs beaded with cool water droplets in a tranquil botanical garden',
        caption:
          'Freshly harvested rosemary sprigs glistening with cool garden water, evoking an invigorating, spa-like botanical scalp infusion.',
        linkedNotes: 'Fresh botanical rosemary infusion',
      },
      {
        id: 'echo',
        label: 'Weightless Finish',
        title: 'Sunlit Airy Clarity',
        image: coastalBreezeImg,
        alt: 'Crisp sunlit coastal travertine stone and airy white linen in clean morning air',
        caption:
          'Clean morning light and coastal air reflect its non-greasy mist that absorbs cleanly into roots without residue.',
        linkedNotes: 'Rosemary',
      },
    ],
    swatches: [
      { name: 'Crushed Rosemary', hex: '#35593E', noteLink: 'Fresh rosemary leaves' },
      { name: 'Herbal Stem', hex: '#7C9A76', noteLink: 'Botanical infusion' },
      { name: 'Natural Travertine', hex: '#DDD3C2', noteLink: 'Clean non-greasy finish' },
      { name: 'Morning Air', hex: '#5C7685', noteLink: 'Invigorating scalp mist' },
    ],
  },
};

export function getMoodBoardForProduct(productId: string): FragranceMoodProfile {
  return MOOD_BOARDS[productId] ?? MOOD_BOARDS.atlantic;
}
