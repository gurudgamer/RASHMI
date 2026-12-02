import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { Product } from '../data/catalog';
import { getMoodBoardForProduct } from '../data/moodBoards';
import { InteractiveNotesText } from './InteractiveNotesText';

interface FragranceMoodBoardProps {
  product: Product;
}

export function FragranceMoodBoard({ product }: FragranceMoodBoardProps) {
  const mood = getMoodBoardForProduct(product.id);
  const [activeFrameIdx, setActiveFrameIdx] = useState<0 | 1>(0);
  const [activeSwatchIdx, setActiveSwatchIdx] = useState<number>(0);
  const [expanded, setExpanded] = useState(false);

  // Reset selections when switching products inside the modal
  useEffect(() => {
    setActiveFrameIdx(0);
    setActiveSwatchIdx(0);
    setExpanded(false);
  }, [product.id]);

  const activeFrame = mood.frames[activeFrameIdx];
  const activeSwatch = mood.swatches[activeSwatchIdx];

  return (
    <section
      aria-labelledby="mood-board-heading"
      className="border-t border-[#2A241E] bg-[#14110F] px-6 py-6 text-[#F8F5F0] sm:px-8 sm:py-7"
    >
      {/* Section Header & Atmosphere Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-base italic text-[#D4B26A]">
            Visual Mood Board
          </p>
          <h3
            id="mood-board-heading"
            className="font-display text-2xl font-semibold leading-tight text-[#F8F5F0]"
          >
            {mood.vibeTitle}
          </h3>
          <p className="mt-1 text-xs text-[#C9BFA9]">{mood.vibeTagline}</p>
        </div>

        <div
          className="inline-flex border border-[#342C24] bg-[#1C1814]"
          role="tablist"
          aria-label="Fragrance atmosphere views"
        >
          {mood.frames.map((frame, idx) => {
            const isSelected = idx === activeFrameIdx;
            return (
              <button
                key={frame.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFrameIdx(idx as 0 | 1)}
                className={`px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#D4B26A] text-[#14110F] font-semibold'
                    : 'text-[#C9BFA9] hover:text-[#F8F5F0]'
                }`}
              >
                {frame.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero Editorial Mood Frame */}
      <div className="mt-5 border border-[#2F2821] bg-[#1B1714]">
        <div
          className={`relative w-full overflow-hidden bg-[#0E0C0A] transition-all duration-300 ${
            expanded ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[16/9]'
          }`}
        >
          <img loading="lazy" decoding="async"
            src={activeFrame.image}
            alt={activeFrame.alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500"
          />

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={
              expanded ? 'Return mood image to widescreen' : 'Expand mood image view'
            }
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-[#F8F5F0]/25 bg-[#14110F]/75 text-[#F8F5F0] backdrop-blur-[2px] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Clean Caption Footer Below Photography */}
        <div className="border-t border-[#2A241E] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-lg font-semibold text-[#F8F5F0]">
              {activeFrame.title}
            </h4>
            <span className="text-[0.7rem] tracking-wide text-[#D4B26A]">
              {activeFrame.label} · {product.family}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#D8CFC0]">
            {activeFrame.caption}
          </p>
          <p className="mt-2.5 border-t border-[#2A241E] pt-2.5 text-xs text-[#C9BFA9]">
            <span className="font-semibold text-[#D4B26A]">Notes pictured: </span>
            <span className="text-[#EAE3D5]">
              <InteractiveNotesText text={activeFrame.linkedNotes} variant="dark" />
            </span>
          </p>
        </div>
      </div>

      {/* Lower Collage Row: Frame Thumbnails + Olfactory Palette Swatches */}
      <div className="mt-4 grid gap-4 md:grid-cols-12">
        {/* 2-Frame Visual Strip */}
        <div className="grid grid-cols-2 gap-2.5 md:col-span-5">
          {mood.frames.map((frame, idx) => {
            const isSelected = idx === activeFrameIdx;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => setActiveFrameIdx(idx as 0 | 1)}
                aria-pressed={isSelected}
                className={`group flex flex-col border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#D4B26A] bg-[#211C17]'
                    : 'border-[#2E2720] bg-[#191512] hover:border-[#6A5A45]'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0E0C0A]">
                  <img loading="lazy" decoding="async"
                    src={frame.image}
                    alt={frame.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-opacity duration-200 ${
                      isSelected ? 'opacity-100' : 'opacity-70 group-hover:opacity-95'
                    }`}
                  />
                </div>
                <div className="px-2.5 py-2">
                  <span
                    className={`block text-[0.7rem] font-semibold ${
                      isSelected ? 'text-[#D4B26A]' : 'text-[#C9BFA9]'
                    }`}
                  >
                    0{idx + 1}. {frame.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[0.7rem] text-[#EAE3D5]">
                    {frame.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Olfactory Color Palette & Sensory Spec */}
        <div className="flex flex-col justify-between border border-[#2E2720] bg-[#191512] p-3.5 md:col-span-7">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[0.7rem] font-semibold tracking-wider text-[#D4B26A]">
                Olfactory Color Study
              </span>
              <span className="text-[0.7rem] text-[#C9BFA9]">
                {activeSwatch.name} — {activeSwatch.noteLink}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {mood.swatches.map((swatch, idx) => {
                const isSelected = idx === activeSwatchIdx;
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => setActiveSwatchIdx(idx)}
                    aria-pressed={isSelected}
                    className={`group flex flex-col border p-1 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#D4B26A] bg-[#241E18]'
                        : 'border-[#2E2720] bg-[#14110F] hover:border-[#6A5A45]'
                    }`}
                  >
                    <span
                      className="block h-7 w-full border border-white/10"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span className="mt-1.5 block truncate text-[0.65rem] font-medium text-[#EAE3D5]">
                      {swatch.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <dl className="mt-3.5 grid grid-cols-1 gap-x-4 gap-y-2 border-t border-[#2A241E] pt-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[0.68rem] text-[#A89E8E]">Best Worn</dt>
              <dd className="mt-0.5 text-[#F2ECE2]">{mood.timeOfDay}</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] text-[#A89E8E]">Tactile Pairing</dt>
              <dd className="mt-0.5 text-[#F2ECE2]">{mood.texturePairing}</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] text-[#A89E8E]">Aesthetic Vibe</dt>
              <dd className="mt-0.5 text-[#F2ECE2]">{mood.sensoryMood}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
