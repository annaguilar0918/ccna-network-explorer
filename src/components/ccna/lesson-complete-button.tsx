'use client';

import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { useProgress } from '@/components/sidebar';

export default function LessonCompleteButton({
  lessonKey,
}: {
  lessonKey: string;
}) {
  const { completed, toggleLesson } = useProgress();
  const isDone = completed.includes(lessonKey);

  return (
    <button
      type="button"
      onClick={() => toggleLesson(lessonKey)}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${
        isDone
          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-500 hover:text-white'
      }`}
    >
      {isDone ? (
        <>
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          Completed
        </>
      ) : (
        <>
          <Circle className="h-4 w-4 text-slate-500" />
          Mark Lesson Complete
        </>
      )}
    </button>
  );
}
