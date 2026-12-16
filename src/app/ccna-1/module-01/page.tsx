import fs from 'node:fs';
import path from 'node:path';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import {
  RevealSolution,
  TimestampBadge,
  ExamTip,
} from '@/components/ccna/mdx-components';
import InteractiveQuiz from '@/components/ccna/InteractiveQuiz';
import FlashcardDeck from '@/components/ccna/FlashcardDeck';
import {
  module1Questions,
  module1Flashcards,
} from '@/data/ccna-1/module-1-quiz';

export const metadata = {
  title: 'CCNA 1 Module 1: Networking Today | Study Hub',
  description:
    'Complete CCNA 1 ITN Module 1 notes, Packet Tracer troubleshooting labs, flashcards, and 30 practice exam questions.',
};

export default function Ccna1Module1Page() {
  const filePath = path.join(
    process.cwd(),
    'content/ccna-1/module-1/lesson.mdx'
  );
  const rawMdx = fs.readFileSync(filePath, 'utf8');
  // Strip YAML frontmatter block if not using gray-matter
  const content = rawMdx.replace(/^---[\s\S]*?---/, '');

  return (
    <main className="mx-auto max-w-5xl space-y-12 px-6 py-10">
      <header className="border-b border-slate-800 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
          CCNA 1 — Introduction to Networks (ITN)
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-white">
          Module 1: Networking Today
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Complete curriculum notes, clickable video timestamps, Packet Tracer
          troubleshooting, flashcards, and 30 graded exam questions.
        </p>
      </header>

      {/* Section 1: MDX Lesson & Labs */}
      <article className="prose prose-invert prose-slate max-w-none prose-table:border-collapse prose-th:border prose-th:border-slate-700 prose-th:bg-slate-800/70 prose-th:p-3 prose-td:border prose-td:border-slate-800 prose-td:p-3">
        <MDXRemote
          source={content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          components={{ RevealSolution, TimestampBadge, ExamTip }}
        />
      </article>

      {/* Section 2: Interactive Flashcards */}
      <section className="no-print border-t border-slate-800 pt-10">
        <h2 className="mb-6 text-2xl font-bold text-white">
          Rapid Study Flashcards
        </h2>
        <FlashcardDeck cards={module1Flashcards} />
      </section>

      {/* Section 3: Interactive 30-Question Exam */}
      <section className="no-print border-t border-slate-800 pt-10">
        <h2 className="mb-2 text-2xl font-bold text-white">
          Module 1 Practice Exam (30 Questions)
        </h2>
        <p className="mb-6 text-sm text-slate-400">
          Filter by question type and check each answer for immediate rationale
          and CCNA exam tips.
        </p>
        <InteractiveQuiz questions={module1Questions} />
      </section>
    </main>
  );
}