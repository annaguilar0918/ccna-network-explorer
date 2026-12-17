'use client';

import React, { useState } from 'react';
import { QuizQuestion } from '@/content/ccna-1/mod-01-quiz';

export default function InteractiveQuiz({
  questions,
}: {
  questions: QuizQuestion[];
}) {
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Record<number, number[]>>({});
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});

  const filteredQuestions =
    filter === 'all' ? questions : questions.filter((q) => q.type === filter);

  const toggleOption = (q: QuizQuestion, idx: number) => {
    if (submitted[q.id]) return;

    setSelected((prev) => {
      const current = prev[q.id] || [];
      if (q.type === 'multiple') {
        return {
          ...prev,
          [q.id]: current.includes(idx)
            ? current.filter((i) => i !== idx)
            : [...current, idx],
        };
      }
      return { ...prev, [q.id]: [idx] };
    });
  };

  const checkAnswer = (qId: number) => {
    setSubmitted((prev) => ({ ...prev, [qId]: true }));
  };

  const isCorrect = (q: QuizQuestion) => {
    const userAns = [...(selected[q.id] || [])].sort();
    const correctAns = [...q.correctIndices].sort();
    return (
      userAns.length === correctAns.length &&
      userAns.every((val, index) => val === correctAns[index])
    );
  };

  const totalAnswered = Object.keys(submitted).length;
  const totalCorrect = questions.filter(
    (q) => submitted[q.id] && isCorrect(q)
  ).length;

  return (
    <div className="space-y-4">
      {/* Score & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#27272a] bg-[#18181b] p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${questions.length})` },
            {
              id: 'single',
              label: `Multiple Choice (${questions.filter((q) => q.type === 'single').length})`,
            },
            {
              id: 'multiple',
              label: `Multi-Select (${questions.filter((q) => q.type === 'multiple').length})`,
            },
            {
              id: 'scenario',
              label: `Troubleshooting (${questions.filter((q) => q.type === 'scenario').length})`,
            },
            {
              id: 'boolean',
              label: `True/False (${questions.filter((q) => q.type === 'boolean').length})`,
            },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-[2px] border px-2.5 py-1 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0d0d0f]'
                  : 'border-[#27272a] bg-[#0d0d0f] text-[#a1a1aa] hover:border-[#f59e0b] hover:text-[#f4f4f5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#f4f4f5]">
          Score: <span className="text-[#22c55e]">{totalCorrect}</span> /{' '}
          {totalAnswered} <span className="font-sans font-normal text-[#71717a]">answered</span>
        </div>
      </div>

      {/* Questions List (hairline divided inside single container) */}
      <div className="divide-y divide-[#27272a] rounded-[2px] border border-[#27272a] bg-[#18181b]">
        {filteredQuestions.map((q) => {
          const userAns = selected[q.id] || [];
          const isDone = submitted[q.id];
          const passed = isDone && isCorrect(q);

          return (
            <div key={q.id} className="p-4 sm:p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#71717a]">
                <span className="font-semibold text-[#f59e0b]">
                  Question {q.id} · {q.topic}
                </span>
                <span className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-0.5 text-[#a1a1aa]">
                  {q.type === 'multiple'
                    ? `Choose ${q.correctIndices.length}`
                    : q.type === 'boolean'
                    ? 'True / False'
                    : 'Single Choice'}
                </span>
              </div>

              <p className="mb-3.5 text-sm sm:text-base font-semibold leading-relaxed text-[#f4f4f5]">
                {q.question}
              </p>

              <div className="space-y-1.5">
                {q.options.map((opt, idx) => {
                  const picked = userAns.includes(idx);
                  const rightOption = q.correctIndices.includes(idx);

                  let style =
                    'border-[#27272a] bg-[#0d0d0f] hover:border-[#f59e0b] text-[#f4f4f5]';
                  if (isDone) {
                    if (rightOption) {
                      style = 'border-[#22c55e] bg-[#22c55e]/10 text-[#f4f4f5]';
                    } else if (picked && !rightOption) {
                      style = 'border-rose-500 bg-rose-500/10 text-rose-200';
                    }
                  } else if (picked) {
                    style = 'border-[#f59e0b] bg-[#f59e0b]/12 text-[#f4f4f5]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleOption(q, idx)}
                      className={`flex w-full items-start gap-3 rounded-[2px] border px-3 py-2.5 text-left text-xs sm:text-sm transition ${style}`}
                    >
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#f59e0b]">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {!isDone ? (
                <button
                  type="button"
                  disabled={userAns.length === 0}
                  onClick={() => checkAnswer(q.id)}
                  className="mt-3.5 rounded-[2px] bg-[#f59e0b] px-4 py-1.5 text-xs font-bold text-[#0d0d0f] transition hover:bg-[#fbbf24] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check Answer
                </button>
              ) : (
                <div
                  className={`mt-3.5 border-l-2 bg-[#0d0d0f] p-3.5 text-xs sm:text-sm ${
                    passed ? 'border-[#22c55e]' : 'border-rose-500'
                  }`}
                >
                  <p
                    className={`font-bold ${
                      passed ? 'text-[#22c55e]' : 'text-rose-400'
                    }`}
                  >
                    {passed ? '✓ Correct' : '✗ Review Needed'}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#f4f4f5]">
                    {q.explanation}
                  </p>
                  <p className="mt-2 border-t border-[#27272a] pt-2 text-xs text-[#a1a1aa]">
                    <span className="font-mono font-semibold text-[#f59e0b]">
                      Exam Tip:{' '}
                    </span>
                    {q.examTip}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
