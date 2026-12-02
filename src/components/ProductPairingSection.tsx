import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Layers, Plus } from 'lucide-react';
import { Product, formatINR } from '../data/catalog';
import { getComplementaryAttarPairings } from '../data/pairingEngine';

interface ProductPairingSectionProps {
  product: Product;
  currentQuantity: number;
  onAddPartnerOnly: (partner: Product) => void;
  onAddBothToOrder: (
    primary: Product,
    primaryQty: number,
    partner: Product
  ) => void;
  onInspectPartner?: (partner: Product) => void;
}

export function ProductPairingSection({
  product,
  currentQuantity,
  onAddPartnerOnly,
  onAddBothToOrder,
  onInspectPartner,
}: ProductPairingSectionProps) {
  const matches = useMemo(
    () => getComplementaryAttarPairings(product, 2),
    [product]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [addedPartnerId, setAddedPartnerId] = useState<string | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setAddedPartnerId(null);
  }, [product.id]);

  if (matches.length === 0) return null;

  const activeMatch = matches[activeIndex] ?? matches[0];
  const { partner } = activeMatch;
  const bundlePrice = product.price * currentQuantity + partner.price;
  const bundleMrp = product.mrp * currentQuantity + partner.mrp;
  const bundleSavings = bundleMrp - bundlePrice;

  const handleAddSingle = () => {
    onAddPartnerOnly(partner);
    setAddedPartnerId(partner.id);
    window.setTimeout(() => {
      setAddedPartnerId((curr) => (curr === partner.id ? null : curr));
    }, 1100);
  };

  return (
    <section
      aria-labelledby="pairs-well-with-heading"
      className="border-t border-[#E5DDD0] bg-[#F1ECE3] px-6 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#87631F]">
            Complementary Scent Pairing
          </p>
          <h3
            id="pairs-well-with-heading"
            className="mt-0.5 font-display text-2xl font-semibold text-[#181411]"
          >
            Pairs well with
          </h3>
        </div>

        {matches.length > 1 && (
          <div
            role="group"
            aria-label="Switch complementary attar suggestion"
            className="inline-flex items-center border border-[#DFD5C5] bg-[#FAF7F2] p-0.5"
          >
            {matches.map((match, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={match.partner.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[32px] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#181411] text-[#F8F5F0]'
                      : 'text-[#5E5348] hover:text-[#181411]'
                  }`}
                >
                  {idx === 0 ? 'Primary Match' : 'Alternate Contrast'}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Complementary Pairing Card */}
      <div className="mt-4 border border-[#DFD5C5] bg-[#FAF7F2] p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {/* Partner Thumbnail */}
          <button
            type="button"
            onClick={() => onInspectPartner?.(partner)}
            disabled={!onInspectPartner}
            aria-label={`View details for ${partner.name}`}
            className={`group shrink-0 self-start overflow-hidden border border-[#DFD5C5] bg-white ${
              onInspectPartner ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <img loading="lazy" decoding="async"
              src={partner.image}
              alt={partner.alt}
              width={96}
              height={96}
              referrerPolicy="no-referrer"
              className="h-24 w-24 object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </button>

          {/* Details & Rationale */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5348]">
              <span className="font-semibold text-[#87631F]">
                {activeMatch.bridgeLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{partner.family}</span>
              {partner.volume && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{partner.volume}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{partner.intensity}</span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              {onInspectPartner ? (
                <button
                  type="button"
                  onClick={() => onInspectPartner(partner)}
                  className="text-left font-display text-xl font-semibold leading-snug text-[#181411] transition-colors hover:text-[#87631F] cursor-pointer"
                >
                  {partner.name}
                </button>
              ) : (
                <h4 className="font-display text-xl font-semibold leading-snug text-[#181411]">
                  {partner.name}
                </h4>
              )}

              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-base font-semibold text-[#181411]">
                  {formatINR(partner.price)}
                </span>
                <span className="text-xs text-[#7A6F64] line-through">
                  {formatINR(partner.mrp)}
                </span>
              </div>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-[#423A33]">
              <span className="font-semibold text-[#181411]">
                {activeMatch.accordTitle}:
              </span>{' '}
              {activeMatch.rationale}
            </p>

            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[#5E5348]">
              <Layers
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#87631F]"
                aria-hidden="true"
              />
              <span>{activeMatch.ritualTip}</span>
            </p>
          </div>
        </div>

        {/* Multi-Item Order Actions */}
        <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E5DDD0] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#5E5348] tabular-nums">
            <span className="font-semibold text-[#181411]">
              Pair total: {formatINR(bundlePrice)}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="font-medium text-[#1E5B41]">
              Save {formatINR(bundleSavings)} on the duo
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddSingle}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#181411] bg-white px-3.5 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {addedPartnerId === partner.id ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-[#1E5B41]"
                    aria-hidden="true"
                  />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Pairing ({formatINR(partner.price)})</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onAddBothToOrder(product, currentQuantity, partner)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-[#181411] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              <span>Add Both — {formatINR(bundlePrice)}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
