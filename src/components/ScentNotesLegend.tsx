import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/catalog';
import { SCENT_NOTES, ScentNoteEntry } from '../data/scentNotes';

interface ScentNotesLegendProps {
  onOpenProduct: (product: Product) => void;
}

export function ScentNotesLegend({ onOpenProduct }: ScentNotesLegendProps) {
  const [activeNote, setActiveNote] = useState<ScentNoteEntry>(SCENT_NOTES[0]);

  const matchingProducts = activeNote.productIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((product): product is Product => product !== undefined);

  return (
    <section
      id="notes-legend"
      aria-labelledby="notes-legend-heading"
      className="border-y border-[#E5DDD0] bg-[#F1ECE3] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-display text-lg italic text-[#87631F]">
            Olfactory Glossary
          </p>
          <h2
            id="notes-legend-heading"
            className="mt-1.5 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]"
          >
            Scent Notes Legend
          </h2>
          <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#5E5348]">
            Hover or select any note below—or tap underlined terms inside our
            product descriptions—to explore how each botanical and wood unfolds
            in a non-alcoholic oil.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Interactive Glossary Index */}
          <div
            role="listbox"
            aria-label="Fragrance notes glossary"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7"
          >
            {SCENT_NOTES.map((note, idx) => {
              const isSelected = activeNote.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveNote(note)}
                  onFocus={() => setActiveNote(note)}
                  onClick={() => setActiveNote(note)}
                  className={`flex items-start justify-between gap-3 border px-4 py-3.5 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                      : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#181411] hover:border-[#87631F] hover:bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-[0.7rem] font-medium tabular-nums ${
                          isSelected ? 'text-[#D4B26A]' : 'text-[#87631F]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-[1.2rem] font-semibold leading-snug truncate">
                        {note.term}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-xs truncate ${
                        isSelected ? 'text-[#C9BFA9]' : 'text-[#5E5348]'
                      }`}
                    >
                      {note.position} · {note.character}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Sensory Profile Panel */}
          <div
            aria-live="polite"
            className="flex flex-col border border-[#DFD5C5] bg-white p-6 sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-xs text-[#5E5348]">
              <span className="font-semibold text-[#87631F]">
                {activeNote.position}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeNote.character}</span>
            </div>

            <h3 className="mt-2 font-display text-[2rem] font-semibold leading-tight text-[#181411]">
              {activeNote.term}
            </h3>

            <p className="mt-4 text-[0.95rem] leading-[1.7] text-[#2E2722]">
              {activeNote.summary}
            </p>

            <div className="mt-5 border-t border-[#EEE8DD] pt-4">
              <p className="text-xs font-semibold tracking-wider text-[#87631F]">
                How It Wears on Skin
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5E5348]">
                {activeNote.howItWears}
              </p>
            </div>

            {matchingProducts.length > 0 && (
              <div className="mt-auto border-t border-[#EEE8DD] pt-5">
                <p className="text-xs font-semibold tracking-wider text-[#5E5348]">
                  Featured in Rooh Collection
                </p>
                <ul className="mt-3 space-y-2">
                  {matchingProducts.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="group flex w-full items-center justify-between gap-3 border border-[#E5DDD0] bg-[#FAF7F2] px-3.5 py-2.5 text-left transition-colors hover:border-[#181411] hover:bg-white cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img decoding="async"
                            src={product.image}
                            alt={product.alt}
                            width={36}
                            height={36}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 shrink-0 border border-[#E5DDD0] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="font-display text-base font-semibold leading-tight text-[#181411] truncate group-hover:text-[#87631F] transition-colors">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#5E5348] tabular-nums">
                              {product.family} · {formatINR(product.price)}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[#87631F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
