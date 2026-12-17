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
      className={`inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-1.5 text-xs font-semibold transition ${
        isDone
          ? 'border-[#22c55e]/60 bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/20'
          : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] hover:text-[#f59e0b]'
      }`}
    >
      {isDone ? (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
          Completed
        </>
      ) : (
        <>
          <Circle className="h-3.5 w-3.5 text-[#71717a]" />
          Mark Lesson Complete
        </>
      )}
    </button>
  );
}
