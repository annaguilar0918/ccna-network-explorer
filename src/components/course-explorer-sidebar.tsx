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
  isOpen: boolean;
  onClose: () => void;
  selectedCourse?: number;
  onSelectCourse?: (courseNumber: number) => void;
  activeTab?: ExplorerTabId;
  onSelectTab?: (tab: ExplorerTabId) => void;
  activeCourseId?: string;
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
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-[1px] transition-opacity"
      />

      <aside
        aria-label="Course explorer navigation"
        className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[86vw] flex-col border-r border-[#27272a] bg-[#18181b] shadow-2xl"
      >
        <div className="flex h-14 items-center justify-between border-b border-[#27272a] px-4">
          <h3 className="m-0 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f4f5]">
            Course Explorer
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Course Explorer sidebar"
            className="inline-flex items-center justify-center rounded-[2px] border border-[#27272a] bg-[#0d0d0f] p-1.5 text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="border-b border-[#27272a] p-3">
            {onSelectCourse ? (
              <button
                type="button"
                onClick={() => onSelectCourse(0)}
                className={`block w-full rounded-[2px] border px-3 py-2 text-left text-xs font-semibold transition ${
                  selectedCourse === 0
                    ? 'border-[#f59e0b] bg-[#f59e0b]/10 text-[#f59e0b]'
                    : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b]'
                }`}
              >
                All Courses
              </button>
            ) : (
              <Link
                href="/"
                onClick={onClose}
                className="block w-full rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-3 py-2 text-left text-xs font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
              >
                All Courses
              </Link>
            )}
          </div>

          {/* CCNA 1, CCNA 2, CCNA 3 Accordions separated by hairlines */}
          <div className="divide-y divide-[#27272a] border-b border-[#27272a]">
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
                    className={`flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition ${
                      isSelectedCourse
                        ? 'bg-[#0d0d0f] text-[#f4f4f5]'
                        : 'text-[#f4f4f5] hover:bg-[#0d0d0f]/60'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-xs font-bold text-[#f4f4f5]">
                        <span className={isSelectedCourse ? 'text-[#f59e0b]' : ''}>
                          CCNA {idx + 1}
                        </span>
                        <span className="font-mono text-[11px] font-medium tabular-nums text-[#a1a1aa]">
                          {modCompletedCount}/{mod.lessons.length}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[#71717a]">
                        {COURSE_SUBTITLES[mod.id] ?? mod.title}
                      </span>
                    </span>
                    {isCourseOpen ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#71717a]" />
                    )}
                  </button>

                  {isCourseOpen && (
                    <ul className="border-t border-[#27272a] bg-[#0d0d0f] py-1.5 pl-4 pr-3">
                      {mod.lessons.map((lesson) => {
                        const href = `/courses/${mod.id}/${lesson.slug}`;
                        const isDone = completed.includes(`${mod.id}/${lesson.slug}`);
                        const isActiveLesson =
                          activeCourseId === mod.id && activeSlug === lesson.slug;

                        return (
                          <li key={lesson.slug}>
                            <Link
                              href={href}
                              onClick={onClose}
                              className={`flex items-center justify-between gap-1.5 border-l-2 py-1.5 pl-2.5 pr-1.5 text-xs transition ${
                                isActiveLesson
                                  ? 'border-[#f59e0b] bg-[#18181b] font-semibold text-[#f4f4f5]'
                                  : 'border-[#27272a] text-[#a1a1aa] hover:border-[#f59e0b]/60 hover:text-[#f4f4f5]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {isDone ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22c55e]" />
                                ) : (
                                  <Circle className="h-3.5 w-3.5 shrink-0 text-[#52525b]" />
                                )}
                                <span className="truncate" title={lesson.title}>
                                  {lesson.title}
                                </span>
                              </span>
                              {lesson.hasLab && (
                                <span className="shrink-0 rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-1 py-0.5 font-mono text-[9px] font-bold text-[#f59e0b]">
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

          {/* 5 Workspace Tools directly below CCNA 3 */}
          <div className="p-3">
            <p className="mb-2 px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
              Workspace
            </p>
            <nav aria-label="Workspace tools" className="divide-y divide-[#27272a] border border-[#27272a] bg-[#0d0d0f]">
              {QUICK_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const sharedClass = `flex w-full items-center gap-2.5 border-l-2 px-3 py-2 text-left text-xs font-semibold transition ${
                  isActive
                    ? 'border-[#f59e0b] bg-[#18181b] text-[#f59e0b]'
                    : 'border-transparent text-[#a1a1aa] hover:bg-[#18181b]/70 hover:text-[#f4f4f5]'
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
                      <Icon className="h-3.5 w-3.5 shrink-0" />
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
                    <Icon className="h-3.5 w-3.5 shrink-0" />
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
