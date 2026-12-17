import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { CURRICULUM } from '@/lib/curriculum';
import { getModuleStudyMeta } from '@/data/module-study-meta';
import { mdxComponents } from '@/components/ccna/mdx-map';
import CourseExplorerSidebar from '@/components/course-explorer-sidebar';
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
  if (!ctx) return { title: 'Lesson Not Found | CCNA Network Explorer' };
  return {
    title: `${ctx.lesson.title} | ${ctx.course.code} | CCNA Network Explorer`,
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
    <div className="min-h-screen bg-[#0F172A] text-[#E2E8F0]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Left Course Explorer Accordion Sidebar */}
          <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
            <CourseExplorerSidebar
              activeCourseId={courseId}
              activeSlug={slug}
            />
          </div>

          {/* Right Module Content Column */}
          <div className="min-w-0 space-y-6">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] transition hover:underline"
              >
                ← Back to CCNA Network Explorer
              </Link>
            </div>

            {/* Module Header Card */}
            <header className="rounded-2xl border border-[#334155] bg-[#1E293B] p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                    {course.code} — {course.title}
                  </p>
                  <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
                    {lesson.title}
                  </h1>
                </div>
                <LessonCompleteButton lessonKey={lessonKey} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                {lesson.summary}
              </p>
              {lesson.hasLab && (
                <span className="mt-3 inline-flex items-center rounded-md border border-[#F59E0B]/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-bold text-[#F59E0B]">
                  HANDS-ON LAB INCLUDED
                </span>
              )}
            </header>

            {/* Single Compact YouTube Card */}
            <YouTubeCard video={studyMeta.video} />

            {/* Slim Sticky Sub-Navigation */}
            <ModuleSubNav items={subNavItems} />

            {/* Notes Section */}
            <section id="notes" className="scroll-mt-20">
              {mdxContent ? (
                <article className="rounded-2xl border border-[#334155] bg-[#1E293B] p-6 sm:p-8 shadow-sm">
                  <MDXRemote
                    source={mdxContent}
                    options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                    components={mdxComponents}
                  />
                </article>
              ) : (
                <div className="space-y-4 rounded-2xl border border-[#334155] bg-[#1E293B] p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-[#F8FAFC]">
                    Module Study Overview
                  </h2>
                  <p className="text-sm leading-relaxed text-[#E2E8F0]">
                    {lesson.summary}
                  </p>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    Watch the lecture card above, review the key terms in the
                    Checkpoint below, and use the interactive protocol library,
                    packet flow animator, CLI reference, and subnetting
                    calculator on{' '}
                    <Link
                      href="/"
                      className="font-semibold text-[#38BDF8] underline"
                    >
                      Explorer Home
                    </Link>{' '}
                    to reinforce this module.
                  </p>
                </div>
              )}
            </section>

            {/* Interactive Lab / ARP Visualizer Section (when applicable outside Module 1 MDX) */}
            {showArpVisualizer && (
              <section id="lab" className="scroll-mt-20">
                <ModuleVisualizer {...arpVisualizerData} />
              </section>
            )}

            {!isCcna1Mod1 && !showArpVisualizer && lesson.hasLab && (
              <section
                id="lab"
                className="scroll-mt-20 overflow-hidden rounded-xl border border-[#334155] bg-[#0B1120] shadow-md"
              >
                <div className="flex items-center justify-between border-b border-[#334155] bg-[#1E293B] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 font-mono text-xs font-bold text-[#38BDF8]">
                      Hands-On CLI Practice Terminal — {lesson.title}
                    </span>
                  </div>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#F59E0B]">
                    TERMINAL LAB
                  </span>
                </div>
                <div className="space-y-2 p-5 font-mono text-xs sm:text-sm leading-relaxed text-[#E2E8F0]">
                  <p className="text-[#94A3B8]">
                    # Practice Objective: {lesson.summary}
                  </p>
                  <p>
                    <span className="text-[#38BDF8]">Router#</span> show
                    running-config
                  </p>
                  <p>
                    <span className="text-[#38BDF8]">Router#</span> show ip
                    interface brief
                  </p>
                  <p className="text-xs text-[#94A3B8] pt-1">
                    Open Packet Tracer or the{' '}
                    <Link href="/" className="text-[#38BDF8] underline">
                      CLI &amp; Troubleshoot Simulator
                    </Link>{' '}
                    to run verification commands for this lab module.
                  </p>
                </div>
              </section>
            )}

            {/* Flashcards & Practice Exam (Module 1) */}
            {isCcna1Mod1 && (
              <>
                <section
                  id="flashcards"
                  className="scroll-mt-20 rounded-2xl border border-[#334155] bg-[#1E293B]/60 p-6"
                >
                  <h2 className="mb-6 text-2xl font-bold text-[#F8FAFC]">
                    Rapid Study Flashcards
                  </h2>
                  <FlashcardDeck cards={module1Flashcards} />
                </section>

                <section
                  id="practice-exam"
                  className="scroll-mt-20 space-y-4 pt-2"
                >
                  <div>
                    <h2 className="text-2xl font-bold text-[#F8FAFC]">
                      Module 1 Practice Exam ({module1Questions.length}{' '}
                      Questions)
                    </h2>
                    <p className="mt-1 text-sm text-[#94A3B8]">
                      Filter by question type and check each answer for
                      immediate rationale and CCNA exam tips.
                    </p>
                  </div>
                  <InteractiveQuiz questions={module1Questions} />
                </section>
              </>
            )}

            {/* Checkpoint Card right before Previous / Next Navigation */}
            <CheckpointCard terms={studyMeta.checkpointTerms} />

            {/* Bottom Mark Complete + Previous / Next Module Navigation */}
            <div className="space-y-4 border-t border-[#334155] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3">
                <span className="text-xs font-medium text-[#94A3B8]">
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
                    className="inline-flex flex-col rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-left transition hover:border-[#38BDF8]"
                  >
                    <span className="text-xs font-bold text-[#38BDF8]">
                      ← Previous Module
                    </span>
                    <span className="mt-0.5 text-xs text-[#E2E8F0]">
                      {prevLesson.title}
                    </span>
                  </Link>
                )}

                {nextLesson ? (
                  <Link
                    href={`/courses/${courseId}/${nextLesson.slug}`}
                    className="inline-flex flex-col rounded-xl border border-[#38BDF8] bg-[#38BDF8] px-4 py-3 text-right transition hover:bg-[#38BDF8]/90"
                  >
                    <span className="text-xs font-extrabold text-[#0F172A]">
                      Next Module →
                    </span>
                    <span className="mt-0.5 text-xs font-medium text-[#0F172A]/85">
                      {nextLesson.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href="/"
                    className="inline-flex flex-col rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-3 text-right transition hover:border-[#38BDF8]"
                  >
                    <span className="text-xs font-bold text-[#38BDF8]">
                      Back to All Courses →
                    </span>
                    <span className="mt-0.5 text-xs text-[#E2E8F0]">
                      CCNA Network Explorer Home
                    </span>
                  </Link>
                )}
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
