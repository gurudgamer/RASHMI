import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react';
import {
  Product,
  ProductReview,
  formatINR,
  getProductRatingStats,
} from '../data/catalog';
import {
  SCENT_CALENDAR_MONTHS,
  WEATHER_LIST,
  WeatherConditionId,
  resolveScentCalendarRecommendation,
} from '../data/scentCalendar';
import { IntensityScale } from './IntensityScale';
import { StarRating } from './StarRating';
import { InteractiveNotesText } from './InteractiveNotesText';

interface ScentCalendarProps {
  customReviews?: Record<string, ProductReview[]>;
  onAddToOrder: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

function WeatherIcon({
  weather,
  className = 'h-3.5 w-3.5',
}: {
  weather: WeatherConditionId;
  className?: string;
}) {
  switch (weather) {
    case 'warm':
      return <Sun className={className} aria-hidden="true" />;
    case 'humid':
      return <CloudRain className={className} aria-hidden="true" />;
    case 'mild':
      return <Wind className={className} aria-hidden="true" />;
    case 'cool':
      return <Snowflake className={className} aria-hidden="true" />;
  }
}

export function ScentCalendar({
  customReviews = {},
  onAddToOrder,
  onOpenProduct,
}: ScentCalendarProps) {
  const currentMonthIndex = useMemo(() => new Date().getMonth(), []);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIndex);
  const [weatherOverride, setWeatherOverride] =
    useState<WeatherConditionId | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const recommendation = useMemo(
    () => resolveScentCalendarRecommendation(selectedMonth, weatherOverride),
    [selectedMonth, weatherOverride]
  );

  const handleSelectMonth = (monthIdx: number) => {
    setSelectedMonth(monthIdx);
    // Reset weather override so each month opens in its natural seasonal weather
    setWeatherOverride(null);
  };

  const handleStepMonth = (delta: number) => {
    setSelectedMonth((prev) => (prev + delta + 12) % 12);
    setWeatherOverride(null);
  };

  const handleAdd = (product: Product) => {
    onAddToOrder(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  const primaryStats = getProductRatingStats(
    recommendation.primaryProduct,
    customReviews[recommendation.primaryProduct.id]
  );

  const isCurrentMonthSelected = selectedMonth === currentMonthIndex;

  return (
    <section
      id="scent-calendar"
      aria-labelledby="scent-calendar-heading"
      className="border-t border-[#2F2721] bg-[#14110F] py-16 text-[#F7F2E8] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-lg italic text-[#D4B26A]">
              Year-Round Olfactory Almanac
            </p>
            <h2
              id="scent-calendar-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#F7F2E8] [text-wrap:balance]"
            >
              Seasonal Scent Calendar
            </h2>
            <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#CFC5B4]">
              Perfume oils evolve differently with heat, humidity, and winter
              chill. Explore what wears best this month—or adjust the weather to
              match your city today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isCurrentMonthSelected && (
              <button
                type="button"
                onClick={() => handleSelectMonth(currentMonthIndex)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D4B26A]/55 bg-[#1D1814] px-3.5 py-1.5 text-xs font-semibold text-[#D4B26A] transition-colors hover:border-[#D4B26A] hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer whitespace-nowrap"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Jump to {SCENT_CALENDAR_MONTHS[currentMonthIndex].fullName}
                </span>
              </button>
            )}

            <div className="inline-flex border border-[#342C24] bg-[#1C1814]">
              <button
                type="button"
                onClick={() => handleStepMonth(-1)}
                aria-label="Previous month"
                className="flex h-[38px] w-[38px] items-center justify-center text-[#C9BFA9] transition-colors hover:bg-[#2A231C] hover:text-[#F7F2E8] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="flex min-w-[7.5rem] items-center justify-center border-x border-[#342C24] px-3 text-xs font-semibold text-[#F7F2E8] tabular-nums">
                {recommendation.month.fullName}
              </span>
              <button
                type="button"
                onClick={() => handleStepMonth(1)}
                aria-label="Next month"
                className="flex h-[38px] w-[38px] items-center justify-center text-[#C9BFA9] transition-colors hover:bg-[#2A231C] hover:text-[#F7F2E8] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 12-Month Calendar Selector Strip */}
        <div
          role="tablist"
          aria-label="Select month of the year"
          className="mt-8 grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12"
        >
          {SCENT_CALENDAR_MONTHS.map((entry) => {
            const isSelected = entry.monthIndex === selectedMonth;
            const isToday = entry.monthIndex === currentMonthIndex;
            return (
              <button
                key={entry.shortName}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectMonth(entry.monthIndex)}
                className={`relative flex flex-col items-start justify-between border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#D4B26A] bg-[#D4B26A] text-[#14110F]'
                    : 'border-[#2E2720] bg-[#1B1714] text-[#D8CFC0] hover:border-[#6A5A45] hover:text-[#F7F2E8]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-xs font-semibold tracking-wide">
                    {entry.shortName}
                  </span>
                  <WeatherIcon
                    weather={entry.defaultWeather}
                    className={`h-3.5 w-3.5 ${
                      isSelected ? 'text-[#14110F]' : 'text-[#D4B26A]/80'
                    }`}
                  />
                </div>
                <span
                  className={`mt-1.5 block truncate text-[0.65rem] ${
                    isSelected ? 'font-semibold text-[#14110F]/85' : 'text-[#9F9586]'
                  }`}
                >
                  {isToday ? 'Current' : entry.seasonName.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Weather Condition Toggle Bar */}
        <div className="mt-4 flex flex-col gap-3 border border-[#2E2720] bg-[#1A1613] px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-wider text-[#D4B26A] whitespace-nowrap">
              Weather Condition
            </span>

            <div
              role="group"
              aria-label="Adjust local weather condition"
              className="flex flex-wrap items-center gap-1.5"
            >
              {WEATHER_LIST.map((cond) => {
                const isActive = recommendation.activeWeather.id === cond.id;
                const isMonthTypical =
                  cond.id === recommendation.month.defaultWeather;
                return (
                  <button
                    key={cond.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      setWeatherOverride(
                        cond.id === recommendation.month.defaultWeather
                          ? null
                          : cond.id
                      )
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#D4B26A] bg-[#29221A] font-semibold text-[#F7F2E8]'
                        : 'border-[#332B23] bg-[#14110F] text-[#B8AE9E] hover:border-[#6A5A45] hover:text-[#F7F2E8]'
                    }`}
                  >
                    <WeatherIcon
                      weather={cond.id}
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-[#D4B26A]' : 'text-[#8D8273]'
                      }`}
                    />
                    <span>{cond.shortLabel}</span>
                    {isMonthTypical && (
                      <span
                        className={`text-[0.65rem] ${
                          isActive ? 'text-[#D4B26A]' : 'text-[#7F7567]'
                        }`}
                      >
                        · Typical
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[#B8AE9E] tabular-nums">
            {recommendation.activeWeather.climateCue}
          </p>
        </div>

        {/* Main Seasonal Recommendation Workspace */}
        <div
          aria-live="polite"
          className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-stretch"
        >
          {/* Lead Seasonal Fragrance Card */}
          <article className="flex flex-col border border-[#DFD5C5] bg-[#F8F5F0] text-[#181411] lg:col-span-7">
            <div className="grid flex-1 sm:grid-cols-12">
              <button
                type="button"
                onClick={() => onOpenProduct(recommendation.primaryProduct)}
                aria-label={`Inspect ${recommendation.primaryProduct.name}`}
                className="group relative aspect-[4/3] overflow-hidden bg-[#F1ECE3] sm:col-span-5 sm:aspect-auto sm:h-full cursor-pointer"
              >
                <img decoding="async"
                  src={recommendation.primaryProduct.image}
                  alt={recommendation.primaryProduct.alt}
                  width={480}
                  height={480}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>

              <div className="flex flex-col p-5 sm:col-span-7 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold tracking-wider text-[#87631F]">
                    {recommendation.month.fullName} ·{' '}
                    {recommendation.roleLabels[0]}
                  </span>
                  {isCurrentMonthSelected && (
                    <span className="font-medium text-[#1E5B41]">
                      This Month&apos;s Pick
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 font-display text-3xl font-semibold leading-tight text-[#181411]">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(recommendation.primaryProduct)}
                    className="text-left transition-colors hover:text-[#87631F] cursor-pointer"
                  >
                    {recommendation.primaryProduct.name}
                  </button>
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating
                    rating={primaryStats.rating}
                    reviewCount={primaryStats.reviewCount}
                    size="sm"
                  />
                  <span className="text-xs text-[#6A5E52]">
                    {recommendation.primaryProduct.family}
                  </span>
                </div>

                <p className="mt-3.5 text-sm leading-relaxed text-[#2E2722]">
                  {recommendation.editorialReason}
                </p>

                <div className="mt-3.5 border-t border-[#E5DDD0] pt-3">
                  <p className="text-xs leading-relaxed text-[#4C433B]">
                    <span className="font-semibold text-[#87631F]">Notes: </span>
                    <InteractiveNotesText
                      text={recommendation.primaryProduct.notes}
                    />
                  </p>
                </div>

                <div className="mt-3 border-t border-[#E5DDD0] pt-3">
                  <IntensityScale
                    intensity={recommendation.primaryProduct.intensity}
                    variant="compact"
                  />
                </div>

                <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DDD0]">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-lg font-semibold text-[#181411]">
                      {formatINR(recommendation.primaryProduct.price)}
                    </span>
                    <span className="text-xs text-[#7A6F64] line-through">
                      {formatINR(recommendation.primaryProduct.mrp)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenProduct(recommendation.primaryProduct)
                      }
                      className="min-h-[40px] border border-[#181411] bg-white px-3.5 py-2 text-xs font-semibold text-[#181411] transition-colors hover:bg-[#181411] hover:text-[#F8F5F0] cursor-pointer whitespace-nowrap"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdd(recommendation.primaryProduct)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-[#181411] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap"
                    >
                      {addedId === recommendation.primaryProduct.id ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-[#D4B26A]"
                            aria-hidden="true"
                          />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Order</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Right Column: Climate Wear Guide + 2 Complementary Picks */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            {/* Seasonal Wear & Oil Behavior Brief */}
            <div className="border border-[#2E2720] bg-[#1B1714] p-5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-lg font-semibold text-[#F7F2E8]">
                  {recommendation.month.seasonName} ·{' '}
                  {recommendation.activeWeather.label}
                </p>
                <span className="text-[0.7rem] font-semibold text-[#D4B26A] tabular-nums">
                  {recommendation.expectedLongevity}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#CFC5B4]">
                {recommendation.activeWeather.oilBehavior}
              </p>

              <p className="mt-3 border-t border-[#2A231D] pt-3 text-xs leading-relaxed text-[#E7DFD2]">
                <span className="font-semibold text-[#D4B26A]">
                  Application Ritual:{' '}
                </span>
                {recommendation.applicationTip}
              </p>
            </div>

            {/* 2 Additional Weather-Matched Recommendations */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[#D4B26A]">
                Also Recommended for {recommendation.month.fullName}
              </p>

              {recommendation.secondaryProducts.map((product, idx) => {
                const roleLabel = recommendation.roleLabels[idx + 1];
                const isAdded = addedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="flex items-center gap-3.5 border border-[#2F2821] bg-[#1B1714] p-3.5 transition-colors hover:border-[#6A5A45]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      aria-label={`Inspect ${product.name}`}
                      className="h-20 w-20 shrink-0 overflow-hidden bg-[#14110F] cursor-pointer"
                    >
                      <img decoding="async"
                        src={product.image}
                        alt={product.alt}
                        width={80}
                        height={80}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[0.68rem] font-semibold tracking-wide text-[#D4B26A]">
                          {roleLabel}
                        </span>
                        <span className="text-[0.7rem] text-[#A89E8E]">
                          {product.intensity}
                        </span>
                      </div>

                      <h4 className="mt-0.5 font-display text-lg font-semibold leading-snug text-[#F7F2E8]">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="text-left transition-colors hover:text-[#D4B26A] cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h4>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#EAE3D5] tabular-nums">
                          {formatINR(product.price)}
                          {product.volume ? ` · ${product.volume}` : ''}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product)}
                            className="border border-[#3D342B] px-2.5 py-1 text-[0.7rem] font-medium text-[#D8CFC0] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className="inline-flex items-center gap-1 bg-[#D4B26A] px-2.5 py-1 text-[0.7rem] font-semibold text-[#14110F] transition-colors hover:bg-[#E7CFA0] cursor-pointer"
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <span>Add</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
