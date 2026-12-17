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
      className="scroll-mt-28 rounded-[2px] border border-[#27272a] border-t-2 border-t-[#f59e0b] bg-[#18181b] p-5"
    >
      <div className="mb-4 flex items-center gap-2.5 border-b border-[#27272a] pb-3">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f59e0b]" />
        <div>
          <h2 className="text-base font-bold text-[#f4f4f5]">
            Checkpoint - prove that you got it
          </h2>
          <p className="text-xs text-[#a1a1aa]">
            Scan each key term below and make sure you can explain it in your own words before moving on.
          </p>
        </div>
      </div>

      <dl className="divide-y divide-[#27272a]">
        {terms.map((item) => (
          <div key={item.term} className="py-2.5 first:pt-0 last:pb-0">
            <dt className="text-xs font-bold text-[#f4f4f5]">{item.term}</dt>
            <dd className="mt-0.5 text-xs leading-relaxed text-[#a1a1aa]">
              {item.explanation}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
