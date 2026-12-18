'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  GitBranch,
  Network,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Terminal,
} from 'lucide-react';
import { BADGE_META, IsoNodeKind } from '@/data/protocol-explorer-data';
import {
  SequenceFlowNode,
  TROUBLESHOOT_SCENARIOS,
  TroubleshootNodeDef,
  TroubleshootScenario,
} from '@/data/troubleshoot-scenarios';

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 2] as const;
type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

const DEVICE_IMAGE_META: Record<
  IsoNodeKind,
  { src: string; size: number; yOffset: number; shadowRx: number }
> = {
  client: {
    src: '/images/devices/client.png',
    size: 86,
    yOffset: -45,
    shadowRx: 38,
  },
  router: {
    src: '/images/devices/router.png',
    size: 98,
    yOffset: -47,
    shadowRx: 44,
  },
  switch: {
    src: '/images/devices/switch.png',
    size: 98,
    yOffset: -47,
    shadowRx: 44,
  },
  dns: {
    src: '/images/devices/dns-server.png',
    size: 96,
    yOffset: -46,
    shadowRx: 43,
  },
  server: {
    src: '/images/devices/web-server.png',
    size: 86,
    yOffset: -48,
    shadowRx: 34,
  },
  cloud: {
    src: '/images/devices/cloud.png',
    size: 90,
    yOffset: -46,
    shadowRx: 40,
  },
};

function samplePolyline(
  points: { x: number; y: number }[],
  t: number
): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, t));
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(
      points[i + 1].x - points[i].x,
      points[i + 1].y - points[i].y
    );
    segLengths.push(len);
    total += len;
  }
  if (total === 0) return points[0];

  let target = clamped * total;
  for (let i = 0; i < segLengths.length; i++) {
    const len = segLengths[i];
    if (target <= len || i === segLengths.length - 1) {
      const localT = len === 0 ? 0 : target / len;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    target -= len;
  }
  return points[points.length - 1];
}

function DeviceNodeGraphic({
  kind,
  active,
  accentColor,
}: {
  kind: IsoNodeKind;
  active: boolean;
  accentColor: string;
}) {
  const meta = DEVICE_IMAGE_META[kind] ?? DEVICE_IMAGE_META.server;
  const half = meta.size / 2;

  return (
    <g>
      <ellipse
        cx="0"
        cy="30"
        rx={meta.shadowRx}
        ry="12"
        fill="#000000"
        opacity="0.65"
      />
      {active && (
        <g>
          <ellipse
            cx="0"
            cy="28"
            rx={meta.shadowRx + 8}
            ry="15"
            fill={accentColor}
            opacity="0.14"
          />
          <ellipse
            cx="0"
            cy="28"
            rx={meta.shadowRx + 6}
            ry="13.5"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.65"
          />
        </g>
      )}
      <image
        href={meta.src}
        x={-half}
        y={meta.yOffset}
        width={meta.size}
        height={meta.size}
        preserveAspectRatio="xMidYMid meet"
        style={{
          filter: active
            ? `drop-shadow(0 0 8px ${accentColor}55) brightness(1.08)`
            : 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.7))',
        }}
      />
    </g>
  );
}

function StaticFlowchartNode({
  node,
  activeStepNo,
  onSelectStep,
}: {
  node: SequenceFlowNode;
  activeStepNo: number;
  onSelectStep: (stepNo: number) => void;
}) {
  const isActive = node.stepNo === activeStepNo;

  const isSideSpurSplit = Boolean(
    node.branches &&
      !node.branches.no.node.branches &&
      !node.branches.no.node.next &&
      node.branches.yes.node.branches
  );

  return (
    <div className="flex flex-col items-center">
      {/* Flowchart Node Card */}
      <button
        type="button"
        onClick={() => onSelectStep(node.stepNo)}
        className={`w-full rounded-[2px] border p-2.5 text-left transition ${
          isActive
            ? 'border-[#f59e0b] bg-[#f59e0b]/10 shadow-[0_0_0_1px_rgba(245,158,11,0.28)]'
            : 'border-[#27272a] bg-[#18181b] hover:border-[#3f3f46]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono text-[9.5px] font-bold uppercase tracking-wider ${
              isActive ? 'text-[#f59e0b]' : 'text-[#71717a]'
            }`}
          >
            Step {node.stepNo}
          </span>
          {node.branches && (
            <span className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#a1a1aa]">
              Decision
            </span>
          )}
        </div>

        <div className="mt-1 text-xs font-bold leading-snug text-[#f4f4f5]">
          {node.prompt}
        </div>

        {node.detail && (
          <p className="mt-1 text-[11px] leading-snug text-[#a1a1aa]">
            {node.detail}
          </p>
        )}

        {node.commands && node.commands.length > 0 && (
          <pre className="mt-1.5 mb-0 overflow-x-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1 font-mono text-[10.5px] leading-snug text-[#f59e0b]">
            {node.commands.join('\n')}
          </pre>
        )}

        {node.bullets && node.bullets.length > 0 && (
          <ul className="mt-1.5 mb-0 space-y-1 border-t border-[#27272a] pt-1.5 pl-3.5 text-[10.5px] leading-snug text-[#d4d4d8]">
            {node.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
      </button>

      {/* Linear Downward Arrow to Next Step */}
      {node.next && (
        <div className="flex w-full flex-col items-center">
          <div className="flex flex-col items-center py-0.5">
            <span className="h-3.5 w-px bg-[#52525b]" />
            <span className="text-[9px] leading-none text-[#71717a]">▼</span>
          </div>
          <div className="w-full">
            <StaticFlowchartNode
              node={node.next}
              activeStepNo={activeStepNo}
              onSelectStep={onSelectStep}
            />
          </div>
        </div>
      )}

      {/* Side-Spur Split (Quick NO Fix Spur + Full-Width YES Spine Downward) */}
      {node.branches && isSideSpurSplit && (
        <div className="flex w-full flex-col">
          {/* Quick NO side branch */}
          <div className="relative flex items-center gap-2 py-2 pl-6">
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-3 top-0 w-px bg-[#3f3f46]"
            />
            <span
              aria-hidden="true"
              className="absolute left-3 top-1/2 h-px w-3 bg-[#f59e0b]/70"
            />
            <span className="shrink-0 rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/15 px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#f59e0b]">
              {node.branches.no.label ?? 'NO'} →
            </span>
            <div className="min-w-0 flex-1">
              <StaticFlowchartNode
                node={node.branches.no.node}
                activeStepNo={activeStepNo}
                onSelectStep={onSelectStep}
              />
            </div>
          </div>

          {/* Main YES downward spine */}
          <div className="flex flex-col items-start pl-1">
            <div className="flex items-center gap-1.5 pb-1">
              <span className="rounded-[2px] border border-[#22c55e]/40 bg-[#22c55e]/15 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#22c55e]">
                {node.branches.yes.label ?? 'YES'} ▼
              </span>
            </div>
          </div>
          <div className="w-full">
            <StaticFlowchartNode
              node={node.branches.yes.node}
              activeStepNo={activeStepNo}
              onSelectStep={onSelectStep}
            />
          </div>
        </div>
      )}

      {/* Balanced 2-Column Yes / No Branching Split */}
      {node.branches && !isSideSpurSplit && (
        <div className="flex w-full flex-col items-center">
          <span className="h-3 w-px bg-[#52525b]" />
          <div className="relative w-full">
            <div
              aria-hidden="true"
              className="mx-auto hidden h-px w-1/2 bg-[#3f3f46] sm:block"
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {/* YES Branch */}
              <div className="flex flex-col items-center">
                <span className="h-2.5 w-px bg-[#22c55e]/70" />
                <span className="rounded-[2px] border border-[#22c55e]/40 bg-[#22c55e]/15 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#22c55e]">
                  {node.branches.yes.label ?? 'YES'}
                </span>
                <span className="text-[8px] leading-none text-[#22c55e]">▼</span>
                <div className="mt-1 w-full">
                  <StaticFlowchartNode
                    node={node.branches.yes.node}
                    activeStepNo={activeStepNo}
                    onSelectStep={onSelectStep}
                  />
                </div>
              </div>

              {/* NO Branch */}
              <div className="flex flex-col items-center">
                <span className="h-2.5 w-px bg-[#f59e0b]/70" />
                <span className="rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/15 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#f59e0b]">
                  {node.branches.no.label ?? 'NO'}
                </span>
                <span className="text-[8px] leading-none text-[#f59e0b]">▼</span>
                <div className="mt-1 w-full">
                  <StaticFlowchartNode
                    node={node.branches.no.node}
                    activeStepNo={activeStepNo}
                    onSelectStep={onSelectStep}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TroubleshootScenarioCard({
  scenario,
}: {
  scenario: TroubleshootScenario;
}) {
  const [expanded, setExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<'network' | 'sequence'>('network');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [animProgress, setAnimProgress] = useState(0.6);
  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({});
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [solutionOpen, setSolutionOpen] = useState(false);

  const safeStepIdx = Math.min(
    activeStepIdx,
    Math.max(0, scenario.steps.length - 1)
  );
  const currentStep = scenario.steps[safeStepIdx];
  const currentBadge = BADGE_META[currentStep.badge];

  // Continuous traveling packet animation (runs only while scenario is expanded in NETWORK view)
  useEffect(() => {
    if (!expanded || viewMode !== 'network') return;
    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = Math.round(2200 / speed);

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const raw = (elapsed % durationMs) / durationMs;
      const eased =
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setAnimProgress(eased);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [expanded, viewMode, scenario.id, safeStepIdx, speed]);

  // Auto-advance timer when PLAY is active in NETWORK view
  useEffect(() => {
    if (!expanded || viewMode !== 'network' || !isPlaying) return;
    const stepMs = Math.round(2600 / speed);
    const id = setInterval(() => {
      setActiveStepIdx((prev) => {
        if (prev >= scenario.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [expanded, viewMode, isPlaying, speed, scenario.steps.length]);

  const activePathPoints = useMemo(() => {
    const ids =
      currentStep.pathNodeIds && currentStep.pathNodeIds.length >= 2
        ? currentStep.pathNodeIds
        : [currentStep.fromNodeId, currentStep.toNodeId];
    return ids
      .map((id) => scenario.nodes.find((n) => n.id === id))
      .filter((n): n is TroubleshootNodeDef => Boolean(n))
      .map((n) => ({ x: n.x, y: n.y }));
  }, [currentStep, scenario.nodes]);

  const activeLinkKeys = useMemo(() => {
    const ids =
      currentStep.pathNodeIds && currentStep.pathNodeIds.length >= 2
        ? currentStep.pathNodeIds
        : [currentStep.fromNodeId, currentStep.toNodeId];
    const set = new Set<string>();
    for (let i = 0; i < ids.length - 1; i++) {
      set.add(`${ids[i]}::${ids[i + 1]}`);
      set.add(`${ids[i + 1]}::${ids[i]}`);
    }
    return set;
  }, [currentStep]);

  const dotPos = samplePolyline(activePathPoints, animProgress);
  const tail1 = samplePolyline(
    activePathPoints,
    Math.max(0, animProgress - 0.055)
  );
  const tail2 = samplePolyline(
    activePathPoints,
    Math.max(0, animProgress - 0.11)
  );
  const tail3 = samplePolyline(
    activePathPoints,
    Math.max(0, animProgress - 0.165)
  );

  const handleToggleScenario = () => {
    setExpanded((prev) => {
      if (prev) setIsPlaying(false);
      return !prev;
    });
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveStepIdx((i) => Math.max(0, i - 1));
  };

  const handleStep = () => {
    setIsPlaying(false);
    setActiveStepIdx((i) => (i + 1) % scenario.steps.length);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setActiveStepIdx(0);
  };

  const handleTogglePlay = () => {
    if (!isPlaying && safeStepIdx >= scenario.steps.length - 1) {
      setActiveStepIdx(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleToggleStepDrawer = (stepNo: number, idx: number) => {
    setIsPlaying(false);
    setActiveStepIdx(idx);
    setOpenSteps((prev) => ({ ...prev, [stepNo]: !prev[stepNo] }));
  };

  const handleCopyCommand = async (stepNo: number, commands: string[]) => {
    try {
      await navigator.clipboard.writeText(commands.join('\n'));
      setCopiedStep(stepNo);
      setTimeout(() => {
        setCopiedStep((cur) => (cur === stepNo ? null : cur));
      }, 1600);
    } catch {
      setCopiedStep(null);
    }
  };

  return (
    <article
      data-testid={`troubleshoot-${scenario.id}`}
      className="py-3.5 first:pt-3.5 last:pb-1"
    >
      {/* Collapsed Default Header: Neutral Scenario Label + Problem on Left, Single Dropdown Arrow on Right */}
      <button
        type="button"
        onClick={handleToggleScenario}
        aria-expanded={expanded}
        aria-controls={`troubleshoot-body-${scenario.id}`}
        className="group flex w-full items-center justify-between gap-4 rounded-[2px] border border-[#27272a] bg-[#0d0d0f]/70 px-4 py-3 text-left transition hover:border-[#f59e0b]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="m-0 text-sm font-bold text-[#f4f4f5] transition group-hover:text-[#f59e0b]">
              Scenario {scenario.number}
            </h3>
            <span className="rounded-[2px] border border-[#27272a] bg-[#18181b] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
              {scenario.steps.length} steps
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#a1a1aa]">
            <strong className="text-[#f4f4f5]">Problem:</strong>{' '}
            {scenario.symptom}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border transition ${
            expanded
              ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0d0d0f]'
              : 'border-[#27272a] bg-[#18181b] text-[#a1a1aa] group-hover:border-[#f59e0b] group-hover:text-[#f59e0b]'
          }`}
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {/* Expanded Workspace: Exact Protocols-Tab 50/50 Two-Column Box */}
      {expanded && (
        <div
          id={`troubleshoot-body-${scenario.id}`}
          className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch"
        >
          {/* LEFT COLUMN (50%): NETWORK ANIMATED DIAGRAM | SEQUENCE STATIC FLOWCHART */}
          <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-[2px] border border-[#27272a] bg-[#18181b] lg:max-h-[560px]">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-[#27272a] px-3.5 py-2">
              <div
                role="tablist"
                aria-label={`Scenario ${scenario.number} view mode`}
                className="inline-flex rounded-[2px] border border-[#27272a] bg-[#0d0d0f]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'network'}
                  onClick={() => setViewMode('network')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                    viewMode === 'network'
                      ? 'bg-[#f59e0b] text-[#0d0d0f]'
                      : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  <Network className="h-3.5 w-3.5" />
                  NETWORK
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'sequence'}
                  onClick={() => {
                    setIsPlaying(false);
                    setViewMode('sequence');
                  }}
                  className={`inline-flex items-center gap-1.5 border-l border-[#27272a] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                    viewMode === 'sequence'
                      ? 'bg-[#f59e0b] text-[#0d0d0f]'
                      : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  SEQUENCE
                </button>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] text-[11px] font-bold text-[#0d0d0f]"
                  style={{ backgroundColor: currentBadge.color }}
                >
                  {currentStep.no}
                </span>
                <span className="font-semibold text-[#f4f4f5]">
                  Step {currentStep.no}
                </span>
                <span className="text-[#71717a]">
                  ({safeStepIdx + 1}/{scenario.steps.length})
                </span>
              </div>
            </div>

            {viewMode === 'network' ? (
              /* NETWORK VIEW: Animated Hardware Canvas + Pinned Playback Controls */
              <div className="animation-box relative flex-1 bg-[#0d0d0f] pb-16">
              {/* Top-Left Live Plain-English Overlay */}
              <div
                aria-live="polite"
                data-testid={`troubleshoot-overlay-${scenario.id}`}
                style={{ borderLeft: `2px solid ${currentBadge.color}` }}
                className="pointer-events-none z-10 mx-3 mt-3 rounded-[2px] border border-[#27272a] bg-[#18181b]/92 px-3 py-2 shadow-md backdrop-blur-sm sm:absolute sm:left-3 sm:top-3 sm:mx-0 sm:mt-0 sm:max-w-[300px]"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: currentBadge.color }}
                  />
                  <span>Step {currentStep.no}</span>
                  <span className="text-[#52525b]">·</span>
                  <span style={{ color: currentBadge.color }}>
                    {currentStep.tagTitle}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-[#f4f4f5]">
                  {currentStep.overlayText}
                </p>
              </div>

              <div className="p-3 pb-0">
                <svg
                  viewBox="0 0 780 405"
                  className="mx-auto h-auto max-h-[385px] w-full select-none"
                  role="img"
                  aria-label={`Scenario ${scenario.number} animated network topology`}
                >
                  <defs>
                    <pattern
                      id={`ts-net-grid-${scenario.id}`}
                      width="62.354"
                      height="36"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M0,0 L62.354,36 M62.354,0 L0,36"
                        stroke="#27272a"
                        strokeWidth="1"
                        opacity="0.7"
                      />
                    </pattern>
                    <radialGradient
                      id={`ts-net-vignette-${scenario.id}`}
                      cx="50%"
                      cy="50%"
                      r="58%"
                    >
                      <stop offset="0%" stopColor="#0d0d0f" stopOpacity="0" />
                      <stop
                        offset="75%"
                        stopColor="#0d0d0f"
                        stopOpacity="0.45"
                      />
                      <stop
                        offset="100%"
                        stopColor="#0d0d0f"
                        stopOpacity="0.96"
                      />
                    </radialGradient>
                  </defs>

                  <rect width="780" height="405" fill="#0d0d0f" />
                  <rect
                    width="780"
                    height="405"
                    fill={`url(#ts-net-grid-${scenario.id})`}
                  />
                  <rect
                    width="780"
                    height="405"
                    fill={`url(#ts-net-vignette-${scenario.id})`}
                  />

                  {/* Dashed Connecting Links */}
                  {scenario.links.map(([fromId, toId]) => {
                    const a = scenario.nodes.find((n) => n.id === fromId);
                    const b = scenario.nodes.find((n) => n.id === toId);
                    if (!a || !b) return null;
                    const isActiveLink = activeLinkKeys.has(
                      `${fromId}::${toId}`
                    );
                    return (
                      <g key={`${fromId}-${toId}`}>
                        {isActiveLink && (
                          <line
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={currentBadge.color}
                            strokeWidth="6"
                            opacity="0.16"
                          />
                        )}
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={isActiveLink ? currentBadge.color : '#3f3f46'}
                          strokeWidth={isActiveLink ? 2.4 : 1.6}
                          strokeDasharray="6 6"
                        />
                      </g>
                    );
                  })}

                  {/* Realistic Hardware Device Nodes + Label Plates */}
                  {scenario.nodes.map((node) => {
                    const isActive =
                      node.id === currentStep.fromNodeId ||
                      node.id === currentStep.toNodeId;
                    const labelW = Math.max(122, node.ip.length * 7.2 + 24);
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                      >
                        <DeviceNodeGraphic
                          kind={node.kind}
                          active={isActive}
                          accentColor={currentBadge.color}
                        />
                        <g transform="translate(0, 44)">
                          <rect
                            x={-labelW / 2}
                            y="0"
                            width={labelW}
                            height="38"
                            rx="2"
                            fill="#18181b"
                            stroke={isActive ? currentBadge.color : '#27272a'}
                            strokeWidth={isActive ? 1.5 : 1}
                          />
                          <text
                            x="0"
                            y="15"
                            textAnchor="middle"
                            fill="#f4f4f5"
                            fontSize="11.5"
                            fontWeight="700"
                            style={{
                              fontFamily:
                                'var(--font-space-grotesk), sans-serif',
                            }}
                          >
                            {node.label}
                          </text>
                          <text
                            x="0"
                            y="30"
                            textAnchor="middle"
                            fill="#a1a1aa"
                            fontSize="10"
                            style={{
                              fontFamily:
                                'var(--font-jetbrains-mono), monospace',
                            }}
                          >
                            {node.ip}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  {/* Animated Packet Dot + Trailing Dots + Callout Pill */}
                  {activePathPoints.length >= 2 && (
                    <g>
                      <circle
                        cx={tail3.x}
                        cy={tail3.y}
                        r="1.8"
                        fill={currentBadge.color}
                        opacity="0.24"
                      />
                      <circle
                        cx={tail2.x}
                        cy={tail2.y}
                        r="2.7"
                        fill={currentBadge.color}
                        opacity="0.38"
                      />
                      <circle
                        cx={tail1.x}
                        cy={tail1.y}
                        r="3.8"
                        fill={currentBadge.color}
                        opacity="0.56"
                      />
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r="13"
                        fill={currentBadge.color}
                        opacity="0.22"
                      />
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r="6"
                        fill={currentBadge.color}
                        stroke="#0d0d0f"
                        strokeWidth="2"
                      />

                      <g
                        transform={`translate(${Math.max(
                          92,
                          Math.min(688, dotPos.x)
                        )}, ${Math.max(122, dotPos.y - 22)})`}
                      >
                        <rect
                          x="-78"
                          y="-44"
                          width="156"
                          height="40"
                          rx="2"
                          fill="#18181b"
                          stroke={currentBadge.color}
                          strokeWidth="1.2"
                        />
                        <rect
                          x="-78"
                          y="-44"
                          width="156"
                          height="18"
                          rx="1"
                          fill={currentBadge.color}
                        />
                        <text
                          x="0"
                          y="-31.5"
                          textAnchor="middle"
                          fill="#0d0d0f"
                          fontSize="9.5"
                          fontWeight="800"
                          letterSpacing="0.06em"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), sans-serif',
                          }}
                        >
                          {currentStep.tagTitle}
                        </text>
                        <text
                          x="0"
                          y="-12"
                          textAnchor="middle"
                          fill="#f4f4f5"
                          fontSize="9.5"
                          style={{
                            fontFamily:
                              'var(--font-jetbrains-mono), monospace',
                          }}
                        >
                          {currentStep.tagDetail.slice(0, 24)}
                        </text>
                      </g>
                    </g>
                  )}
                </svg>
              </div>

              {/* Pinned Bottom-Right Playback Controls (Matches Protocols Tab Exactly) */}
              <div className="animation-controls absolute bottom-3 right-3 z-10 flex max-w-[calc(100%-24px)] flex-wrap items-center justify-end gap-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b]/95 p-1 shadow-lg backdrop-blur-sm">
                <div
                  role="group"
                  aria-label="Playback speed"
                  className="inline-flex items-center divide-x divide-[#27272a] rounded-[2px] border border-[#27272a] bg-[#0d0d0f]"
                >
                  {PLAYBACK_SPEEDS.map((opt) => {
                    const selected = speed === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSpeed(opt)}
                        title={`Set playback speed to ${opt}x`}
                        className={`px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition ${
                          selected
                            ? 'bg-[#f59e0b]/20 text-[#f59e0b]'
                            : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                        }`}
                      >
                        {opt}x
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={safeStepIdx === 0}
                  aria-label="Previous step"
                  title="Previous step"
                  className="inline-flex items-center justify-center rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1 text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex min-w-[84px] items-center justify-center gap-1.5 rounded-[2px] bg-[#f59e0b] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0d0d0f] transition hover:bg-[#fbbf24]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      PAUSE
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      PLAY
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStep}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  STEP
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset to step 1"
                  title="Reset to step 1"
                  className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1 text-xs font-semibold uppercase tracking-wider text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  RESET
                </button>
              </div>
            </div>
            ) : (
              /* SEQUENCE VIEW: Clean Static Top-to-Bottom Troubleshooting Flowchart */
              <div
                data-testid={`troubleshoot-sequence-${scenario.id}`}
                className="flex-1 overflow-y-auto bg-[#0d0d0f] p-3.5 max-h-[505px] lg:max-h-none"
              >
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#27272a] pb-2 font-mono text-[10px] text-[#71717a]">
                  <span className="uppercase tracking-wider text-[#a1a1aa]">
                    Troubleshooting Flowchart
                  </span>
                  <span>Click any box to highlight step</span>
                </div>
                <StaticFlowchartNode
                  node={scenario.sequenceFlow}
                  activeStepNo={currentStep.no}
                  onSelectStep={(stepNo) => {
                    const idx = scenario.steps.findIndex((s) => s.no === stepNo);
                    if (idx !== -1) {
                      setIsPlaying(false);
                      setActiveStepIdx(idx);
                    }
                  }}
                />
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (50%): TITLELESS NUMBERED STEPS (EACH WITH ▾ DROPDOWN) + BOTTOM COLLAPSIBLE DIAGNOSIS */}
          <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-[2px] border border-[#27272a] bg-[#18181b] lg:max-h-[560px]">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] px-4 py-2.5">
              <h4 className="m-0 text-xs font-bold uppercase tracking-wider text-[#f4f4f5]">
                Troubleshooting Steps
              </h4>
              <span className="font-mono text-[10px] text-[#71717a]">
                Click step to jump · ▾ for command &amp; guide
              </span>
            </div>

            <div className="flex-1 divide-y divide-[#27272a] overflow-y-auto max-h-[420px] lg:max-h-none bg-[#0d0d0f]/60">
              {scenario.steps.map((step, idx) => {
                const badge = BADGE_META[step.badge];
                const isActive = idx === safeStepIdx;
                const isStepOpen = Boolean(openSteps[step.no]);

                return (
                  <div
                    key={step.no}
                    style={{
                      borderLeft: isActive
                        ? `3px solid ${badge.color}`
                        : '3px solid transparent',
                    }}
                    className={`transition ${
                      isActive ? 'bg-[#18181b]' : 'hover:bg-[#18181b]/55'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveStepIdx(idx);
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        <span
                          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold text-[#0d0d0f]"
                          style={{ backgroundColor: badge.color }}
                        >
                          {step.no}
                        </span>
                        <span
                          className={`text-xs leading-relaxed ${
                            isActive
                              ? 'font-medium text-[#f4f4f5]'
                              : 'text-[#a1a1aa]'
                          }`}
                        >
                          {step.instruction}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStepDrawer(step.no, idx)}
                        aria-expanded={isStepOpen}
                        aria-label={`Toggle command and explanation for step ${step.no}`}
                        title="Show command and explanation"
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border transition ${
                          isStepOpen
                            ? 'border-[#f59e0b] bg-[#f59e0b]/15 text-[#f59e0b]'
                            : 'border-[#27272a] bg-[#0d0d0f] text-[#a1a1aa] hover:border-[#f59e0b] hover:text-[#f59e0b]'
                        }`}
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            isStepOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Per-Step Expandable Command + Solution/Guidance */}
                    {isStepOpen && (
                      <div className="border-t border-[#27272a]/80 bg-[#0d0d0f] px-4 py-3 space-y-2.5">
                        <div className="rounded-[2px] border border-[#27272a] bg-[#121212]">
                          <div className="flex items-center justify-between border-b border-[#27272a] px-2.5 py-1">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
                              <Terminal className="h-3 w-3 text-[#f59e0b]" />
                              Command
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyCommand(step.no, step.commands)
                              }
                              className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#18181b] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                            >
                              {copiedStep === step.no ? (
                                <>
                                  <Check className="h-3 w-3 text-[#22c55e]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="m-0 overflow-x-auto px-3 py-2 font-mono text-[11.5px] leading-relaxed text-[#f59e0b]">
                            {step.commands.join('\n')}
                          </pre>
                        </div>

                        {step.sampleOutput && (
                          <div className="rounded-[2px] border border-[#27272a] bg-[#0a0a0c]">
                            <div className="border-b border-[#27272a] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                              CLI Output
                            </div>
                            <pre className="m-0 overflow-x-auto px-3 py-2 font-mono text-[11px] leading-relaxed text-[#d4d4d8]">
                              {step.sampleOutput}
                            </pre>
                          </div>
                        )}

                        {step.outcomes && step.outcomes.length > 0 ? (
                          <div className="space-y-2.5">
                            {step.outcomes.map((outcome) => {
                              const accent =
                                outcome.tone === 'green'
                                  ? '#22c55e'
                                  : outcome.tone === 'blue'
                                    ? '#60a5fa'
                                    : '#f59e0b';
                              return (
                                <div
                                  key={outcome.condition}
                                  style={{ borderLeft: `2px solid ${accent}` }}
                                  className="rounded-[2px] border border-[#27272a] bg-[#121212] px-3 py-2.5 space-y-2"
                                >
                                  <div
                                    className="font-mono text-[11px] font-bold"
                                    style={{ color: accent }}
                                  >
                                    {outcome.condition}
                                  </div>
                                  <p className="text-[11.5px] leading-relaxed text-[#e4e4e7]">
                                    {outcome.summary}
                                  </p>
                                  {outcome.command && (
                                    <pre className="m-0 overflow-x-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2.5 py-1.5 font-mono text-[11px] text-[#f59e0b]">
                                      {outcome.command}
                                    </pre>
                                  )}
                                  {outcome.checks &&
                                    outcome.checks.length > 0 && (
                                      <ul className="m-0 space-y-2 border-t border-[#27272a] pt-2 list-none pl-0">
                                        {outcome.checks.map((chk) => (
                                          <li
                                            key={chk.label}
                                            className="space-y-1 text-[11px] leading-relaxed text-[#a1a1aa]"
                                          >
                                            <div>
                                              <strong className="text-[#f4f4f5]">
                                                {chk.label}:
                                              </strong>{' '}
                                              {chk.detail}
                                            </div>
                                            {chk.command && (
                                              <pre className="m-0 overflow-x-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2.5 py-1 font-mono text-[10.5px] leading-snug text-[#f59e0b]">
                                                {chk.command}
                                              </pre>
                                            )}
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[11.5px] leading-relaxed text-[#a1a1aa]">
                            {step.guidance}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Collapsible Final Root-Cause Reveal (Hidden Until Expanded) */}
            <div className="shrink-0 border-t border-[#27272a] bg-[#18181b]">
              <button
                type="button"
                onClick={() => setSolutionOpen((o) => !o)}
                aria-expanded={solutionOpen}
                data-testid={`troubleshoot-reveal-toggle-${scenario.id}`}
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition hover:bg-[#0d0d0f]/60"
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#f59e0b]">
                  Diagnosis &amp; Fix
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#f59e0b] transition-transform ${
                    solutionOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {solutionOpen && (
                <div
                  data-testid={`troubleshoot-reveal-${scenario.id}`}
                  className="max-h-[240px] overflow-y-auto space-y-2 border-t border-[#27272a] bg-[#0d0d0f] px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">
                      Diagnosis
                    </div>
                    <h5 className="mt-0.5 text-sm font-bold text-[#f4f4f5]">
                      {scenario.hiddenTitle}
                    </h5>
                    <p className="mt-1 leading-relaxed text-[#a1a1aa]">
                      {scenario.diagnosis}
                    </p>
                  </div>
                  <div className="border-t border-[#27272a] pt-2">
                    <p className="leading-relaxed text-[#f4f4f5]">
                      <strong className="text-[#f59e0b]">Fix:</strong>{' '}
                      {scenario.fix}
                    </p>
                  </div>
                  <div className="border-t border-[#27272a] pt-2">
                    <p className="font-mono text-[11px] text-[#22c55e]">
                      <strong className="font-sans text-[#a1a1aa]">
                        Verify:{' '}
                      </strong>
                      {scenario.verify}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export default function TroubleshootWorkbench() {
  return (
    <div>
      <div className="border-b border-[#27272a] pb-3">
        <h2 className="m-0 text-base font-bold text-[#f4f4f5]">
          Broken network scenarios
        </h2>
        <p className="mt-1 text-xs text-[#a1a1aa]">
          Expand any scenario to step through its animated topology, inspect
          verification commands, and isolate the fault before revealing the root
          cause.
        </p>
      </div>

      <div className="divide-y divide-[#27272a]">
        {TROUBLESHOOT_SCENARIOS.map((scenario) => (
          <TroubleshootScenarioCard key={scenario.id} scenario={scenario} />
        ))}
      </div>
    </div>
  );
}
