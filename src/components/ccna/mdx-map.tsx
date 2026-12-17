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
    <h1 className="mb-4 mt-6 text-2xl font-bold text-[#f4f4f5]" {...props} />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mb-3 mt-7 flex flex-wrap items-center gap-1 border-b border-[#27272a] pb-2 text-lg font-bold text-[#f4f4f5]"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="mb-2 mt-5 text-base font-semibold text-[#f59e0b]" {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="my-2.5 text-sm leading-relaxed text-[#f4f4f5]" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="my-2.5 list-disc space-y-1.5 pl-6 text-sm text-[#f4f4f5]" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="my-2.5 list-decimal space-y-1.5 pl-6 text-sm text-[#f4f4f5]" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed text-[#f4f4f5]" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-[#f4f4f5]" {...props} />
  ),
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-5 border-[#27272a]" {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="font-medium text-[#f59e0b] underline decoration-[#f59e0b]/50 underline-offset-2 hover:decoration-[#f59e0b]"
      {...props}
    />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-xs text-[#f59e0b]"
      {...props}
    />
  ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      className="my-4 overflow-x-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f] p-4 font-mono text-xs leading-relaxed text-[#f59e0b] [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[#f59e0b]"
      {...props}
    />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-4 overflow-x-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f]">
      <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm" {...props} />
    </div>
  ),
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-[#18181b]" {...props} />
  ),
  tr: (props: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr className="border-b border-[#27272a] last:border-b-0" {...props} />
  ),
  th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="border-r border-[#27272a] px-3 py-2 font-semibold text-[#f4f4f5] last:border-r-0"
      {...props}
    />
  ),
  td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border-r border-[#27272a] px-3 py-2 text-[#a1a1aa] last:border-r-0"
      {...props}
    />
  ),
};
