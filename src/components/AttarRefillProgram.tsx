import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarClock,
  Check,
  Copy,
  MessageCircle,
  Plus,
  RefreshCw,
  Tag,
} from 'lucide-react';
import {
  PRODUCTS,
  Product,
  buildWhatsAppUrl,
  formatINR,
} from '../data/catalog';

export type RefillPlanMode = 'reminder' | 'subscription';

export interface SavedRefillEnrollment {
  mode: RefillPlanMode;
  attarIds: string[];
  customerName: string;
  nextRefillDate: string;
  discountCode: string;
  enrolledAt: string;
}

const REFILL_DISCOUNT_CODE = 'ROOHREFILL15';
const REFILL_DISCOUNT_PCT = 15;
const STORAGE_KEY = 'rooh_attar_refill_enrollment';
const ATTAR_PRODUCTS = PRODUCTS.filter((p) => p.category === 'attar');

function formatDateThreeMonthsAhead(): string {
  const target = new Date();
  target.setMonth(target.getMonth() + 3);
  return target.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

interface AttarRefillProgramProps {
  favoriteIds: string[];
  preselectedAttarId?: string | null;
  onAddAttarsToOrder: (products: Product[]) => void;
  onOpenProduct: (product: Product) => void;
}

export function AttarRefillProgram({
  favoriteIds,
  preselectedAttarId,
  onAddAttarsToOrder,
  onOpenProduct,
}: AttarRefillProgramProps) {
  const [savedEnrollment, setSavedEnrollment] =
    useState<SavedRefillEnrollment | null>(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as SavedRefillEnrollment;
        if (
          parsed &&
          Array.isArray(parsed.attarIds) &&
          parsed.attarIds.length > 0
        ) {
          return parsed;
        }
        return null;
      } catch {
        return null;
      }
    });

  const [mode, setMode] = useState<RefillPlanMode>(
    savedEnrollment?.mode ?? 'reminder'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (savedEnrollment?.attarIds.length) return savedEnrollment.attarIds;
    const favAttars = favoriteIds.filter((id) =>
      ATTAR_PRODUCTS.some((a) => a.id === id)
    );
    return favAttars.length > 0 ? favAttars.slice(0, 3) : ['rose-oudh'];
  });
  const [customerName, setCustomerName] = useState(
    savedEnrollment?.customerName ?? ''
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);

  // Sync if user jumps here from a specific ProductModal attar
  useEffect(() => {
    if (!preselectedAttarId) return;
    if (!ATTAR_PRODUCTS.some((a) => a.id === preselectedAttarId)) return;
    setSelectedIds((prev) => {
      if (prev.includes(preselectedAttarId)) return prev;
      return [preselectedAttarId, ...prev].slice(0, 3);
    });
  }, [preselectedAttarId]);

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) => ATTAR_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined),
    [selectedIds]
  );

  const nextRefillDate = useMemo(() => formatDateThreeMonthsAhead(), []);

  const regularSubtotal = selectedProducts.reduce((s, p) => s + p.price, 0);
  const discountedSubtotal = Math.round(
    regularSubtotal * (1 - REFILL_DISCOUNT_PCT / 100)
  );
  const refillSavings = regularSubtotal - discountedSubtotal;

  const handleToggleAttar = (attarId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(attarId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== attarId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), attarId];
      }
      return [...prev, attarId];
    });
  };

  const handleOptIn = (e: FormEvent) => {
    e.preventDefault();
    if (selectedProducts.length === 0) return;

    const record: SavedRefillEnrollment = {
      mode,
      attarIds: selectedProducts.map((p) => p.id),
      customerName: customerName.trim(),
      nextRefillDate,
      discountCode: REFILL_DISCOUNT_CODE,
      enrolledAt: new Date().toISOString(),
    };

    setSavedEnrollment(record);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleResetOptIn = () => {
    setSavedEnrollment(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(REFILL_DISCOUNT_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const handleAddSelectionToBag = () => {
    if (selectedProducts.length === 0) return;
    onAddAttarsToOrder(selectedProducts);
    setAddedToBag(true);
    window.setTimeout(() => setAddedToBag(false), 1200);
  };

  const activeEnrollment = savedEnrollment;
  const enrolledProducts = useMemo(() => {
    const ids = activeEnrollment?.attarIds ?? selectedIds;
    return ids
      .map((id) => ATTAR_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined);
  }, [activeEnrollment, selectedIds]);

  const whatsAppOptInUrl = useMemo(() => {
    const activeMode = activeEnrollment?.mode ?? mode;
    const modeLabel =
      activeMode === 'subscription'
        ? '3-Month Attar Refill Subscription'
        : '3-Month Automated Attar Refill Reminder';
    const attarList = enrolledProducts
      .map((p) => `- ${p.orderName} (${formatINR(p.price)} before refill discount)`)
      .join('\n');
    const nameLine = (activeEnrollment?.customerName || customerName).trim();
    const parts = [
      `Hello Rooh by Rashmi, I would like to opt in to the ${modeLabel}:`,
      attarList,
      `Next 3-month refill date: ${activeEnrollment?.nextRefillDate ?? nextRefillDate}`,
      `Subscriber-only discount code: ${REFILL_DISCOUNT_CODE} (${REFILL_DISCOUNT_PCT}% off refill orders)`,
    ];
    if (nameLine) {
      parts.push(`Name: ${nameLine}`);
    }
    parts.push('Please confirm my 3-month refill schedule and code eligibility.');
    return buildWhatsAppUrl(parts.join('\n'));
  }, [activeEnrollment, mode, enrolledProducts, customerName, nextRefillDate]);

  return (
    <div
      id="attar-refill"
      aria-labelledby="attar-refill-heading"
      className="mt-8 border border-[#DFD5C5] bg-[#FAF7F2] text-[#181411]"
    >
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left: Program Intro + Cadence Selector + Favorite Attar Picker */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-display text-base italic text-[#87631F]">
                Never Run Out of Your Signature
              </p>
              <h3
                id="attar-refill-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#181411]"
              >
                The 3-Month Attar Refill Program
              </h3>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5B41] tabular-nums">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Extra {REFILL_DISCOUNT_PCT}% off subscriber code</span>
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#4C433B]">
            A 6 ml bottle of concentrated Rooh attar typically lasts around
            three months of regular wear. Opt in for a gentle 90-day WhatsApp
            reminder or scheduled quarterly replenishment and unlock your
            subscriber-only refill code.
          </p>

          {/* Opt-in Mode Toggle */}
          <div
            role="radiogroup"
            aria-label="Choose your 3-month refill option"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'reminder'}
              onClick={() => setMode('reminder')}
              className={`flex items-start gap-3 border p-3.5 text-left transition-colors cursor-pointer ${
                mode === 'reminder'
                  ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                  : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#87631F]'
              }`}
            >
              <Bell
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  mode === 'reminder' ? 'text-[#D4B26A]' : 'text-[#87631F]'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-xs font-semibold">
                  3-Month Automated Reminder
                </span>
                <span
                  className={`mt-0.5 block text-[0.72rem] leading-relaxed ${
                    mode === 'reminder' ? 'text-[#CFC5B4]' : 'text-[#5E5348]'
                  }`}
                >
                  Friendly WhatsApp nudge every 90 days—reorder only when ready.
                </span>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={mode === 'subscription'}
              onClick={() => setMode('subscription')}
              className={`flex items-start gap-3 border p-3.5 text-left transition-colors cursor-pointer ${
                mode === 'subscription'
                  ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                  : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#87631F]'
              }`}
            >
              <RefreshCw
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  mode === 'subscription' ? 'text-[#D4B26A]' : 'text-[#87631F]'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block text-xs font-semibold">
                  3-Month Refill Subscription
                </span>
                <span
                  className={`mt-0.5 block text-[0.72rem] leading-relaxed ${
                    mode === 'subscription' ? 'text-[#CFC5B4]' : 'text-[#5E5348]'
                  }`}
                >
                  Scheduled quarterly delivery of your chosen bottles with priority dispatch.
                </span>
              </div>
            </button>
          </div>

          {/* Select 1–3 Favorite Attars for 3-Month Refill */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-[#87631F]">
                Select Favorite Attars to Refill (up to 3)
              </span>
              <span className="text-[0.72rem] text-[#6A5E52] tabular-nums">
                {selectedProducts.length} selected · Next refill ~{nextRefillDate}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ATTAR_PRODUCTS.map((attar) => {
                const isSelected = selectedIds.includes(attar.id);
                const isFavorited = favoriteIds.includes(attar.id);
                return (
                  <button
                    key={attar.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleAttar(attar.id)}
                    className={`flex flex-col border p-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                        : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#87631F]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[0.65rem] font-semibold truncate ${
                          isSelected ? 'text-[#D4B26A]' : 'text-[#87631F]'
                        }`}
                      >
                        {isFavorited ? 'Favorite' : attar.family}
                      </span>
                      {isSelected && (
                        <Check
                          className="h-3 w-3 shrink-0 text-[#D4B26A]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span className="mt-0.5 truncate font-display text-sm font-semibold">
                      {attar.name.replace(/\s+Attar$/, '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Opt-In Form & Subscriber-Only Discount Code Pass */}
        <div className="border border-[#DFD5C5] bg-white p-5 sm:p-6 lg:col-span-5">
          {activeEnrollment ? (
            <div aria-live="polite" className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#EEE8DD] pb-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5B41]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {activeEnrollment.mode === 'subscription'
                      ? '3-Month Refill Subscription Ready'
                      : '3-Month Refill Reminder Active'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetOptIn}
                  className="text-xs font-medium text-[#7A6F64] underline underline-offset-4 hover:text-[#181411] cursor-pointer"
                >
                  Edit
                </button>
              </div>

              {/* Subscriber-Only Discount Code Vault */}
              <div className="border border-[#CBB894] bg-[#14110F] p-4 text-[#F7F2E8]">
                <span className="block text-[0.68rem] font-semibold tracking-wider text-[#D4B26A]">
                  Subscriber-Only Refill Code · Mention on WhatsApp
                </span>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <code className="font-mono text-lg font-semibold tracking-[0.14em] text-[#F7F2E8]">
                    {activeEnrollment.discountCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#D4B26A]/60 bg-[#1F1A15] px-3 py-1 text-xs font-semibold text-[#D4B26A] transition-colors hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer whitespace-nowrap"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 text-[0.72rem] text-[#CFC5B4] tabular-nums">
                  Saves {REFILL_DISCOUNT_PCT}% on your refill order (est.{' '}
                  {formatINR(discountedSubtotal)} instead of{' '}
                  {formatINR(regularSubtotal)}).
                </p>
              </div>

              {/* Schedule Summary */}
              <dl className="space-y-2 text-xs text-[#4C433B]">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#7A6F64]">Next 3-Month Refill</dt>
                  <dd className="font-semibold text-[#181411] tabular-nums">
                    {activeEnrollment.nextRefillDate}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#7A6F64]">Selected Attars</dt>
                  <dd className="text-right font-medium text-[#181411]">
                    {enrolledProducts.map((p, i) => (
                      <span key={p.id}>
                        {i > 0 && ', '}
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p)}
                          className="underline decoration-[#DFD5C5] underline-offset-2 hover:text-[#87631F] cursor-pointer"
                        >
                          {p.name.replace(/\s+Attar$/, '')}
                        </button>
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              {/* WhatsApp Confirmation + Optional Bag Add */}
              <div className="space-y-2 pt-1">
                <a
                  href={whatsAppOptInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#1E5B41] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#164732]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Confirm Refill &amp; Code on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddSelectionToBag}
                  className="flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-[#181411] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer"
                >
                  {addedToBag ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[#1E5B41]"
                        aria-hidden="true"
                      />
                      <span>Added to Order Bag</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Order Refill Now ({selectedProducts.length} bottle
                        {selectedProducts.length > 1 ? 's' : ''})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleOptIn} className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#87631F]">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <span>Every 90 Days · Starting {nextRefillDate}</span>
              </div>

              <div className="border-y border-[#EEE8DD] py-3 space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between text-[#5E5348]">
                  <span>
                    {selectedProducts.length} bottle
                    {selectedProducts.length > 1 ? 's' : ''} (regular offer)
                  </span>
                  <span>{formatINR(regularSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#1E5B41]">
                  <span>Subscriber refill code ({REFILL_DISCOUNT_PCT}% off)</span>
                  <span className="font-semibold">−{formatINR(refillSavings)}</span>
                </div>
                <div className="flex items-center justify-between pt-1 text-sm font-semibold text-[#181411]">
                  <span>Estimated Refill Total</span>
                  <span>{formatINR(discountedSubtotal)}</span>
                </div>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[#5E5348]">
                  Your Name (optional, personalizes your WhatsApp refill card)
                </span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Meera Kapoor"
                  className="mt-1.5 min-h-[40px] w-full border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                />
              </label>

              <button
                type="submit"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#181411] px-4 py-2.5 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer"
              >
                <Tag className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
                <span>
                  {mode === 'subscription'
                    ? 'Opt In & Unlock 15% Refill Code'
                    : 'Set 3-Month Reminder & Unlock Code'}
                </span>
              </button>

              <p className="text-[0.72rem] leading-relaxed text-[#6A5E52]">
                Opting in reveals your subscriber-only WhatsApp code immediately
                with zero obligation—pause or change bottles any quarter.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
