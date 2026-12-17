import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { CURRICULUM } from '@/lib/curriculum';
import { mdxComponents } from '@/components/ccna/mdx-map';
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
  const isCcna1Mod1 =
    courseId === 'ccna-1' && slug === 'mod-01-networking-today';
  const showArpVisualizer =
    courseId === 'ccna-1' &&
    (slug === 'mod-09-address-resolution' ||
      slug === 'mod-07-ethernet-switching');

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-6 py-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
        >
          ← Back to CCNA Network Explorer
        </Link>
      </div>

      <header className="border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
              {course.code} — {course.title}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-white">
              {lesson.title}
            </h1>
          </div>
          <LessonCompleteButton lessonKey={`${courseId}/${slug}`} />
        </div>
        <p className="mt-3 text-sm text-slate-400">{lesson.summary}</p>
        {lesson.hasLab && (
          <span className="mt-3 inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-400">
            HANDS-ON LAB INCLUDED
          </span>
        )}
      </header>

      {showArpVisualizer && (
        <section>
          <ModuleVisualizer {...arpVisualizerData} />
        </section>
      )}

      {mdxContent ? (
        <article className="max-w-none">
          <MDXRemote
            source={mdxContent}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            components={mdxComponents}
          />
        </article>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Module Overview</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {lesson.summary}
          </p>
          <p className="text-xs text-slate-400">
            Full MDX study notes for this module are being expanded. Use the
            interactive protocol library, packet flow animator, CLI reference,
            and subnetting calculator on the{' '}
            <Link href="/" className="text-sky-400 underline hover:text-sky-300">
              Explorer Home
            </Link>{' '}
            to practice these topics right now.
          </p>
        </section>
      )}

      {isCcna1Mod1 && (
        <>
          <section className="no-print border-t border-slate-800 pt-10">
            <h2 className="mb-6 text-2xl font-bold text-white">
              Rapid Study Flashcards
            </h2>
            <FlashcardDeck cards={module1Flashcards} />
          </section>

          <section className="no-print border-t border-slate-800 pt-10">
            <h2 className="mb-2 text-2xl font-bold text-white">
              Module 1 Practice Exam ({module1Questions.length} Questions)
            </h2>
            <p className="mb-6 text-sm text-slate-400">
              Filter by question type and check each answer for immediate
              rationale and CCNA exam tips.
            </p>
            <InteractiveQuiz questions={module1Questions} />
          </section>
        </>
      )}

      <nav className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
        {prevLesson ? (
          <Link
            href={`/courses/${courseId}/${prevLesson.slug}`}
            className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            ← {prevLesson.title}
          </Link>
        ) : (
          <Link
            href="/"
            className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            ← Explorer Home
          </Link>
        )}

        {nextLesson && (
          <Link
            href={`/courses/${courseId}/${nextLesson.slug}`}
            className="rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-500"
          >
            {nextLesson.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
