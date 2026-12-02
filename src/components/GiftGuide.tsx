import { useMemo, useState } from 'react';
import {
  Check,
  Gift,
  Heart,
  MessageCircle,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import {
  PRODUCTS,
  Product,
  ProductReview,
  buildWhatsAppUrl,
  formatINR,
  getProductRatingStats,
} from '../data/catalog';
import { StarRating } from './StarRating';
import { IntensityScale } from './IntensityScale';

type RecipientFilter = 'all' | 'her' | 'him' | 'home';
type BudgetFilter = 'any' | 'under-500' | '500-750';

interface GiftMetadata {
  recipients: Exclude<RecipientFilter, 'all'>[];
  giftNote: string;
  presentation: string;
}

const GIFT_METADATA: Record<string, GiftMetadata> = {
  'rose-oudh': {
    recipients: ['her', 'home'],
    giftNote: 'A timeless showstopper for weddings, anniversaries, and festive hosting.',
    presentation: 'Matte box & thank-you card',
  },
  paradoxe: {
    recipients: ['her'],
    giftNote: 'Presented in a gold lattice bottle—effortless elegance for birthdays.',
    presentation: 'Gift box & thank-you card',
  },
  'musk-veil': {
    recipients: ['her'],
    giftNote: 'Soft, universally loved floral musk for someone who favors quiet luxury.',
    presentation: 'Open gift box & card',
  },
  rajnigandha: {
    recipients: ['her'],
    giftNote: 'Creamy night-blooming tuberose—a cherished gift for mothers and floral lovers.',
    presentation: 'Presentation box & card',
  },
  'white-oudh': {
    recipients: ['him'],
    giftNote: 'Balanced agarwood that transitions smoothly from daily wear to celebrations.',
    presentation: 'Cream gift box & card',
  },
  'tobacco-musk': {
    recipients: ['him'],
    giftNote: 'Nestled in a black satin-lined box—bold, refined warmth for evening wear.',
    presentation: 'Satin-lined gift box',
  },
  atlantic: {
    recipients: ['him'],
    giftNote: 'Crisp ocean-breeze citrus and cedarwood—an easy favorite for everyday wear.',
    presentation: 'Faceted bottle & gift box',
  },
  qahwa: {
    recipients: ['him', 'home'],
    giftNote: 'Spiced roasted coffee and vanilla praline—cozy indulgence for winter gifting.',
    presentation: 'Presentation box & card',
  },
  'car-perfume': {
    recipients: ['him', 'home'],
    giftNote: 'Hand-finished wooden diffuser cap that turns every daily drive into a retreat.',
    presentation: 'Gift-ready glass diffuser',
  },
  'lavender-oil': {
    recipients: ['her', 'home'],
    giftNote: 'Pure distilled lavender for diffusers—thoughtful calm for restful evenings.',
    presentation: 'Boxed amber dropper',
  },
  'rose-water': {
    recipients: ['her', 'home'],
    giftNote: 'Steam-distilled floral mist—a fresh, thoughtful addition to any self-care hamper.',
    presentation: '100 ml botanical mist',
  },
  'rosemary-spray': {
    recipients: ['her', 'home'],
    giftNote: 'Natural herbal scalp mist crafted for mindful daily wellness routines.',
    presentation: '100 ml botanical spray',
  },
};

const RECIPIENT_OPTIONS: { id: RecipientFilter; label: string }[] = [
  { id: 'all', label: 'All Recipients' },
  { id: 'her', label: 'For Her' },
  { id: 'him', label: 'For Him' },
  { id: 'home', label: 'For Home' },
];

const BUDGET_OPTIONS: { id: BudgetFilter; label: string }[] = [
  { id: 'any', label: 'Any Budget' },
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-750', label: '₹500 – ₹750' },
];

interface GiftGuideProps {
  favoriteIds: string[];
  customReviews: Record<string, ProductReview[]>;
  onToggleFavorite: (product: Product) => void;
  onAddToOrder: (product: Product) => void;
  onQuickBuy: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function GiftGuide({
  favoriteIds,
  customReviews,
  onToggleFavorite,
  onAddToOrder,
  onQuickBuy,
  onOpenProduct,
}: GiftGuideProps) {
  const [recipient, setRecipient] = useState<RecipientFilter>('her');
  const [budget, setBudget] = useState<BudgetFilter>('any');
  const [customNote, setCustomNote] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const curatedGifts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const meta = GIFT_METADATA[product.id];
      if (!meta) return false;

      const matchesRecipient =
        recipient === 'all' || meta.recipients.includes(recipient);

      const matchesBudget =
        budget === 'any' ||
        (budget === 'under-500' && product.price <= 500) ||
        (budget === '500-750' && product.price > 500 && product.price <= 750);

      return matchesRecipient && matchesBudget;
    }).slice(0, 6);
  }, [recipient, budget]);

  const handleAdd = (product: Product) => {
    onAddToOrder(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  const buildGiftWhatsAppUrl = (product: Product) => {
    const recipientLabel =
      RECIPIENT_OPTIONS.find((r) => r.id === recipient)?.label ?? 'a gift';
    const parts = [
      `Hello Rooh by Rashmi, I would like to gift:`,
      `1 x ${product.orderName} - ${formatINR(product.price)} (${recipientLabel})`,
    ];
    if (customNote.trim()) {
      parts.push(`Gift note to include: "${customNote.trim()}"`);
    } else {
      parts.push('Please include gift-ready packaging and share delivery details.');
    }
    return buildWhatsAppUrl(parts.join('\n'));
  };

  const conciergeWhatsAppUrl = useMemo(() => {
    const recipientLabel =
      RECIPIENT_OPTIONS.find((r) => r.id === recipient)?.label ?? 'All Recipients';
    const budgetLabel =
      BUDGET_OPTIONS.find((b) => b.id === budget)?.label ?? 'Any Budget';
    const parts = [
      `Hello Rooh by Rashmi, could you help me curate a gift?`,
      `Recipient: ${recipientLabel}`,
      `Budget: ${budgetLabel}`,
    ];
    if (customNote.trim()) {
      parts.push(`Gift note: "${customNote.trim()}"`);
    }
    return buildWhatsAppUrl(parts.join('\n'));
  }, [recipient, budget, customNote]);

  return (
    <section
      id="gift-guide"
      aria-labelledby="gift-guide-heading"
      className="bg-[#F8F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="font-display text-lg italic text-[#87631F]">
              Curated Presentation
            </p>
            <h2
              id="gift-guide-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]"
            >
              The Gift Guide
            </h2>
            <p className="mt-2.5 max-w-xl text-[0.95rem] leading-relaxed text-[#5E5348]">
              Filter by recipient and budget to discover gift-ready fragrances.
              Every attar arrives in a presentation box with a handwritten-style
              thank-you card, and we gladly include your personal note on WhatsApp.
            </p>
          </div>

          {/* Interactive Recipient & Budget Filters */}
          <div className="flex flex-col gap-3.5 lg:col-span-6 lg:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-[#5E5348]">
                Recipient
              </span>
              <div
                role="group"
                aria-label="Filter gifts by recipient"
                className="inline-flex flex-wrap border border-[#DFD5C5] bg-[#F1ECE3] p-1"
              >
                {RECIPIENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={recipient === opt.id}
                    onClick={() => setRecipient(opt.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      recipient === opt.id
                        ? 'bg-[#181411] text-[#F8F5F0]'
                        : 'text-[#5E5348] hover:text-[#181411]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-[#5E5348]">
                Budget
              </span>
              <div
                role="group"
                aria-label="Filter gifts by budget"
                className="inline-flex flex-wrap border border-[#DFD5C5] bg-[#F1ECE3] p-1"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={budget === opt.id}
                    onClick={() => setBudget(opt.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      budget === opt.id
                        ? 'bg-[#181411] text-[#F8F5F0]'
                        : 'text-[#5E5348] hover:text-[#181411]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Curated Gift Grid */}
        {curatedGifts.length === 0 ? (
          <div className="mt-10 border border-[#E5DDD0] bg-white p-10 text-center">
            <p className="font-display text-2xl text-[#181411]">
              No fragrances match that exact filter
            </p>
            <p className="mt-2 text-sm text-[#5E5348]">
              Try broadening your budget or recipient selection to explore more gift-ready options.
            </p>
            <button
              type="button"
              onClick={() => {
                setRecipient('all');
                setBudget('any');
              }}
              className="mt-5 bg-[#181411] px-5 py-2.5 text-xs font-semibold text-[#F8F5F0] hover:bg-[#2F2721] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {curatedGifts.map((product) => {
              const meta = GIFT_METADATA[product.id];
              const isFavorite = favoriteIds.includes(product.id);
              const stats = getProductRatingStats(
                product,
                customReviews[product.id]
              );
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col border border-[#E5DDD0] bg-white transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#CBB894] hover:shadow-[0_12px_32px_rgba(20,17,15,0.06)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1ECE3]">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      aria-label={`View gift details for ${product.name}`}
                      className="h-full w-full cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.alt}
                        width={640}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product)}
                      aria-pressed={isFavorite}
                      aria-label={
                        isFavorite
                          ? `Remove ${product.name} from My Favorites`
                          : `Save ${product.name} to My Favorites`
                      }
                      className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border backdrop-blur-xs transition-colors cursor-pointer ${
                        isFavorite
                          ? 'border-[#8C2D3A] bg-[#8C2D3A] text-white'
                          : 'border-[#E5DDD0] bg-[#F8F5F0]/90 text-[#181411] hover:border-[#8C2D3A] hover:text-[#8C2D3A]'
                      }`}
                    >
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        fill={isFavorite ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center gap-2 text-xs text-[#5E5348]">
                      <span>{product.family}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#87631F] font-medium">
                        {meta.presentation}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-[1.45rem] font-semibold leading-snug text-[#181411]">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left transition-colors hover:text-[#87631F] cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <StarRating
                        rating={stats.rating}
                        reviewCount={stats.reviewCount}
                        size="sm"
                        onClickCount={() => onOpenProduct(product)}
                      />
                      <span className="text-base font-semibold tabular-nums text-[#181411]">
                        {formatINR(product.price)}
                      </span>
                    </div>

                    <div className="mt-3 border-t border-[#EEE8DD] pt-2.5">
                      <IntensityScale intensity={product.intensity} variant="compact" />
                    </div>

                    <p className="mt-3 border-t border-[#EEE8DD] pt-3 text-[0.84rem] leading-relaxed text-[#4C433B]">
                      {meta.giftNote}
                    </p>

                    <div className="mt-auto pt-5 space-y-2">
                      <button
                        type="button"
                        onClick={() => onQuickBuy(product)}
                        aria-label={`Quick Buy ${product.name} — add to order and open checkout drawer`}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 bg-[#181411] px-4 py-2 text-[0.8125rem] font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        <ShoppingBag
                          className="h-3.5 w-3.5 text-[#D4B26A]"
                          aria-hidden="true"
                        />
                        <span>Quick Buy — {formatINR(product.price)}</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-[0.8125rem] font-semibold text-[#181411] transition-colors hover:border-[#181411] hover:bg-[#F1ECE3] cursor-pointer whitespace-nowrap"
                        >
                          {isAdded ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 text-[#87631F]"
                                aria-hidden="true"
                              />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add Gift</span>
                            </>
                          )}
                        </button>

                        <a
                          href={buildGiftWhatsAppUrl(product)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#1E5B41]/35 bg-[#1E5B41]/[0.05] px-3 py-2 text-[0.8125rem] font-semibold text-[#1E5B41] transition-colors hover:border-[#1E5B41] hover:bg-[#1E5B41] hover:text-white whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Personalized Gift Note Bar */}
        <div className="mt-10 flex flex-col gap-4 border border-[#E5DDD0] bg-[#F1ECE3] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <Gift
              className="mt-0.5 h-5 w-5 shrink-0 text-[#87631F]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div>
              <h3 className="font-display text-xl font-semibold text-[#181411]">
                Include a complimentary handwritten-style gift note
              </h3>
              <p className="mt-0.5 text-xs text-[#5E5348]">
                Write your message below—it attaches automatically to any WhatsApp gift order above or a bespoke hamper inquiry.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-[460px] lg:shrink-0">
            <label className="flex-1">
              <span className="sr-only">Optional gift note</span>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g. Wishing you a joyful anniversary..."
                className="min-h-[42px] w-full border border-[#DFD5C5] bg-white px-3.5 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73]"
              />
            </label>
            <a
              href={conciergeWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 bg-[#181411] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
              <span>Ask Gift Concierge</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
