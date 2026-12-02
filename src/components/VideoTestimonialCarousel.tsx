import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Plus,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BRAND_INSTAGRAM_HANDLE,
  BRAND_INSTAGRAM_URL,
  PRODUCTS,
  Product,
  formatINR,
} from '../data/catalog';
import { InstagramIcon } from './InstagramIcon';

interface CaptionCue {
  start: number;
  end: number;
  text: string;
}

interface VideoTestimonial {
  id: string;
  customerName: string;
  role: string;
  location: string;
  productId: string;
  rating: number;
  durationSec: number;
  videoSrc: string;
  posterSrc: string;
  posterAlt: string;
  headline: string;
  fullTranscript: string;
  captions: CaptionCue[];
}

const VIDEO_TESTIMONIALS: VideoTestimonial[] = [
  {
    id: 'story-meera',
    customerName: 'Meera Kapoor',
    role: 'Interior Stylist',
    location: 'Chandigarh',
    productId: 'rose-oudh',
    rating: 5,
    durationSec: 12,
    videoSrc: '/videos/meera-rose-oudh.mp4',
    posterSrc: '/images/testimonials/meera-rose-oudh.webp',
    posterAlt: 'Meera Kapoor holding a gold Rooh Rose Oudh attar roll-on bottle in her sunlit living room',
    headline: '“Wore it to a winter wedding—people kept asking what I had on.”',
    fullTranscript:
      'I usually find oud too sharp, but Rose Oudh opens with crisp fresh petals and melts into the warmest wood. One roll on my wrists lasted from the ceremony past midnight.',
    captions: [
      { start: 0, end: 3.8, text: '“I usually find oud too sharp, but Rose Oudh opens with fresh petals…”' },
      { start: 3.8, end: 7.8, text: '“…and melts into the warmest smoky wood on the skin.”' },
      { start: 7.8, end: 13, text: '“One roll on my wrists lasted from the wedding ceremony past midnight.”' },
    ],
  },
  {
    id: 'story-vikram',
    customerName: 'Vikramaditya Singh',
    role: 'Architect',
    location: 'Jaipur',
    productId: 'white-oudh',
    rating: 5,
    durationSec: 12,
    videoSrc: '/videos/vikram-white-oudh.mp4',
    posterSrc: '/images/testimonials/vikram-white-oudh.webp',
    posterAlt: 'Vikramaditya Singh speaking from his timber and stone architecture studio in Jaipur',
    headline: '“Balanced enough for client meetings, deep enough for evenings.”',
    fullTranscript:
      'White Oudh has zero alcohol harshness. It stays composed through a nine-hour workday in Jaipur heat and feels unmistakably tailored—easily my daily signature now.',
    captions: [
      { start: 0, end: 4, text: '“White Oudh has zero alcohol harshness from the very first roll.”' },
      { start: 4, end: 8, text: '“It stays composed through a nine-hour studio day in Jaipur…”' },
      { start: 8, end: 13, text: '“…and carries quietly into the evening. Easily my daily signature.”' },
    ],
  },
  {
    id: 'story-ananya',
    customerName: 'Ananya Deshmukh',
    role: 'Fashion Buyer',
    location: 'Mumbai',
    productId: 'paradoxe',
    rating: 5,
    durationSec: 12,
    videoSrc: '/videos/ananya-paradoxe.mp4',
    posterSrc: '/images/testimonials/ananya-paradoxe.webp',
    posterAlt: 'Ananya Deshmukh smiling in her sunlit Mumbai apartment while sharing her Paradoxe Attar experience',
    headline: '“The jasmine-vanilla dry-down lingered on my dupatta till morning.”',
    fullTranscript:
      'Paradoxe Attar starts bright with neroli and jasmine, then turns into this soft amber-vanilla skin scent. Even the satin presentation box felt ready to gift.',
    captions: [
      { start: 0, end: 4, text: '“Paradoxe starts bright with fresh neroli and jasmine…”' },
      { start: 4, end: 8, text: '“…then settles into a soft amber-vanilla warmth close to the skin.”' },
      { start: 8, end: 13, text: '“The box and thank-you card made unboxing feel genuinely bespoke.”' },
    ],
  },
  {
    id: 'story-zoya',
    customerName: 'Zoya Khan',
    role: 'Hospitality Consultant',
    location: 'Noida',
    productId: 'qahwa',
    rating: 5,
    durationSec: 12,
    videoSrc: '/videos/zoya-qahwa.mp4',
    posterSrc: '/images/testimonials/zoya-qahwa.webp',
    posterAlt: 'Zoya Khan seated in a warm candlelit lounge talking about Khamrah Qahwa Attar',
    headline: '“Roasted coffee, cardamom, and praline—pure evening comfort.”',
    fullTranscript:
      'Khamrah Qahwa is unlike any perfume oil I have tried. That spiced coffee opening draws everyone in, and ordering directly on WhatsApp was effortless.',
    captions: [
      { start: 0, end: 4, text: '“Khamrah Qahwa is unlike any perfume oil I have worn before.”' },
      { start: 4, end: 8, text: '“Roasted coffee and warm cardamom over creamy praline and vanilla…”' },
      { start: 8, end: 13, text: '“…and confirming my order on WhatsApp took less than a minute.”' },
    ],
  },
];

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

interface VideoTestimonialCarouselProps {
  onAddToOrder: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function VideoTestimonialCarousel({
  onAddToOrder,
  onOpenProduct,
}: VideoTestimonialCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [voiceEnabledId, setVoiceEnabledId] = useState<string | null>(null);
  const [times, setTimes] = useState<Record<string, number>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<VideoTestimonial | null>(null);
  const [lightboxPlaying, setLightboxPlaying] = useState(false);
  const [lightboxTime, setLightboxTime] = useState(0);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakTranscript = (text: string, onEnd?: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.onend = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        setLightboxItem(null);
        setLightboxPlaying(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxItem]);

  const pauseAllInlineVideos = () => {
    Object.values(videoRefs.current).forEach((el) => {
      if (el && !el.paused) {
        el.pause();
      }
    });
    setPlayingId(null);
    setVoiceEnabledId(null);
    stopSpeech();
  };

  const handleTogglePlay = (item: VideoTestimonial) => {
    const videoEl = videoRefs.current[item.id];
    if (!videoEl) return;

    if (playingId === item.id && !videoEl.paused) {
      videoEl.pause();
      setPlayingId(null);
      if (voiceEnabledId === item.id) {
        stopSpeech();
        setVoiceEnabledId(null);
      }
      return;
    }

    // Pause any other currently playing video
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== item.id && el && !el.paused) {
        el.pause();
      }
    });
    stopSpeech();
    setVoiceEnabledId(null);

    videoEl
      .play()
      .then(() => {
        setPlayingId(item.id);
      })
      .catch(() => {
        setPlayingId(null);
      });
  };

  const handleToggleVoice = (item: VideoTestimonial) => {
    const videoEl = videoRefs.current[item.id];
    if (voiceEnabledId === item.id) {
      stopSpeech();
      setVoiceEnabledId(null);
      return;
    }

    if (videoEl && videoEl.paused) {
      handleTogglePlay(item);
    }

    setVoiceEnabledId(item.id);
    speakTranscript(item.fullTranscript, () => {
      setVoiceEnabledId((curr) => (curr === item.id ? null : curr));
    });
  };

  const handleSeek = (item: VideoTestimonial, ratio: number) => {
    const videoEl = videoRefs.current[item.id];
    if (!videoEl) return;
    const duration =
      Number.isFinite(videoEl.duration) && videoEl.duration > 0
        ? videoEl.duration
        : item.durationSec;
    const targetTime = Math.max(0, Math.min(duration, ratio * duration));
    videoEl.currentTime = targetTime;
    setTimes((prev) => ({ ...prev, [item.id]: targetTime }));
  };

  const scrollToSlide = (targetIndex: number) => {
    const clamped = Math.max(0, Math.min(VIDEO_TESTIMONIALS.length - 1, targetIndex));
    setActiveSlide(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      track.scrollTo({
        left: card.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const scrollLeft = track.scrollLeft;
    let closestIndex = 0;
    let minDiff = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const diff = Math.abs(el.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveSlide(closestIndex);
  };

  const handleOpenLightbox = (item: VideoTestimonial) => {
    pauseAllInlineVideos();
    setLightboxItem(item);
    setLightboxTime(0);
    setLightboxPlaying(true);
    window.setTimeout(() => {
      lightboxVideoRef.current?.play().catch(() => {
        setLightboxPlaying(false);
      });
    }, 50);
  };

  const handleCloseLightbox = () => {
    stopSpeech();
    lightboxVideoRef.current?.pause();
    setLightboxItem(null);
    setLightboxPlaying(false);
  };

  const handleQuickAdd = (product: Product) => {
    onAddToOrder(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  const getActiveCaption = (item: VideoTestimonial, currentSec: number): string => {
    const cue = item.captions.find(
      (c) => currentSec >= c.start && currentSec < c.end
    );
    return cue?.text ?? item.captions[0].text;
  };

  return (
    <section
      id="stories"
      aria-labelledby="video-testimonials-heading"
      className="bg-[#14110F] py-16 text-[#F7F2E8] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Header + Carousel Controls */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-lg italic text-[#D4B26A]">
              Worn &amp; Remembered
            </p>
            <h2
              id="video-testimonials-heading"
              className="mt-1.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-tight text-[#F7F2E8] [text-wrap:balance]"
            >
              Customer Stories
            </h2>
            <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#BEB4A3]">
              Watch brief impressions from wearers across India—how each
              non-alcoholic attar unfolds on skin, lingers through the evening,
              and arrives ready to gift.
            </p>
            <a
              href={BRAND_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3.5 inline-flex items-center gap-2 text-xs font-semibold text-[#D4B26A] transition-colors hover:text-[#F7F2E8]"
            >
              <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
              <span className="underline decoration-[#D4B26A]/55 underline-offset-4">
                Follow {BRAND_INSTAGRAM_HANDLE} on Instagram for more reels &amp;
                unboxings
              </span>
            </a>
          </div>

          <div className="flex items-center gap-3 self-start md:self-end">
            <span className="mr-1 text-xs font-medium tracking-wider text-[#A89E8E] tabular-nums">
              0{activeSlide + 1} / 0{VIDEO_TESTIMONIALS.length}
            </span>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Previous customer video"
              className="flex h-11 w-11 items-center justify-center border border-[#3B322B] bg-[#1D1815] text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide + 1)}
              disabled={activeSlide === VIDEO_TESTIMONIALS.length - 1}
              aria-label="Next customer video"
              className="flex h-11 w-11 items-center justify-center border border-[#3B322B] bg-[#1D1815] text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel Track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="mt-10 flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {VIDEO_TESTIMONIALS.map((item) => {
            const linkedProduct = PRODUCTS.find((p) => p.id === item.productId);
            const isPlaying = playingId === item.id;
            const currentSec = times[item.id] ?? 0;
            const progressPct = Math.min(
              100,
              (currentSec / item.durationSec) * 100
            );
            const isVoiceOn = voiceEnabledId === item.id;

            return (
              <article
                key={item.id}
                className="flex w-[85%] shrink-0 snap-start flex-col border border-[#2F2721] bg-[#1A1512] sm:w-[47%] lg:w-[31.5%]"
              >
                {/* Vertical Portrait Video Frame */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#110E0C]">
                  <video
                    ref={(el) => {
                      videoRefs.current[item.id] = el;
                    }}
                    src={item.videoSrc}
                    poster={item.posterSrc}
                    playsInline
                    muted
                    loop
                    preload="metadata"
                    aria-label={`Customer testimonial video from ${item.customerName} about ${linkedProduct?.name ?? 'Rooh attar'}`}
                    onTimeUpdate={(e) => {
                      const t = e.currentTarget.currentTime;
                      setTimes((prev) => ({ ...prev, [item.id]: t }));
                    }}
                    onPause={() => {
                      setPlayingId((curr) => (curr === item.id ? null : curr));
                    }}
                    className="h-full w-full object-cover"
                  />

                  {/* Measured Dark Contrast Scrim */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F]/95 via-[#14110F]/30 to-[#14110F]/25"
                    aria-hidden="true"
                  />

                  {/* Top Utility Controls (Timestamp + Voice Narration + Expand) */}
                  <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
                    <span className="bg-[#14110F]/75 px-2.5 py-1 text-[0.7rem] font-medium tracking-wider text-[#E7CFA0] backdrop-blur-xs tabular-nums">
                      {isPlaying
                        ? `${formatSeconds(currentSec)} / ${formatSeconds(item.durationSec)}`
                        : `0:${item.durationSec}`}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleVoice(item)}
                        aria-label={
                          isVoiceOn
                            ? `Mute voice narration for ${item.customerName}`
                            : `Listen to voice narration for ${item.customerName}`
                        }
                        className="flex h-9 w-9 items-center justify-center bg-[#14110F]/75 text-[#F7F2E8] backdrop-blur-xs transition-colors hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer"
                      >
                        {isVoiceOn ? (
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <VolumeX className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenLightbox(item)}
                        aria-label={`Expand testimonial video from ${item.customerName}`}
                        className="flex h-9 w-9 items-center justify-center bg-[#14110F]/75 text-[#F7F2E8] backdrop-blur-xs transition-colors hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Center Play / Pause Trigger */}
                  <button
                    type="button"
                    onClick={() => handleTogglePlay(item)}
                    aria-label={
                      isPlaying
                        ? `Pause testimonial from ${item.customerName}`
                        : `Play testimonial from ${item.customerName}`
                    }
                    className="group absolute inset-0 z-[5] flex items-center justify-center cursor-pointer"
                  >
                    <span
                      className={`flex h-14 w-14 items-center justify-center border border-[#D4B26A]/80 bg-[#14110F]/75 text-[#D4B26A] backdrop-blur-xs transition-[opacity,transform,background-color] duration-200 group-hover:scale-105 group-hover:bg-[#D4B26A] group-hover:text-[#14110F] ${
                        isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Play className="h-5 w-5 translate-x-0.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {/* Bottom Synced Captions & Scrubber */}
                  <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-3.5 pt-8">
                    <p
                      aria-live={isPlaying ? 'polite' : 'off'}
                      className="min-h-[2.75rem] text-[0.84rem] leading-snug text-[#F7F2E8]"
                    >
                      {isPlaying
                        ? getActiveCaption(item, currentSec)
                        : item.headline}
                    </p>

                    {/* Interactive Progress Scrubber */}
                    <button
                      type="button"
                      aria-label={`Seek video for ${item.customerName}`}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = (e.clientX - rect.left) / rect.width;
                        handleSeek(item, ratio);
                      }}
                      className="mt-3 block h-3 w-full py-1 cursor-pointer"
                    >
                      <span className="block h-[2px] w-full bg-[#F7F2E8]/25">
                        <span
                          className="block h-full bg-[#D4B26A] transition-[width] duration-150"
                          style={{ width: `${progressPct}%` }}
                        />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Attribution & Shoppable Fragrance Footer */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-[1.35rem] font-semibold leading-snug text-[#F7F2E8]">
                        {item.customerName}
                      </h3>
                      <p className="text-xs text-[#A89E8E]">
                        {item.role} · {item.location}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tracking-wide text-[#D4B26A] tabular-nums">
                      {item.rating}.0 / 5
                    </span>
                  </div>

                  {linkedProduct && (
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#2A231D] pt-4">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(linkedProduct)}
                        className="flex min-w-0 items-center gap-2.5 text-left group cursor-pointer"
                      >
                        <img decoding="async"
                          src={linkedProduct.image}
                          alt={linkedProduct.alt}
                          width={40}
                          height={40}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 border border-[#2F2721] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#F7F2E8] group-hover:text-[#D4B26A] transition-colors">
                            {linkedProduct.name}
                          </p>
                          <p className="text-xs text-[#A89E8E] tabular-nums">
                            {linkedProduct.family} · {formatINR(linkedProduct.price)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(linkedProduct)}
                        aria-label={`Add ${linkedProduct.name} to your order`}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 border border-[#D4B26A]/50 bg-[#14110F] px-3 py-1.5 text-xs font-semibold text-[#E7CFA0] transition-colors hover:border-[#D4B26A] hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer whitespace-nowrap"
                      >
                        {justAddedId === linkedProduct.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Focused Lightbox Dialog */}
      {lightboxItem && (() => {
        const linkedProduct = PRODUCTS.find(
          (p) => p.id === lightboxItem.productId
        );
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-story-title"
          >
            <div
              className="fixed inset-0 bg-[#0B0908]/85 backdrop-blur-[2px]"
              onClick={handleCloseLightbox}
              aria-hidden="true"
            />

            <div className="relative z-10 grid w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-[#3B322B] bg-[#181411] text-[#F7F2E8] shadow-2xl md:grid-cols-12">
              <button
                type="button"
                onClick={handleCloseLightbox}
                aria-label="Close customer story"
                className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center border border-[#3B322B] bg-[#14110F]/90 text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="relative aspect-[3/4] bg-[#110E0C] md:col-span-6 md:aspect-auto">
                <video
                  ref={lightboxVideoRef}
                  src={lightboxItem.videoSrc}
                  poster={lightboxItem.posterSrc}
                  playsInline
                  muted
                  loop
                  onTimeUpdate={(e) =>
                    setLightboxTime(e.currentTarget.currentTime)
                  }
                  onPlay={() => setLightboxPlaying(true)}
                  onPause={() => setLightboxPlaying(false)}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F]/90 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = lightboxVideoRef.current;
                    if (!el) return;
                    if (el.paused) {
                      el.play().catch(() => {});
                    } else {
                      el.pause();
                    }
                  }}
                  aria-label={lightboxPlaying ? 'Pause video' : 'Play video'}
                  className="absolute bottom-4 left-4 inline-flex items-center gap-2 border border-[#D4B26A]/65 bg-[#14110F]/80 px-3.5 py-2 text-xs font-semibold text-[#E7CFA0] backdrop-blur-xs hover:bg-[#D4B26A] hover:text-[#14110F] transition-colors cursor-pointer"
                >
                  {lightboxPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <span className="absolute bottom-5 right-4 text-xs text-[#E7CFA0] tabular-nums">
                  {formatSeconds(lightboxTime)} /{' '}
                  {formatSeconds(lightboxItem.durationSec)}
                </span>
              </div>

              <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
                <p className="font-display text-base italic text-[#D4B26A]">
                  Verified Wearer Story
                </p>
                <h3
                  id="lightbox-story-title"
                  className="mt-1 font-display text-3xl font-semibold text-[#F7F2E8]"
                >
                  {lightboxItem.customerName}
                </h3>
                <p className="text-xs text-[#A89E8E]">
                  {lightboxItem.role} · {lightboxItem.location}
                </p>

                <div
                  className="mt-3 inline-flex items-center gap-1"
                  aria-label={`Rated ${lightboxItem.rating} out of 5`}
                >
                  {[1, 2, 3, 4, 5].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className="h-3.5 w-3.5 text-[#D4B26A]"
                      fill="#D4B26A"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-1.5 text-xs font-medium text-[#E7CFA0] tabular-nums">
                    {lightboxItem.rating}.0
                  </span>
                </div>

                <blockquote className="mt-5 font-display text-xl leading-relaxed text-[#F7F2E8]">
                  &ldquo;{lightboxItem.fullTranscript}&rdquo;
                </blockquote>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      speakTranscript(lightboxItem.fullTranscript)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4B26A] hover:text-[#F7F2E8] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Listen to quote</span>
                  </button>
                </div>

                {linkedProduct && (
                  <div className="mt-auto border-t border-[#2F2721] pt-6">
                    <p className="text-xs text-[#A89E8E]">Featured Fragrance</p>
                    <div className="mt-2.5 flex items-center gap-3.5">
                      <img loading="lazy" decoding="async"
                        src={linkedProduct.image}
                        alt={linkedProduct.alt}
                        width={56}
                        height={56}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 border border-[#2F2721] object-cover"
                      />
                      <div>
                        <p className="font-display text-xl font-semibold text-[#F7F2E8]">
                          {linkedProduct.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[#BEB4A3] tabular-nums">
                          <span>{formatINR(linkedProduct.price)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{linkedProduct.intensity} Intensity</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(linkedProduct)}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 bg-[#D4B26A] px-4 py-2 text-xs font-semibold text-[#14110F] transition-colors hover:bg-[#E7CFA0] cursor-pointer whitespace-nowrap"
                      >
                        {justAddedId === linkedProduct.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add to Order</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleCloseLightbox();
                          onOpenProduct(linkedProduct);
                        }}
                        className="inline-flex min-h-[42px] items-center justify-center border border-[#3B322B] px-4 py-2 text-xs font-semibold text-[#F7F2E8] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer whitespace-nowrap"
                      >
                        View Fragrance
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
