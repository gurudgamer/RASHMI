import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, Heart, MessageCircle, Minus, Plus, Star, X } from 'lucide-react';
import {
  Product,
  ProductReview,
  buildSingleProductWhatsAppUrl,
  formatINR,
  getProductRatingStats,
} from '../data/catalog';
import { StarRating } from './StarRating';
import { IntensityScale } from './IntensityScale';
import { InteractiveNotesText } from './InteractiveNotesText';
import { FragranceLifecycleTimer } from './FragranceLifecycleTimer';
import { FragranceMoodBoard } from './FragranceMoodBoard';
import { PriceHistorySparkline } from './PriceHistorySparkline';
import { ProductPairingSection } from './ProductPairingSection';

interface ProductModalProps {
  product: Product | null;
  addedReviews?: ProductReview[];
  isFavorite?: boolean;
  onToggleFavorite: (product: Product) => void;
  onClose: () => void;
  onAddToOrder: (product: Product, quantity: number) => void;
  onAddPairToOrder?: (
    primary: Product,
    primaryQty: number,
    partner: Product
  ) => void;
  onSelectProduct?: (product: Product) => void;
  onAddReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  onOpenRefillProgram?: (product: Product) => void;
}

export function ProductModal({
  product,
  addedReviews = [],
  isFavorite = false,
  onToggleFavorite,
  onClose,
  onAddToOrder,
  onAddPairToOrder,
  onSelectProduct,
  onAddReview,
  onOpenRefillProgram,
}: ProductModalProps) {
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setAdded(false);
    setShowReviewForm(false);
    setReviewRating(5);
    setReviewAuthor('');
    setReviewLocation('');
    setReviewComment('');
    setReviewSubmitted(false);
    if (modalContainerRef.current) {
      modalContainerRef.current.scrollTop = 0;
    }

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
  }, [product, onClose]);

  if (!product) return null;

  const { rating, reviewCount, allReviews } = getProductRatingStats(
    product,
    addedReviews
  );

  const handleAdd = () => {
    onAddToOrder(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1100);
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    const author = reviewAuthor.trim();
    const comment = reviewComment.trim();
    if (!author || !comment) return;

    onAddReview(product.id, {
      author,
      location: reviewLocation.trim() || 'India',
      rating: reviewRating,
      comment,
    });

    setReviewAuthor('');
    setReviewLocation('');
    setReviewComment('');
    setReviewRating(5);
    setShowReviewForm(false);
    setReviewSubmitted(true);
    window.setTimeout(() => setReviewSubmitted(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#14110F]/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={modalContainerRef}
        className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#F8F5F0] border border-[#DFD5C5] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close fragrance details"
          className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center bg-[#F8F5F0]/90 text-[#181411] border border-[#E5DDD0] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Contiguous Purchase Module */}
        <div className="grid md:grid-cols-2">
          <div className="aspect-square bg-[#F1ECE3] md:aspect-auto md:h-full">
            <img loading="lazy" decoding="async"
              src={product.image}
              alt={product.alt}
              width={640}
              height={640}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 pr-10">
              <div className="flex items-center gap-2 text-xs text-[#5E5348]">
                <span>{product.family}</span>
                {product.volume && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{product.volume}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>In Stock</span>
              </div>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3">
              <h2
                id="product-modal-title"
                className="font-display text-3xl font-semibold leading-tight text-[#181411]"
              >
                {product.name}
              </h2>

              <button
                type="button"
                onClick={() => onToggleFavorite(product)}
                aria-pressed={isFavorite}
                aria-label={
                  isFavorite
                    ? `Remove ${product.name} from My Favorites`
                    : `Save ${product.name} to My Favorites`
                }
                className={`mt-0.5 inline-flex h-10 shrink-0 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isFavorite
                    ? 'border-[#8C2D3A] bg-[#8C2D3A] text-white'
                    : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#8C2D3A] hover:text-[#8C2D3A]'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  fill={isFavorite ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="mt-2">
              <StarRating rating={rating} reviewCount={reviewCount} size="md" />
            </div>

            <div className="mt-3 flex items-baseline gap-3 tabular-nums">
              <span className="text-xl font-semibold text-[#181411]">
                {formatINR(product.price)}
              </span>
              <span className="text-sm text-[#7A6F64] line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="text-xs font-semibold text-[#1E5B41]">
                Save {formatINR(product.mrp - product.price)}
              </span>
            </div>

            <PriceHistorySparkline product={product} />

            <p className="mt-4 text-[0.9375rem] leading-relaxed text-[#423A33]">
              {product.description}
            </p>

            <div className="mt-4 border-t border-[#E5DDD0] pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-sans text-xs font-semibold tracking-wider text-[#87631F]">
                  Olfactory Notes
                </h3>
                <a
                  href="#product-lifecycle-timer"
                  className="text-[0.7rem] font-semibold text-[#87631F] underline decoration-[#87631F]/50 underline-offset-2 transition-colors hover:text-[#181411]"
                >
                  10-hour evolution ↓
                </a>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#181411]">
                <InteractiveNotesText text={product.notes} />
              </p>
            </div>

            <div className="mt-4 border-t border-[#E5DDD0] pt-4">
              <IntensityScale intensity={product.intensity} variant="detailed" />
            </div>

            {product.category === 'attar' && (
              <div className="mt-4 border-t border-[#E5DDD0] pt-4 text-xs leading-relaxed text-[#5E5348] space-y-1.5">
                <p>
                  Non-alcoholic concentrated perfume oil · 8 to 10 hour skin wear ·
                  Arrives in a gift-ready presentation box
                </p>
                {onOpenRefillProgram && (
                  <button
                    type="button"
                    onClick={() => onOpenRefillProgram(product)}
                    className="font-semibold text-[#87631F] underline decoration-[#87631F]/50 underline-offset-4 transition-colors hover:text-[#181411] cursor-pointer"
                  >
                    Set a 3-month refill reminder &amp; unlock 15% off →
                  </button>
                )}
              </div>
            )}

            <div className="mt-auto pt-6 space-y-3">
              <div className="flex items-center justify-between border border-[#E5DDD0] bg-white px-3 py-2">
                <span className="text-xs font-medium text-[#5E5348]">Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center border border-[#E5DDD0] text-[#181411] hover:bg-[#F1ECE3] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums text-[#181411]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center border border-[#E5DDD0] text-[#181411] hover:bg-[#F1ECE3] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#181411] px-5 py-3 text-sm font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer tabular-nums"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4 text-[#D4B26A]" aria-hidden="true" />
                    <span>Added to Order Bag</span>
                  </>
                ) : (
                  <span>
                    Add to Order — {formatINR(product.price * quantity)}
                  </span>
                )}
              </button>

              <a
                href={buildSingleProductWhatsAppUrl(product, quantity)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#1E5B41] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164732]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Order Directly on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Dynamic Complementary Attar Pairing ("Pairs well with") */}
        <ProductPairingSection
          product={product}
          currentQuantity={quantity}
          onAddPartnerOnly={(partner) => onAddToOrder(partner, 1)}
          onAddBothToOrder={(primary, primaryQty, partner) => {
            if (onAddPairToOrder) {
              onAddPairToOrder(primary, primaryQty, partner);
            } else {
              onAddToOrder(primary, primaryQty);
              onAddToOrder(partner, 1);
            }
          }}
          onInspectPartner={onSelectProduct}
        />

        {/* 10-Hour Fragrance Lifecycle Timer */}
        <FragranceLifecycleTimer product={product} />

        {/* Visual Mood Board */}
        <FragranceMoodBoard product={product} />

        {/* Customer Testimonials & Review Submission */}
        <div className="border-t border-[#E5DDD0] bg-[#F3EFE7] px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#181411]">
                Customer Reviews
              </h3>
              <p className="mt-0.5 text-xs text-[#5E5348] tabular-nums">
                {rating.toFixed(1)} average from {reviewCount} verified impressions
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowReviewForm((open) => !open)}
              className="border border-[#181411] bg-white px-4 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap"
            >
              {showReviewForm ? 'Cancel' : 'Write a Review'}
            </button>
          </div>

          {reviewSubmitted && (
            <p className="mt-4 text-xs font-medium text-[#1E5B41]">
              Thank you—your review has been added to {product.name}.
            </p>
          )}

          {showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-5 border border-[#DFD5C5] bg-white p-5 space-y-4"
            >
              <div>
                <span className="block text-xs font-semibold text-[#181411]">
                  Your Rating
                </span>
                <div
                  className="mt-2 inline-flex items-center gap-1"
                  role="radiogroup"
                  aria-label="Select star rating"
                >
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setReviewRating(starValue)}
                      aria-label={`Rate ${starValue} out of 5 stars`}
                      aria-pressed={reviewRating === starValue}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 transition-colors ${
                          starValue <= reviewRating
                            ? 'text-[#A87D28]'
                            : 'text-[#DDD3C3]'
                        }`}
                        fill={starValue <= reviewRating ? '#A87D28' : 'none'}
                        strokeWidth={1.6}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-medium text-[#5E5348] tabular-nums">
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="block text-xs font-medium text-[#5E5348]">
                    Your Name
                  </span>
                  <input
                    type="text"
                    required
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="e.g. Aarav Verma"
                    className="mt-1 w-full border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#5E5348]">
                    City (optional)
                  </span>
                  <input
                    type="text"
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="e.g. New Delhi"
                    className="mt-1 w-full border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[#5E5348]">
                  Your Experience
                </span>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the notes wore on your skin, longevity, or gifting experience..."
                  className="mt-1 w-full resize-none border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                />
              </label>

              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center justify-center bg-[#181411] px-5 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer"
              >
                Post Review
              </button>
            </form>
          )}

          <ul className="mt-5 divide-y divide-[#E5DDD0] border-t border-[#E5DDD0]">
            {allReviews.map((review) => (
              <li key={review.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StarRating rating={review.rating} size="sm" />
                  <span className="text-xs text-[#7A6F64]">{review.date}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#2E2722]">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#5E5348]">
                  {review.author} · {review.location}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
