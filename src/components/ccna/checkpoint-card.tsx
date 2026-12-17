import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { CheckpointTerm } from '@/data/module-study-meta';

export default function CheckpointCard({
  terms,
}: {
  terms: CheckpointTerm[];
}) {
  if (!terms.length) return null;

  return (
    <section
      id="checkpoint"
      className="scroll-mt-20 rounded-2xl border border-[#334155] border-t-2 border-t-[#38BDF8] bg-[#1E293B] p-6 shadow-sm"
    >
      <div className="mb-5 flex items-center gap-2.5 border-b border-[#334155] pb-3.5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#38BDF8]" />
        <div>
          <h2 className="text-lg font-extrabold text-[#F8FAFC]">
            Checkpoint - prove that you got it
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Scan each key term below and make sure you can explain it in your own words before moving on.
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {terms.map((item) => (
          <div
            key={item.term}
            className="rounded-xl border border-[#334155] bg-[#0F172A]/70 p-3.5"
          >
            <dt className="text-sm font-bold text-[#F8FAFC]">{item.term}</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#E2E8F0]">
              {item.explanation}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
