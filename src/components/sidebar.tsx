"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CURRICULUM } from "@/lib/curriculum";
import { CheckCircle2, Circle, Terminal, Menu, X } from "lucide-react";

const STORAGE_KEY = "ccna_completed_lessons";
const EMPTY_SNAPSHOT = "[]";

function subscribeProgress(callback: () => void) {
  window.addEventListener("ccna-progress-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("ccna-progress-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function getProgressSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerProgressSnapshot(): string {
  return EMPTY_SNAPSHOT;
}

export function useProgress() {
  const raw = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  let completed: string[] = [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      completed = parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    completed = [];
  }

  const toggleLesson = (key: string) => {
    const next = completed.includes(key)
      ? completed.filter((k) => k !== key)
      : [...completed, key];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    window.dispatchEvent(new Event("ccna-progress-updated"));
  };

  return { completed, toggleLesson };
}

export default function Sidebar() {
  const pathname = usePathname();
  const { completed } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-mono text-sm font-bold text-emerald-400">
          <Terminal className="h-4 w-4" />
          CCNA Explorer
        </Link>
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded p-1.5 text-slate-300 hover:bg-slate-800"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation Rail */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } w-full shrink-0 border-r border-slate-800 bg-slate-950 lg:block lg:w-80 lg:h-screen lg:sticky lg:top-0 lg:overflow-y-auto`}
      >
        <div className="hidden border-b border-slate-800 p-5 lg:block">
          <Link href="/" className="flex items-center gap-2.5 font-mono text-base font-bold text-emerald-400">
            <Terminal className="h-5 w-5" />
            CCNA Network Explorer
          </Link>
          <p className="mt-1 text-xs text-slate-400">CCNA 1 • CCNA 2 • CCNA 3 Lab Track</p>
        </div>

        <nav className="space-y-6 p-4">
          {CURRICULUM.map((mod) => {
            const modCompletedCount = mod.lessons.filter((l) =>
              completed.includes(`${mod.id}/${l.slug}`)
            ).length;

            return (
              <div key={mod.id}>
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
                    {mod.code}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400">
                    {modCompletedCount}/{mod.lessons.length}
                  </span>
                </div>

                <ul className="space-y-1">
                  {mod.lessons.map((lesson) => {
                    const href = `/courses/${mod.id}/${lesson.slug}`;
                    const isActive =
                      pathname === href ||
                      (mod.id === "ccna-1" &&
                        lesson.slug === "mod-01-networking-today" &&
                        pathname === "/ccna-1/module-01");
                    const isDone = completed.includes(`${mod.id}/${lesson.slug}`);

                    return (
                      <li key={lesson.slug}>
                        <Link
                          href={href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                            isActive
                              ? "bg-emerald-500/15 font-semibold text-emerald-300 border border-emerald-500/30"
                              : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            {isDone ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </span>
                          {lesson.hasLab && (
                            <span className="ml-1.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-400">
                              LAB
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
