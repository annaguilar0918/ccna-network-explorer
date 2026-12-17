import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/ccna/mdx-map';
import CourseExplorerSidebar from '@/components/course-explorer-sidebar';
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
    <div className="min-h-screen bg-[#0F172A] text-[#E2E8F0]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Left Course Explorer Accordion Sidebar */}
          <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
            <CourseExplorerSidebar
              activeCourseId="ccna-1"
              activeSlug="mod-01-networking-today"
            />
          </div>

          <div className="min-w-0 space-y-6">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] transition hover:underline"
              >
                ← Back to CCNA Network Explorer
              </Link>
            </div>

            <header className="rounded-2xl border border-[#334155] bg-[#1E293B] p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                    CCNA 1 — Introduction to Networks (ITN)
                  </p>
                  <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
                    Module 1: Networking Today
                  </h1>
                </div>
                <LessonCompleteButton lessonKey={lessonKey} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                Complete curriculum notes, Packet Tracer troubleshooting,
                flashcards, and 30 graded exam questions.
              </p>
            </header>

            <YouTubeCard video={studyMeta.video} />

            <ModuleSubNav items={subNavItems} />

            {/* Section 1: MDX Lesson & Labs */}
            <section id="notes" className="scroll-mt-20">
              <article className="rounded-2xl border border-[#334155] bg-[#1E293B] p-6 sm:p-8 shadow-sm">
                <MDXRemote
                  source={content}
                  options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                  components={mdxComponents}
                />
              </article>
            </section>

            {/* Section 2: Interactive Flashcards */}
            <section
              id="flashcards"
              className="scroll-mt-20 rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6"
            >
              <h2 className="mb-6 text-2xl font-bold text-[#F8FAFC]">
                Rapid Study Flashcards
              </h2>
              <FlashcardDeck cards={module1Flashcards} />
            </section>

            {/* Section 3: Interactive 30-Question Exam */}
            <section id="practice-exam" className="scroll-mt-20 space-y-4 pt-2">
              <div>
                <h2 className="text-2xl font-bold text-[#F8FAFC]">
                  Module 1 Practice Exam ({module1Questions.length} Questions)
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Filter by question type and check each answer for immediate
                  rationale and CCNA exam tips.
                </p>
              </div>
              <InteractiveQuiz questions={module1Questions} />
            </section>

            {/* Section 4: Checkpoint */}
            <CheckpointCard terms={studyMeta.checkpointTerms} />

            {/* Bottom Mark Complete + Right-Aligned Next Module (Module 1 has no Previous button) */}
            <div className="space-y-4 border-t border-[#334155] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3">
                <span className="text-xs font-medium text-[#94A3B8]">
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
                  className="inline-flex flex-col rounded-xl border border-[#38BDF8] bg-[#38BDF8] px-4 py-3 text-right transition hover:bg-[#38BDF8]/90"
                >
                  <span className="text-xs font-extrabold text-[#0F172A]">
                    Next Module →
                  </span>
                  <span className="mt-0.5 text-xs font-medium text-[#0F172A]/85">
                    Module 2: Basic Switch and End Device Config
                  </span>
                </Link>
              </nav>
            </div>

            <footer className="border-t border-[#334155] pt-4 text-xs text-[#94A3B8]">
              Julie Ann Aguilar · Independent educational simulator · Not
              affiliated with Cisco.
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
