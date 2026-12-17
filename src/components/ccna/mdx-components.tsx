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
    <div className="my-5 rounded-xl border border-[#F59E0B]/50 bg-amber-500/10 p-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 text-sm font-bold text-[#F59E0B] hover:underline"
      >
        <span>{open ? '▼ Hide Solution' : `▶ ${title}`}</span>
      </button>
      {open && (
        <div className="mt-3 border-t border-[#F59E0B]/30 pt-3 text-sm leading-relaxed text-[#E2E8F0]">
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
    <div className="my-5 rounded-xl border border-[#F59E0B]/40 border-l-4 border-l-[#F59E0B] bg-amber-500/10 p-4">
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
        {label}
      </p>
      <div className="text-sm leading-relaxed text-[#FDE68A]">{children}</div>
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
      className="my-6 scroll-mt-20 overflow-hidden rounded-xl border border-[#334155] bg-[#0B1120] shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#334155] bg-[#1E293B] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 font-mono text-xs font-bold text-[#38BDF8]">
            {title}
          </span>
        </div>
        <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F59E0B]">
          TERMINAL LAB
        </span>
      </div>
      <div className="p-5 font-mono text-xs sm:text-sm leading-relaxed text-[#E2E8F0]">
        {children}
      </div>
    </section>
  );
}
