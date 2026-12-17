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
  accent: 'amber' | 'green';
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
    accent === 'amber'
      ? 'text-[#f59e0b] border-[#f59e0b]/40 bg-[#f59e0b]/10'
      : 'text-[#22c55e] border-[#22c55e]/40 bg-[#22c55e]/10';

  const cmdColor = accent === 'amber' ? 'text-[#f59e0b]' : 'text-[#22c55e]';

  return (
    <div className="overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0d0d0f]">
      <div className="flex items-center justify-between gap-2 border-b border-[#27272a] bg-[#18181b] px-3.5 py-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${badgeStyles}`}
        >
          <Terminal className="h-3 w-3" />
          {label}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label.toLowerCase()} commands`}
          className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[11px] font-semibold transition ${
            copied
              ? 'border-[#22c55e]/50 bg-[#22c55e]/15 text-[#22c55e]'
              : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] hover:text-[#f59e0b]'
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

      <div className="divide-y divide-[#27272a]/70">
        {lines.map((line, idx) =>
          line.isHeading ? (
            <div
              key={`${line.command}-${idx}`}
              className="bg-[#18181b]/70 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]"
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
                  <span className="inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b] px-2 py-0.5 font-mono text-[11px] leading-tight">
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                      Short:
                    </span>
                    <span className="break-words text-[#f4f4f5]">
                      {line.short}
                    </span>
                  </span>
                )}
              </div>
              <span className="text-xs leading-relaxed text-[#a1a1aa]">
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
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#27272a] pb-3">
        <div>
          <h2 className="m-0 text-base font-bold text-[#f4f4f5]">
            CLI verification reference
          </h2>
          <p className="mt-1 text-xs text-[#a1a1aa]">
            Click any topic below to expand Cisco IOS configuration and
            verification commands with plain-English explanations.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#71717a]">
          {visibleSections.length} topics
        </span>
      </div>

      <div className="divide-y divide-[#27272a] border border-[#27272a] bg-[#0d0d0f]">
        {visibleSections.map((section) => {
          const isOpen = Boolean(openSections[section.id]);
          const cmdCount =
            section.configuration.filter((l) => !l.isHeading).length +
            section.verification.length;

          return (
            <div key={section.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleSection(section.id)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                  isOpen ? 'bg-[#18181b]' : 'hover:bg-[#18181b]/70'
                }`}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <span className="shrink-0 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#f59e0b]">
                    CCNA {section.course}
                  </span>
                  <span className="text-sm font-semibold text-[#f4f4f5]">
                    {section.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-[#71717a]">
                    {cmdCount} cmds
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#f59e0b] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </div>
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="space-y-3 border-t border-[#27272a] bg-[#121212] px-4 py-4">
                    <p className="text-xs leading-relaxed text-[#a1a1aa]">
                      {section.summary}
                    </p>
                    <CommandBlock
                      label="Configuration"
                      accent="amber"
                      lines={section.configuration}
                    />
                    <CommandBlock
                      label="Verification"
                      accent="green"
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
