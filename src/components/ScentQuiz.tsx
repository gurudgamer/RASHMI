import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageCircle,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  PRODUCTS,
  Product,
  ProductReview,
  buildSingleProductWhatsAppUrl,
  formatINR,
  getProductRatingStats,
} from '../data/catalog';
import { StarRating } from './StarRating';
import { IntensityScale } from './IntensityScale';

interface ScentQuizProps {
  customReviews?: Record<string, ProductReview[]>;
  onAddToOrder: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
}

interface QuizOption {
  id: string;
  label: string;
  hint: string;
  weights: Record<string, number>;
}

interface QuizQuestion {
  id: string;
  prompt: string;
  subtitle: string;
  options: QuizOption[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'family',
    prompt: 'Which fragrance family draws you in?',
    subtitle: 'Select the olfactory character that feels most naturally yours.',
    options: [
      {
        id: 'fresh',
        label: 'Fresh & Aquatic',
        hint: 'Crisp bergamot, ocean breeze, and clean herbal woods',
        weights: { atlantic: 5, rajnigandha: 1 },
      },
      {
        id: 'floral',
        label: 'Soft & Floral',
        hint: 'Velvety rose, jasmine, tuberose, and delicate musk',
        weights: { 'musk-veil': 4, paradoxe: 4, rajnigandha: 4, 'rose-oudh': 3 },
      },
      {
        id: 'woody',
        label: 'Woody & Smoky',
        hint: 'Deep agarwood, warm oud, and refined smoky tobacco',
        weights: { 'white-oudh': 5, 'tobacco-musk': 5, 'rose-oudh': 3 },
      },
      {
        id: 'spicy',
        label: 'Warm & Spiced',
        hint: 'Roasted coffee, cardamom, cinnamon, and amber vanilla',
        weights: { qahwa: 5, paradoxe: 2, 'musk-veil': 2 },
      },
    ],
  },
  {
    id: 'occasion',
    prompt: 'When will you wear it most?',
    subtitle: 'Our non-alcoholic oils unfold slowly over 8 to 10 hours on the skin.',
    options: [
      {
        id: 'daily',
        label: 'Daily Signature',
        hint: 'Composed, effortless wear from morning through evening',
        weights: { atlantic: 3, 'musk-veil': 3, 'white-oudh': 3 },
      },
      {
        id: 'evening',
        label: 'Evenings & Celebrations',
        hint: 'Weddings, dinners, and memorable festive nights',
        weights: { 'rose-oudh': 4, 'tobacco-musk': 4, qahwa: 3 },
      },
      {
        id: 'intimate',
        label: 'Quiet & Personal',
        hint: 'Close-to-skin comfort for unhurried moments',
        weights: { rajnigandha: 4, paradoxe: 3, 'musk-veil': 2 },
      },
      {
        id: 'gift',
        label: 'A Thoughtful Gift',
        hint: 'Universally admired luxury in a satin presentation box',
        weights: { 'rose-oudh': 3, 'white-oudh': 3, paradoxe: 3, 'musk-veil': 2 },
      },
    ],
  },
  {
    id: 'intensity',
    prompt: 'How do you like your scent to feel?',
    subtitle: 'Choose the mood and depth you prefer as the oil warms.',
    options: [
      {
        id: 'airy',
        label: 'Crisp & Uplifting',
        hint: 'Bright, clean, and gracefully understated',
        weights: { atlantic: 4, rajnigandha: 3 },
      },
      {
        id: 'velvet',
        label: 'Soft & Velvety',
        hint: 'Creamy, smooth, and subtly sweet on the skin',
        weights: { 'musk-veil': 4, paradoxe: 4, rajnigandha: 2 },
      },
      {
        id: 'cozy',
        label: 'Rich & Comforting',
        hint: 'Warm spice, lush petals, and inviting depth',
        weights: { qahwa: 4, 'rose-oudh': 3, paradoxe: 1 },
      },
      {
        id: 'bold',
        label: 'Bold & Commanding',
        hint: 'Deep, intense, and unmistakably distinguished',
        weights: { 'tobacco-musk': 4, 'white-oudh': 4, 'rose-oudh': 2 },
      },
    ],
  },
  {
    id: 'note',
    prompt: 'Pick one signature note you never tire of',
    subtitle: 'Your final choice helps us pinpoint your exact match.',
    options: [
      {
        id: 'petals',
        label: 'Rose & White Blooms',
        hint: 'Fresh petals, jasmine, neroli, or night-blooming tuberose',
        weights: { 'rose-oudh': 4, rajnigandha: 4, paradoxe: 3 },
      },
      {
        id: 'oud',
        label: 'Oud & Precious Woods',
        hint: 'Agarwood, cedarwood, vetiver, and smooth sandalwood',
        weights: { 'white-oudh': 4, 'rose-oudh': 2, atlantic: 3 },
      },
      {
        id: 'musk-tobacco',
        label: 'Musk & Smoked Tobacco',
        hint: 'Sensual musk, warm amber, and earthy sweet tobacco',
        weights: { 'tobacco-musk': 4, 'musk-veil': 4 },
      },
      {
        id: 'gourmand',
        label: 'Coffee, Spice & Vanilla',
        hint: 'Roasted qahwa, cardamom, praline, and soft tonka bean',
        weights: { qahwa: 4, paradoxe: 2 },
      },
    ],
  },
];

const ATTARS = PRODUCTS.filter((p) => p.category === 'attar');

export function ScentQuiz({
  customReviews = {},
  onAddToOrder,
  onOpenDetail,
}: ScentQuizProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const currentQuestion = QUESTIONS[stepIndex];

  const handleSelectOption = (questionId: string, optionId: string) => {
    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);

    if (stepIndex < QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setIsComplete(true);
    }
  };

  const handleBack = () => {
    if (isComplete) {
      setIsComplete(false);
      setStepIndex(QUESTIONS.length - 1);
    } else if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setStepIndex(0);
    setIsComplete(false);
  };

  const recommendation = useMemo(() => {
    const scores: Record<string, number> = {};
    for (const attar of ATTARS) {
      scores[attar.id] = 0;
    }

    for (const question of QUESTIONS) {
      const selectedId = answers[question.id];
      if (!selectedId) continue;
      const option = question.options.find((opt) => opt.id === selectedId);
      if (!option) continue;
      for (const [productId, weight] of Object.entries(option.weights)) {
        if (productId in scores) {
          scores[productId] += weight;
        }
      }
    }

    const ranked = [...ATTARS].sort((a, b) => scores[b.id] - scores[a.id]);
    const primary = ranked[0] ?? ATTARS[0];
    const runnerUp = ranked[1] ?? ATTARS[1];

    const selectedLabels = QUESTIONS.map((q) => {
      const opt = q.options.find((o) => o.id === answers[q.id]);
      return opt?.label.toLowerCase();
    }).filter((label): label is string => Boolean(label));

    return { primary, runnerUp, selectedLabels };
  }, [answers]);

  const handleAdd = (product: Product) => {
    onAddToOrder(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  const progressPct = isComplete
    ? 100
    : Math.round(((stepIndex + 1) / QUESTIONS.length) * 100);

  return (
    <section
      id="scent-quiz"
      aria-labelledby="scent-quiz-heading"
      className="border-b border-[#E5DDD0] bg-[#F1ECE3] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Editorial Intro Column */}
          <div className="lg:col-span-4">
            <p className="font-display text-lg italic text-[#87631F]">
              Personal Consultation
            </p>
            <h2
              id="scent-quiz-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]"
            >
              Find Your Signature Attar
            </h2>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-[#5E5348]">
              Answer four brief questions about the notes, mood, and moments you
              love, and we will pair you with the Rooh attar crafted for your skin.
            </p>

            {/* Step Progress Summary */}
            <div className="mt-6 border-t border-[#DFD5C5] pt-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#5E5348] tabular-nums">
                <span>
                  {isComplete
                    ? 'Consultation Complete'
                    : `Question 0${stepIndex + 1} of 0${QUESTIONS.length}`}
                </span>
                <span>{progressPct}%</span>
              </div>
              <div
                className="mt-2 h-[2px] w-full bg-[#DFD5C5]"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-[#87631F] transition-[width] duration-300 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {(stepIndex > 0 || isComplete) && (
                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C433B] hover:text-[#181411] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#87631F] hover:text-[#181411] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Start Over</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Question or Recommendation Panel */}
          <div className="lg:col-span-8">
            {!isComplete ? (
              <div className="border border-[#E5DDD0] bg-[#FAF7F2] p-6 sm:p-8">
                <h3 className="font-display text-[1.65rem] sm:text-[1.85rem] font-semibold leading-snug text-[#181411]">
                  {currentQuestion.prompt}
                </h3>
                <p className="mt-1.5 text-sm text-[#5E5348]">
                  {currentQuestion.subtitle}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {currentQuestion.options.map((option) => {
                    const isSelected = answers[currentQuestion.id] === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, option.id)
                        }
                        aria-pressed={isSelected}
                        className={`group flex flex-col items-start justify-between border p-5 text-left transition-[border-color,background-color,transform] duration-150 cursor-pointer hover:-translate-y-0.5 ${
                          isSelected
                            ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                            : 'border-[#E5DDD0] bg-white text-[#181411] hover:border-[#87631F]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-display text-[1.3rem] font-semibold leading-snug">
                            {option.label}
                          </span>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                              isSelected ? 'text-[#D4B26A]' : 'text-[#87631F]'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <span
                          className={`mt-1.5 text-xs leading-relaxed ${
                            isSelected ? 'text-[#C9BFA9]' : 'text-[#5E5348]'
                          }`}
                        >
                          {option.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="border border-[#E5DDD0] bg-white">
                <div className="grid sm:grid-cols-12">
                  <div className="aspect-square bg-[#F1ECE3] sm:col-span-5 sm:aspect-auto">
                    <img loading="lazy" decoding="async"
                      src={recommendation.primary.image}
                      alt={recommendation.primary.alt}
                      width={640}
                      height={640}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col p-6 sm:col-span-7 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5348]">
                      <span className="font-semibold text-[#87631F]">
                        Your Match
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{recommendation.primary.family}</span>
                      {recommendation.primary.volume && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {recommendation.primary.volume}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-[1.85rem] font-semibold leading-tight text-[#181411]">
                      {recommendation.primary.name}
                    </h3>

                    <div className="mt-1.5">
                      {(() => {
                        const stats = getProductRatingStats(
                          recommendation.primary,
                          customReviews[recommendation.primary.id]
                        );
                        return (
                          <StarRating
                            rating={stats.rating}
                            reviewCount={stats.reviewCount}
                            size="sm"
                            onClickCount={() => onOpenDetail(recommendation.primary)}
                          />
                        );
                      })()}
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2.5 tabular-nums">
                      <span className="text-lg font-semibold text-[#181411]">
                        {formatINR(recommendation.primary.price)}
                      </span>
                      <span className="text-sm text-[#7A6F64] line-through">
                        {formatINR(recommendation.primary.mrp)}
                      </span>
                      <span className="text-xs font-medium text-[#1E5B41]">
                        50% off
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#423A33]">
                      {recommendation.primary.description}
                    </p>

                    <p className="mt-3 border-t border-[#EEE8DD] pt-3 text-xs leading-relaxed text-[#5E5348]">
                      <strong className="font-semibold text-[#181411]">
                        Key notes:
                      </strong>{' '}
                      {recommendation.primary.notes}
                    </p>

                    <div className="mt-3 border-t border-[#EEE8DD] pt-2.5">
                      <IntensityScale
                        intensity={recommendation.primary.intensity}
                        variant="compact"
                      />
                    </div>

                    {recommendation.selectedLabels.length > 0 && (
                      <p className="mt-2 text-xs text-[#7A6F64]">
                        Matched for {recommendation.selectedLabels.slice(0, 3).join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-5 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleAdd(recommendation.primary)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 bg-[#181411] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap"
                      >
                        {justAddedId === recommendation.primary.id ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-[#D4B26A]"
                              aria-hidden="true"
                            />
                            <span>Added to Order</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add to Order</span>
                          </>
                        )}
                      </button>

                      <a
                        href={buildSingleProductWhatsAppUrl(recommendation.primary)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 bg-[#1E5B41] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#164732] whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Order on WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(recommendation.primary)}
                        className="inline-flex min-h-[42px] items-center justify-center border border-[#DFD5C5] px-4 py-2 text-xs font-semibold text-[#181411] transition-colors hover:border-[#181411] cursor-pointer whitespace-nowrap"
                      >
                        Full Details
                      </button>
                    </div>
                  </div>
                </div>

                {/* Secondary Alternative Pairing */}
                <div className="flex flex-col gap-3 border-t border-[#E5DDD0] bg-[#FAF7F2] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs text-[#5E5348]">
                    <span>Also worth exploring: </span>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(recommendation.runnerUp)}
                      className="font-semibold text-[#181411] underline decoration-[#C2A05A] underline-offset-4 hover:text-[#87631F] cursor-pointer"
                    >
                      {recommendation.runnerUp.name}
                    </button>
                    <span className="text-[#7A6F64]">
                      {' '}
                      · {recommendation.runnerUp.family} ({formatINR(recommendation.runnerUp.price)})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#87631F] hover:text-[#181411] transition-colors cursor-pointer sm:self-auto whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retake Quiz</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
