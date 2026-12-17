'use client';

import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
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
      // Fallback for restricted clipboard contexts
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
      {/* Sub-block Header with Copy Button */}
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

      {/* Line-by-line Command + Plain-English Explanation Rows */}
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
              className="grid grid-cols-1 gap-1 px-3.5 py-2 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-baseline lg:gap-4"
            >
              <span
                className={`break-words font-mono text-xs sm:text-[13px] font-semibold leading-snug ${cmdColor}`}
              >
                {line.command}
              </span>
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
  const visibleSections = CLI_SECTIONS.filter(
    (section) => !course || section.course === course
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="m-0 text-xl font-bold text-[#F8FAFC]">
          CLI verification reference
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
          Complete CCNA 200-301 Cisco IOS configuration and verification
          commands with plain-English explanations. Commands depend on IOS
          platform and feature set.
        </p>
      </div>

      <div className="space-y-5">
        {visibleSections.map((section) => (
          <div
            key={section.id}
            className="rounded-xl border border-[#334155] bg-[#0F172A] p-4 sm:p-5 space-y-4"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#334155] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                    CCNA {section.course}
                  </span>
                  <h3 className="m-0 text-base sm:text-lg font-bold text-[#F8FAFC]">
                    {section.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  {section.summary}
                </p>
              </div>
            </div>

            {/* Configuration & Verification Sub-Blocks */}
            <div className="space-y-3">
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
        ))}
      </div>
    </div>
  );
}
