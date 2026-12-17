import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/ccna/mdx-map';
import ModuleSidebarTrigger from '@/components/module-sidebar-trigger';
import YouTubeCard from '@/components/ccna/youtube-card';
import ModuleSubNav from '@/components/ccna/module-subnav';
import CheckpointCard from '@/components/ccna/checkpoint-card';
import LessonCompleteButton from '@/components/ccna/lesson-complete-button';
import InteractiveQuiz from '@/components/ccna/interactive-quiz';
import FlashcardDeck from '@/components/ccna/flashcard-deck';
import { getModuleStudyMeta } from '@/data/module-study-meta';
import {
  module1Questions,
  module1Flashcards,
} from '@/content/ccna-1/mod-01-quiz';

export const metadata = {
  title: 'CCNA 1 Module 1: Networking Today | CCNA Explorer',
  description:
    'Complete CCNA 1 ITN Module 1 notes, Packet Tracer troubleshooting labs, flashcards, and 30 practice exam questions.',
};

export default function Ccna1Module1Page() {
  const filePath = path.join(
    process.cwd(),
    'src/content/ccna-1/module-01/lesson.mdx'
  );
  const rawMdx = fs.readFileSync(filePath, 'utf8');
  const content = rawMdx.replace(/^---[\s\S]*?---/, '').trim();
  const studyMeta = getModuleStudyMeta(
    'ccna-1',
    'mod-01-networking-today',
    'Module 1: Networking Today'
  );
  const lessonKey = 'ccna-1/mod-01-networking-today';

  const subNavItems = [
    { id: 'notes', label: 'Notes' },
    { id: 'lab', label: 'Lab' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'practice-exam', label: 'Practice Exam' },
    { id: 'checkpoint', label: 'Checkpoint' },
  ];

  return (
    <div className="min-h-screen bg-[#121212] text-[#f4f4f5]">
      <ModuleSidebarTrigger
        activeCourseId="ccna-1"
        activeSlug="mod-01-networking-today"
      />

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <header className="rounded-[2px] border border-[#27272a] bg-[#18181b] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f59e0b]">
                CCNA 1 — Introduction to Networks (ITN)
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#f4f4f5]">
                Module 1: Networking Today
              </h1>
            </div>
            <LessonCompleteButton lessonKey={lessonKey} />
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1aa]">
            Complete curriculum notes, Packet Tracer troubleshooting,
            flashcards, and 30 graded exam questions.
          </p>
        </header>

        <YouTubeCard video={studyMeta.video} />

        <ModuleSubNav items={subNavItems} />

        <section id="notes" className="scroll-mt-28">
          <article className="rounded-[2px] border border-[#27272a] bg-[#18181b] p-5 sm:p-7">
            <MDXRemote
              source={content}
              options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
              components={mdxComponents}
            />
          </article>
        </section>

        <section
          id="flashcards"
          className="scroll-mt-28 rounded-[2px] border border-[#27272a] bg-[#18181b] p-5"
        >
          <h2 className="mb-5 text-lg font-bold text-[#f4f4f5]">
            Rapid Study Flashcards
          </h2>
          <FlashcardDeck cards={module1Flashcards} />
        </section>

        <section id="practice-exam" className="scroll-mt-28 space-y-3 pt-1">
          <div>
            <h2 className="text-lg font-bold text-[#f4f4f5]">
              Module 1 Practice Exam ({module1Questions.length} Questions)
            </h2>
            <p className="mt-1 text-xs text-[#a1a1aa]">
              Filter by question type and check each answer for immediate
              rationale and CCNA exam tips.
            </p>
          </div>
          <InteractiveQuiz questions={module1Questions} />
        </section>

        <CheckpointCard terms={studyMeta.checkpointTerms} />

        <div className="space-y-4 border-t border-[#27272a] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#27272a] bg-[#18181b] px-4 py-3">
            <span className="text-xs font-medium text-[#a1a1aa]">
              Finished reviewing Module 1: Networking Today?
            </span>
            <LessonCompleteButton lessonKey={lessonKey} />
          </div>

          <nav
            aria-label="Module pagination"
            className="flex items-center justify-end"
          >
            <Link
              href="/courses/ccna-1/mod-02-basic-switch-end-device-config"
              className="inline-flex flex-col rounded-[2px] border border-[#f59e0b] bg-[#f59e0b] px-4 py-2.5 text-right transition hover:bg-[#fbbf24]"
            >
              <span className="font-mono text-xs font-bold text-[#0d0d0f]">
                Next Module →
              </span>
              <span className="mt-0.5 text-xs font-medium text-[#0d0d0f]/85">
                Module 2: Basic Switch and End Device Config
              </span>
            </Link>
          </nav>
        </div>

        <footer className="border-t border-[#27272a] py-4 font-mono text-[11px] text-[#71717a]">
          CCNA Explorer · Independent educational simulator · Not affiliated
          with Cisco.
        </footer>
      </div>
    </div>
  );
}
