import { useEffect, useRef, useState } from 'react';
import { ScentNoteEntry, tokenizeNotesWithGlossary } from '../data/scentNotes';

interface InteractiveNotesTextProps {
  text: string;
  className?: string;
  variant?: 'light' | 'dark';
}

export function InteractiveNotesText({
  text,
  className = '',
  variant = 'light',
}: InteractiveNotesTextProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tokens = tokenizeNotesWithGlossary(text);

  useEffect(() => {
    if (!openKey) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenKey(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenKey(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openKey]);

  const renderNoteButton = (
    tokenText: string,
    entry: ScentNoteEntry,
    idx: number
  ) => {
    const key = `${entry.id}-${idx}`;
    const isOpen = openKey === key;

    return (
      <span
        key={key}
        className="relative inline-block"
        onMouseEnter={() => setOpenKey(key)}
        onMouseLeave={() => setOpenKey((curr) => (curr === key ? null : curr))}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpenKey((curr) => (curr === key ? null : key));
          }}
          aria-expanded={isOpen}
          aria-describedby={isOpen ? `note-tip-${key}` : undefined}
          className={`inline font-medium underline decoration-dotted underline-offset-[3px] transition-colors cursor-pointer ${
            variant === 'dark'
              ? 'text-[#F8F5F0] decoration-[#D4B26A]/85 hover:text-[#D4B26A]'
              : 'text-[#181411] decoration-[#87631F]/80 hover:text-[#87631F]'
          }`}
        >
          {tokenText}
        </button>

        {isOpen && (
          <span
            id={`note-tip-${key}`}
            role="tooltip"
            className={`absolute bottom-full left-1/2 z-40 mb-2 w-60 -translate-x-1/2 border p-3.5 text-left text-[#F7F2E8] shadow-[0_12px_28px_rgba(20,17,15,0.45)] ${
              variant === 'dark'
                ? 'border-[#5E4E39] bg-[#1E1915]'
                : 'border-[#3B322B] bg-[#14110F]'
            }`}
          >
            <span className="block font-display text-base font-semibold leading-tight text-[#E7CFA0]">
              {entry.term}
            </span>
            <span className="mt-0.5 block text-[0.7rem] text-[#B8AE9E]">
              {entry.position} · {entry.character}
            </span>
            <span className="mt-2 block text-[0.76rem] leading-relaxed text-[#E6DEC8]">
              {entry.summary}
            </span>
          </span>
        )}
      </span>
    );
  };

  return (
    <span ref={containerRef} className={className}>
      {tokens.map((token, idx) =>
        token.entry ? (
          renderNoteButton(token.text, token.entry, idx)
        ) : (
          <span key={idx}>{token.text}</span>
        )
      )}
    </span>
  );
}
