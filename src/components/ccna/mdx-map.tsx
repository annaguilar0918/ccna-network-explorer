import React from 'react';
import {
  RevealSolution,
  ExamTip,
  LabScenario,
} from '@/components/ccna/mdx-components';

export const mdxComponents = {
  RevealSolution,
  ExamTip,
  LabScenario,
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="mb-4 mt-6 text-2xl font-extrabold text-[#F8FAFC]" {...props} />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mb-3 mt-8 flex flex-wrap items-center gap-1 border-b border-[#334155] pb-2 text-xl font-bold text-[#F8FAFC]"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="mb-2 mt-6 text-lg font-semibold text-[#38BDF8]" {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="my-3 leading-relaxed text-[#E2E8F0]" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="my-3 list-disc space-y-1.5 pl-6 text-[#E2E8F0]" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-6 text-[#E2E8F0]" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed text-[#E2E8F0]" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-[#F8FAFC]" {...props} />
  ),
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-6 border-[#334155]" {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="font-medium text-[#38BDF8] underline decoration-[#38BDF8]/50 underline-offset-2 hover:decoration-[#38BDF8]"
      {...props}
    />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="rounded border border-[#334155] bg-[#0F172A] px-1.5 py-0.5 font-mono text-xs text-[#38BDF8]"
      {...props}
    />
  ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      className="my-4 overflow-x-auto rounded-xl border border-[#334155] bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-[#38BDF8] [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[#38BDF8]"
      {...props}
    />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-5 overflow-x-auto rounded-xl border border-[#334155] bg-[#1E293B]">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-[#0F172A]/80" {...props} />
  ),
  tr: (props: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr className="border-b border-[#334155] last:border-b-0" {...props} />
  ),
  th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="border-r border-[#334155] px-3.5 py-2.5 font-bold text-[#F8FAFC] last:border-r-0"
      {...props}
    />
  ),
  td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border-r border-[#334155] px-3.5 py-2.5 text-[#E2E8F0] last:border-r-0"
      {...props}
    />
  ),
};
