'use client';

import React, { useState } from 'react';

export function RevealSolution({
  title = 'Reveal Diagnostic Solution',
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="my-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 print:border-slate-300 print:bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 font-semibold text-amber-400 hover:underline print:hidden"
      >
        <span>{open ? '▼ Hide Solution' : `▶ ${title}`}</span>
      </button>
      {open && (
        <div className="mt-3 border-t border-amber-500/20 pt-3 text-sm leading-relaxed text-slate-200">
          {children}
        </div>
      )}
    </div>
  );
}

export function TimestampBadge({
  time,
  videoId = 'r1dheHIwYZ0',
}: {
  time: string;
  videoId?: string;
}) {
  const parts = time.split(':').map(Number);
  const totalSeconds =
    parts.length === 3
      ? parts[0] * 3600 + parts[1] * 60 + parts[2]
      : parts[0] * 60 + parts[1];

  return (
    <a
      href={`https://www.youtube.com/watch?v=${videoId}&t=${totalSeconds}s`}
      target="_blank"
      rel="noopener noreferrer"
      title={`Jump to ${time} in YouTube lecture`}
      className="ml-2 inline-flex items-center rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-medium text-sky-400 transition hover:bg-sky-500/20 print:hidden"
    >
      ▶ {time}
    </a>
  );
}

export function ExamTip({
  label = 'CCNA Exam Tip',
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-4 rounded-xl border-l-4 border-emerald-500 bg-emerald-500/10 p-4">
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
        {label}
      </p>
      <div className="text-sm leading-relaxed text-slate-200">{children}</div>
    </div>
  );
}
