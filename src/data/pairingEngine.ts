import { FragranceIntensity, PRODUCTS, Product } from './catalog';

export type PairingMood = 'balanced' | 'fresher' | 'deeper';

interface AccordProfile {
  citrus: number;
  fresh: number;
  floral: number;
  musk: number;
  amber: number;
  woody: number;
  oud: number;
  smoky: number;
  spice: number;
  gourmand: number;
}

const ACCORD_PROFILES: Record<string, AccordProfile> = {
  atlantic: {
    citrus: 5,
    fresh: 5,
    floral: 1,
    musk: 1,
    amber: 0,
    woody: 4,
    oud: 0,
    smoky: 0,
    spice: 0,
    gourmand: 0,
  },
  'musk-veil': {
    citrus: 0,
    fresh: 2,
    floral: 4,
    musk: 5,
    amber: 4,
    woody: 1,
    oud: 0,
    smoky: 0,
    spice: 0,
    gourmand: 1,
  },
  paradoxe: {
    citrus: 3,
    fresh: 2,
    floral: 5,
    musk: 2,
    amber: 4,
    woody: 0,
    oud: 0,
    smoky: 0,
    spice: 1,
    gourmand: 4,
  },
  'white-oudh': {
    citrus: 0,
    fresh: 1,
    floral: 0,
    musk: 1,
    amber: 2,
    woody: 5,
    oud: 5,
    smoky: 3,
    spice: 1,
    gourmand: 0,
  },
  'rose-oudh': {
    citrus: 0,
    fresh: 1,
    floral: 5,
    musk: 1,
    amber: 2,
    woody: 4,
    oud: 5,
    smoky: 3,
    spice: 1,
    gourmand: 0,
  },
  'tobacco-musk': {
    citrus: 0,
    fresh: 0,
    floral: 0,
    musk: 4,
    amber: 2,
    woody: 3,
    oud: 1,
    smoky: 5,
    spice: 3,
    gourmand: 2,
  },
  rajnigandha: {
    citrus: 1,
    fresh: 3,
    floral: 5,
    musk: 2,
    amber: 1,
    woody: 0,
    oud: 0,
    smoky: 0,
    spice: 0,
    gourmand: 1,
  },
  qahwa: {
    citrus: 0,
    fresh: 0,
    floral: 0,
    musk: 1,
    amber: 4,
    woody: 2,
    oud: 1,
    smoky: 2,
    spice: 5,
    gourmand: 5,
  },
};

const CARE_ACCORD_PROFILES: Record<string, AccordProfile> = {
  'lavender-oil': {
    citrus: 1,
    fresh: 4,
    floral: 4,
    musk: 1,
    amber: 0,
    woody: 1,
    oud: 0,
    smoky: 0,
    spice: 1,
    gourmand: 0,
  },
  'car-perfume': {
    citrus: 2,
    fresh: 3,
    floral: 1,
    musk: 2,
    amber: 3,
    woody: 4,
    oud: 1,
    smoky: 1,
    spice: 1,
    gourmand: 0,
  },
  'rose-water': {
    citrus: 0,
    fresh: 4,
    floral: 5,
    musk: 1,
    amber: 0,
    woody: 0,
    oud: 0,
    smoky: 0,
    spice: 0,
    gourmand: 0,
  },
  'rosemary-spray': {
    citrus: 2,
    fresh: 5,
    floral: 1,
    musk: 0,
    amber: 0,
    woody: 3,
    oud: 0,
    smoky: 0,
    spice: 2,
    gourmand: 0,
  },
};

const COMPLEMENTARY_BRIDGES: [keyof AccordProfile, keyof AccordProfile, number][] = [
  ['oud', 'floral', 1.4],
  ['oud', 'gourmand', 1.25],
  ['smoky', 'gourmand', 1.35],
  ['smoky', 'floral', 1.15],
  ['citrus', 'musk', 1.35],
  ['citrus', 'woody', 1.2],
  ['fresh', 'amber', 1.1],
  ['floral', 'musk', 1.3],
  ['floral', 'amber', 1.25],
  ['spice', 'woody', 1.2],
  ['spice', 'musk', 1.15],
];

const INTENSITY_WEIGHT: Record<FragranceIntensity, number> = {
  Light: 1,
  Moderate: 2,
  Intense: 3,
};

export interface PairingSuggestion {
  partner: Product;
  baseFirst: Product;
  topSecond: Product;
  accordTitle: string;
  synergyLabel: string;
  rationale: string;
  combinedIntensity: FragranceIntensity;
  combinedTopNotes: string;
  combinedHeartNotes: string;
  combinedBaseNotes: string;
  combinedPrice: number;
  combinedMrp: number;
}

function mergeNoteStrings(notesA: string, notesB: string): string {
  const parts = [...notesA.split(','), ...notesB.split(',')]
    .map((segment) => segment.trim().replace(/\.$/, ''))
    .filter(Boolean);

  const seen = new Set<string>();
  const unique: string[] = [];

  for (const part of parts) {
    const normalized = part.toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(part);
    }
  }

  return unique
    .map((item, idx) =>
      idx === 0 ? item.charAt(0).toUpperCase() + item.slice(1) : item.toLowerCase()
    )
    .join(', ');
}

function computeAccordTitle(a: Product, b: Product): string {
  const ids = [a.id, b.id].sort().join('+');
  const namedAccords: Record<string, string> = {
    'atlantic+musk-veil': 'Coastal Cashmere Musk',
    'atlantic+white-oudh': 'Cedar Breeze & White Oud',
    'atlantic+paradoxe': 'Sunlit Neroli Coast',
    'atlantic+rajnigandha': 'Morning Dew Tuberose',
    'atlantic+rose-oudh': 'Crisp Sea Rose & Oud',
    'atlantic+tobacco-musk': 'Spiced Driftwood & Leaf',
    'atlantic+qahwa': 'Bergamot & Spiced Qahwa',
    'musk-veil+paradoxe': 'Velvet Amber Blossom',
    'musk-veil+white-oudh': 'Soft Agarwood Silk',
    'musk-veil+rose-oudh': 'Satin Rose & Skin Musk',
    'musk-veil+tobacco-musk': 'Double Smoked Cashmere',
    'musk-veil+rajnigandha': 'Moonlit Tuberose Veil',
    'musk-veil+qahwa': 'Cardamom Amber Veil',
    'paradoxe+white-oudh': 'Gilded Vanilla Oud',
    'paradoxe+rose-oudh': 'Royal Jasmine & Rose Oud',
    'paradoxe+tobacco-musk': 'Honeyed Vanilla Tobacco',
    'paradoxe+rajnigandha': 'White Petal Nectar',
    'paradoxe+qahwa': 'Spiced Praline Blossom',
    'rose-oudh+white-oudh': 'Imperial Double Oud Rose',
    'tobacco-musk+white-oudh': 'Smoked Agarwood Reserve',
    'rajnigandha+white-oudh': 'Nocturnal Tuberose Oud',
    'qahwa+white-oudh': 'Roasted Qahwa & Agarwood',
    'rose-oudh+tobacco-musk': 'Smoky Rose Reserve',
    'rajnigandha+rose-oudh': 'Garden Rose & Tuberose Oud',
    'qahwa+rose-oudh': 'Spiced Rose Café Oud',
    'rajnigandha+tobacco-musk': 'Velvet Leaf & White Bloom',
    'qahwa+tobacco-musk': 'Midnight Café Tobacco',
    'qahwa+rajnigandha': 'Spiced Night Bloom',
  };

  return namedAccords[ids] ?? `${a.family} & ${b.family} Accord`;
}

function buildRationale(baseFirst: Product, topSecond: Product): string {
  const baseProfile = ACCORD_PROFILES[baseFirst.id];
  const topProfile = ACCORD_PROFILES[topSecond.id];

  if (baseProfile.oud >= 4 && topProfile.floral >= 4) {
    return `${baseFirst.name} lays down a resonant agarwood foundation while ${topSecond.name} blooms overhead with luminous petals, softening the smoky dry-down.`;
  }
  if (baseProfile.smoky >= 4 && topProfile.gourmand >= 4) {
    return `The smoky warmth of ${baseFirst.name} anchors the spiced coffee and vanilla sweetness of ${topSecond.name}, creating a rich evening aura.`;
  }
  if (topProfile.citrus >= 4 || topProfile.fresh >= 4) {
    return `${topSecond.name} lifts the warm depth of ${baseFirst.name} with crisp citrus and breezy woods—ideal for effortless all-day wear.`;
  }
  if (baseProfile.musk >= 4 && topProfile.floral >= 4) {
    return `Skin-warm musk in ${baseFirst.name} acts as a cashmere canvas for ${topSecond.name}, extending its floral radiance close to the skin.`;
  }
  if (baseProfile.oud >= 4 && topProfile.gourmand >= 4) {
    return `Deep resinous wood from ${baseFirst.name} balances the creamy sweetness of ${topSecond.name} for an opulent, long-projecting signature.`;
  }
  return `${baseFirst.name} establishes a steady base on pulse points while ${topSecond.name} adds a contrasting upper veil that evolves smoothly over 8–10 hours.`;
}

function getCombinedIntensity(
  a: FragranceIntensity,
  b: FragranceIntensity
): FragranceIntensity {
  const avg = (INTENSITY_WEIGHT[a] + INTENSITY_WEIGHT[b]) / 2;
  if (avg >= 2.5) return 'Intense';
  if (avg >= 1.5) return 'Moderate';
  return 'Light';
}

export const ATTAR_PRODUCTS = PRODUCTS.filter((p) => p.category === 'attar');

export function generateScentPairings(
  selectedId: string,
  mood: PairingMood = 'balanced'
): PairingSuggestion[] {
  const selected =
    ATTAR_PRODUCTS.find((p) => p.id === selectedId) ?? ATTAR_PRODUCTS[0];
  const selectedVec = ACCORD_PROFILES[selected.id];

  const scored = ATTAR_PRODUCTS.filter((candidate) => candidate.id !== selected.id)
    .map((candidate) => {
      const candVec = ACCORD_PROFILES[candidate.id];
      let score = 0;

      // 1. Complementary contrast bridges (reward balanced contrast across accord families)
      for (const [k1, k2, weight] of COMPLEMENTARY_BRIDGES) {
        score += (selectedVec[k1] * candVec[k2] + selectedVec[k2] * candVec[k1]) * weight;
      }

      // 2. Shared base bridge cohesion (musk, amber, woody, oud)
      const sharedCohesion =
        Math.min(selectedVec.musk, candVec.musk) * 1.4 +
        Math.min(selectedVec.amber, candVec.amber) * 1.5 +
        Math.min(selectedVec.woody, candVec.woody) * 1.2 +
        Math.min(selectedVec.oud, candVec.oud) * 1.3;
      score += sharedCohesion;

      // 3. Penalize near-duplicate profiles so pairings feel transformative
      const keys = Object.keys(selectedVec) as (keyof AccordProfile)[];
      let overlapSum = 0;
      for (const k of keys) {
        overlapSum += Math.min(selectedVec[k], candVec[k]);
      }
      if (overlapSum > 13) {
        score -= (overlapSum - 13) * 1.6;
      }

      // 4. Mood steering weights
      if (mood === 'fresher') {
        score += (candVec.citrus + candVec.fresh) * 4.5 + candVec.floral * 1.5;
        score -= (candVec.smoky + candVec.oud) * 1.5;
      } else if (mood === 'deeper') {
        score += (candVec.oud + candVec.smoky + candVec.spice + candVec.gourmand) * 3.8;
        score -= candVec.fresh * 2;
      } else {
        // Balanced prefers distinct intensity pairing (anchor + lifter)
        const diff = Math.abs(
          INTENSITY_WEIGHT[selected.intensity] - INTENSITY_WEIGHT[candidate.intensity]
        );
        if (diff === 1) score += 6;
      }

      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const synergyLabels = [
    'Primary Recommendation',
    'Refined Alternative',
    'Expressive Contrast',
  ];

  return scored.map(({ candidate }, index) => {
    const selectedHeaviness =
      INTENSITY_WEIGHT[selected.intensity] * 3 +
      selectedVec.oud +
      selectedVec.smoky +
      selectedVec.musk;
    const candHeaviness =
      INTENSITY_WEIGHT[candidate.intensity] * 3 +
      ACCORD_PROFILES[candidate.id].oud +
      ACCORD_PROFILES[candidate.id].smoky +
      ACCORD_PROFILES[candidate.id].musk;

    const baseFirst = selectedHeaviness >= candHeaviness ? selected : candidate;
    const topSecond = baseFirst.id === selected.id ? candidate : selected;

    return {
      partner: candidate,
      baseFirst,
      topSecond,
      accordTitle: computeAccordTitle(selected, candidate),
      synergyLabel: synergyLabels[index] ?? 'Suggested Pairing',
      rationale: buildRationale(baseFirst, topSecond),
      combinedIntensity: getCombinedIntensity(
        selected.intensity,
        candidate.intensity
      ),
      combinedTopNotes: mergeNoteStrings(
        topSecond.lifecycle[0].notes,
        baseFirst.lifecycle[0].notes
      ),
      combinedHeartNotes: mergeNoteStrings(
        topSecond.lifecycle[1].notes,
        baseFirst.lifecycle[1].notes
      ),
      combinedBaseNotes: mergeNoteStrings(
        baseFirst.lifecycle[2].notes,
        topSecond.lifecycle[2].notes
      ),
      combinedPrice: selected.price + candidate.price,
      combinedMrp: selected.mrp + candidate.mrp,
    };
  });
}

export interface ComplementaryAttarMatch {
  partner: Product;
  accordTitle: string;
  bridgeLabel: string;
  rationale: string;
  ritualTip: string;
  combinedPrice: number;
  combinedMrp: number;
}

function describeDominantAxis(vec: AccordProfile): string {
  if (vec.oud >= 4 && vec.floral >= 4) return 'Floral Oud';
  if (vec.oud >= 4) return 'Woody Oud';
  if (vec.smoky >= 4) return 'Smoky Tobacco';
  if (vec.gourmand >= 4 && vec.spice >= 4) return 'Spiced Gourmand';
  if (vec.floral >= 4 && vec.musk >= 4) return 'Floral Musk';
  if (vec.floral >= 4) return 'Floral';
  if (vec.citrus >= 4 || vec.fresh >= 4) return 'Fresh Botanical';
  if (vec.woody >= 3) return 'Warm Woody';
  return 'Warm Amber';
}

function buildBridgeLabel(
  source: Product,
  sourceVec: AccordProfile,
  partner: Product,
  partnerVec: AccordProfile
): string {
  const sourceAxis = describeDominantAxis(sourceVec);
  const partnerAxis = describeDominantAxis(partnerVec);

  if (source.category === 'care') {
    return `${sourceAxis} Ritual + ${partnerAxis} Attar`;
  }

  const partnerHeavier =
    INTENSITY_WEIGHT[partner.intensity] * 3 + partnerVec.oud + partnerVec.smoky >
    INTENSITY_WEIGHT[source.intensity] * 3 + sourceVec.oud + sourceVec.smoky;

  return partnerHeavier
    ? `${sourceAxis} Top + ${partnerAxis} Base`
    : `${sourceAxis} Base + ${partnerAxis} Lift`;
}

function buildCarePairingRationale(source: Product, partner: Product): {
  accordTitle: string;
  rationale: string;
  ritualTip: string;
} {
  if (source.id === 'rose-water') {
    return {
      accordTitle: `Dewy Rose & ${partner.family}`,
      rationale: `Mist ${source.name} to hydrate pulse points before applying ${partner.name}—damp, rose-scented skin locks in concentrated perfume oils and enriches the ${partner.family.toLowerCase()} trail.`,
      ritualTip: `Mist ${source.name} on wrists and neck, then glide ${partner.name} over lightly dewy skin.`,
    };
  }
  if (source.id === 'lavender-oil') {
    return {
      accordTitle: `Botanical Lavender & ${partner.family}`,
      rationale: `Pair the calm herbal clarity of ${source.name} in your space with ${partner.name} on skin for an unbroken botanical ritual from morning through late evening.`,
      ritualTip: `Diffuse ${source.name} at home and wear ${partner.name} on pulse points for cohesive warmth.`,
    };
  }
  if (source.id === 'rosemary-spray') {
    return {
      accordTitle: `Crisp Rosemary & ${partner.family}`,
      rationale: `The green herbal freshness of ${source.name} frames ${partner.name} effortlessly, bridging clean botanical hair care with an 8–10 hour personal fragrance trail.`,
      ritualTip: `Spritz ${source.name} at the roots after styling, then finish wrists with ${partner.name}.`,
    };
  }
  return {
    accordTitle: `Cabin Woods & ${partner.family}`,
    rationale: `Complement the warm wooden-diffuser aura of ${source.name} with ${partner.name} on pulse points so your personal scent echoes your drive without competing.`,
    ritualTip: `Keep ${source.name} diffusing softly in the cabin and wear ${partner.name} for personal projection.`,
  };
}

export function getComplementaryAttarPairings(
  product: Product,
  limit = 2
): ComplementaryAttarMatch[] {
  if (product.category === 'attar' && ACCORD_PROFILES[product.id]) {
    const pairings = generateScentPairings(product.id, 'balanced').slice(
      0,
      limit
    );
    const sourceVec = ACCORD_PROFILES[product.id];
    return pairings.map((pair) => {
      const partnerVec = ACCORD_PROFILES[pair.partner.id];
      return {
        partner: pair.partner,
        accordTitle: pair.accordTitle,
        bridgeLabel: buildBridgeLabel(
          product,
          sourceVec,
          pair.partner,
          partnerVec
        ),
        rationale: pair.rationale,
        ritualTip: `Apply ${pair.baseFirst.name} first as your base, then layer ${pair.topSecond.name} on top.`,
        combinedPrice: pair.combinedPrice,
        combinedMrp: pair.combinedMrp,
      };
    });
  }

  const sourceVec = CARE_ACCORD_PROFILES[product.id] ?? {
    citrus: 2,
    fresh: 3,
    floral: 2,
    musk: 1,
    amber: 1,
    woody: 2,
    oud: 0,
    smoky: 0,
    spice: 1,
    gourmand: 0,
  };

  const scored = ATTAR_PRODUCTS.map((candidate) => {
    const candVec = ACCORD_PROFILES[candidate.id];
    let score = 0;
    for (const [k1, k2, weight] of COMPLEMENTARY_BRIDGES) {
      score +=
        (sourceVec[k1] * candVec[k2] + sourceVec[k2] * candVec[k1]) * weight;
    }
    const diff = Math.abs(
      INTENSITY_WEIGHT[product.intensity] -
        INTENSITY_WEIGHT[candidate.intensity]
    );
    if (diff === 1) score += 5;
    return { candidate, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ candidate }) => {
    const partnerVec = ACCORD_PROFILES[candidate.id];
    const copy = buildCarePairingRationale(product, candidate);
    return {
      partner: candidate,
      accordTitle: copy.accordTitle,
      bridgeLabel: buildBridgeLabel(product, sourceVec, candidate, partnerVec),
      rationale: copy.rationale,
      ritualTip: copy.ritualTip,
      combinedPrice: product.price + candidate.price,
      combinedMrp: product.mrp + candidate.mrp,
    };
  });
}
