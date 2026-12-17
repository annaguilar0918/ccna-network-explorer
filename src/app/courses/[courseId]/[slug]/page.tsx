import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { CURRICULUM } from '@/lib/curriculum';
import { getModuleStudyMeta } from '@/data/module-study-meta';
import { mdxComponents } from '@/components/ccna/mdx-map';
import ModuleSidebarTrigger from '@/components/module-sidebar-trigger';
import YouTubeCard from '@/components/ccna/youtube-card';
import ModuleSubNav, { SubNavItem } from '@/components/ccna/module-subnav';
import CheckpointCard from '@/components/ccna/checkpoint-card';
import FlashcardDeck from '@/components/ccna/flashcard-deck';
import InteractiveQuiz from '@/components/ccna/interactive-quiz';
import LessonCompleteButton from '@/components/ccna/lesson-complete-button';
import ModuleVisualizer from '@/components/module-visualizer';
import { arpVisualizerData } from '@/data/ccna-data';
import {
  module1Flashcards,
  module1Questions,
} from '@/content/ccna-1/mod-01-quiz';

export function generateStaticParams() {
  return CURRICULUM.flatMap((course) =>
    course.lessons.map((lesson) => ({
      courseId: course.id,
      slug: lesson.slug,
    }))
  );
}

function getLessonContext(courseId: string, slug: string) {
  const course = CURRICULUM.find((c) => c.id === courseId);
  if (!course) return null;
  const lessonIndex = course.lessons.findIndex((l) => l.slug === slug);
  if (lessonIndex === -1) return null;
  return {
    course,
    lesson: course.lessons[lessonIndex],
    lessonIndex,
    prevLesson: lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null,
    nextLesson:
      lessonIndex < course.lessons.length - 1
        ? course.lessons[lessonIndex + 1]
        : null,
  };
}

function readLessonMdx(courseId: string, slug: string): string | null {
  const candidates =
    courseId === 'ccna-1' && slug === 'mod-01-networking-today'
      ? [
          path.join(process.cwd(), 'src/content/ccna-1/module-01/lesson.mdx'),
          path.join(process.cwd(), `src/content/${courseId}/${slug}.mdx`),
        ]
      : [path.join(process.cwd(), `src/content/${courseId}/${slug}.mdx`)];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return raw
        .replace(/^---[\s\S]*?---/, '')
        .trim()
        .replace(/^#\s+.+\r?\n+/, '')
        .trim();
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseId: string; slug: string }>;
}) {
  const { courseId, slug } = await params;
  const ctx = getLessonContext(courseId, slug);
  if (!ctx) return { title: 'Lesson Not Found | CCNA Explorer' };
  return {
    title: `${ctx.lesson.title} | ${ctx.course.code} | CCNA Explorer`,
    description: ctx.lesson.summary,
  };
}

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ courseId: string; slug: string }>;
}) {
  const { courseId, slug } = await params;
  const ctx = getLessonContext(courseId, slug);
  if (!ctx) notFound();

  const { course, lesson, prevLesson, nextLesson } = ctx;
  const mdxContent = readLessonMdx(courseId, slug);
  const studyMeta = getModuleStudyMeta(courseId, slug, lesson.title);

  const isCcna1Mod1 =
    courseId === 'ccna-1' && slug === 'mod-01-networking-today';
  const showArpVisualizer =
    courseId === 'ccna-1' &&
    (slug === 'mod-09-address-resolution' ||
      slug === 'mod-07-ethernet-switching');
  const hasLabSection = isCcna1Mod1 || Boolean(lesson.hasLab) || showArpVisualizer;

  const subNavItems: SubNavItem[] = [
    { id: 'notes', label: 'Notes' },
    ...(hasLabSection ? [{ id: 'lab', label: 'Lab' }] : []),
    ...(isCcna1Mod1
      ? [
          { id: 'flashcards', label: 'Flashcards' },
          { id: 'practice-exam', label: 'Practice Exam' },
        ]
      : []),
    { id: 'checkpoint', label: 'Checkpoint' },
  ];

  const lessonKey = `${courseId}/${slug}`;

  return (
    <div className="min-h-screen bg-[#121212] text-[#f4f4f5]">
      <ModuleSidebarTrigger activeCourseId={courseId} activeSlug={slug} />

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <header className="rounded-[2px] border border-[#27272a] bg-[#18181b] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f59e0b]">
                {course.code} — {course.title}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#f4f4f5]">
                {lesson.title}
              </h1>
            </div>
            <LessonCompleteButton lessonKey={lessonKey} />
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1aa]">
            {lesson.summary}
          </p>
          {lesson.hasLab && (
            <span className="mt-3 inline-flex items-center rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f59e0b]">
              HANDS-ON LAB INCLUDED
            </span>
          )}
        </header>

        <YouTubeCard video={studyMeta.video} />

        <ModuleSubNav items={subNavItems} />

        <section id="notes" className="scroll-mt-28">
          {mdxContent ? (
            <article className="rounded-[2px] border border-[#27272a] bg-[#18181b] p-5 sm:p-7">
              <MDXRemote
                source={mdxContent}
                options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                components={mdxComponents}
              />
            </article>
          ) : (
            <div className="space-y-3 rounded-[2px] border border-[#27272a] bg-[#18181b] p-5">
              <h2 className="text-base font-bold text-[#f4f4f5]">
                Module Study Overview
              </h2>
              <p className="text-sm leading-relaxed text-[#a1a1aa]">
                {lesson.summary}
              </p>
              <p className="text-xs leading-relaxed text-[#71717a]">
                Watch the lecture card above, review the key terms in the
                Checkpoint below, and use the interactive Protocols &amp; Subnet
                Lab, CLI reference, Troubleshoot scenarios, and Quiz on{' '}
                <Link
                  href="/"
                  className="font-semibold text-[#f59e0b] underline"
                >
                  CCNA Explorer Home
                </Link>{' '}
                to reinforce this module.
              </p>
            </div>
          )}
        </section>

        {showArpVisualizer && (
          <section id="lab" className="scroll-mt-28">
            <ModuleVisualizer {...arpVisualizerData} />
          </section>
        )}

        {!isCcna1Mod1 && !showArpVisualizer && lesson.hasLab && (
          <section
            id="lab"
            className="scroll-mt-28 overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0d0d0f]"
          >
            <div className="flex items-center justify-between border-b border-[#27272a] bg-[#18181b] px-4 py-2">
              <span className="font-mono text-xs font-bold text-[#f59e0b]">
                Hands-On CLI Practice Terminal — {lesson.title}
              </span>
              <span className="rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#f59e0b]">
                TERMINAL LAB
              </span>
            </div>
            <div className="space-y-2 p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#f4f4f5]">
              <p className="text-[#71717a]">
                # Practice Objective: {lesson.summary}
              </p>
              <p>
                <span className="text-[#f59e0b]">Router#</span> show
                running-config
              </p>
              <p>
                <span className="text-[#f59e0b]">Router#</span> show ip
                interface brief
              </p>
              <p className="pt-1 text-xs text-[#a1a1aa]">
                Open Packet Tracer or the{' '}
                <Link href="/#cli" className="text-[#f59e0b] underline">
                  CLI &amp; Troubleshoot Workspace
                </Link>{' '}
                to run verification commands for this lab module.
              </p>
            </div>
          </section>
        )}

        {isCcna1Mod1 && (
          <>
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
          </>
        )}

        <CheckpointCard terms={studyMeta.checkpointTerms} />

        <div className="space-y-4 border-t border-[#27272a] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#27272a] bg-[#18181b] px-4 py-3">
            <span className="text-xs font-medium text-[#a1a1aa]">
              Finished reviewing {lesson.title}?
            </span>
            <LessonCompleteButton lessonKey={lessonKey} />
          </div>

          <nav
            aria-label="Module pagination"
            className={`flex flex-wrap items-center gap-4 ${
              prevLesson ? 'justify-between' : 'justify-end'
            }`}
          >
            {prevLesson && (
              <Link
                href={`/courses/${courseId}/${prevLesson.slug}`}
                className="inline-flex flex-col rounded-[2px] border border-[#27272a] bg-[#18181b] px-4 py-2.5 text-left transition hover:border-[#f59e0b]"
              >
                <span className="font-mono text-xs font-bold text-[#f59e0b]">
                  ← Previous Module
                </span>
                <span className="mt-0.5 text-xs text-[#f4f4f5]">
                  {prevLesson.title}
                </span>
              </Link>
            )}

            {nextLesson ? (
              <Link
                href={`/courses/${courseId}/${nextLesson.slug}`}
                className="inline-flex flex-col rounded-[2px] border border-[#f59e0b] bg-[#f59e0b] px-4 py-2.5 text-right transition hover:bg-[#fbbf24]"
              >
                <span className="font-mono text-xs font-bold text-[#0d0d0f]">
                  Next Module →
                </span>
                <span className="mt-0.5 text-xs font-medium text-[#0d0d0f]/85">
                  {nextLesson.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex flex-col rounded-[2px] border border-[#27272a] bg-[#18181b] px-4 py-2.5 text-right transition hover:border-[#f59e0b]"
              >
                <span className="font-mono text-xs font-bold text-[#f59e0b]">
                  Back to All Courses →
                </span>
                <span className="mt-0.5 text-xs text-[#f4f4f5]">
                  CCNA Explorer Home
                </span>
              </Link>
            )}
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
