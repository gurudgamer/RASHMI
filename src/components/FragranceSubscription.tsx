import { ArrowRight, Check, RefreshCw, ShoppingBag } from 'lucide-react';
import {
  Product,
  SUBSCRIPTION_MONTHLY_MRP,
  SUBSCRIPTION_MONTHLY_PRICE,
  SUBSCRIPTION_PREFERENCES,
  SubscriptionPreference,
  formatINR,
} from '../data/catalog';

interface FragranceSubscriptionProps {
  isSubscribed: boolean;
  preference: SubscriptionPreference;
  featuredAttar: Product;
  monthName: string;
  onToggleSubscription: () => void;
  onChangePreference: (pref: SubscriptionPreference) => void;
  onOpenOrderDrawer: () => void;
  onOpenFeaturedProduct: (product: Product) => void;
}

export function FragranceSubscription({
  isSubscribed,
  preference,
  featuredAttar,
  monthName,
  onToggleSubscription,
  onChangePreference,
  onOpenOrderDrawer,
  onOpenFeaturedProduct,
}: FragranceSubscriptionProps) {
  const savingsVsSingle = featuredAttar.price - SUBSCRIPTION_MONTHLY_PRICE;

  return (
    <div
      id="fragrance-subscription"
      className="mt-12 border border-[#2F2721] bg-[#14110F] text-[#F7F2E8]"
      aria-labelledby="subscription-heading"
    >
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Left: Editorial Copy + Interactive Monthly Subscription Toggle */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-base italic text-[#D4B26A]">
                Monthly Collector&apos;s Edit
              </p>
              <h3
                id="subscription-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#F7F2E8]"
              >
                Attar of the Month Subscription
              </h3>
            </div>

            <div className="text-left sm:text-right tabular-nums">
              <div className="flex items-baseline gap-2 sm:justify-end">
                <span className="text-xl font-semibold text-[#D4B26A]">
                  {formatINR(SUBSCRIPTION_MONTHLY_PRICE)}
                  <span className="text-xs font-normal text-[#C9BFA9]">/mo</span>
                </span>
                <span className="text-xs text-[#8D8476] line-through">
                  {formatINR(SUBSCRIPTION_MONTHLY_MRP)}
                </span>
              </div>
              <p className="text-[0.7rem] text-[#9FD1B7]">
                Save {formatINR(savingsVsSingle)}/mo vs. single bottle · Pause anytime
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#CFC5B4]">
            Receive one curated 6 ml non-alcoholic attar in a presentation box
            every month, hand-picked for the changing season. Toggle monthly
            delivery below to add it straight to your order bag and confirm your
            schedule on WhatsApp.
          </p>

          {/* Accessible Role="switch" Subscription Toggle Row */}
          <div className="flex flex-col gap-4 border border-[#2E2720] bg-[#1B1714] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                role="switch"
                aria-checked={isSubscribed}
                aria-labelledby="subscription-toggle-label"
                onClick={onToggleSubscription}
                className={`relative inline-flex h-7 w-13 shrink-0 items-center border transition-colors duration-200 cursor-pointer ${
                  isSubscribed
                    ? 'border-[#D4B26A] bg-[#D4B26A]'
                    : 'border-[#4A3F34] bg-[#14110F]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform transition-transform duration-200 ${
                    isSubscribed
                      ? 'translate-x-[26px] bg-[#14110F]'
                      : 'translate-x-[3px] bg-[#C9BFA9]'
                  }`}
                />
              </button>

              <div>
                <span
                  id="subscription-toggle-label"
                  className="block text-sm font-semibold text-[#F7F2E8]"
                >
                  {isSubscribed
                    ? 'Monthly Subscription Active in Your Order'
                    : 'Enable Monthly Attar of the Month Delivery'}
                </span>
                <span className="block text-xs text-[#A89E8E]">
                  {isSubscribed
                    ? 'Included in your Order Bag · Skip or pause any month on WhatsApp'
                    : 'One curated 6 ml roll-on attar delivered monthly · Zero lock-in'}
                </span>
              </div>
            </div>

            {isSubscribed ? (
              <button
                type="button"
                onClick={onOpenOrderDrawer}
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 bg-[#D4B26A] px-4 py-2 text-xs font-semibold text-[#14110F] transition-colors hover:bg-[#E7CFA0] cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Review in Order Bag</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleSubscription}
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 border border-[#D4B26A]/60 px-4 py-2 text-xs font-semibold text-[#D4B26A] transition-colors hover:border-[#D4B26A] hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Subscribe — {formatINR(SUBSCRIPTION_MONTHLY_PRICE)}/mo</span>
              </button>
            )}
          </div>

          {/* Scent Direction Selector */}
          <div>
            <span className="block text-[0.7rem] font-semibold tracking-wider text-[#D4B26A]">
              Choose Your Monthly Curation Direction
            </span>
            <div
              role="group"
              aria-label="Preferred scent profile for Attar of the Month"
              className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {SUBSCRIPTION_PREFERENCES.map((opt) => {
                const isSelected = preference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChangePreference(opt.id)}
                    className={`border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#D4B26A] bg-[#29221A] text-[#F7F2E8]'
                        : 'border-[#2E2720] bg-[#191512] text-[#B8AE9E] hover:border-[#6A5A45] hover:text-[#F7F2E8]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-1 text-xs font-semibold">
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <Check
                          className="h-3 w-3 shrink-0 text-[#D4B26A]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-0.5 block text-[0.65rem] leading-snug text-[#9C9283] line-clamp-2">
                      {opt.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Featured Current Month's Attar Preview Card */}
        <div className="border border-[#2E2720] bg-[#1B1714] p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold tracking-wider text-[#D4B26A]">
              {monthName}&apos;s Featured Delivery
            </span>
            <span className="text-[0.7rem] text-[#A89E8E] tabular-nums">
              {featuredAttar.volume} · Gift Boxed
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenFeaturedProduct(featuredAttar)}
              aria-label={`Inspect ${featuredAttar.name}`}
              className="h-24 w-24 shrink-0 overflow-hidden border border-[#2F2821] bg-[#14110F] cursor-pointer"
            >
              <img decoding="async"
                src={featuredAttar.image}
                alt={featuredAttar.alt}
                width={96}
                height={96}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[0.7rem] text-[#C9BFA9]">
                {featuredAttar.family} · {featuredAttar.intensity} Intensity
              </p>
              <h4 className="mt-0.5 font-display text-2xl font-semibold leading-tight text-[#F7F2E8]">
                <button
                  type="button"
                  onClick={() => onOpenFeaturedProduct(featuredAttar)}
                  className="text-left transition-colors hover:text-[#D4B26A] cursor-pointer"
                >
                  {featuredAttar.name}
                </button>
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8AE9E] line-clamp-2">
                {featuredAttar.notes}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#2A231D] pt-3.5 text-xs">
            <span className="text-[#A89E8E]">
              Includes handwritten scent card &amp; priority dispatch
            </span>
            <button
              type="button"
              onClick={() => onOpenFeaturedProduct(featuredAttar)}
              className="inline-flex items-center gap-1 font-semibold text-[#D4B26A] transition-colors hover:text-[#F7F2E8] cursor-pointer whitespace-nowrap"
            >
              <span>Inspect bottle</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
