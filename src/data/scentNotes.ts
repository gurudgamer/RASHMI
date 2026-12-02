export type NotePosition = 'Top Note' | 'Heart Note' | 'Base Note' | 'Heart & Base';

export interface ScentNoteEntry {
  id: string;
  term: string;
  aliases: string[];
  position: NotePosition;
  character: string;
  summary: string;
  howItWears: string;
  productIds: string[];
}

export const SCENT_NOTES: ScentNoteEntry[] = [
  {
    id: 'oud',
    term: 'Oud (Agarwood)',
    aliases: ['agarwood (oud)', 'agarwood', 'oud'],
    position: 'Base Note',
    character: 'Deep, Resinous & Smoky Wood',
    summary:
      'Harvested from aromatic resinous heartwood, oud is the cornerstone of royal Indian perfumery—warm, woody, subtly sweet, and quietly smoky.',
    howItWears:
      'Anchors a non-alcoholic attar for 8–10 hours, deepening as it warms against the pulse points.',
    productIds: ['white-oudh', 'rose-oudh'],
  },
  {
    id: 'musk',
    term: 'Musk',
    aliases: ['smooth musk', 'musk'],
    position: 'Base Note',
    character: 'Velvety, Clean & Skin-Warm',
    summary:
      'A soft, enveloping base accord that rounds off sharp edges and melts effortlessly into your natural skin chemistry.',
    howItWears:
      'Creates a gentle, cashmere-like aura worn close to the skin rather than loud projection.',
    productIds: ['musk-veil', 'tobacco-musk'],
  },
  {
    id: 'tuberose',
    term: 'Tuberose (Rajnigandha)',
    aliases: ['tuberose'],
    position: 'Heart Note',
    character: 'Creamy, Lush White Floral',
    summary:
      'Known in India as Rajnigandha—the night-blooming flower cherished for its lush, creamy sweetness and serene floral radiance.',
    howItWears:
      'Opens gracefully and lingers softly through warm evenings without ever turning cloying.',
    productIds: ['rajnigandha'],
  },
  {
    id: 'rose',
    term: 'Fresh Rose',
    aliases: ['fresh rose', 'rose water', 'rose'],
    position: 'Heart Note',
    character: 'Dewy, Petal-Soft & Timeless',
    summary:
      'Natural rose petals bring luminous floral elegance, balancing darker woods like oud or refreshing the skin as a pure hydrosol mist.',
    howItWears:
      'Blooms immediately at the heart of the fragrance, lending softness and classic poise.',
    productIds: ['rose-oudh', 'rose-water'],
  },
  {
    id: 'bergamot',
    term: 'Bergamot & Citrus',
    aliases: ['bergamot', 'lemon'],
    position: 'Top Note',
    character: 'Crisp, Sparkling & Uplifting',
    summary:
      'Cold-pressed Italian-style citrus zest that delivers a bright, sunlit first impression with a whisper of aromatic tea-like bitterness.',
    howItWears:
      'Greets you within the first minutes of application before yielding smoothly to florals or woods.',
    productIds: ['atlantic', 'paradoxe'],
  },
  {
    id: 'amber-vanilla',
    term: 'Amber & Vanilla',
    aliases: ['warm amber', 'amber', 'vanilla', 'praline', 'tonka bean'],
    position: 'Base Note',
    character: 'Golden, Warm & Comforting',
    summary:
      'Resinous golden amber paired with creamy vanilla and toasted tonka creates an inviting, gently sweet warmth.',
    howItWears:
      'Forms the plush dry-down that lingers on wrists and fabrics hours after application.',
    productIds: ['musk-veil', 'paradoxe', 'qahwa'],
  },
  {
    id: 'tobacco',
    term: 'Smoked Tobacco',
    aliases: ['tobacco'],
    position: 'Heart & Base',
    character: 'Warm Leaf, Earthy & Slightly Sweet',
    summary:
      'Rich cured tobacco leaf—not cigarette smoke, but warm, honeyed botanical depth reminiscent of leather-bound libraries and spice.',
    howItWears:
      'Pairs with smooth musk for a distinguished, bold evening trail that excels in cooler weather.',
    productIds: ['tobacco-musk'],
  },
  {
    id: 'qahwa-spice',
    term: 'Roasted Coffee & Spice',
    aliases: ['roasted coffee', 'cinnamon', 'cardamom'],
    position: 'Top Note',
    character: 'Aromatic Gourmand & Warm Spice',
    summary:
      'Freshly roasted Arabic qahwa coffee beans infused with green cardamom and cinnamon bark—rich, welcoming, and unmistakably cozy.',
    howItWears:
      'Delivers an immediate spiced warmth that seamlessly dissolves into praline and vanilla.',
    productIds: ['qahwa'],
  },
  {
    id: 'neroli-jasmine',
    term: 'Neroli & Jasmine',
    aliases: ['neroli', 'orange blossom', 'jasmine'],
    position: 'Heart Note',
    character: 'Luminous, Honeyed White Blooms',
    summary:
      'Delicate orange blossom (neroli) blended with fragrant jasmine petals for an airy, refined floral radiance.',
    howItWears:
      'Adds effortless femininity and sunlit freshness across both daytime and festive occasions.',
    productIds: ['paradoxe'],
  },
  {
    id: 'woods-herbs',
    term: 'Cedarwood, Vetiver & Herbs',
    aliases: ['cedarwood', 'vetiver', 'sandalwood', 'lavender', 'rosemary'],
    position: 'Base Note',
    character: 'Crisp Dry Woods & Calm Botanicals',
    summary:
      'Clean cedar, earthy vetiver roots, creamy sandalwood, and fresh lavender or rosemary provide crisp natural structure.',
    howItWears:
      'Keeps aquatic and wellness blends grounded, refreshing, and effortlessly composed.',
    productIds: ['atlantic', 'lavender-oil', 'rosemary-spray'],
  },
];

export interface NoteMatchToken {
  text: string;
  entry?: ScentNoteEntry;
}

const ALIAS_LOOKUP: { alias: string; entry: ScentNoteEntry }[] = SCENT_NOTES.flatMap(
  (entry) => entry.aliases.map((alias) => ({ alias: alias.toLowerCase(), entry }))
).sort((a, b) => b.alias.length - a.alias.length);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const NOTE_REGEX = new RegExp(
  `\\b(${ALIAS_LOOKUP.map((item) => escapeRegex(item.alias)).join('|')})\\b`,
  'gi'
);

export function tokenizeNotesWithGlossary(notesText: string): NoteMatchToken[] {
  const tokens: NoteMatchToken[] = [];
  let lastIndex = 0;

  for (const match of notesText.matchAll(NOTE_REGEX)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ text: notesText.slice(lastIndex, start) });
    }
    const matchedText = match[0];
    const lower = matchedText.toLowerCase();
    const found = ALIAS_LOOKUP.find((item) => item.alias === lower);
    tokens.push({ text: matchedText, entry: found?.entry });
    lastIndex = start + matchedText.length;
  }

  if (lastIndex < notesText.length) {
    tokens.push({ text: notesText.slice(lastIndex) });
  }

  return tokens;
}
