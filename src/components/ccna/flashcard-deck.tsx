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
    <div className="mx-auto max-w-2xl space-y-4">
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
        className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#334155] bg-[#1E293B] p-8 text-center shadow-lg transition hover:border-[#38BDF8]"
      >
        <span className="mb-3 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 text-xs font-semibold text-[#38BDF8]">
          {card.category} • Card {index + 1} of {cards.length}
        </span>
        <p className="text-lg font-semibold leading-relaxed text-[#F8FAFC]">
          {flipped ? card.definition : card.term}
        </p>
        <span className="mt-4 text-xs text-[#94A3B8]">
          (Click card to {flipped ? 'show term' : 'reveal definition'})
        </span>
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={prev}
          className="rounded-lg border border-[#334155] bg-[#1E293B] px-4 py-2 text-xs font-semibold text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-[#F8FAFC]"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={next}
          className="rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#0F172A] transition hover:bg-[#38BDF8]/90"
        >
          Next Card →
        </button>
      </div>
    </div>
  );
}
