import { useState, type MouseEvent } from 'react';
import {
  Check,
  ChevronDown,
  Heart,
  MessageCircle,
  Plus,
  ShoppingBag,
} from 'lucide-react';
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

interface ProductCardProps {
  product: Product;
  addedReviews?: ProductReview[];
  isFavorite?: boolean;
  onToggleFavorite: (product: Product) => void;
  onAddToOrder: (product: Product) => void;
  onQuickBuy: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
}

/** Plain left-click opens the modal in-page; middle/ctrl/cmd-click and crawlers use the real URL. */
function handleDetailClick(
  event: MouseEvent<HTMLAnchorElement>,
  open: () => void
) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  open();
}

export function ProductCard({
  product,
  addedReviews = [],
  isFavorite = false,
  onToggleFavorite,
  onAddToOrder,
  onQuickBuy,
  onOpenDetail,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAdd = () => {
    onAddToOrder(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1000);
  };

  const savingsPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const { rating, reviewCount, allReviews } = getProductRatingStats(
    product,
    addedReviews
  );
  const featuredReview = allReviews[0];

  return (
    <article
      id={product.id}
      className="group flex flex-col bg-white border border-[#E5DDD0] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#CBB894] hover:shadow-[0_12px_32px_rgba(20,17,15,0.06)]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#F1ECE3]">
        <a
          href={`/product/${product.id}`}
          onClick={(e) => handleDetailClick(e, () => onOpenDetail(product))}
          className="block h-full w-full text-left cursor-pointer focus-visible:outline-offset-[-2px]"
          aria-label={`View full details and reviews for ${product.name}`}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.alt}
              width={640}
              height={640}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#14110F] p-6 text-center text-[#D4B26A]">
              <span className="font-display text-3xl font-semibold tracking-widest">
                ROOH
              </span>
              <span className="mt-2 text-xs tracking-wide text-[#C9BFA9]">
                {product.name}
              </span>
            </div>
          )}
        </a>

        <button
          type="button"
          onClick={() => onToggleFavorite(product)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from My Favorites`
              : `Save ${product.name} to My Favorites`
          }
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border backdrop-blur-xs transition-[background-color,border-color,color,transform] duration-150 active:scale-95 cursor-pointer ${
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
          {product.volume && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.volume}</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-[1.5rem] font-semibold leading-snug text-[#181411]">
          <a
            href={`/product/${product.id}`}
            onClick={(e) => handleDetailClick(e, () => onOpenDetail(product))}
            className="text-left transition-colors hover:text-[#87631F] cursor-pointer"
          >
            {product.name}
          </a>
        </h3>

        {/* Star Rating & Review Count */}
        <div className="mt-1.5">
          <StarRating
            rating={rating}
            reviewCount={reviewCount}
            size="sm"
            onClickCount={() => onOpenDetail(product)}
          />
        </div>

        <div className="mt-2.5 flex items-baseline gap-2.5 tabular-nums">
          <span className="text-[1.0625rem] font-semibold text-[#181411]">
            {formatINR(product.price)}
          </span>
          <span className="text-sm text-[#7A6F64] line-through">
            {formatINR(product.mrp)}
          </span>
          <span className="text-xs font-medium text-[#1E5B41]">
            {savingsPct}% off
          </span>
        </div>

        {/* Fragrance Intensity Scale */}
        <div className="mt-3 border-t border-[#EEE8DD] pt-2.5">
          <IntensityScale intensity={product.intensity} variant="compact" />
        </div>

        {/* Customer Testimonial Social Proof */}
        {featuredReview && (
          <figure className="mt-3.5 border-t border-[#EEE8DD] pt-3">
            <blockquote className="text-[0.8125rem] italic leading-relaxed text-[#4C433B] line-clamp-2">
              &ldquo;{featuredReview.comment}&rdquo;
            </blockquote>
            <figcaption className="mt-1.5 flex items-center justify-between gap-2 text-[0.75rem] text-[#7A6F64]">
              <span className="truncate">
                — {featuredReview.author}, {featuredReview.location}
              </span>
              <button
                type="button"
                onClick={() => onOpenDetail(product)}
                className="shrink-0 font-medium text-[#87631F] hover:text-[#181411] transition-colors cursor-pointer"
              >
                All reviews
              </button>
            </figcaption>
          </figure>
        )}

        <details className="group/notes mt-3.5 border-t border-[#EEE8DD] pt-3 text-[0.875rem] text-[#5E5348]">
          <summary className="flex list-none items-center justify-between cursor-pointer select-none text-[0.8125rem] font-medium text-[#87631F] hover:text-[#181411] transition-colors">
            <span>Notes and details</span>
            <ChevronDown
              className="h-4 w-4 transition-transform duration-200 group-open/notes:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-2.5 space-y-1.5 text-[0.84rem] leading-relaxed text-[#4C433B]">
            <p>
              <strong className="font-semibold text-[#181411]">Notes:</strong>{' '}
              <InteractiveNotesText text={product.notes} />
            </p>
            <p>{product.description}</p>
          </div>
        </details>

        <div className="mt-auto pt-5 space-y-2">
          <button
            type="button"
            onClick={() => onQuickBuy(product)}
            aria-label={`Quick Buy ${product.name} — add to order and open checkout drawer`}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 bg-[#181411] px-4 py-2 text-[0.8125rem] font-semibold text-[#F8F5F0] transition-colors duration-150 hover:bg-[#2F2721] cursor-pointer whitespace-nowrap tabular-nums"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
            <span>Quick Buy — {formatINR(product.price)}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-[0.8125rem] font-semibold text-[#181411] transition-colors duration-150 hover:border-[#181411] hover:bg-[#F1ECE3] cursor-pointer whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#87631F]" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add to order</span>
                </>
              )}
            </button>

            <a
              href={buildSingleProductWhatsAppUrl(product)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Order ${product.name} directly on WhatsApp`}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#1E5B41]/35 bg-[#1E5B41]/[0.05] px-3 py-2 text-[0.8125rem] font-semibold text-[#1E5B41] transition-colors duration-150 hover:border-[#1E5B41] hover:bg-[#1E5B41] hover:text-white whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
