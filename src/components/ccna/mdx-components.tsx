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
    <div className="my-4 rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 p-3.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#f59e0b] hover:underline"
      >
        <span>{open ? '▼ Hide Solution' : `▶ ${title}`}</span>
      </button>
      {open && (
        <div className="mt-3 border-t border-[#f59e0b]/30 pt-3 text-xs sm:text-sm leading-relaxed text-[#f4f4f5]">
          {children}
        </div>
      )}
    </div>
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
    <div className="my-4 rounded-[2px] border border-[#27272a] border-l-2 border-l-[#f59e0b] bg-[#0d0d0f] p-3.5">
      <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">
        {label}
      </p>
      <div className="text-xs sm:text-sm leading-relaxed text-[#f4f4f5]">{children}</div>
    </div>
  );
}

export function LabScenario({
  id = 'lab',
  title = 'Hands-On Troubleshooting Lab',
  children,
}: {
  id?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="my-5 scroll-mt-28 overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0d0d0f]"
    >
      <div className="flex items-center justify-between border-b border-[#27272a] bg-[#18181b] px-4 py-2">
        <span className="font-mono text-xs font-bold text-[#f59e0b]">
          {title}
        </span>
        <span className="rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#f59e0b]">
          TERMINAL LAB
        </span>
      </div>
      <div className="p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#f4f4f5]">
        {children}
      </div>
    </section>
  );
}
