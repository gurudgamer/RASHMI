import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import {
  BRAND_INSTAGRAM_HANDLE,
  BRAND_INSTAGRAM_URL,
  BRAND_PHONE_DISPLAY,
  BRAND_PHONE_RAW,
  BRAND_TAGLINE,
  DEFAULT_GIFT_SETTINGS,
  FAQS,
  FragranceIntensity,
  OrderGiftSettings,
  PRODUCTS,
  Product,
  ProductCategory,
  ProductReview,
  SUBSCRIPTION_PRODUCT_ID,
  SubscriptionPreference,
  buildWhatsAppUrl,
  createSubscriptionProduct,
} from './data/catalog';
import { SCENT_CALENDAR_MONTHS } from './data/scentCalendar';
import { ProductCard } from './components/ProductCard';
import { FragranceSubscription } from './components/FragranceSubscription';
import { AttarRefillProgram } from './components/AttarRefillProgram';
import { InstagramIcon } from './components/InstagramIcon';
import { lazyOnView, useEverTrue } from './lib/lazyOnView';
import {
  applyHomeMeta,
  applyProductMeta,
  productIdFromPath,
  productPath,
} from './lib/seoClient';

// Below-the-fold sections: code-split and loaded only when scrolled near (or linked to).
const ScentQuiz = lazyOnView(
  () => import('./components/ScentQuiz').then((m) => ({ default: m.ScentQuiz })),
  { anchorId: 'scent-quiz', minHeight: 520 }
);
const ScentNotesLegend = lazyOnView(
  () => import('./components/ScentNotesLegend').then((m) => ({ default: m.ScentNotesLegend })),
  { anchorId: 'notes-legend', minHeight: 480 }
);
const VideoTestimonialCarousel = lazyOnView(
  () =>
    import('./components/VideoTestimonialCarousel').then((m) => ({
      default: m.VideoTestimonialCarousel,
    })),
  { anchorId: 'stories', minHeight: 560 }
);
const GiftGuide = lazyOnView(
  () => import('./components/GiftGuide').then((m) => ({ default: m.GiftGuide })),
  { anchorId: 'gift-guide', minHeight: 560 }
);
const BotanicalOriginsMap = lazyOnView(
  () =>
    import('./components/BotanicalOriginsMap').then((m) => ({ default: m.BotanicalOriginsMap })),
  { anchorId: 'botanical-origins', minHeight: 640 }
);
const LayeringGuide = lazyOnView(
  () => import('./components/LayeringGuide').then((m) => ({ default: m.LayeringGuide })),
  { anchorId: 'layering-guide', minHeight: 520 }
);
const ScentCalendar = lazyOnView(
  () => import('./components/ScentCalendar').then((m) => ({ default: m.ScentCalendar })),
  { anchorId: 'scent-calendar', minHeight: 520 }
);
const ScentMixologist = lazyOnView(
  () => import('./components/ScentMixologist').then((m) => ({ default: m.ScentMixologist })),
  { anchorId: 'mixologist', minHeight: 560 }
);
const FooterFragranceMap = lazyOnView(
  () => import('./components/FooterFragranceMap').then((m) => ({ default: m.FooterFragranceMap })),
  { anchorId: 'fragrance-map', minHeight: 420 }
);
const FooterSoundscape = lazyOnView(
  () => import('./components/FooterSoundscape').then((m) => ({ default: m.FooterSoundscape })),
  { minHeight: 96 }
);
const InstagramQrCard = lazyOnView(
  () => import('./components/InstagramQrCard').then((m) => ({ default: m.InstagramQrCard })),
  { minHeight: 100 }
);

// Overlays: fetched on first open (and warmed up when the browser is idle).
const ProductModal = lazy(() =>
  import('./components/ProductModal').then((m) => ({ default: m.ProductModal }))
);
const OrderDrawer = lazy(() =>
  import('./components/OrderDrawer').then((m) => ({ default: m.OrderDrawer }))
);
const GiftWrapModal = lazy(() =>
  import('./components/GiftWrapModal').then((m) => ({ default: m.GiftWrapModal }))
);

const CART_STORAGE_KEY = 'rooh_cart';
const REVIEWS_STORAGE_KEY = 'rooh_reviews';

function readStoredCart(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const validIds = new Set<string>([...PRODUCTS.map((p) => p.id), SUBSCRIPTION_PRODUCT_ID]);
    const next: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed as Record<string, unknown>)) {
      if (validIds.has(id) && typeof qty === 'number' && Number.isInteger(qty) && qty > 0 && qty <= 99) {
        next[id] = qty;
      }
    }
    return next;
  } catch {
    return {};
  }
}

function readStoredReviews(): Record<string, ProductReview[]> {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const next: Record<string, ProductReview[]> = {};
    for (const [id, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue;
      next[id] = list.filter(
        (r): r is ProductReview =>
          typeof r === 'object' &&
          r !== null &&
          typeof (r as ProductReview).id === 'string' &&
          typeof (r as ProductReview).author === 'string' &&
          typeof (r as ProductReview).comment === 'string' &&
          typeof (r as ProductReview).rating === 'number'
      );
    }
    return next;
  } catch {
    return {};
  }
}

type FilterTab = 'all' | ProductCategory;

const INTENSITY_OPTIONS: {
  value: FragranceIntensity;
  level: 1 | 2 | 3;
  hint: string;
}[] = [
  { value: 'Light', level: 1, hint: 'Airy, crisp, and close to the skin' },
  {
    value: 'Moderate',
    level: 2,
    hint: 'Balanced warmth with a graceful, composed trail',
  },
  {
    value: 'Intense',
    level: 3,
    hint: 'Deep, rich projection built to linger for hours',
  },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedIntensities, setSelectedIntensities] = useState<
    FragranceIntensity[]
  >([]);
  const [subscriptionPreference, setSubscriptionPreference] =
    useState<SubscriptionPreference>('seasonal');
  const [refillTargetAttarId, setRefillTargetAttarId] = useState<string | null>(
    null
  );
  const [cart, setCart] = useState<Record<string, number>>(readStoredCart);
  const [giftSettings, setGiftSettings] = useState<OrderGiftSettings>(
    DEFAULT_GIFT_SETTINGS
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [giftModalMode, setGiftModalMode] = useState<'added' | 'edit'>('added');
  const [recentlyAddedItems, setRecentlyAddedItems] = useState<
    { product: Product; quantity: number }[]
  >([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    const id = productIdFromPath(window.location.pathname);
    return id ? PRODUCTS.find((p) => p.id === id) ?? null : null;
  });
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('rooh_recently_viewed');
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === 'string');
      }
      return [];
    } catch {
      return [];
    }
  });
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('rooh_favorites');
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === 'string');
      }
      return [];
    } catch {
      return [];
    }
  });
  const [customReviews, setCustomReviews] = useState<
    Record<string, ProductReview[]>
  >(readStoredReviews);
  const [heroImgError, setHeroImgError] = useState(false);
  const [rangeImgError, setRangeImgError] = useState(false);

  // Real URLs for products: /product/<id> opens the detail modal; back/forward just work.
  useEffect(() => {
    const onPopState = () => {
      const id = productIdFromPath(window.location.pathname);
      setSelectedProduct(id ? PRODUCTS.find((p) => p.id === id) ?? null : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep the address bar, <title>, canonical and social tags in step with the open product.
  useEffect(() => {
    const wantPath = selectedProduct ? productPath(selectedProduct) : '/';
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (selectedProduct) {
      applyProductMeta(selectedProduct);
    } else {
      applyHomeMeta();
    }
    if (currentPath !== wantPath) {
      window.history.pushState(null, '', wantPath);
    }
  }, [selectedProduct]);

  // Persist the bag and submitted reviews across refreshes.
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(customReviews));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [customReviews]);

  // Warm up the overlay chunks once the page is idle so first open feels instant.
  useEffect(() => {
    const warm = () => {
      void import('./components/ProductModal');
      void import('./components/OrderDrawer');
    };
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(warm, { timeout: 6000 });
      return () => window.cancelIdleCallback(handle);
    }
    const t = window.setTimeout(warm, 4000);
    return () => window.clearTimeout(t);
  }, []);

  const productModalMounted = useEverTrue(selectedProduct !== null);
  const orderDrawerMounted = useEverTrue(isDrawerOpen);
  const giftModalMounted = useEverTrue(isGiftModalOpen);

  const categoryFilteredProducts = useMemo(() => {
    if (activeFilter === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const intensityCounts = useMemo(() => {
    const counts: Record<FragranceIntensity, number> = {
      Light: 0,
      Moderate: 0,
      Intense: 0,
    };
    for (const product of categoryFilteredProducts) {
      counts[product.intensity] += 1;
    }
    return counts;
  }, [categoryFilteredProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedIntensities.length === 0) return categoryFilteredProducts;
    return categoryFilteredProducts.filter((p) =>
      selectedIntensities.includes(p.intensity)
    );
  }, [categoryFilteredProducts, selectedIntensities]);

  const handleToggleIntensity = (level: FragranceIntensity) => {
    setSelectedIntensities((prev) =>
      prev.includes(level)
        ? prev.filter((item) => item !== level)
        : [...prev, level]
    );
  };

  const attarCount = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'attar').length,
    []
  );
  const careCount = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'care').length,
    []
  );

  const currentCalendarMonth = useMemo(
    () => SCENT_CALENDAR_MONTHS[new Date().getMonth()],
    []
  );

  const featuredSubscriptionAttar = useMemo(() => {
    const byId = (id: string) =>
      PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
    if (subscriptionPreference === 'oud-woods') {
      return byId(
        currentCalendarMonth.defaultWeather === 'cool'
          ? 'rose-oudh'
          : 'white-oudh'
      );
    }
    if (subscriptionPreference === 'floral-musk') {
      return byId(
        currentCalendarMonth.defaultWeather === 'humid'
          ? 'rajnigandha'
          : 'musk-veil'
      );
    }
    if (subscriptionPreference === 'fresh-spice') {
      return byId(
        currentCalendarMonth.defaultWeather === 'cool' ? 'qahwa' : 'atlantic'
      );
    }
    return byId(currentCalendarMonth.primaryProductId);
  }, [currentCalendarMonth, subscriptionPreference]);

  const subscriptionProduct = useMemo(
    () =>
      createSubscriptionProduct(
        featuredSubscriptionAttar,
        currentCalendarMonth.fullName,
        subscriptionPreference
      ),
    [
      featuredSubscriptionAttar,
      currentCalendarMonth.fullName,
      subscriptionPreference,
    ]
  );

  const isSubscribed = (cart[SUBSCRIPTION_PRODUCT_ID] || 0) > 0;

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => {
        const product =
          id === SUBSCRIPTION_PRODUCT_ID
            ? subscriptionProduct
            : PRODUCTS.find((p) => p.id === id);
        return product ? { product, quantity } : null;
      })
      .filter((entry): entry is { product: Product; quantity: number } => entry !== null);
  }, [cart, subscriptionProduct]);

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const handleToggleSubscription = () => {
    setCart((prev) => {
      if ((prev[SUBSCRIPTION_PRODUCT_ID] || 0) > 0) {
        const updated = { ...prev };
        delete updated[SUBSCRIPTION_PRODUCT_ID];
        return updated;
      }
      return {
        ...prev,
        [SUBSCRIPTION_PRODUCT_ID]: 1,
      };
    });
  };

  const openGiftModalForAdded = (
    added: { product: Product; quantity: number }[]
  ) => {
    setRecentlyAddedItems(added);
    setGiftModalMode('added');
    setSelectedProduct(null);
    setIsGiftModalOpen(true);
  };

  const handleAddToOrderQuiet = (product: Product, quantity = 1) => {
    setCart((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + quantity,
    }));
  };

  const handleAddToOrder = (product: Product, quantity = 1) => {
    handleAddToOrderQuiet(product, quantity);
    openGiftModalForAdded([{ product, quantity }]);
  };

  const handleQuickBuy = (product: Product) => {
    handleAddToOrderQuiet(product, 1);
    setSelectedProduct(null);
    setIsGiftModalOpen(false);
    setIsDrawerOpen(true);
  };

  const handleAddPairToOrder = (baseProduct: Product, topProduct: Product) => {
    setCart((prev) => ({
      ...prev,
      [baseProduct.id]: (prev[baseProduct.id] || 0) + 1,
      [topProduct.id]: (prev[topProduct.id] || 0) + 1,
    }));
    openGiftModalForAdded([
      { product: baseProduct, quantity: 1 },
      { product: topProduct, quantity: 1 },
    ]);
  };

  const handleAddProductWithPartner = (
    primary: Product,
    primaryQty: number,
    partner: Product
  ) => {
    setCart((prev) => ({
      ...prev,
      [primary.id]: (prev[primary.id] || 0) + primaryQty,
      [partner.id]: (prev[partner.id] || 0) + 1,
    }));
    openGiftModalForAdded([
      { product: primary, quantity: primaryQty },
      { product: partner, quantity: 1 },
    ]);
  };

  const handleAddBlendToOrder = (products: Product[]) => {
    setCart((prev) => {
      const updated = { ...prev };
      for (const product of products) {
        updated[product.id] = (updated[product.id] || 0) + 1;
      }
      return updated;
    });
    if (products.length > 0) {
      openGiftModalForAdded(
        products.map((product) => ({ product, quantity: 1 }))
      );
    }
  };

  const handleOpenGiftModalFromDrawer = () => {
    setIsDrawerOpen(false);
    setGiftModalMode('edit');
    setIsGiftModalOpen(true);
  };

  const handleSaveGiftSettings = (
    nextSettings: OrderGiftSettings,
    openOrderDrawer: boolean
  ) => {
    setGiftSettings(nextSettings);
    setIsGiftModalOpen(false);
    if (openOrderDrawer || giftModalMode === 'edit') {
      setIsDrawerOpen(true);
    }
  };

  const handleCloseGiftModal = () => {
    setIsGiftModalOpen(false);
    if (giftModalMode === 'edit') {
      setIsDrawerOpen(true);
    }
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[productId] || 0) + delta;
      if (next <= 0) {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((product): product is Product => product !== undefined);
  }, [recentlyViewedIds]);

  const favoriteProducts = useMemo(() => {
    return favoriteIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((product): product is Product => product !== undefined);
  }, [favoriteIds]);

  const handleToggleFavorite = (product: Product) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(product.id);
      const next = exists
        ? prev.filter((id) => id !== product.id)
        : [product.id, ...prev];
      try {
        window.localStorage.setItem('rooh_favorites', JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted contexts
      }
      return next;
    });
  };

  const handleOpenProductDetail = (product: Product) => {
    const resolved =
      product.id === SUBSCRIPTION_PRODUCT_ID
        ? featuredSubscriptionAttar
        : product;
    setSelectedProduct(resolved);
    setRecentlyViewedIds((prev) => {
      const next = [resolved.id, ...prev.filter((id) => id !== resolved.id)].slice(
        0,
        6
      );
      try {
        window.localStorage.setItem('rooh_recently_viewed', JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted contexts
      }
      return next;
    });
  };

  const handleOpenRefillForProduct = (product: Product) => {
    setRefillTargetAttarId(product.id);
    setSelectedProduct(null);
    window.setTimeout(() => {
      document
        .getElementById('attar-refill')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleClearRecentlyViewed = () => {
    setRecentlyViewedIds([]);
    try {
      window.localStorage.removeItem('rooh_recently_viewed');
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => {
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
    const nextReview: ProductReview = {
      ...review,
      id: `user-${Date.now()}`,
      date: formattedDate,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [nextReview, ...(prev[productId] || [])],
    }));
  };

  const generalWhatsAppUrl = buildWhatsAppUrl(
    'Hello Rooh by Rashmi, I would like to know more about your attars and natural fragrances.'
  );

  const rangeInquiryUrl = buildWhatsAppUrl(
    'Hello Rooh by Rashmi, I would like to know what is currently available from your wider range (reed diffusers, scented candles, agarbatti, room sprays, and eau de parfum).'
  );

  return (
    <div id="top" className="min-h-screen bg-[#F8F5F0] text-[#181411]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#2F2721] bg-[#14110F]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-semibold tracking-[0.06em] text-[#F7F2E8] whitespace-nowrap shrink-0 transition-colors hover:text-[#D4B26A]"
          >
            ROOH by Rashmi
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[0.875rem] font-medium text-[#C9BFA9]"
          >
            <a
              href="#scent-quiz"
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#E7CFA0]"
            >
              Scent Quiz
            </a>
            <a
              href="#collection"
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#E7CFA0]"
            >
              Collection
            </a>
            <a
              href="#gift-guide"
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#E7CFA0]"
            >
              Gift Guide
            </a>
            <a
              href="#craft"
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#E7CFA0]"
            >
              Our Craft
            </a>
            <a
              href="#faq"
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#E7CFA0]"
            >
              FAQ
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label={`Open your order bag (${totalItemCount} items)`}
            className="group inline-flex min-h-[40px] items-center gap-2 border border-[#D4B26A]/55 bg-[#1D1815] px-4 py-2 text-[0.8125rem] font-semibold text-[#F7F2E8] transition-colors duration-150 hover:border-[#D4B26A] hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Your Order</span>
            <span className="tabular-nums text-[#D4B26A] group-hover:text-inherit">
              ({totalItemCount})
            </span>
          </button>
        </div>
      </header>

      <main>
        {/* Editorial Storefront Hero — Smoked Obsidian & Champagne Gold */}
        <section
          aria-label="Rooh by Rashmi showcase"
          className="relative overflow-hidden bg-[#14110F] text-[#F7F2E8]"
          style={{
            backgroundImage:
              'radial-gradient(75% 65% at 75% 25%, rgba(212, 178, 106, 0.09), transparent 70%)',
          }}
        >
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-5">
                <p className="font-display text-xl italic tracking-wide text-[#D4B26A] sm:text-2xl">
                  {BRAND_TAGLINE}
                </p>

                <h1 className="mt-3 font-display text-[clamp(2.35rem,4.1vw,3.65rem)] font-semibold leading-[1.06] tracking-[-0.01em] text-[#F7F2E8] [text-wrap:balance]">
                  Luxury Non-Alcoholic Attars &amp; Natural Fragrances
                </h1>

                <p className="mt-5 max-w-[46ch] text-[0.975rem] leading-[1.7] text-[#CFC5B4]">
                  Concentrated non-alcoholic attars in gold-finished roll-on bottles.
                  Long lasting, rich in oud, rose, musk and spice, and presented in a
                  gift-ready box with a thank-you card.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#collection"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#D4B26A] px-6 py-3 text-sm font-semibold text-[#14110F] transition-colors duration-150 hover:bg-[#E7CFA0] whitespace-nowrap shrink-0"
                  >
                    <span>Shop the Collection</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#D4B26A]/45 px-5 py-3 text-sm font-semibold text-[#F7F2E8] transition-colors duration-150 hover:border-[#D4B26A] hover:text-[#E7CFA0] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                <div className="mt-5">
                  <a
                    href={BRAND_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#C9BFA9] transition-colors hover:text-[#D4B26A]"
                  >
                    <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                    <span className="underline decoration-[#D4B26A]/45 underline-offset-4">
                      Follow {BRAND_INSTAGRAM_HANDLE} on Instagram
                    </span>
                  </a>
                </div>
              </div>

              <figure className="lg:col-span-7">
                <div className="h-full overflow-hidden border border-[#D4B26A]/30 bg-[#1D1815] p-2">
                  {!heroImgError ? (
                    <img
                      src="/images/hero-collection.jpg"
                      alt="Rooh by Rashmi collection featuring Rose Oudh attar, wooden-cap car perfume, rosemary and rice botanical hair sprays, body scrub, and rose water"
                      width={900}
                      height={600}
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[3/2] h-full w-full flex-col items-center justify-center bg-[#1D1815] p-8 text-center">
                      <span className="font-display text-4xl text-[#D4B26A]">
                        ROOH by Rashmi
                      </span>
                      <span className="mt-2 font-display text-lg italic text-[#C9BFA9]">
                        {BRAND_TAGLINE}
                      </span>
                    </div>
                  )}
                </div>
              </figure>
            </div>
          </div>

          {/* Full-Width 4-Column Trust Strip below Hero Split */}
          <div className="border-t border-[#2A231D] bg-[#1A1512]">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
              <ul className="grid grid-cols-2 divide-y divide-[#2A231D] md:grid-cols-4 md:divide-y-0 md:divide-x">
                <li className="py-5 md:pr-6">
                  <p className="text-sm font-semibold text-[#F7F2E8]">
                    Non-Alcoholic Attar
                  </p>
                  <p className="mt-0.5 text-xs text-[#A89E8E]">
                    Pure concentrated perfume oils
                  </p>
                </li>
                <li className="py-5 pl-4 md:px-6">
                  <p className="text-sm font-semibold text-[#F7F2E8]">
                    Lasts 8 to 10 Hours
                  </p>
                  <p className="mt-0.5 text-xs text-[#A89E8E]">
                    Unfolds smoothly on pulse points
                  </p>
                </li>
                <li className="py-5 md:px-6">
                  <p className="text-sm font-semibold text-[#F7F2E8]">
                    Cruelty Free
                  </p>
                  <p className="mt-0.5 text-xs text-[#A89E8E]">
                    Thoughtfully crafted botanicals
                  </p>
                </li>
                <li className="py-5 pl-4 md:pl-6">
                  <p className="text-sm font-semibold text-[#D4B26A]">
                    50% Introductory Offer
                  </p>
                  <p className="mt-0.5 text-xs text-[#A89E8E]">
                    Direct ordering on WhatsApp
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Scent Finder Consultation — Integrated directly above Collection */}
        <ScentQuiz
          customReviews={customReviews}
          onAddToOrder={(item) => handleAddToOrder(item, 1)}
          onOpenDetail={handleOpenProductDetail}
        />

        {/* Section 2: The Collection */}
        <section id="collection" className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]">
                  The Collection
                </h2>
                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#5E5348]">
                  Choose your fragrance, add it to your order, and send it to us on
                  WhatsApp. We confirm delivery and payment with you there.
                </p>
              </div>

              {/* Functional Interactive Filter Controls */}
              <div
                role="group"
                aria-label="Filter collection by category"
                className="inline-flex items-center self-start border border-[#DFD5C5] bg-[#F1ECE3] p-1 md:self-end"
              >
                <button
                  type="button"
                  aria-pressed={activeFilter === 'all'}
                  onClick={() => setActiveFilter('all')}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    activeFilter === 'all'
                      ? 'bg-[#181411] text-[#F8F5F0]'
                      : 'text-[#5E5348] hover:text-[#181411]'
                  }`}
                >
                  All ({PRODUCTS.length})
                </button>
                <button
                  type="button"
                  aria-pressed={activeFilter === 'attar'}
                  onClick={() => setActiveFilter('attar')}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    activeFilter === 'attar'
                      ? 'bg-[#181411] text-[#F8F5F0]'
                      : 'text-[#5E5348] hover:text-[#181411]'
                  }`}
                >
                  Attars ({attarCount})
                </button>
                <button
                  type="button"
                  aria-pressed={activeFilter === 'care'}
                  onClick={() => setActiveFilter('care')}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    activeFilter === 'care'
                      ? 'bg-[#181411] text-[#F8F5F0]'
                      : 'text-[#5E5348] hover:text-[#181411]'
                  }`}
                >
                  Care &amp; Home ({careCount})
                </button>
              </div>
            </div>

            {/* Fragrance Intensity Filter Bar */}
            <div className="mt-6 flex flex-col gap-3.5 border-y border-[#E5DDD0] bg-[#F3EFE7]/80 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="text-xs font-semibold tracking-wider text-[#87631F] whitespace-nowrap">
                  Filter by Intensity
                </span>

                <div
                  role="group"
                  aria-label="Filter collection by fragrance intensity"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <button
                    type="button"
                    aria-pressed={selectedIntensities.length === 0}
                    onClick={() => setSelectedIntensities([])}
                    className={`min-h-[36px] border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      selectedIntensities.length === 0
                        ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                        : 'border-[#DFD5C5] bg-white text-[#5E5348] hover:border-[#87631F] hover:text-[#181411]'
                    }`}
                  >
                    All Strengths ({categoryFilteredProducts.length})
                  </button>

                  {INTENSITY_OPTIONS.map((option) => {
                    const isActive = selectedIntensities.includes(option.value);
                    const count = intensityCounts[option.value];
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleToggleIntensity(option.value)}
                        className={`inline-flex min-h-[36px] items-center gap-2 border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                          isActive
                            ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                            : 'border-[#DFD5C5] bg-white text-[#181411] hover:border-[#87631F]'
                        }`}
                      >
                        <span
                          className="inline-flex items-center gap-0.5"
                          aria-hidden="true"
                        >
                          {[1, 2, 3].map((step) => (
                            <span
                              key={step}
                              className={`h-[5px] w-2.5 transition-colors ${
                                step <= option.level
                                  ? isActive
                                    ? 'bg-[#D4B26A]'
                                    : 'bg-[#87631F]'
                                  : isActive
                                    ? 'bg-[#3F362E]'
                                    : 'bg-[#E5DDD0]'
                              }`}
                            />
                          ))}
                        </span>
                        <span>{option.value}</span>
                        <span
                          className={
                            isActive ? 'text-[#C9BFA9]' : 'text-[#7A6F64]'
                          }
                        >
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E5348] lg:justify-end">
                <span className="tabular-nums">
                  {selectedIntensities.length === 1
                    ? INTENSITY_OPTIONS.find(
                        (o) => o.value === selectedIntensities[0]
                      )?.hint
                    : `Showing ${filteredProducts.length} of ${categoryFilteredProducts.length} ${
                        activeFilter === 'attar'
                          ? 'attars'
                          : activeFilter === 'care'
                            ? 'care & home items'
                            : 'fragrances'
                      }`}
                </span>

                {selectedIntensities.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIntensities([])}
                    className="font-semibold text-[#87631F] underline decoration-[#87631F]/60 underline-offset-4 transition-colors hover:text-[#181411] cursor-pointer whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="mt-9 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    addedReviews={customReviews[product.id]}
                    isFavorite={favoriteIds.includes(product.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onAddToOrder={(item) => handleAddToOrder(item, 1)}
                    onQuickBuy={handleQuickBuy}
                    onOpenDetail={handleOpenProductDetail}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-9 border border-[#E5DDD0] bg-[#F3EFE7] px-6 py-12 text-center">
                <p className="font-display text-2xl font-semibold text-[#181411]">
                  No fragrances match this combination
                </p>
                <p className="mt-2 text-sm text-[#5E5348]">
                  {activeFilter === 'care'
                    ? 'Our Care & Home range is crafted in Light and Moderate strengths. Switch to Attars or All to explore Intense fragrances.'
                    : 'Try toggling another intensity level or clearing your active filter.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedIntensities([])}
                    className="inline-flex min-h-[40px] items-center justify-center bg-[#181411] px-5 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer"
                  >
                    Show All Strengths
                  </button>
                  {activeFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveFilter('all')}
                      className="inline-flex min-h-[40px] items-center justify-center border border-[#181411] bg-white px-5 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer"
                    >
                      View Full Collection
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Monthly Attar of the Month Fragrance Subscription Toggle */}
            <FragranceSubscription
              isSubscribed={isSubscribed}
              preference={subscriptionPreference}
              featuredAttar={featuredSubscriptionAttar}
              monthName={currentCalendarMonth.fullName}
              onToggleSubscription={handleToggleSubscription}
              onChangePreference={setSubscriptionPreference}
              onOpenOrderDrawer={() => setIsDrawerOpen(true)}
              onOpenFeaturedProduct={handleOpenProductDetail}
            />

            {/* 3-Month Attar Refill Program & Subscriber-Only Discount Code */}
            <AttarRefillProgram
              favoriteIds={favoriteIds}
              preselectedAttarId={refillTargetAttarId}
              onAddAttarsToOrder={handleAddBlendToOrder}
              onOpenProduct={handleOpenProductDetail}
            />
          </div>
        </section>

        {/* Interactive Scent Notes Legend — Olfactory Glossary */}
        <ScentNotesLegend onOpenProduct={handleOpenProductDetail} />

        {/* Video Testimonial Carousel — Deep Social Proof */}
        <VideoTestimonialCarousel
          onAddToOrder={(item) => handleAddToOrder(item, 1)}
          onOpenProduct={handleOpenProductDetail}
        />

        {/* Curated Gift Guide — Recipient & Budget Filtering */}
        <GiftGuide
          favoriteIds={favoriteIds}
          customReviews={customReviews}
          onToggleFavorite={handleToggleFavorite}
          onAddToOrder={(item) => handleAddToOrder(item, 1)}
          onQuickBuy={handleQuickBuy}
          onOpenProduct={handleOpenProductDetail}
        />

        {/* Section 3: Craftsmanship ("Rooh means soul") & Wider Atelier Range */}
        <section
          id="craft"
          className="border-y border-[#E5DDD0] bg-[#F1ECE3] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-20">
            {/* Story & Application Ritual */}
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-display text-lg italic text-[#87631F]">
                  Nature&apos;s Essence. Timeless Beauty.
                </p>
                <h2 className="mt-2 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]">
                  Rooh means soul
                </h2>
                <div className="mt-5 h-px w-16 bg-[#C2A05A]" aria-hidden="true" />
              </div>

              <div className="lg:col-span-7 space-y-6">
                <p className="text-[1.02rem] leading-[1.75] text-[#2E2722]">
                  Each Rooh attar is a concentrated perfume oil with no alcohol,
                  applied on the pulse points and worn close to the skin. Roll it on
                  the wrists, neck and behind the ears, and it unfolds slowly over
                  eight to ten hours.
                </p>
                <p className="text-[1.02rem] leading-[1.75] text-[#4C433B]">
                  Every bottle arrives in a gift-ready box with a handwritten-style
                  thank you card, so it is as good to give as it is to wear.
                </p>

                <div className="grid gap-6 border-t border-[#DFD5C5] pt-6 sm:grid-cols-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#181411]">
                      01. Pure Oil Base
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                      Zero alcohol means gentle skin wear and steady evolution from
                      top notes to dry-down.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#181411]">
                      02. Pulse Point Ritual
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                      A light glide on warm wrists and neck delivers 8 to 10 hours of
                      composed projection.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#181411]">
                      03. Gift-Ready Box
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
                      Satin-lined presentation packaging with a thank-you card; add a
                      custom note on WhatsApp.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive D3 Botanical Origins Atlas */}
            <BotanicalOriginsMap onOpenProduct={handleOpenProductDetail} />

            {/* More from the Rooh Range */}
            <div
              id="range"
              className="grid items-stretch gap-8 border-t border-[#DFD5C5] pt-16 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-7">
                <div className="h-full overflow-hidden border border-[#DFD5C5] bg-white p-2">
                  {!rangeImgError ? (
                    <img
                      src="/images/rooh-range-showcase.jpg"
                      alt="Rooh by Rashmi wider fragrance range including car perfume, lavender essential oil, agarbatti incense, reed diffuser, room and linen spray, eau de parfum, and scented candle"
                      width={900}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setRangeImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[3/2] items-center justify-center bg-[#14110F] p-8 text-[#D4B26A]">
                      <span className="font-display text-2xl">
                        Rooh Home &amp; Personal Fragrance Range
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-center lg:col-span-5">
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]">
                  More from the Rooh range
                </h2>
                <p className="mt-4 text-[0.95rem] leading-[1.7] text-[#4C433B]">
                  Car perfumes, essential oils, scented candles, reed diffusers,
                  agarbatti, room &amp; linen sprays, and eau de parfum. Ask us on
                  WhatsApp for current availability and bespoke gift hampers.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={rangeInquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#181411] px-6 py-3 text-sm font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4 text-[#D4B26A]" aria-hidden="true" />
                    <span>Ask About Availability</span>
                  </a>

                  <a
                    href={BRAND_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#181411] bg-white px-5 py-3 text-sm font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] whitespace-nowrap shrink-0"
                  >
                    <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                    <span>See on Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Complementary Attar Layering Guide */}
        <LayeringGuide
          onAddPairToOrder={handleAddPairToOrder}
          onOpenProduct={handleOpenProductDetail}
        />

        {/* Seasonal Scent Calendar — Month & Weather Recommendations */}
        <ScentCalendar
          customReviews={customReviews}
          onAddToOrder={(item) => handleAddToOrder(item, 1)}
          onOpenProduct={handleOpenProductDetail}
        />

        {/* Bespoke AI Attar Mixologist — 2-3 Attar Custom Blend Composer */}
        <ScentMixologist
          onAddBlendToOrder={handleAddBlendToOrder}
          onOpenProduct={handleOpenProductDetail}
        />

        {/* Section 4: Frequently Asked Questions (Synced 1:1 with FAQPage JSON-LD) */}
        <section
          id="faq"
          className="border-t border-[#E5DDD0] bg-[#F1ECE3] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]">
                  Questions
                </h2>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-[#5E5348]">
                  Everything you need to know about our non-alcoholic attars,
                  longevity, gifting, and direct WhatsApp ordering.
                </p>
                <div className="mt-6 border-t border-[#E5DDD0] pt-5 text-sm text-[#4C433B]">
                  <p className="font-medium text-[#181411]">Need a scent recommendation?</p>
                  <div className="mt-2.5 flex flex-col items-start gap-2">
                    <a
                      href={`tel:+${BRAND_PHONE_RAW}`}
                      className="inline-flex items-center gap-2 font-semibold text-[#87631F] hover:text-[#181411] transition-colors tabular-nums"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>{BRAND_PHONE_DISPLAY}</span>
                    </a>
                    <a
                      href={BRAND_INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-[#87631F] hover:text-[#181411] transition-colors"
                    >
                      <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                      <span>{BRAND_INSTAGRAM_HANDLE}</span>
                    </a>
                  </div>

                  <InstagramQrCard variant="light" size={92} className="mt-5" />
                </div>
              </div>

              <div className="lg:col-span-8 divide-y divide-[#E5DDD0] border-y border-[#E5DDD0]">
                {FAQS.map((item) => (
                  <details key={item.question} className="group py-5">
                    <summary className="flex list-none items-center justify-between gap-4 cursor-pointer select-none font-display text-[1.3rem] font-semibold text-[#181411] transition-colors hover:text-[#87631F]">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="h-5 w-5 shrink-0 text-[#87631F] transition-transform duration-200 group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 pr-8 text-[0.95rem] leading-[1.7] text-[#4C433B]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer — Smoked Obsidian */}
      <footer className="border-t border-[#2F2721] bg-[#14110F] text-[#C9BFA9]">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
          <FooterFragranceMap
            onOpenProduct={handleOpenProductDetail}
            onAddToOrder={(item) => handleAddToOrder(item, 1)}
          />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <span className="font-display text-2xl font-semibold tracking-[0.06em] text-[#F7F2E8]">
                ROOH by Rashmi
              </span>
              <p className="mt-1 font-display text-lg italic text-[#D4B26A]">
                {BRAND_TAGLINE}
              </p>
              <p className="mt-3 text-sm text-[#A89E8E]">
                WhatsApp &amp; phone:{' '}
                <a
                  href={`tel:+${BRAND_PHONE_RAW}`}
                  className="font-medium text-[#F7F2E8] underline decoration-[#D4B26A]/50 underline-offset-4 hover:text-[#D4B26A] tabular-nums"
                >
                  {BRAND_PHONE_DISPLAY}
                </a>
              </p>
              <p className="mt-2 text-sm text-[#A89E8E]">
                <a
                  href={BRAND_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#F7F2E8] transition-colors hover:text-[#D4B26A]"
                >
                  <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
                  <span className="underline decoration-[#D4B26A]/50 underline-offset-4">
                    {BRAND_INSTAGRAM_HANDLE}
                  </span>
                </a>
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap content-start gap-x-6 gap-y-2.5 text-sm text-[#C9BFA9] lg:col-span-4 lg:pt-2"
            >
              <a href="#scent-quiz" className="hover:text-[#D4B26A] transition-colors">
                Scent Quiz
              </a>
              <a href="#collection" className="hover:text-[#D4B26A] transition-colors">
                Collection
              </a>
              <a href="#notes-legend" className="hover:text-[#D4B26A] transition-colors">
                Notes Legend
              </a>
              <a href="#stories" className="hover:text-[#D4B26A] transition-colors">
                Stories
              </a>
              <a href="#gift-guide" className="hover:text-[#D4B26A] transition-colors">
                Gift Guide
              </a>
              <a href="#range" className="hover:text-[#D4B26A] transition-colors">
                Full Range
              </a>
              <a href="#craft" className="hover:text-[#D4B26A] transition-colors">
                Our Craft
              </a>
              <a href="#layering-guide" className="hover:text-[#D4B26A] transition-colors">
                Layering Guide
              </a>
              <a href="#scent-calendar" className="hover:text-[#D4B26A] transition-colors">
                Scent Calendar
              </a>
              <a href="#mixologist" className="hover:text-[#D4B26A] transition-colors">
                Mixologist
              </a>
              <a href="#faq" className="hover:text-[#D4B26A] transition-colors">
                FAQ
              </a>
            </nav>

            <div className="lg:col-span-4">
              <InstagramQrCard variant="dark" size={104} />
            </div>
          </div>

          <FooterSoundscape />

          <div className="mt-8 flex flex-col gap-2 border-t border-[#2A231D] pt-6 text-xs text-[#8D8476] sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Rooh by Rashmi. All rights reserved.</p>
            <p>Introductory offer prices shown in Indian Rupees (INR).</p>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button (Respects Mobile Sticky Cap) */}
      <a
        href={generalWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Rooh by Rashmi on WhatsApp"
        className="fixed bottom-4 right-4 z-20 inline-flex min-h-[44px] items-center gap-2 bg-[#1E5B41] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(20,17,15,0.28)] transition-colors hover:bg-[#164732] sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>WhatsApp Us</span>
      </a>

      {productModalMounted && (
        <Suspense fallback={null}>
          <ProductModal
            product={selectedProduct}
            addedReviews={selectedProduct ? customReviews[selectedProduct.id] : undefined}
            isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
            onToggleFavorite={handleToggleFavorite}
            onClose={() => setSelectedProduct(null)}
            onAddToOrder={handleAddToOrder}
            onAddPairToOrder={handleAddProductWithPartner}
            onSelectProduct={handleOpenProductDetail}
            onAddReview={handleAddReview}
            onOpenRefillProgram={handleOpenRefillForProduct}
          />
        </Suspense>
      )}

      {orderDrawerMounted && (
        <Suspense fallback={null}>
          <OrderDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            items={cartItems}
            giftSettings={giftSettings}
            favorites={favoriteProducts}
            recentlyViewed={recentlyViewedProducts}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onAddToOrder={(item) => handleAddToOrderQuiet(item, 1)}
            onSelectProduct={handleOpenProductDetail}
            onToggleFavorite={handleToggleFavorite}
            onClearRecentlyViewed={handleClearRecentlyViewed}
            onOpenGiftWrapModal={handleOpenGiftModalFromDrawer}
          />
        </Suspense>
      )}

      {giftModalMounted && (
        <Suspense fallback={null}>
          <GiftWrapModal
            isOpen={isGiftModalOpen}
            mode={giftModalMode}
            addedItems={recentlyAddedItems}
            totalBagCount={totalItemCount}
            initialSettings={giftSettings}
            onSave={handleSaveGiftSettings}
            onClose={handleCloseGiftModal}
          />
        </Suspense>
      )}
    </div>
  );
}
