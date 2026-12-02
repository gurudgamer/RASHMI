import { useEffect, useState } from 'react';
import { Check, Gift, ShoppingBag, X } from 'lucide-react';
import {
  GIFT_WRAP_OPTIONS,
  GiftWrapOptionId,
  OrderGiftSettings,
  Product,
  formatINR,
  getGiftWrapOption,
} from '../data/catalog';

interface GiftWrapModalProps {
  isOpen: boolean;
  mode: 'added' | 'edit';
  addedItems: { product: Product; quantity: number }[];
  totalBagCount: number;
  initialSettings: OrderGiftSettings;
  onSave: (settings: OrderGiftSettings, openOrderDrawer: boolean) => void;
  onClose: () => void;
}

const MAX_NOTE_LENGTH = 220;

const OCCASION_PRESETS: { label: string; template: string }[] = [
  {
    label: 'Birthday',
    template:
      'Wishing you a year filled with warmth, calm evenings, and timeless fragrance. Happy Birthday.',
  },
  {
    label: 'Anniversary',
    template:
      'To every memory we have shared and all the quiet moments still ahead. Happy Anniversary.',
  },
  {
    label: 'Festive',
    template:
      'May this season bring light, peace, and lingering fragrance to your home. Warm festive wishes.',
  },
  {
    label: 'Wedding',
    template:
      'Heartfelt blessings as you begin this beautiful chapter together. Wishing you joy always.',
  },
  {
    label: 'Thank You',
    template:
      'A small token of deep gratitude for your kindness and grace. Thank you truly.',
  },
];

function WrapVisualSwatch({ id }: { id: GiftWrapOptionId }) {
  if (id === 'signature-box') {
    return (
      <div
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#2F2721] bg-[#14110F]"
      >
        <svg viewBox="0 0 36 36" className="h-8 w-8">
          <rect
            x="4"
            y="8"
            width="28"
            height="20"
            fill="#1D1815"
            stroke="#D4B26A"
            strokeWidth="1.25"
          />
          <line x1="4" y1="15" x2="32" y2="15" stroke="#D4B26A" strokeWidth="1" />
          <rect x="14" y="12.5" width="8" height="5" fill="#14110F" stroke="#D4B26A" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  if (id === 'festive-ribbon') {
    return (
      <div
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#D8CCB8] bg-[#FAF7F2]"
      >
        <svg viewBox="0 0 36 36" className="h-8 w-8">
          <rect
            x="5"
            y="7"
            width="26"
            height="22"
            fill="#F4EFE6"
            stroke="#C2A05A"
            strokeWidth="1.2"
          />
          <line x1="18" y1="7" x2="18" y2="29" stroke="#C2A05A" strokeWidth="2.4" />
          <line x1="5" y1="18" x2="31" y2="18" stroke="#C2A05A" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="3" fill="#87631F" />
        </svg>
      </div>
    );
  }

  if (id === 'silk-potli') {
    return (
      <div
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#1E5B41] bg-[#174632]"
      >
        <svg viewBox="0 0 36 36" className="h-8 w-8">
          <path
            d="M12 12 C8 16, 7 26, 12 29 L24 29 C29 26, 28 16, 24 12 Z"
            fill="#1E5B41"
            stroke="#D4B26A"
            strokeWidth="1.2"
          />
          <path d="M13 7 L15 12 L21 12 L23 7" fill="none" stroke="#D4B26A" strokeWidth="1.2" />
          <line x1="10" y1="12.5" x2="26" y2="12.5" stroke="#E7CFA0" strokeWidth="1.6" />
          <circle cx="18" cy="21" r="2.2" fill="none" stroke="#D4B26A" strokeWidth="1.1" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#87631F] bg-[#211A16]"
    >
      <svg viewBox="0 0 36 36" className="h-8 w-8">
        <rect
          x="4"
          y="7"
          width="28"
          height="22"
          fill="#14110F"
          stroke="#D4B26A"
          strokeWidth="1.3"
        />
        <rect
          x="7"
          y="10"
          width="22"
          height="16"
          fill="none"
          stroke="#87631F"
          strokeWidth="0.9"
          strokeDasharray="2 1.5"
        />
        <path
          d="M18 14 C20 14, 21.5 16, 18 22 C14.5 16, 16 14, 18 14 Z"
          fill="#9E3B49"
        />
        <path
          d="M14 16 C16 15, 17.5 17.5, 18 22 C13.5 19.5, 12.5 17, 14 16 Z"
          fill="#B6505E"
          opacity="0.85"
        />
        <path
          d="M22 16 C20 15, 18.5 17.5, 18 22 C22.5 19.5, 23.5 17, 22 16 Z"
          fill="#B6505E"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

export function GiftWrapModal({
  isOpen,
  mode,
  addedItems,
  totalBagCount,
  initialSettings,
  onSave,
  onClose,
}: GiftWrapModalProps) {
  const [draft, setDraft] = useState<OrderGiftSettings>(initialSettings);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialSettings);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, initialSettings, onClose]);

  if (!isOpen) return null;

  const selectedWrap = getGiftWrapOption(draft.wrapOptionId);
  const primaryAdded = addedItems[0];
  const addedCount = addedItems.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleSelectOccasion = (label: string, template: string) => {
    setDraft((prev) => {
      const isSame = prev.occasion === label;
      const isExistingTemplate = OCCASION_PRESETS.some(
        (preset) => preset.template === prev.note.trim()
      );
      if (isSame) {
        return {
          ...prev,
          occasion: '',
          note: isExistingTemplate ? '' : prev.note,
        };
      }
      return {
        ...prev,
        occasion: label,
        note: !prev.note.trim() || isExistingTemplate ? template : prev.note,
      };
    });
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-wrap-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#14110F]/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden border border-[#DFD5C5] bg-[#F8F5F0] shadow-2xl">
        {/* Top confirmation / header bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DDD0] bg-[#14110F] px-5 py-4 text-[#F7F2E8] sm:px-7 sm:py-5">
          <div className="min-w-0">
            {mode === 'added' && primaryAdded ? (
              <div className="flex items-center gap-2 text-xs text-[#D4B26A]">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {addedItems.length === 1
                    ? `Added ${addedCount > 1 ? `${addedCount} × ` : ''}${primaryAdded.product.name} to your order`
                    : `Added ${addedItems.length} fragrances (${addedCount} items) to your order`}
                </span>
                <span aria-hidden="true" className="text-[#6F655A]">
                  ·
                </span>
                <span className="tabular-nums text-[#C9BFA9] whitespace-nowrap">
                  {totalBagCount} {totalBagCount === 1 ? 'item' : 'items'} in bag
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#D4B26A]">
                Complimentary card · Bespoke luxury wrapping
              </p>
            )}

            <h2
              id="gift-wrap-modal-title"
              className="mt-1 font-display text-2xl font-semibold leading-tight text-[#F7F2E8] sm:text-[1.75rem]"
            >
              Gift Wrap &amp; Personal Note
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gift wrap and note modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2F2721] bg-[#1D1815] text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Compact added item strip when triggered from Add to Order */}
          {mode === 'added' && primaryAdded && (
            <div className="mb-6 flex items-center gap-3.5 border border-[#E5DDD0] bg-[#F1ECE3] p-3">
              <img loading="lazy" decoding="async"
                src={primaryAdded.product.image}
                alt={primaryAdded.product.alt}
                width={52}
                height={52}
                referrerPolicy="no-referrer"
                className="h-[52px] w-[52px] shrink-0 border border-[#DFD5C5] bg-white object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold leading-snug text-[#181411] truncate">
                  {addedItems.length === 1
                    ? primaryAdded.product.name
                    : `${primaryAdded.product.name} + ${addedItems.length - 1} more`}
                </p>
                <p className="text-xs text-[#5E5348] tabular-nums">
                  {addedItems.length === 1
                    ? `${primaryAdded.product.family} · ${formatINR(primaryAdded.product.price)}${
                        primaryAdded.quantity > 1
                          ? ` × ${primaryAdded.quantity}`
                          : ''
                      }`
                    : `${addedCount} items added · Ready for gift presentation`}
                </p>
              </div>
              <span className="hidden text-xs font-medium text-[#87631F] sm:inline whitespace-nowrap">
                Applied to full order
              </span>
            </div>
          )}

          {/* Step 1: Wrapping selection */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-[#181411]">
                01. Choose Gift Presentation
              </h3>
              <span className="text-xs text-[#5E5348] tabular-nums">
                Selected:{' '}
                <strong className="font-semibold text-[#181411]">
                  {selectedWrap.price > 0
                    ? `+${formatINR(selectedWrap.price)}`
                    : 'Complimentary'}
                </strong>
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Gift wrapping options"
              className="mt-3.5 grid gap-3 sm:grid-cols-2"
            >
              {GIFT_WRAP_OPTIONS.map((option) => {
                const isSelected = draft.wrapOptionId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, wrapOptionId: option.id }))
                    }
                    className={`flex items-start gap-3.5 border p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#181411] bg-white shadow-[0_6px_18px_rgba(24,20,17,0.06)]'
                        : 'border-[#DFD5C5] bg-[#FAF7F2] hover:border-[#87631F]'
                    }`}
                  >
                    <WrapVisualSwatch id={option.id} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-[1.05rem] font-semibold leading-snug text-[#181411]">
                          {option.name}
                        </span>
                        <span
                          className={`shrink-0 text-xs font-semibold tabular-nums ${
                            option.price === 0
                              ? 'text-[#1E5B41]'
                              : 'text-[#87631F]'
                          }`}
                        >
                          {option.price === 0
                            ? 'Free'
                            : `+${formatINR(option.price)}`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[0.72rem] font-medium text-[#7A6F64]">
                        {option.subtitle}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4C433B]">
                        {option.details}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Custom Note + Live Stationery Card Preview */}
          <div className="mt-7 border-t border-[#E5DDD0] pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-[#181411]">
                02. Add a Personal Note
              </h3>
              <span className="text-xs text-[#5E5348]">
                Hand-inscribed on our cream cotton gift card (optional)
              </span>
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-12">
              {/* Inputs column */}
              <div className="space-y-4 lg:col-span-7">
                {/* Occasion prompt buttons */}
                <div>
                  <span className="block text-xs font-medium text-[#5E5348]">
                    Occasion inspiration
                  </span>
                  <div
                    role="group"
                    aria-label="Occasion message presets"
                    className="mt-2 flex flex-wrap gap-1.5"
                  >
                    {OCCASION_PRESETS.map((preset) => {
                      const active = draft.occasion === preset.label;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            handleSelectOccasion(preset.label, preset.template)
                          }
                          className={`min-h-[34px] border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                              : 'border-[#DFD5C5] bg-white text-[#4C433B] hover:border-[#87631F] hover:text-[#181411]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* To & From */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="block text-xs font-medium text-[#4C433B]">
                      To (Recipient)
                    </span>
                    <input
                      type="text"
                      value={draft.recipientName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          recipientName: e.target.value,
                        }))
                      }
                      placeholder="e.g., Meera"
                      maxLength={50}
                      className="mt-1 w-full border border-[#DFD5C5] bg-white px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73] focus:border-[#87631F] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-medium text-[#4C433B]">
                      From (Your name)
                    </span>
                    <input
                      type="text"
                      value={draft.senderName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          senderName: e.target.value,
                        }))
                      }
                      placeholder="e.g., Aarav"
                      maxLength={50}
                      className="mt-1 w-full border border-[#DFD5C5] bg-white px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73] focus:border-[#87631F] focus:outline-none"
                    />
                  </label>
                </div>

                {/* Custom message */}
                <label className="block">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#4C433B]">
                      Your gift message
                    </span>
                    <span className="text-xs text-[#7A6F64] tabular-nums">
                      {draft.note.length} / {MAX_NOTE_LENGTH}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={draft.note}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        note: e.target.value.slice(0, MAX_NOTE_LENGTH),
                      }))
                    }
                    placeholder="Write a personal note to be tucked inside the box..."
                    className="mt-1 w-full resize-none border border-[#DFD5C5] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#181411] placeholder:text-[#8A7F73] focus:border-[#87631F] focus:outline-none"
                  />
                </label>

                {/* Hide price receipt option */}
                <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
                  <input
                    type="checkbox"
                    checked={draft.hidePriceReceipt}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hidePriceReceipt: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 accent-[#181411] cursor-pointer"
                  />
                  <span className="text-xs leading-relaxed text-[#4C433B]">
                    Send as a surprise gift — omit prices from the packing slip
                    (we will confirm billing privately with you on WhatsApp).
                  </span>
                </label>
              </div>

              {/* Live Gift Card Preview */}
              <div className="lg:col-span-5 flex flex-col">
                <span className="block text-xs font-medium text-[#5E5348]">
                  Live gift card preview
                </span>
                <div className="mt-2 flex flex-1 flex-col justify-between border border-[#D8CBB4] bg-[#FAF7F2] p-2">
                  <div className="flex flex-1 flex-col justify-between border border-[#E5DDD0] bg-[#FFFDFA] p-4 sm:p-5">
                    <div className="text-center">
                      <p className="font-display text-xs tracking-[0.18em] text-[#87631F]">
                        ROOH BY RASHMI
                      </p>
                      <div
                        className="mx-auto mt-2 h-px w-10 bg-[#D4B26A]"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="my-4 space-y-2.5 text-center">
                      {(draft.recipientName.trim() || draft.occasion) && (
                        <p className="text-xs text-[#7A6F64]">
                          {draft.recipientName.trim()
                            ? `Dear ${draft.recipientName.trim()},`
                            : draft.occasion}
                        </p>
                      )}
                      <p className="font-display text-[1.08rem] italic leading-relaxed text-[#181411] break-words">
                        {draft.note.trim()
                          ? `“${draft.note.trim()}”`
                          : '“May this fragrance linger through every quiet and joyful moment.”'}
                      </p>
                      {draft.senderName.trim() && (
                        <p className="pt-1 text-xs font-medium text-[#5E5348]">
                          — {draft.senderName.trim()}
                        </p>
                      )}
                    </div>

                    <div className="border-t border-[#EEE8DD] pt-2.5 text-center text-[0.7rem] text-[#7A6F64]">
                      <span>{selectedWrap.name}</span>
                      {draft.hidePriceReceipt && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Price-free slip</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky modal footer actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[#E5DDD0] bg-[#F3EFE7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center px-3 py-2 text-xs font-semibold text-[#5E5348] transition-colors hover:text-[#181411] cursor-pointer whitespace-nowrap shrink-0"
          >
            {mode === 'added' ? 'Skip for Now' : 'Cancel'}
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {mode === 'added' && (
              <button
                type="button"
                onClick={() => onSave(draft, false)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 border border-[#181411] bg-white px-4 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save &amp; Continue Shopping</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSave(draft, true)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#181411] px-5 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
              <span>
                {mode === 'added' ? 'Save & View Order' : 'Save Gift Options'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
