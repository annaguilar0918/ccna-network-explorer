"use client";

import { useSyncExternalStore } from "react";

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
