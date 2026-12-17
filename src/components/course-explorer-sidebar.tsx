'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { CURRICULUM } from '@/lib/curriculum';
import { useProgress } from '@/components/sidebar';

const COURSE_SUBTITLES: Record<string, string> = {
  'ccna-1': 'Introduction to Networks',
  'ccna-2': 'Switching, Routing and Wireless Essentials',
  'ccna-3': 'Enterprise Networking, Security and Automation',
};

interface CourseExplorerSidebarProps {
  /** Active course filter on Home page (0 = All, 1 = CCNA 1, 2 = CCNA 2, 3 = CCNA 3) */
  selectedCourse?: number;
  /** Optional handler when used on Home page to filter simulator cards */
  onSelectCourse?: (courseNumber: number) => void;
  /** Active courseId when used on a module page */
  activeCourseId?: string;
  /** Active lesson slug when used on a module page */
  activeSlug?: string;
  /** Optional extra footer block (e.g., Home simulator learning progress) */
  footerSlot?: React.ReactNode;
}

export default function CourseExplorerSidebar({
  selectedCourse,
  onSelectCourse,
  activeCourseId,
  activeSlug,
  footerSlot,
}: CourseExplorerSidebarProps) {
  const { completed } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openCourses, setOpenCourses] = useState<Record<string, boolean>>(() =>
    activeCourseId ? { [activeCourseId]: true } : {}
  );

  const toggleCourse = (courseId: string, courseIndex: number) => {
    if (onSelectCourse) {
      onSelectCourse(courseIndex + 1);
    }
    setOpenCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  return (
    <aside className="w-full shrink-0 border-b border-[#334155] bg-[#1E293B] md:sticky md:top-0 md:h-screen md:w-72 lg:w-80 md:overflow-y-auto md:border-b-0 md:border-r">
      {/* Mobile-only compact toggle header (< 768px) */}
      <div className="flex items-center justify-between px-4 py-3 md:hidden">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
          Course explorer
        </span>
        <button
          type="button"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-[#38BDF8]"
        >
          {mobileOpen ? 'Hide courses' : 'Browse courses'}
          {mobileOpen ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Sidebar Body: always visible on md+ (>= 768px), toggleable on mobile */}
      <div className={`${mobileOpen ? 'block' : 'hidden'} p-4 md:block`}>
        <h3 className="mb-3 hidden text-xs font-bold uppercase tracking-wider text-[#F8FAFC] md:block">
          Course explorer
        </h3>

        {onSelectCourse ? (
          <button
            type="button"
            onClick={() => onSelectCourse(0)}
            className={`mb-2.5 block w-full rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
              selectedCourse === 0
                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-[#334155] bg-[#0F172A]/60 text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
            }`}
          >
            All courses
          </button>
        ) : (
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="mb-2.5 block w-full rounded-lg border border-[#334155] bg-[#0F172A]/60 px-3 py-2 text-left text-sm font-semibold text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
          >
            All courses
          </Link>
        )}

        <div className="space-y-2">
          {CURRICULUM.map((mod, idx) => {
            const isOpen = Boolean(openCourses[mod.id]);
            const isSelectedCourse =
              selectedCourse === idx + 1 || activeCourseId === mod.id;
            const modCompletedCount = mod.lessons.filter((l) =>
              completed.includes(`${mod.id}/${l.slug}`)
            ).length;

            return (
              <div key={mod.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleCourse(mod.id, idx)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${
                    isSelectedCourse
                      ? 'border-[#38BDF8] bg-[#0F172A]/85 text-[#F8FAFC]'
                      : 'border-[#334155] bg-[#0F172A]/50 text-[#E2E8F0] hover:border-[#38BDF8]'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#F8FAFC]">
                      <span>CCNA {idx + 1}</span>
                      <span className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                        {modCompletedCount} / {mod.lessons.length}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-[#94A3B8]">
                      {COURSE_SUBTITLES[mod.id] ?? mod.title}
                    </span>
                  </span>
                  {isOpen ? (
                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                  ) : (
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                  )}
                </button>

                {isOpen && (
                  <ul className="mt-1.5 ml-2.5 space-y-1 border-l-2 border-[#334155] pl-2.5">
                    {mod.lessons.map((lesson) => {
                      const href = `/courses/${mod.id}/${lesson.slug}`;
                      const isDone = completed.includes(`${mod.id}/${lesson.slug}`);
                      const isActiveLesson =
                        activeCourseId === mod.id && activeSlug === lesson.slug;

                      return (
                        <li key={lesson.slug}>
                          <Link
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                              isActiveLesson
                                ? 'border-[#38BDF8] bg-[#38BDF8]/15 font-semibold text-[#F8FAFC]'
                                : 'border-transparent text-[#E2E8F0] hover:border-[#38BDF8]/50 hover:bg-[#0F172A]/70 hover:text-[#38BDF8]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]/70" />
                              )}
                              <span className="truncate" title={lesson.title}>
                                {lesson.title}
                              </span>
                            </span>
                            {lesson.hasLab && (
                              <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F59E0B]">
                                LAB
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {footerSlot}
      </div>
    </aside>
  );
}
