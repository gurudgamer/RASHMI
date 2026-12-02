import { logOrderIntent } from '../lib/orderIntent';
import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND_INSTAGRAM_HANDLE,
  BRAND_INSTAGRAM_URL,
  OrderGiftSettings,
  Product,
  SUBSCRIPTION_PRODUCT_ID,
  buildOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  getGiftWrapOption,
} from '../data/catalog';
import { InstagramIcon } from './InstagramIcon';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: { product: Product; quantity: number }[];
  giftSettings: OrderGiftSettings;
  favorites: Product[];
  recentlyViewed: Product[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onAddToOrder: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (product: Product) => void;
  onClearRecentlyViewed: () => void;
  onOpenGiftWrapModal: () => void;
}

export function OrderDrawer({
  isOpen,
  onClose,
  items,
  giftSettings,
  favorites,
  recentlyViewed,
  onUpdateQuantity,
  onRemoveItem,
  onAddToOrder,
  onSelectProduct,
  onToggleFavorite,
  onClearRecentlyViewed,
  onOpenGiftWrapModal,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [copied, setCopied] = useState(false);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const mrpTotal = items.reduce(
    (sum, item) => sum + item.product.mrp * item.quantity,
    0
  );
  const totalSavings = mrpTotal - subtotal;
  const selectedWrap = getGiftWrapOption(giftSettings.wrapOptionId);
  const giftWrapFee = selectedWrap.price;
  const grandTotal = subtotal + giftWrapFee;
  const hasGiftCustomization =
    giftWrapFee > 0 ||
    Boolean(giftSettings.note.trim()) ||
    Boolean(giftSettings.recipientName.trim()) ||
    Boolean(giftSettings.occasion.trim()) ||
    giftSettings.hidePriceReceipt;
  const orderMessage = buildOrderMessage(
    items,
    customerName,
    deliveryAddress,
    giftSettings
  );
  const whatsAppHref = buildWhatsAppUrl(orderMessage);

  const handleCopySummary = async () => {
    if (items.length === 0) return;
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleQuickAdd = (product: Product) => {
    onAddToOrder(product);
    setQuickAddedId(product.id);
    window.setTimeout(() => {
      setQuickAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const handleRevisitProduct = (product: Product) => {
    onClose();
    onSelectProduct(product);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#14110F]/65 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[430px] flex-col bg-[#F8F5F0] border-l border-[#DFD5C5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5DDD0] px-6 py-5">
          <div>
            <h2
              id="order-drawer-title"
              className="font-display text-2xl font-semibold text-[#181411]"
            >
              Your Order
            </h2>
            <p className="text-xs text-[#5E5348]">
              Confirm delivery &amp; payment directly on WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order drawer"
            className="flex h-10 w-10 items-center justify-center text-[#181411] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <ShoppingBag
                className="h-8 w-8 text-[#B5A796]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="mt-4 font-display text-xl text-[#181411]">
                Your order bag is empty
              </p>
              <p className="mt-1.5 max-w-[240px] text-sm text-[#5E5348]">
                Explore the collection and add an attar or botanical spray to begin.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 bg-[#181411] px-5 py-2.5 text-xs font-semibold text-[#F8F5F0] hover:bg-[#2F2721] transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
              <a
                href={BRAND_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#87631F] transition-colors hover:text-[#181411]"
              >
                <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                <span className="underline decoration-[#87631F]/45 underline-offset-4">
                  Follow {BRAND_INSTAGRAM_HANDLE} on Instagram
                </span>
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5DDD0]">
              {items.map(({ product, quantity }) => {
                const isSubscription = product.id === SUBSCRIPTION_PRODUCT_ID;
                return (
                <li key={product.id} className="flex gap-4 py-4 first:pt-0">
                  <button
                    type="button"
                    onClick={() => handleRevisitProduct(product)}
                    aria-label={`View details for ${product.name}`}
                    className="shrink-0 cursor-pointer"
                  >
                    <img loading="lazy" decoding="async"
                      src={product.image}
                      alt={product.alt}
                      width={72}
                      height={72}
                      referrerPolicy="no-referrer"
                      className="h-[72px] w-[72px] border border-[#E5DDD0] bg-[#F1ECE3] object-cover"
                    />
                  </button>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold leading-snug text-[#181411] truncate">
                          <button
                            type="button"
                            onClick={() => handleRevisitProduct(product)}
                            className="hover:text-[#87631F] transition-colors cursor-pointer text-left truncate max-w-full"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="text-xs text-[#5E5348] tabular-nums">
                          {isSubscription ? (
                            <>
                              <span className="font-medium text-[#87631F]">
                                {product.family}
                              </span>
                              <span> · {formatINR(product.price)}/mo</span>
                            </>
                          ) : (
                            <>
                              {formatINR(product.price)} each
                              {product.volume ? ` · ${product.volume}` : ''}
                            </>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1 text-[#7A6F64] hover:text-[#181411] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#DFD5C5] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#181411] hover:bg-[#F1ECE3] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-[#181411]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#181411] hover:bg-[#F1ECE3] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-[#181411]">
                        {formatINR(product.price * quantity)}
                        {isSubscription ? '/mo' : ''}
                      </span>
                    </div>
                  </div>
                </li>
                );
              })}
            </ul>
          )}

          {/* Gift Wrap & Note Summary Card */}
          {items.length > 0 && (
            <div className="mt-5 border border-[#DFD5C5] bg-[#FAF7F2] p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Gift
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#87631F]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#181411]">
                      {selectedWrap.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E5348] tabular-nums">
                      {giftWrapFee > 0
                        ? `+${formatINR(giftWrapFee)} gift wrapping`
                        : 'Complimentary presentation'}
                      {giftSettings.occasion ? ` · ${giftSettings.occasion}` : ''}
                      {giftSettings.hidePriceReceipt ? ' · Price-free slip' : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenGiftWrapModal}
                  className="shrink-0 text-xs font-semibold text-[#87631F] underline decoration-[#87631F]/50 underline-offset-4 transition-colors hover:text-[#181411] cursor-pointer whitespace-nowrap"
                >
                  {hasGiftCustomization ? 'Edit' : 'Add Wrap & Note'}
                </button>
              </div>

              {(giftSettings.recipientName.trim() || giftSettings.note.trim()) && (
                <div className="mt-2.5 border-t border-[#E8DFD1] pt-2.5 text-xs text-[#4C433B]">
                  {giftSettings.recipientName.trim() && (
                    <p className="font-medium text-[#181411]">
                      For {giftSettings.recipientName.trim()}
                      {giftSettings.senderName.trim()
                        ? ` · From ${giftSettings.senderName.trim()}`
                        : ''}
                    </p>
                  )}
                  {giftSettings.note.trim() && (
                    <p className="mt-1 font-display text-[0.95rem] italic leading-snug text-[#2E2722] line-clamp-2">
                      “{giftSettings.note.trim()}”
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* My Favorites */}
          {favorites.length > 0 && (
            <section
              aria-labelledby="my-favorites-heading"
              className="mt-6 border-t border-[#E5DDD0] pt-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  id="my-favorites-heading"
                  className="font-display text-lg font-semibold text-[#181411]"
                >
                  My Favorites
                </h3>
                <span className="text-xs text-[#7A6F64] tabular-nums">
                  {favorites.length} saved
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[#EEE8DD]">
                {favorites.map((product) => {
                  const isAdded = quickAddedId === `fav-${product.id}`;
                  return (
                    <li
                      key={product.id}
                      className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleRevisitProduct(product)}
                        className="flex flex-1 min-w-0 items-center gap-3 text-left group cursor-pointer"
                        aria-label={`View favorite ${product.name}`}
                      >
                        <img loading="lazy" decoding="async"
                          src={product.image}
                          alt={product.alt}
                          width={48}
                          height={48}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 shrink-0 border border-[#E5DDD0] bg-[#F1ECE3] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-base font-semibold leading-snug text-[#181411] truncate group-hover:text-[#87631F] transition-colors">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#5E5348] tabular-nums truncate">
                            {product.family} · {formatINR(product.price)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onAddToOrder(product);
                          setQuickAddedId(`fav-${product.id}`);
                          window.setTimeout(() => {
                            setQuickAddedId((curr) =>
                              curr === `fav-${product.id}` ? null : curr
                            );
                          }, 900);
                        }}
                        aria-label={`Add ${product.name} to your order`}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 border border-[#DFD5C5] bg-white px-2.5 py-1 text-xs font-semibold text-[#181411] transition-colors hover:border-[#181411] hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap"
                      >
                        {isAdded ? (
                          <>
                            <Check
                              className="h-3 w-3 text-[#1E5B41]"
                              aria-hidden="true"
                            />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(product)}
                        aria-label={`Remove ${product.name} from My Favorites`}
                        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center text-[#8C2D3A] transition-colors hover:bg-[#EFE9DF] cursor-pointer"
                      >
                        <Heart
                          className="h-4 w-4"
                          strokeWidth={1.75}
                          fill="currentColor"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Recently Viewed Fragrances */}
          {recentlyViewed.length > 0 && (
            <section
              aria-labelledby="recently-viewed-heading"
              className="mt-6 border-t border-[#E5DDD0] pt-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  id="recently-viewed-heading"
                  className="font-display text-lg font-semibold text-[#181411]"
                >
                  Recently Viewed
                </h3>
                <button
                  type="button"
                  onClick={onClearRecentlyViewed}
                  className="text-xs font-medium text-[#7A6F64] transition-colors hover:text-[#181411] cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <ul className="mt-3 divide-y divide-[#EEE8DD]">
                {recentlyViewed.map((product) => {
                  const isAdded = quickAddedId === product.id;
                  return (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleRevisitProduct(product)}
                        className="flex flex-1 min-w-0 items-center gap-3 text-left group cursor-pointer"
                        aria-label={`Revisit ${product.name} details`}
                      >
                        <img loading="lazy" decoding="async"
                          src={product.image}
                          alt={product.alt}
                          width={48}
                          height={48}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 shrink-0 border border-[#E5DDD0] bg-[#F1ECE3] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-base font-semibold leading-snug text-[#181411] truncate group-hover:text-[#87631F] transition-colors">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#5E5348] tabular-nums truncate">
                            {product.family} · {formatINR(product.price)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        aria-label={`Add ${product.name} to your order`}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 border border-[#DFD5C5] bg-white px-2.5 py-1 text-xs font-semibold text-[#181411] transition-colors hover:border-[#181411] hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap"
                      >
                        {isAdded ? (
                          <>
                            <Check
                              className="h-3 w-3 text-[#1E5B41]"
                              aria-hidden="true"
                            />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E5DDD0] bg-[#F3EFE7] px-6 py-5 space-y-4">
            <div className="space-y-1.5 tabular-nums">
              <div className="flex items-center justify-between text-xs text-[#5E5348]">
                <span>Introductory savings (50% off)</span>
                <span className="font-medium text-[#1E5B41]">
                  −{formatINR(totalSavings)}
                </span>
              </div>
              {giftWrapFee > 0 && (
                <div className="flex items-center justify-between text-xs text-[#5E5348]">
                  <span className="truncate pr-2">
                    Gift wrap ({selectedWrap.name})
                  </span>
                  <span className="font-medium text-[#181411] whitespace-nowrap">
                    +{formatINR(giftWrapFee)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-base font-semibold text-[#181411]">
                <span>Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block">
                <span className="sr-only">Your name</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full border border-[#DFD5C5] bg-white px-3.5 py-2.5 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                />
              </label>

              <label className="block">
                <span className="sr-only">Delivery address and pincode</span>
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery address & pincode (optional)"
                  autoComplete="street-address"
                  className="w-full resize-none border border-[#DFD5C5] bg-white px-3.5 py-2.5 text-sm text-[#181411] placeholder:text-[#8A7F73]"
                />
              </label>
            </div>

            <div className="space-y-2">
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => logOrderIntent(items)}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#1E5B41] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#164732]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Order on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-[#DFD5C5] bg-white px-4 py-2 text-xs font-medium text-[#4C433B] transition-colors hover:border-[#181411] hover:text-[#181411] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1E5B41]" aria-hidden="true" />
                    <span>Order Summary Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Order Summary</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5 text-center text-xs text-[#5E5348]">
              <p>Opens WhatsApp with your curated order ready to send.</p>
              <a
                href={BRAND_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#87631F] transition-colors hover:text-[#181411]"
              >
                <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                <span className="underline decoration-[#87631F]/45 underline-offset-4">
                  Follow {BRAND_INSTAGRAM_HANDLE} on Instagram
                </span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
