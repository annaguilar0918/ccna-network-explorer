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
      className="sticky top-14 z-20 rounded-[2px] border border-[#27272a] bg-[#18181b]/95 px-2.5 py-2 backdrop-blur"
    >
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="shrink-0 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-3 py-1 text-xs font-semibold text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
