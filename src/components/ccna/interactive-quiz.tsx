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
    <div className="space-y-6">
      {/* Score & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex flex-wrap gap-2">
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
              label: `True / False (${questions.filter((q) => q.type === 'boolean').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-sm font-semibold text-slate-200">
          Score: <span className="text-emerald-400">{totalCorrect}</span> /{' '}
          {totalAnswered} answered
        </div>
      </div>

      {/* Questions List */}
      {filteredQuestions.map((q) => {
        const userAns = selected[q.id] || [];
        const isDone = submitted[q.id];
        const passed = isDone && isCorrect(q);

        return (
          <div
            key={q.id}
            className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider text-sky-400">
                Question {q.id} • {q.topic}
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5">
                {q.type === 'multiple'
                  ? `Choose ${q.correctIndices.length}`
                  : q.type === 'boolean'
                  ? 'True / False'
                  : 'Single Choice'}
              </span>
            </div>

            <p className="mb-4 text-base font-medium text-slate-100">
              {q.question}
            </p>

            <div className="space-y-2">
              {q.options.map((opt, idx) => {
                const picked = userAns.includes(idx);
                const rightOption = q.correctIndices.includes(idx);

                let style =
                  'border-slate-700 bg-slate-800/50 hover:border-slate-500 text-slate-200';
                if (isDone) {
                  if (rightOption) {
                    style =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                  } else if (picked && !rightOption) {
                    style = 'border-rose-500 bg-rose-500/15 text-rose-200';
                  }
                } else if (picked) {
                  style = 'border-sky-500 bg-sky-500/15 text-white';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleOption(q, idx)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition ${style}`}
                  >
                    <span className="mt-0.5 font-mono text-xs font-bold">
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
                className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check Answer
              </button>
            ) : (
              <div
                className={`mt-4 rounded-lg border p-3.5 text-sm ${
                  passed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                }`}
              >
                <p className="font-bold">
                  {passed ? '✓ Correct!' : '✗ Review Needed'}
                </p>
                <p className="mt-1 text-slate-200">{q.explanation}</p>
                <p className="mt-2 text-xs font-medium text-amber-300">
                  Exam Tip: {q.examTip}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}