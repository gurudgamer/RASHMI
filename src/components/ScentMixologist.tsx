import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Plus,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PRODUCTS,
  Product,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';
import { InteractiveNotesText } from './InteractiveNotesText';

interface BlendEvolutionArc {
  opening: string;
  heart: string;
  dryDown: string;
}

interface BlendLayerStep {
  attarName: string;
  placement: string;
  ratioTip: string;
}

interface CustomBlendResult {
  blendName: string;
  poeticSubtitle: string;
  scentStory: string;
  evolutionArc: BlendEvolutionArc;
  layeringOrder: BlendLayerStep[];
  bestOccasion: string;
  vibeKeywords: string[];
}

type MixOccasionId = 'daily' | 'festive' | 'evening' | 'gifting';

const MIX_OCCASIONS: { id: MixOccasionId; label: string }[] = [
  { id: 'daily', label: 'Signature Daily' },
  { id: 'festive', label: 'Festive & Wedding' },
  { id: 'evening', label: 'Candlelit Evening' },
  { id: 'gifting', label: 'Bespoke Gift Set' },
];

const ATTAR_PRODUCTS = PRODUCTS.filter((p) => p.category === 'attar');

interface ScentMixologistProps {
  onAddBlendToOrder: (products: Product[]) => void;
  onOpenProduct: (product: Product) => void;
}

export function ScentMixologist({
  onAddBlendToOrder,
  onOpenProduct,
}: ScentMixologistProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'rose-oudh',
    'qahwa',
  ]);
  const [occasion, setOccasion] = useState<MixOccasionId>('evening');
  const [isComposing, setIsComposing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CustomBlendResult | null>(null);
  const [resultKey, setResultKey] = useState<string>('');
  const [variationCount, setVariationCount] = useState(0);
  const [addedToBag, setAddedToBag] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) => ATTAR_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined),
    [selectedIds]
  );

  const currentSelectionKey = `${[...selectedIds].sort().join('|')}::${occasion}`;
  const isResultStale = result !== null && resultKey !== currentSelectionKey;
  const canCompose = selectedProducts.length >= 2 && selectedProducts.length <= 3;

  const totalBlendPrice = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + p.price, 0),
    [selectedProducts]
  );
  const totalBlendMrp = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + p.mrp, 0),
    [selectedProducts]
  );

  const handleToggleAttar = (attarId: string) => {
    setErrorMessage(null);
    setSelectedIds((prev) => {
      if (prev.includes(attarId)) {
        return prev.filter((id) => id !== attarId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, attarId];
    });
  };

  const handleRemoveSlot = (attarId: string) => {
    setErrorMessage(null);
    setSelectedIds((prev) => prev.filter((id) => id !== attarId));
  };

  const handleComposeBlend = async (isRecompose = false) => {
    if (!canCompose || isComposing) return;
    setIsComposing(true);
    setErrorMessage(null);

    const nextVariation = isRecompose ? variationCount + 1 : 0;

    try {
      const response = await fetch('/api/mixologist/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attarIds: selectedIds,
          occasion,
          variationSeed: nextVariation,
        }),
      });

      const payload = (await response.json()) as {
        blend?: CustomBlendResult;
        error?: string;
      };

      if (!response.ok || !payload.blend) {
        throw new Error(
          payload.error ||
            'Unable to compose your custom scent description right now.'
        );
      }

      setResult(payload.blend);
      setResultKey(currentSelectionKey);
      setVariationCount(nextVariation);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Something went wrong while composing your blend. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsComposing(false);
    }
  };

  const handleAddBlend = () => {
    if (!canCompose) return;
    onAddBlendToOrder(selectedProducts);
    setAddedToBag(true);
    window.setTimeout(() => setAddedToBag(false), 1200);
  };

  const handleCopyScentCard = async () => {
    if (!result) return;
    const summary = [
      `${result.blendName} — ${result.poeticSubtitle}`,
      `Rooh by Rashmi Custom Blend (${selectedProducts.map((p) => p.name).join(' + ')})`,
      '',
      result.scentStory,
      '',
      `Opening: ${result.evolutionArc.opening}`,
      `Heart: ${result.evolutionArc.heart}`,
      `Dry-Down: ${result.evolutionArc.dryDown}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedCard(true);
      window.setTimeout(() => setCopiedCard(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const blendWhatsAppUrl = useMemo(() => {
    const titleLine = result
      ? `Hello Rooh by Rashmi, I composed a custom signature blend called "${result.blendName}" using your Mixologist:`
      : 'Hello Rooh by Rashmi, I would like to order my custom layered attar blend:';
    const itemLines = selectedProducts.map(
      (p, idx) =>
        `1 x ${p.orderName} - ${formatINR(p.price)} (Layer ${idx + 1})`
    );
    return buildWhatsAppUrl(
      [
        titleLine,
        ...itemLines,
        `Total: ${formatINR(totalBlendPrice)}`,
        'Please share delivery and payment details.',
      ].join('\n')
    );
  }, [result, selectedProducts, totalBlendPrice]);

  return (
    <section
      id="mixologist"
      aria-labelledby="mixologist-heading"
      className="bg-[#F8F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-lg italic text-[#87631F]">
              Bespoke Perfume Atelier
            </p>
            <h2
              id="mixologist-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]"
            >
              The Attar Mixologist
            </h2>
            <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#5E5348]">
              Select two or three of your favorite Rooh attars and let our AI
              perfumer compose a custom signature name, olfactory narrative,
              evolution arc, and pulse-point layering ritual tailored to your
              blend.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5348] tabular-nums">
            <span className="font-semibold text-[#181411]">
              {selectedProducts.length} / 3 attars selected
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {selectedProducts.length < 2
                ? 'Choose at least 2 to compose'
                : selectedProducts.length === 2
                  ? 'Ready to compose (or add a 3rd)'
                  : 'Full 3-attar blend ready'}
            </span>
          </div>
        </div>

        {/* Main Studio Split */}
        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Bottle Selector + Occasion + Blending Tray */}
          <div className="space-y-6 lg:col-span-6">
            {/* Step 1: 8-Attar Selection Grid */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-[#87631F]">
                  01. Choose 2 to 3 Attars
                </span>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIds([]);
                      setErrorMessage(null);
                    }}
                    className="text-xs font-medium text-[#6A5E52] underline decoration-[#C9BFA9] underline-offset-4 transition-colors hover:text-[#181411] cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {ATTAR_PRODUCTS.map((attar) => {
                  const slotIdx = selectedIds.indexOf(attar.id);
                  const isSelected = slotIdx !== -1;
                  const isDisabled = !isSelected && selectedIds.length >= 3;

                  return (
                    <button
                      key={attar.id}
                      type="button"
                      disabled={isDisabled}
                      aria-pressed={isSelected}
                      onClick={() => handleToggleAttar(attar.id)}
                      className={`group relative flex items-center gap-3 border p-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#181411] bg-[#181411] text-[#F8F5F0] cursor-pointer'
                          : isDisabled
                            ? 'border-[#E8E0D4] bg-[#F3EFE7] text-[#8E8377] opacity-60 cursor-not-allowed'
                            : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#87631F] cursor-pointer'
                      }`}
                    >
                      <img decoding="async"
                        src={attar.image}
                        alt={attar.alt}
                        width={48}
                        height={48}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 shrink-0 border border-[#E5DDD0]/40 bg-[#F1ECE3] object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`text-[0.68rem] font-semibold ${
                              isSelected ? 'text-[#D4B26A]' : 'text-[#87631F]'
                            }`}
                          >
                            {attar.family}
                          </span>
                          {isSelected && (
                            <span className="border border-[#D4B26A]/60 px-1.5 py-0.5 text-[0.62rem] font-semibold text-[#D4B26A] tabular-nums">
                              0{slotIdx + 1}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-display text-base font-semibold leading-tight">
                          {attar.name.replace(/\s+Attar$/, '')}
                        </p>
                        <p
                          className={`mt-0.5 text-[0.7rem] tabular-nums ${
                            isSelected ? 'text-[#C9BFA9]' : 'text-[#6A5E52]'
                          }`}
                        >
                          {attar.intensity} · {formatINR(attar.price)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Wear Occasion Direction */}
            <div className="border-t border-[#E5DDD0] pt-5">
              <span className="block text-xs font-semibold tracking-wider text-[#87631F]">
                02. Intended Wear Direction
              </span>
              <div
                role="group"
                aria-label="Choose intended wear occasion for your custom blend"
                className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {MIX_OCCASIONS.map((item) => {
                  const isActive = occasion === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setOccasion(item.id)}
                      className={`min-h-[38px] border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'border-[#181411] bg-[#181411] text-[#D4B26A]'
                          : 'border-[#DFD5C5] bg-white text-[#4C433B] hover:border-[#87631F] hover:text-[#181411]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: 3-Slot Blending Vessel Tray & Compose CTA */}
            <div className="border border-[#DFD5C5] bg-[#F1ECE3] p-4 sm:p-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-[#87631F]">
                  03. Your Blending Vessel
                </span>
                {selectedProducts.length > 0 && (
                  <span className="text-xs font-semibold text-[#181411] tabular-nums">
                    {formatINR(totalBlendPrice)}{' '}
                    <span className="font-normal text-[#7A6F64] line-through">
                      {formatINR(totalBlendMrp)}
                    </span>
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {[0, 1, 2].map((slotIndex) => {
                  const item = selectedProducts[slotIndex];
                  const isOptional = slotIndex === 2;
                  return (
                    <div
                      key={slotIndex}
                      className={`relative flex min-h-[76px] flex-col justify-center border p-2.5 ${
                        item
                          ? 'border-[#CBB894] bg-white'
                          : 'border-dashed border-[#CFC4B2] bg-[#FAF7F2]/60'
                      }`}
                    >
                      {item ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(item.id)}
                            aria-label={`Remove ${item.name} from blend`}
                            className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center text-[#7A6F64] transition-colors hover:text-[#181411] cursor-pointer"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="text-[0.65rem] font-semibold text-[#87631F] tabular-nums">
                            Note 0{slotIndex + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenProduct(item)}
                            className="mt-0.5 pr-4 text-left font-display text-sm font-semibold leading-tight text-[#181411] hover:text-[#87631F] cursor-pointer line-clamp-2"
                          >
                            {item.name.replace(/\s+Attar$/, '')}
                          </button>
                        </>
                      ) : (
                        <div className="text-center">
                          <span className="block text-[0.65rem] font-semibold text-[#8A7F73] tabular-nums">
                            Slot 0{slotIndex + 1}
                          </span>
                          <span className="mt-0.5 block text-[0.68rem] text-[#8A7F73]">
                            {isOptional ? 'Optional 3rd' : 'Pick an attar'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!canCompose || isComposing}
                onClick={() => handleComposeBlend(false)}
                className={`mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition-colors ${
                  !canCompose || isComposing
                    ? 'bg-[#A69C8E] text-[#F8F5F0] cursor-not-allowed'
                    : 'bg-[#181411] text-[#F8F5F0] hover:bg-[#2F2721] cursor-pointer'
                }`}
              >
                <Sparkles
                  className={`h-4 w-4 text-[#D4B26A] ${
                    isComposing ? 'animate-pulse' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {isComposing
                    ? 'Composing Your Custom Scent Description...'
                    : isResultStale
                      ? 'Update Custom Blend Description'
                      : 'Compose Custom Blend Description'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: AI-Composed Custom Scent Card */}
          <div className="lg:col-span-6">
            <div
              aria-live="polite"
              className="flex min-h-[470px] flex-col justify-between border border-[#2F2721] bg-[#14110F] p-6 text-[#F7F2E8] sm:p-8"
            >
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 border border-[#8C2D3A] bg-[#2B1618] p-4 text-xs leading-relaxed text-[#F5D6D9]"
                >
                  <p className="font-semibold text-[#F7B6BD]">
                    Could not compose blend description
                  </p>
                  <p className="mt-1">{errorMessage}</p>
                  <button
                    type="button"
                    onClick={() => handleComposeBlend(false)}
                    className="mt-3 inline-flex items-center gap-1.5 border border-[#F5D6D9]/40 px-3 py-1.5 text-xs font-semibold text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Try Again</span>
                  </button>
                </div>
              )}

              {isComposing ? (
                <div className="my-auto py-12 text-center">
                  <div
                    className="mx-auto h-px w-36 bg-gradient-to-r from-transparent via-[#D4B26A] to-transparent animate-pulse"
                    aria-hidden="true"
                  />
                  <p className="mt-6 font-display text-2xl italic text-[#D4B26A]">
                    Distilling Your Signature Accord...
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#C9BFA9]">
                    Weaving{' '}
                    {selectedProducts
                      .map((p) => p.name.replace(/\s+Attar$/, ''))
                      .join(', ')}{' '}
                    into an 8-to-10 hour non-alcoholic layering profile.
                  </p>
                </div>
              ) : result ? (
                <div className="flex flex-1 flex-col">
                  {/* Top Meta & Recompose */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A231D] pb-4 text-xs">
                    <span className="font-semibold tracking-wider text-[#D4B26A]">
                      Bespoke Signature Formula
                    </span>
                    <div className="flex items-center gap-3">
                      {isResultStale && (
                        <span className="text-[#E7CFA0]">
                          Selection changed — recompose to refresh
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleComposeBlend(true)}
                        className="inline-flex items-center gap-1 text-[#C9BFA9] transition-colors hover:text-[#D4B26A] cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" aria-hidden="true" />
                        <span>New Variation</span>
                      </button>
                    </div>
                  </div>

                  {/* Blend Title & Subtitle */}
                  <div className="mt-5">
                    <h3 className="font-display text-3xl font-semibold leading-tight text-[#F7F2E8] sm:text-4xl">
                      {result.blendName}
                    </h3>
                    <p className="mt-1 font-display text-lg italic text-[#D4B26A]">
                      {result.poeticSubtitle}
                    </p>
                    <p className="mt-2 text-xs text-[#A89E8E]">
                      {result.vibeKeywords.join(' · ')}
                    </p>
                  </div>

                  {/* Custom Scent Story */}
                  <p className="mt-5 text-[0.95rem] leading-[1.75] text-[#E6DEC8]">
                    <InteractiveNotesText
                      text={result.scentStory}
                      variant="dark"
                    />
                  </p>

                  {/* 3-Stage Evolution Arc */}
                  <div className="mt-6 grid gap-3 border-y border-[#2A231D] py-5 sm:grid-cols-3">
                    <div>
                      <span className="block text-[0.68rem] font-semibold tracking-wider text-[#D4B26A]">
                        Opening · 0–1.5h
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-[#CFC5B4]">
                        {result.evolutionArc.opening}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[0.68rem] font-semibold tracking-wider text-[#D4B26A]">
                        Heart · 1.5–5.5h
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-[#CFC5B4]">
                        {result.evolutionArc.heart}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[0.68rem] font-semibold tracking-wider text-[#D4B26A]">
                        Dry-Down · 5.5–10h
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-[#CFC5B4]">
                        {result.evolutionArc.dryDown}
                      </p>
                    </div>
                  </div>

                  {/* Tailored Pulse-Point Layering Order */}
                  <div className="mt-5">
                    <span className="block text-xs font-semibold tracking-wider text-[#D4B26A]">
                      Recommended Application Sequence
                    </span>
                    <ol className="mt-2.5 space-y-2">
                      {result.layeringOrder.map((step, idx) => (
                        <li
                          key={`${step.attarName}-${idx}`}
                          className="border border-[#2A231D] bg-[#1B1714] px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-semibold text-[#F7F2E8]">
                              0{idx + 1}. {step.attarName}
                            </span>
                            <span className="text-[0.7rem] text-[#D4B26A]">
                              {step.ratioTip}
                            </span>
                          </div>
                          <p className="mt-1 text-[#C9BFA9]">{step.placement}</p>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 text-xs leading-relaxed text-[#B8AE9E]">
                      <span className="font-semibold text-[#EAE3D5]">
                        Best Worn:{' '}
                      </span>
                      {result.bestOccasion}
                    </p>
                  </div>

                  {/* Blend Actions */}
                  <div className="mt-auto pt-6 space-y-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={!canCompose}
                        onClick={handleAddBlend}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#D4B26A] px-4 py-2.5 text-xs font-semibold text-[#14110F] transition-colors hover:bg-[#E7CFA0] cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        {addedToBag ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Blend Added to Order</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>
                              Add {selectedProducts.length} Attars —{' '}
                              {formatINR(totalBlendPrice)}
                            </span>
                          </>
                        )}
                      </button>

                      <a
                        href={blendWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#1E5B41] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#164732] whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Order Blend on WhatsApp</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyScentCard}
                      className="flex min-h-[38px] w-full items-center justify-center gap-1.5 border border-[#342C24] bg-[#1B1714] px-4 py-2 text-xs font-medium text-[#D8CFC0] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
                    >
                      {copiedCard ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-[#D4B26A]"
                            aria-hidden="true"
                          />
                          <span>Scent Formula Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Bespoke Scent Card</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* Initial Uncomposed Editorial Preview */
                <div className="my-auto flex flex-col justify-center py-6">
                  <span className="text-xs font-semibold tracking-wider text-[#D4B26A]">
                    Your Bespoke Dossier Awaits
                  </span>
                  <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#F7F2E8]">
                    Craft a Fragrance Uniquely Yours
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#CFC5B4]">
                    Pick any two or three Rooh attars on the left—such as a rich
                    agarwood or smoky tobacco base paired with rose, jasmine, or
                    spiced qahwa—and press{' '}
                    <strong className="font-semibold text-[#F7F2E8]">
                      Compose Custom Blend Description
                    </strong>
                    .
                  </p>

                  {selectedProducts.length > 0 && (
                    <div className="mt-6 border-t border-[#2A231D] pt-5">
                      <span className="block text-[0.7rem] font-semibold tracking-wider text-[#A89E8E]">
                        Currently in Your Vessel
                      </span>
                      <ul className="mt-2.5 space-y-2">
                        {selectedProducts.map((p, idx) => (
                          <li
                            key={p.id}
                            className="flex items-center justify-between gap-3 border border-[#2A231D] bg-[#1B1714] px-3 py-2 text-xs"
                          >
                            <span className="font-medium text-[#F7F2E8]">
                              0{idx + 1}. {p.name}
                            </span>
                            <span className="text-[#D4B26A]">{p.family}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
