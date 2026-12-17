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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((o) => !o)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              sidebarOpen
                ? 'border-[#38BDF8] bg-[#38BDF8] text-[#0F172A]'
                : 'border-[#334155] bg-[#1E293B] text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
            All Courses
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] transition hover:underline"
          >
            ← Back to CCNA Network Explorer
          </Link>
        </div>
      </div>

      <CourseExplorerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeCourseId={activeCourseId}
        activeSlug={activeSlug}
      />
    </>
  );
}
