'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, Copy, Terminal } from 'lucide-react';
import { CLI_SECTIONS, CliLine } from '@/data/cli-reference-data';

function CommandBlock({
  label,
  accent,
  lines,
}: {
  label: 'Configuration' | 'Verification';
  accent: 'cyan' | 'emerald';
  lines: CliLine[];
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const runnableCommands = lines
      .filter((l) => !l.isHeading)
      .map((l) => l.command)
      .join('\n');
    try {
      await navigator.clipboard.writeText(runnableCommands);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = runnableCommands;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const badgeStyles =
    accent === 'cyan'
      ? 'text-[#38BDF8] border-[#38BDF8]/35 bg-[#38BDF8]/10'
      : 'text-[#34D399] border-[#34D399]/35 bg-[#34D399]/10';

  const cmdColor = accent === 'cyan' ? 'text-[#38BDF8]' : 'text-[#34D399]';

  return (
    <div className="overflow-hidden rounded-xl border border-[#334155] bg-[#0B1120]">
      <div className="flex items-center justify-between gap-2 border-b border-[#334155] bg-[#0F172A] px-3.5 py-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-[0.14em] ${badgeStyles}`}
        >
          <Terminal className="h-3 w-3" />
          {label}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label.toLowerCase()} commands`}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
            copied
              ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
              : 'border-[#334155] bg-[#1E293B] text-[#E2E8F0] hover:border-[#38BDF8] hover:text-[#38BDF8]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="divide-y divide-[#1E293B]">
        {lines.map((line, idx) =>
          line.isHeading ? (
            <div
              key={`${line.command}-${idx}`}
              className="bg-[#1E293B]/45 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]"
            >
              ! {line.command}
            </div>
          ) : (
            <div
              key={`${line.command}-${idx}`}
              className="grid grid-cols-1 gap-1.5 px-3.5 py-2.5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-4"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <span
                  className={`break-words font-mono text-xs sm:text-[13px] font-semibold leading-snug ${cmdColor}`}
                >
                  {line.command}
                </span>
                {line.short && (
                  <span className="inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded border border-[#334155] bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] leading-tight">
                    <span className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
                      Short:
                    </span>
                    <span className="break-words text-[#E2E8F0]">
                      {line.short}
                    </span>
                  </span>
                )}
              </div>
              <span className="text-xs leading-relaxed text-[#94A3B8]">
                {line.explanation}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function CliReference({ course }: { course: number }) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const visibleSections = CLI_SECTIONS.filter(
    (section) => !course || section.course === course
  );

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="m-0 text-xl font-bold text-[#F8FAFC]">
            CLI verification reference
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            Click any topic below to expand Cisco IOS configuration and
            verification commands with plain-English explanations.
          </p>
        </div>
        <span className="font-mono text-xs text-[#94A3B8]">
          {visibleSections.length} topics
        </span>
      </div>

      <div className="space-y-2.5">
        {visibleSections.map((section) => {
          const isOpen = Boolean(openSections[section.id]);
          const cmdCount =
            section.configuration.filter((l) => !l.isHeading).length +
            section.verification.length;

          return (
            <div
              key={section.id}
              className={`overflow-hidden rounded-xl border transition-colors ${
                isOpen
                  ? 'border-[#38BDF8]/60 bg-[#0F172A]'
                  : 'border-[#334155] bg-[#0F172A] hover:border-[#38BDF8]/40'
              }`}
            >
              {/* Collapsible Accordion Header */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleSection(section.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[#1E293B]/45"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <span className="shrink-0 rounded border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                    CCNA {section.course}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#F8FAFC]">
                    {section.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="hidden sm:inline font-mono text-[11px] text-[#94A3B8]">
                    {cmdCount} cmds
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#38BDF8] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </div>
              </button>

              {/* Smooth Accordion Body */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="space-y-3 border-t border-[#334155] px-4 py-4">
                    <p className="text-xs leading-relaxed text-[#94A3B8]">
                      {section.summary}
                    </p>
                    <CommandBlock
                      label="Configuration"
                      accent="cyan"
                      lines={section.configuration}
                    />
                    <CommandBlock
                      label="Verification"
                      accent="emerald"
                      lines={section.verification}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
