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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#334155] bg-[#1E293B] p-4 shadow-sm">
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
              label: `True/False (${questions.filter((q) => q.type === 'boolean').length})`,
            },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'border-[#38BDF8] bg-[#38BDF8] text-[#0F172A]'
                  : 'border-[#334155] bg-[#0F172A] text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-1.5 text-sm font-semibold text-[#F8FAFC]">
          Score:{' '}
          <span className="font-mono text-[#38BDF8]">{totalCorrect}</span> /{' '}
          <span className="font-mono text-[#E2E8F0]">{totalAnswered}</span>{' '}
          <span className="text-xs font-normal text-[#94A3B8]">answered</span>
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
            className="rounded-xl border border-[#334155] bg-[#1E293B] p-5 shadow-sm"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
              <span className="font-semibold uppercase tracking-wider text-[#38BDF8]">
                Question {q.id} • {q.topic}
              </span>
              <span className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-0.5 text-[#E2E8F0]">
                {q.type === 'multiple'
                  ? `Choose ${q.correctIndices.length}`
                  : q.type === 'boolean'
                  ? 'True / False'
                  : 'Single Choice'}
              </span>
            </div>

            <p className="mb-4 text-base font-semibold leading-relaxed text-[#F8FAFC]">
              {q.question}
            </p>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const picked = userAns.includes(idx);
                const rightOption = q.correctIndices.includes(idx);

                let style =
                  'border-[#334155] bg-[#0F172A]/70 hover:border-[#38BDF8] text-[#E2E8F0]';
                if (isDone) {
                  if (rightOption) {
                    style =
                      'border-emerald-400 bg-emerald-500/15 text-[#F8FAFC]';
                  } else if (picked && !rightOption) {
                    style = 'border-rose-400 bg-rose-500/15 text-rose-100';
                  }
                } else if (picked) {
                  style =
                    'border-[#38BDF8] bg-[#38BDF8]/15 text-[#F8FAFC]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleOption(q, idx)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition ${style}`}
                  >
                    <span className="mt-0.5 font-mono text-xs font-bold text-[#38BDF8]">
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
                className="mt-4 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#0F172A] transition hover:bg-[#38BDF8]/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check Answer
              </button>
            ) : (
              <div
                className={`mt-4 rounded-lg border p-4 text-sm ${
                  passed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-[#E2E8F0]'
                    : 'border-rose-500/40 bg-rose-500/10 text-[#E2E8F0]'
                }`}
              >
                <p
                  className={`font-bold ${
                    passed ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {passed ? '✓ Correct!' : '✗ Review Needed'}
                </p>
                <p className="mt-1.5 leading-relaxed text-[#E2E8F0]">
                  {q.explanation}
                </p>
                <div className="mt-3 rounded-lg border-l-4 border-[#F59E0B] bg-amber-500/10 px-3 py-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#F59E0B]">
                    Exam Tip:{' '}
                  </span>
                  <span className="text-[#FDE68A]">{q.examTip}</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
