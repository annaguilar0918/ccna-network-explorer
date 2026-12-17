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
          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
          : 'border-[#334155] bg-[#1E293B] text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
      }`}
    >
      {isDone ? (
        <>
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          Completed
        </>
      ) : (
        <>
          <Circle className="h-4 w-4 text-[#94A3B8]" />
          Mark Lesson Complete
        </>
      )}
    </button>
  );
}
