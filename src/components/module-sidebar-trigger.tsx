'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PanelLeft } from 'lucide-react';
import CourseExplorerSidebar from '@/components/course-explorer-sidebar';

export default function ModuleSidebarTrigger({
  activeCourseId,
  activeSlug,
}: {
  activeCourseId: string;
  activeSlug: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-[#27272a] bg-[#18181b]/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm font-bold tracking-tight text-[#f4f4f5] hover:text-[#f59e0b] transition"
            >
              CCNA EXPLORER
            </Link>
            <span className="hidden sm:inline-block rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#f59e0b]">
              200-301 LAB
            </span>
          </div>

          <div className="flex h-full items-stretch gap-2">
            <button
              type="button"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 text-xs font-semibold transition ${
                sidebarOpen
                  ? 'border-[#f59e0b] text-[#f59e0b]'
                  : 'border-transparent text-[#a1a1aa] hover:text-[#f4f4f5]'
              }`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
              All Courses
            </button>
            <Link
              href="/"
              className="inline-flex items-center border-b-2 border-transparent px-3 text-xs font-semibold text-[#a1a1aa] transition hover:text-[#f59e0b]"
            >
              ← Workspace
            </Link>
          </div>
        </div>
      </header>

      <CourseExplorerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeCourseId={activeCourseId}
        activeSlug={activeSlug}
      />
    </>
  );
}
