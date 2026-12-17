'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FlaskConical,
  HelpCircle,
  Network,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { CURRICULUM } from '@/lib/curriculum';
import { useProgress } from '@/components/sidebar';

export type ExplorerTabId = 'Protocols' | 'CLI' | 'Troubleshoot' | 'Quiz' | 'Lab';

const COURSE_SUBTITLES: Record<string, string> = {
  'ccna-1': 'Introduction to Networks',
  'ccna-2': 'Switching, Routing and Wireless Essentials',
  'ccna-3': 'Enterprise Networking, Security and Automation',
};

const QUICK_NAV_ITEMS: {
  id: ExplorerTabId;
  label: string;
  hash: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'Protocols', label: 'Protocols', hash: 'protocols', icon: Network },
  { id: 'CLI', label: 'CLI', hash: 'cli', icon: Terminal },
  { id: 'Troubleshoot', label: 'Troubleshoot', hash: 'troubleshoot', icon: Wrench },
  { id: 'Quiz', label: 'Quiz', hash: 'quiz', icon: HelpCircle },
  { id: 'Lab', label: 'Lab', hash: 'lab', icon: FlaskConical },
];

interface CourseExplorerSidebarProps {
  /** Controls visibility of the toggleable drawer */
  isOpen: boolean;
  /** Called when closing via close button, backdrop click, Escape key, or item click */
  onClose: () => void;
  /** Active course filter on Home page (0 = All, 1 = CCNA 1, 2 = CCNA 2, 3 = CCNA 3) */
  selectedCourse?: number;
  /** Optional handler when used on Home page to filter course content */
  onSelectCourse?: (courseNumber: number) => void;
  /** Currently active main tab on Home page */
  activeTab?: ExplorerTabId;
  /** Handler when clicking Protocols / CLI / Troubleshoot / Quiz / Lab on Home page */
  onSelectTab?: (tab: ExplorerTabId) => void;
  /** Active courseId when used on a module page */
  activeCourseId?: string;
  /** Active lesson slug when used on a module page */
  activeSlug?: string;
}

export default function CourseExplorerSidebar({
  isOpen,
  onClose,
  selectedCourse,
  onSelectCourse,
  activeTab,
  onSelectTab,
  activeCourseId,
  activeSlug,
}: CourseExplorerSidebarProps) {
  const { completed } = useProgress();
  const [openCourses, setOpenCourses] = useState<Record<string, boolean>>(() =>
    activeCourseId ? { [activeCourseId]: true } : {}
  );

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const toggleCourse = (courseId: string, courseIndex: number) => {
    if (onSelectCourse) {
      onSelectCourse(courseIndex + 1);
    }
    setOpenCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Click-outside backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-[#0F172A]/70 backdrop-blur-[2px] transition-opacity"
      />

      {/* Toggleable Left Sidebar Drawer */}
      <aside
        aria-label="Course explorer navigation"
        className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[86vw] flex-col border-r border-[#334155] bg-[#1E293B] shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#334155] px-4 py-3.5">
          <h3 className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
            Course explorer
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Course Explorer sidebar"
            className="inline-flex items-center justify-center rounded-lg border border-[#334155] bg-[#0F172A] p-1.5 text-[#94A3B8] transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4">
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
              onClick={onClose}
              className="mb-2.5 block w-full rounded-lg border border-[#334155] bg-[#0F172A]/60 px-3 py-2 text-left text-sm font-semibold text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              All courses
            </Link>
          )}

          {/* CCNA 1, CCNA 2, CCNA 3 Collapsible Accordions */}
          <div className="space-y-2">
            {CURRICULUM.map((mod, idx) => {
              const isCourseOpen = Boolean(openCourses[mod.id]);
              const isSelectedCourse =
                selectedCourse === idx + 1 || activeCourseId === mod.id;
              const modCompletedCount = mod.lessons.filter((l) =>
                completed.includes(`${mod.id}/${l.slug}`)
              ).length;

              return (
                <div key={mod.id}>
                  <button
                    type="button"
                    aria-expanded={isCourseOpen}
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
                    {isCourseOpen ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    )}
                  </button>

                  {isCourseOpen && (
                    <ul className="mt-1.5 ml-2.5 space-y-1 border-l-2 border-[#334155] pl-2.5">
                      {mod.lessons.map((lesson) => {
                        const href = `/courses/${mod.id}/${lesson.slug}`;
                        const isDone = completed.includes(
                          `${mod.id}/${lesson.slug}`
                        );
                        const isActiveLesson =
                          activeCourseId === mod.id &&
                          activeSlug === lesson.slug;

                        return (
                          <li key={lesson.slug}>
                            <Link
                              href={href}
                              onClick={onClose}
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

          {/* 5 Interactive Tools Navigation List directly below CCNA 3 (replaces LEARNING PROGRESS) */}
          <div className="mt-5 border-t border-[#334155] pt-4">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
              Interactive Workspace
            </p>
            <nav aria-label="Workspace tools" className="space-y-1.5">
              {QUICK_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const sharedClass = `flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
                  isActive
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-[#334155] bg-[#0F172A]/60 text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
                }`;

                if (onSelectTab) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelectTab(item.id);
                        onClose();
                      }}
                      className={sharedClass}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={`/#${item.hash}`}
                    onClick={onClose}
                    className={sharedClass}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
}
