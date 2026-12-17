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
        onClick={() => setFlipped(!flipped)}
        className="flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 p-8 text-center shadow-lg transition hover:border-sky-500"
      >
        <span className="mb-3 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-400">
          {card.category} • Card {index + 1} of {cards.length}
        </span>
        <p className="text-lg font-semibold text-slate-100">
          {flipped ? card.definition : card.term}
        </p>
        <span className="mt-4 text-xs text-slate-400">
          (Click card to {flipped ? 'show term' : 'reveal definition'})
        </span>
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={prev}
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={next}
          className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
        >
          Next Card →
        </button>
      </div>
    </div>
  );
}