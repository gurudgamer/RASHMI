import { useMemo, useState } from 'react';
import { Check, MessageCircle, Plus, RefreshCw } from 'lucide-react';
import { Product, buildWhatsAppUrl, formatINR } from '../data/catalog';
import {
  ATTAR_PRODUCTS,
  PairingMood,
  generateScentPairings,
} from '../data/pairingEngine';
import { IntensityScale } from './IntensityScale';
import { InteractiveNotesText } from './InteractiveNotesText';

interface ScentPairingGeneratorProps {
  onAddPairToOrder: (baseProduct: Product, topProduct: Product) => void;
  onOpenProduct: (product: Product) => void;
}

const MOOD_OPTIONS: { id: PairingMood; label: string }[] = [
  { id: 'balanced', label: 'Best Harmony' },
  { id: 'fresher', label: 'Brighter & Airier' },
  { id: 'deeper', label: 'Deeper & Richer' },
];

export function ScentPairingGenerator({
  onAddPairToOrder,
  onOpenProduct,
}: ScentPairingGeneratorProps) {
  const [selectedId, setSelectedId] = useState<string>('rose-oudh');
  const [mood, setMood] = useState<PairingMood>('balanced');
  const [matchIndex, setMatchIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const selectedProduct = useMemo(
    () => ATTAR_PRODUCTS.find((p) => p.id === selectedId) ?? ATTAR_PRODUCTS[0],
    [selectedId]
  );

  const suggestions = useMemo(
    () => generateScentPairings(selectedProduct.id, mood),
    [selectedProduct.id, mood]
  );

  const activePairing = suggestions[matchIndex] ?? suggestions[0];

  const handleSelectAttar = (productId: string) => {
    setSelectedId(productId);
    setMatchIndex(0);
    setJustAdded(false);
  };

  const handleSelectMood = (nextMood: PairingMood) => {
    setMood(nextMood);
    setMatchIndex(0);
    setJustAdded(false);
  };

  const handleAddBoth = () => {
    onAddPairToOrder(activePairing.baseFirst, activePairing.topSecond);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  const handleNextMatch = () => {
    setMatchIndex((prev) => (prev + 1) % suggestions.length);
    setJustAdded(false);
  };

  const whatsAppHref = buildWhatsAppUrl(
    [
      `Hello Rooh by Rashmi, I created the "${activePairing.accordTitle}" pairing using your Scent-Pairing Generator:`,
      `1 x ${activePairing.baseFirst.orderName} - ${formatINR(activePairing.baseFirst.price)} (Base Layer)`,
      `1 x ${activePairing.topSecond.orderName} - ${formatINR(activePairing.topSecond.price)} (Top Veil)`,
      `Total: ${formatINR(activePairing.combinedPrice)}`,
      'Please share delivery and payment details.',
    ].join('\n')
  );

  const savings = activePairing.combinedMrp - activePairing.combinedPrice;

  return (
    <div className="border border-[#DFD5C5] bg-white p-6 sm:p-8">
      {/* Generator Header & Mood Steering */}
      <div className="flex flex-col gap-5 border-b border-[#EEE8DD] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-display text-base italic text-[#87631F]">
            Interactive Blending Studio
          </p>
          <h3 className="mt-1 font-display text-[1.85rem] font-semibold leading-tight text-[#181411]">
            Scent-Pairing Generator
          </h3>
          <p className="mt-1.5 max-w-xl text-sm text-[#5E5348]">
            Select one attar you love and choose a direction—our olfactory pairing
            engine matches complementary oils and previews their combined notes.
          </p>
        </div>

        <div
          role="group"
          aria-label="Choose pairing direction"
          className="inline-flex flex-wrap self-start border border-[#DFD5C5] bg-[#F1ECE3] p-1 lg:self-end"
        >
          {MOOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={mood === opt.id}
              onClick={() => handleSelectMood(opt.id)}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mood === opt.id
                  ? 'bg-[#181411] text-[#F8F5F0]'
                  : 'text-[#5E5348] hover:text-[#181411]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Attar Picker / Right Live Blended Profile */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Step 1: Select Starting Attar */}
        <div className="lg:col-span-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-[#87631F]">
              01. Choose Your Starting Attar
            </span>
            <span className="text-xs text-[#7A6F64] tabular-nums">
              {ATTAR_PRODUCTS.length} attars
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Select a starting attar to pair"
            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
          >
            {ATTAR_PRODUCTS.map((attar) => {
              const isSelected = attar.id === selectedProduct.id;
              return (
                <button
                  key={attar.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectAttar(attar.id)}
                  className={`flex items-center gap-3 border px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                      : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#181411] hover:border-[#87631F] hover:bg-white'
                  }`}
                >
                  <img decoding="async"
                    src={attar.image}
                    alt={attar.alt}
                    width={40}
                    height={40}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 border border-[#E5DDD0]/40 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base font-semibold leading-tight truncate">
                      {attar.name}
                    </p>
                    <p
                      className={`text-xs truncate ${
                        isSelected ? 'text-[#C9BFA9]' : 'text-[#5E5348]'
                      }`}
                    >
                      {attar.family} · {attar.intensity}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Algorithmic Complementary Match & Combined Olfactory Notes */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-[#87631F]">
              02. Suggested Complementary Matches
            </span>
            <button
              type="button"
              onClick={handleNextMatch}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5348] transition-colors hover:text-[#181411] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cycle Match</span>
            </button>
          </div>

          {/* Ranked 3-Partner Selector Tabs */}
          <div
            role="group"
            aria-label="Choose among top three suggested partners"
            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
          >
            {suggestions.map((suggestion, idx) => {
              const isCurrent = idx === matchIndex;
              return (
                <button
                  key={suggestion.partner.id}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => {
                    setMatchIndex(idx);
                    setJustAdded(false);
                  }}
                  className={`border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#87631F] bg-[#FAF7F2] text-[#181411]'
                      : 'border-[#E5DDD0] bg-white text-[#5E5348] hover:border-[#CBB894] hover:text-[#181411]'
                  }`}
                >
                  <span className="block text-[0.68rem] font-semibold text-[#87631F]">
                    0{idx + 1}. {suggestion.synergyLabel}
                  </span>
                  <span className="mt-0.5 block font-display text-base font-semibold leading-snug text-[#181411] truncate">
                    + {suggestion.partner.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Blended Result Card */}
          <div className="mt-4 flex flex-1 flex-col border border-[#DFD5C5] bg-[#FAF7F2] p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs text-[#5E5348]">
                  Bespoke Blended Accord
                </p>
                <h4 className="mt-0.5 font-display text-2xl sm:text-[1.75rem] font-semibold leading-tight text-[#181411]">
                  {activePairing.accordTitle}
                </h4>
              </div>

              <div className="text-right tabular-nums">
                <p className="text-lg font-semibold text-[#181411]">
                  {formatINR(activePairing.combinedPrice)}
                </p>
                <p className="text-xs font-medium text-[#1E5B41]">
                  Save {formatINR(savings)} on the duo
                </p>
              </div>
            </div>

            {/* Bottle Lockup showing Application Order */}
            <div className="mt-4 grid grid-cols-1 gap-3 border-y border-[#E5DDD0] py-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <button
                type="button"
                onClick={() => onOpenProduct(activePairing.baseFirst)}
                className="group flex items-center gap-3 text-left cursor-pointer"
              >
                <img decoding="async"
                  src={activePairing.baseFirst.image}
                  alt={activePairing.baseFirst.alt}
                  width={56}
                  height={56}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 border border-[#DFD5C5] bg-white object-cover"
                />
                <div className="min-w-0">
                  <span className="block text-[0.68rem] font-semibold text-[#87631F]">
                    Apply First · Base Anchor
                  </span>
                  <span className="block font-display text-lg font-semibold leading-tight text-[#181411] group-hover:text-[#87631F] transition-colors truncate">
                    {activePairing.baseFirst.name}
                  </span>
                  <span className="block text-xs text-[#5E5348] tabular-nums">
                    {activePairing.baseFirst.family} ·{' '}
                    {formatINR(activePairing.baseFirst.price)}
                  </span>
                </div>
              </button>

              <div
                className="flex items-center justify-center sm:px-1"
                aria-hidden="true"
              >
                <span className="flex h-7 w-7 items-center justify-center border border-[#DFD5C5] bg-white text-[#87631F]">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenProduct(activePairing.topSecond)}
                className="group flex items-center gap-3 text-left cursor-pointer"
              >
                <img decoding="async"
                  src={activePairing.topSecond.image}
                  alt={activePairing.topSecond.alt}
                  width={56}
                  height={56}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 border border-[#DFD5C5] bg-white object-cover"
                />
                <div className="min-w-0">
                  <span className="block text-[0.68rem] font-semibold text-[#87631F]">
                    Layer Second · Top Veil
                  </span>
                  <span className="block font-display text-lg font-semibold leading-tight text-[#181411] group-hover:text-[#87631F] transition-colors truncate">
                    {activePairing.topSecond.name}
                  </span>
                  <span className="block text-xs text-[#5E5348] tabular-nums">
                    {activePairing.topSecond.family} ·{' '}
                    {formatINR(activePairing.topSecond.price)}
                  </span>
                </div>
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#423A33]">
              {activePairing.rationale}
            </p>

            {/* Combined Olfactory Pyramid */}
            <div className="mt-4 space-y-2.5 border border-[#E5DDD0] bg-white p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-[#87631F]">
                  Combined Olfactory Notes
                </span>
                <span className="text-[0.7rem] text-[#7A6F64]">
                  Hover or tap highlighted terms
                </span>
              </div>

              <dl className="divide-y divide-[#EEE8DD] text-xs">
                <div className="grid grid-cols-[76px_1fr] gap-2 py-2 first:pt-0">
                  <dt className="font-semibold text-[#5E5348]">Top</dt>
                  <dd className="leading-relaxed text-[#181411]">
                    <InteractiveNotesText text={activePairing.combinedTopNotes} />
                  </dd>
                </div>
                <div className="grid grid-cols-[76px_1fr] gap-2 py-2">
                  <dt className="font-semibold text-[#5E5348]">Heart</dt>
                  <dd className="leading-relaxed text-[#181411]">
                    <InteractiveNotesText text={activePairing.combinedHeartNotes} />
                  </dd>
                </div>
                <div className="grid grid-cols-[76px_1fr] gap-2 pt-2">
                  <dt className="font-semibold text-[#5E5348]">Base</dt>
                  <dd className="leading-relaxed text-[#181411]">
                    <InteractiveNotesText text={activePairing.combinedBaseNotes} />
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[#EEE8DD] pt-2.5">
                <IntensityScale
                  intensity={activePairing.combinedIntensity}
                  variant="compact"
                />
              </div>
            </div>

            {/* Dual Purchase Actions */}
            <div className="mt-auto pt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddBoth}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#181411] px-4 py-2.5 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap tabular-nums"
              >
                {justAdded ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#D4B26A]"
                      aria-hidden="true"
                    />
                    <span>Both Added to Order</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Add Both Attars — {formatINR(activePairing.combinedPrice)}
                    </span>
                  </>
                )}
              </button>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#1E5B41] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#164732] whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Order Duo on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
