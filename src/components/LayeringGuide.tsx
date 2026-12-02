import { useState } from 'react';
import { Check, MessageCircle, Plus } from 'lucide-react';
import {
  PRODUCTS,
  Product,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';
import { ScentPairingGenerator } from './ScentPairingGenerator';

interface LayeringPair {
  id: string;
  title: string;
  mood: string;
  occasion: string;
  baseProductId: string;
  topProductId: string;
  basePlacement: string;
  topPlacement: string;
  resultProfile: string;
}

const LAYERING_PAIRS: LayeringPair[] = [
  {
    id: 'velvet-royal-rose',
    title: 'Velvet Royal Rose',
    mood: 'Ceremonial & Opulent',
    occasion: 'Weddings & Festive Evenings',
    baseProductId: 'white-oudh',
    topProductId: 'rose-oudh',
    basePlacement: 'Roll first on wrists and collarbones to anchor warm agarwood.',
    topPlacement: 'Glide behind the ears to lift the wood with fresh damask rose.',
    resultProfile:
      'Deepens the classic rose-and-oud signature into a plush, royal trail with 10+ hour skin longevity.',
  },
  {
    id: 'sunlit-musk-breeze',
    title: 'Sunlit Musk Breeze',
    mood: 'Crisp & Effortless',
    occasion: 'Daytime & Office Signature',
    baseProductId: 'musk-veil',
    topProductId: 'atlantic',
    basePlacement: 'Apply softly to inner wrists for a cashmere-warm amber musk base.',
    topPlacement: 'Layer lightly along the neck to bring sparkling bergamot and cedar.',
    resultProfile:
      'Pairs ocean-breeze freshness with clean skin musk—composed, airy, and polished from morning to dusk.',
  },
  {
    id: 'spiced-midnight-velvet',
    title: 'Spiced Midnight Velvet',
    mood: 'Intense & Magnetic',
    occasion: 'Winter Dinners & Late Evenings',
    baseProductId: 'tobacco-musk',
    topProductId: 'qahwa',
    basePlacement: 'Start on wrists and pulse points with warm smoky tobacco and musk.',
    topPlacement: 'Finish behind the ears with roasted coffee, cardamom, and praline.',
    resultProfile:
      'An unforgettable café-noir accord—rich gourmand spice wrapped in smooth, smoky evening depth.',
  },
  {
    id: 'moonlit-white-garden',
    title: 'Moonlit White Garden',
    mood: 'Soft & Romantic',
    occasion: 'Intimate Gatherings & Gifting',
    baseProductId: 'paradoxe',
    topProductId: 'rajnigandha',
    basePlacement: 'Roll on collarbones and wrists for warm neroli, amber, and soft vanilla.',
    topPlacement: 'Touch gently to the neck to bloom creamy night-flowering tuberose.',
    resultProfile:
      'A luminous bouquet of white florals softened by golden vanilla warmth—graceful and deeply comforting.',
  },
];

interface LayeringGuideProps {
  onAddPairToOrder: (baseProduct: Product, topProduct: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function LayeringGuide({
  onAddPairToOrder,
  onOpenProduct,
}: LayeringGuideProps) {
  const [addedPairId, setAddedPairId] = useState<string | null>(null);

  const handleAddPair = (pairId: string, base: Product, top: Product) => {
    onAddPairToOrder(base, top);
    setAddedPairId(pairId);
    window.setTimeout(() => {
      setAddedPairId((curr) => (curr === pairId ? null : curr));
    }, 1100);
  };

  const buildPairWhatsAppUrl = (
    pairTitle: string,
    base: Product,
    top: Product
  ) => {
    const combinedPrice = base.price + top.price;
    const message = [
      `Hello Rooh by Rashmi, I would like to order the "${pairTitle}" layering duo:`,
      `1 x ${base.orderName} - ${formatINR(base.price)} (Base layer)`,
      `1 x ${top.orderName} - ${formatINR(top.price)} (Top veil)`,
      `Total: ${formatINR(combinedPrice)}`,
      'Please confirm delivery and payment details.',
    ].join('\n');
    return buildWhatsAppUrl(message);
  };

  return (
    <section
      id="layering-guide"
      aria-labelledby="layering-guide-heading"
      className="bg-[#F8F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro + Layering Ritual Principles */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="font-display text-lg italic text-[#87631F]">
              Art of Perfumery
            </p>
            <h2
              id="layering-guide-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]"
            >
              The Layering Guide
            </h2>
            <p className="mt-2.5 max-w-xl text-[0.95rem] leading-relaxed text-[#5E5348]">
              Because Rooh attars are alcohol-free oils, they blend seamlessly on
              warm skin without clashing. Pair a deep base with a brighter top
              veil to create a scent profile uniquely your own.
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-4 border-t border-[#E5DDD0] pt-5 sm:grid-cols-3 lg:col-span-6 lg:border-t-0 lg:pt-0">
            <li className="border-t border-[#E5DDD0] pt-3">
              <span className="text-xs font-semibold text-[#87631F] tabular-nums">
                01. Anchor First
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                Roll the richer woody, oud, or musk oil onto clean pulse points first.
              </p>
            </li>
            <li className="border-t border-[#E5DDD0] pt-3">
              <span className="text-xs font-semibold text-[#87631F] tabular-nums">
                02. Pause 30 Seconds
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                Let the base warm into the skin before applying your lighter floral or spice veil.
              </p>
            </li>
            <li className="border-t border-[#E5DDD0] pt-3">
              <span className="text-xs font-semibold text-[#87631F] tabular-nums">
                03. Do Not Rub
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                Allow both oils to settle undisturbed so top notes remain crisp and luminous.
              </p>
            </li>
          </ol>
        </div>

        {/* Interactive Scent-Pairing Generator */}
        <div className="mt-12">
          <ScentPairingGenerator
            onAddPairToOrder={onAddPairToOrder}
            onOpenProduct={onOpenProduct}
          />
        </div>

        {/* Curated Signature Duos Subheading */}
        <div className="mt-14 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#E5DDD0] pt-10">
          <h3 className="font-display text-2xl font-semibold text-[#181411]">
            Signature House Pairings
          </h3>
          <p className="text-xs text-[#5E5348]">
            Four tried-and-tested Rooh combinations ready to wear
          </p>
        </div>

        {/* 2x2 Curated Layering Pair Cards */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-2">
          {LAYERING_PAIRS.map((pair) => {
            const baseProduct = PRODUCTS.find((p) => p.id === pair.baseProductId);
            const topProduct = PRODUCTS.find((p) => p.id === pair.topProductId);
            if (!baseProduct || !topProduct) return null;

            const combinedPrice = baseProduct.price + topProduct.price;
            const combinedMrp = baseProduct.mrp + topProduct.mrp;
            const isAdded = addedPairId === pair.id;

            return (
              <article
                key={pair.id}
                className="flex flex-col border border-[#E5DDD0] bg-white p-6 sm:p-7 transition-[border-color,box-shadow] duration-200 hover:border-[#CBB894] hover:shadow-[0_12px_32px_rgba(20,17,15,0.05)]"
              >
                {/* Header Metadata */}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#5E5348]">
                    <span className="font-semibold text-[#87631F]">
                      {pair.mood}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pair.occasion}</span>
                  </div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-base font-semibold text-[#181411]">
                      {formatINR(combinedPrice)}
                    </span>
                    <span className="text-xs text-[#7A6F64] line-through">
                      {formatINR(combinedMrp)}
                    </span>
                  </div>
                </div>

                <h3 className="mt-1.5 font-display text-[1.75rem] font-semibold leading-tight text-[#181411]">
                  {pair.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#4C433B]">
                  {pair.resultProfile}
                </p>

                {/* Two-Bottle Visual Pairing Bridge */}
                <div className="mt-5 grid grid-cols-1 gap-3 border-y border-[#EEE8DD] py-5 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
                  {/* Base Layer */}
                  <div className="flex flex-col">
                    <span className="text-[0.7rem] font-semibold tracking-wider text-[#87631F]">
                      Step 1 · Base Layer
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(baseProduct)}
                      className="group mt-2 flex items-center gap-3 text-left cursor-pointer"
                    >
                      <img decoding="async"
                        src={baseProduct.image}
                        alt={baseProduct.alt}
                        width={56}
                        height={56}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 border border-[#E5DDD0] bg-[#F1ECE3] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold leading-tight text-[#181411] group-hover:text-[#87631F] transition-colors truncate">
                          {baseProduct.name}
                        </p>
                        <p className="text-xs text-[#5E5348] tabular-nums">
                          {baseProduct.family} · {formatINR(baseProduct.price)}
                        </p>
                      </div>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E5348]">
                      {pair.basePlacement}
                    </p>
                  </div>

                  {/* Plus Bridge */}
                  <div
                    className="flex items-center justify-center py-1 sm:px-2"
                    aria-hidden="true"
                  >
                    <span className="flex h-7 w-7 items-center justify-center border border-[#DFD5C5] bg-[#FAF7F2] text-[#87631F]">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Top Veil */}
                  <div className="flex flex-col">
                    <span className="text-[0.7rem] font-semibold tracking-wider text-[#87631F]">
                      Step 2 · Top Veil
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(topProduct)}
                      className="group mt-2 flex items-center gap-3 text-left cursor-pointer"
                    >
                      <img decoding="async"
                        src={topProduct.image}
                        alt={topProduct.alt}
                        width={56}
                        height={56}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 border border-[#E5DDD0] bg-[#F1ECE3] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold leading-tight text-[#181411] group-hover:text-[#87631F] transition-colors truncate">
                          {topProduct.name}
                        </p>
                        <p className="text-xs text-[#5E5348] tabular-nums">
                          {topProduct.family} · {formatINR(topProduct.price)}
                        </p>
                      </div>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E5348]">
                      {pair.topPlacement}
                    </p>
                  </div>
                </div>

                {/* Action Row */}
                <div className="mt-auto pt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleAddPair(pair.id, baseProduct, topProduct)
                    }
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 bg-[#181411] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    {isAdded ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#D4B26A]"
                          aria-hidden="true"
                        />
                        <span>Duo Added to Order</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Duo — {formatINR(combinedPrice)}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={buildPairWhatsAppUrl(
                      pair.title,
                      baseProduct,
                      topProduct
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#1E5B41]/35 bg-[#1E5B41]/[0.05] px-4 py-2 text-xs font-semibold text-[#1E5B41] transition-colors hover:border-[#1E5B41] hover:bg-[#1E5B41] hover:text-white whitespace-nowrap"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Order Pair on WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
