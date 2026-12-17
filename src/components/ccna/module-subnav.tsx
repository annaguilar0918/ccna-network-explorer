'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export interface SubNavItem {
  id: string;
  label: string;
}

export default function ModuleSubNav({ items }: { items: SubNavItem[] }) {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname]);

  return (
    <nav
      aria-label="Module sections"
      className="sticky top-0 z-20 rounded-xl border border-[#334155] bg-[#0F172A]/95 px-3 py-2.5 shadow-sm backdrop-blur"
    >
      <div className="flex items-center gap-2 overflow-x-auto">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="shrink-0 rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
