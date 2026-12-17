import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/ccna/mdx-map';
import LessonCompleteButton from '@/components/ccna/lesson-complete-button';
import InteractiveQuiz from '@/components/ccna/interactive-quiz';
import FlashcardDeck from '@/components/ccna/flashcard-deck';
import {
  module1Questions,
  module1Flashcards,
} from '@/content/ccna-1/mod-01-quiz';

export const metadata = {
  title: 'CCNA 1 Module 1: Networking Today | Study Hub',
  description:
    'Complete CCNA 1 ITN Module 1 notes, Packet Tracer troubleshooting labs, flashcards, and 30 practice exam questions.',
};

export default function Ccna1Module1Page() {
  const filePath = path.join(
    process.cwd(),
    'src/content/ccna-1/module-01/lesson.mdx'
  );
  const rawMdx = fs.readFileSync(filePath, 'utf8');
  // Strip YAML frontmatter block if not using gray-matter
  const content = rawMdx.replace(/^---[\s\S]*?---/, '').trim();

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-6 py-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
        >
          ← Back to CCNA Network Explorer
        </Link>
      </div>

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
        <div className="mt-4">
          <LessonCompleteButton lessonKey="ccna-1/mod-01-networking-today" />
        </div>
      </header>

      {/* Section 1: MDX Lesson & Labs */}
      <article className="max-w-none">
        <MDXRemote
          source={content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          components={mdxComponents}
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
    </div>
  );
}