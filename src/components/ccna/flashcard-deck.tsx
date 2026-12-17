'use client';

import React, { useState } from 'react';
import { Flashcard } from '@/content/ccna-1/mod-01-quiz';

export default function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!cards.length) return null;

  const card = cards[index];

  const next = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  };

  const prev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped(!flipped)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className="flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-[2px] border border-[#27272a] bg-[#0d0d0f] p-7 text-center transition hover:border-[#f59e0b]"
      >
        <span className="mb-3 rounded-[2px] border border-[#27272a] bg-[#18181b] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#f59e0b]">
          {card.category} · Card {index + 1} of {cards.length}
        </span>
        <p className="text-base sm:text-lg font-semibold leading-relaxed text-[#f4f4f5]">
          {flipped ? card.definition : card.term}
        </p>
        <span className="mt-4 font-mono text-[11px] text-[#71717a]">
          Click card to {flipped ? 'show term' : 'reveal definition'}
        </span>
      </div>

      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={prev}
          className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-4 py-1.5 text-xs font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={next}
          className="rounded-[2px] bg-[#f59e0b] px-4 py-1.5 text-xs font-bold text-[#0d0d0f] transition hover:bg-[#fbbf24]"
        >
          Next Card →
        </button>
      </div>
    </div>
  );
}
