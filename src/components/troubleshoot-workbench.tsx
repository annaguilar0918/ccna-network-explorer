'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Copy,
  Eye,
  EyeOff,
  GitBranch,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  FlowchartEdge,
  FlowchartNode,
  TROUBLESHOOT_SCENARIOS,
  TroubleshootScenario,
} from '@/data/troubleshoot-scenarios';

interface HistoryEntry {
  nodeId: string;
  viaBranch?: 'yes' | 'no';
}

const NODE_W = 166;
const NODE_H = 62;

function getEdgePoints(
  edge: FlowchartEdge,
  nodeMap: Map<string, FlowchartNode>
): { x: number; y: number }[] {
  const from = nodeMap.get(edge.from);
  const to = nodeMap.get(edge.to);
  if (!from || !to) return [];
  if (edge.via) {
    return [
      { x: from.x, y: from.y },
      { x: edge.via.x, y: edge.via.y },
      { x: to.x, y: to.y },
    ];
  }
  return [
    { x: from.x, y: from.y },
    { x: to.x, y: to.y },
  ];
}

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
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const localT = segLengths[i] === 0 ? 0 : target / segLengths[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    target -= segLengths[i];
  }
  return points[points.length - 1];
}

function ScenarioFlowchartCard({
  scenario,
  defaultExpanded,
}: {
  scenario: TroubleshootScenario;
  defaultExpanded: boolean;
}) {
  const [flowchartOpen, setFlowchartOpen] = useState(defaultExpanded);
  const [revealed, setRevealed] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([
    { nodeId: scenario.startNodeId },
  ]);
  const [copied, setCopied] = useState(false);
  const [animProgress, setAnimProgress] = useState(0.5);

  const nodeMap = useMemo(() => {
    const map = new Map<string, FlowchartNode>();
    for (const n of scenario.nodes) {
      map.set(n.id, n);
    }
    return map;
  }, [scenario.nodes]);

  const activeEntry = history[history.length - 1];
  const prevEntry = history.length > 1 ? history[history.length - 2] : null;
  const activeNode =
    nodeMap.get(activeEntry.nodeId) ?? scenario.nodes[0];

  const visitedNodeIds = useMemo(
    () => new Set(history.map((h) => h.nodeId)),
    [history]
  );

  const traversedEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 1; i < history.length; i++) {
      keys.add(`${history[i - 1].nodeId}->${history[i].nodeId}`);
    }
    return keys;
  }, [history]);

  const activeEdge = useMemo(() => {
    if (!prevEntry) return null;
    return (
      scenario.edges.find(
        (e) =>
          e.from === prevEntry.nodeId &&
          e.to === activeEntry.nodeId &&
          e.branch === activeEntry.viaBranch
      ) ??
      scenario.edges.find(
        (e) => e.from === prevEntry.nodeId && e.to === activeEntry.nodeId
      ) ??
      null
    );
  }, [prevEntry, activeEntry, scenario.edges]);

  const activeEdgePoints = useMemo(() => {
    if (!activeEdge) return [];
    return getEdgePoints(activeEdge, nodeMap);
  }, [activeEdge, nodeMap]);

  // Smooth traveling signal pulse along the most recently traversed connector
  useEffect(() => {
    if (!flowchartOpen || activeEdgePoints.length < 2) return;
    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = 1750;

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
  }, [flowchartOpen, activeEdgePoints]);

  const handleBranch = (branch: 'yes' | 'no') => {
    const nextId =
      branch === 'yes' ? activeNode.yesNextId : activeNode.noNextId;
    if (!nextId) return;
    if (nextId === scenario.startNodeId) {
      setHistory([{ nodeId: scenario.startNodeId }]);
      return;
    }
    setHistory((prev) => [...prev, { nodeId: nextId, viaBranch: branch }]);
  };

  const handleBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const handleReset = () => {
    setHistory([{ nodeId: scenario.startNodeId }]);
  };

  const handleJumpToHistory = (index: number) => {
    setHistory((prev) => prev.slice(0, index + 1));
  };

  const handleCopyCommands = async () => {
    if (!activeNode.commands || activeNode.commands.length === 0) return;
    try {
      await navigator.clipboard.writeText(activeNode.commands.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const isSolved = activeNode.kind === 'solved';
  const activeColor = isSolved
    ? '#22c55e'
    : activeEdge?.branch === 'yes'
      ? '#22c55e'
      : '#f59e0b';

  const dotPos = samplePolyline(activeEdgePoints, animProgress);
  const tail1 = samplePolyline(
    activeEdgePoints,
    Math.max(0, animProgress - 0.06)
  );
  const tail2 = samplePolyline(
    activeEdgePoints,
    Math.max(0, animProgress - 0.12)
  );

  return (
    <article
      data-testid={`troubleshoot-${scenario.id}`}
      className="py-4 first:pt-4 last:pb-1"
    >
      {/* Neutral Header (NEVER reveals answer title before Reveal) */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 text-sm font-bold text-[#f4f4f5]">
              Scenario {scenario.number}
            </h3>
            <span className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
              Ticket #{String(scenario.number).padStart(2, '0')}
            </span>
            {isSolved && (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#22c55e]/40 bg-[#22c55e]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#22c55e]">
                <CheckCircle2 className="h-3 w-3" />
                Case Solved
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
            <strong className="text-[#f4f4f5]">Problem:</strong>{' '}
            {scenario.symptom}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFlowchartOpen((open) => !open)}
            aria-expanded={flowchartOpen}
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold transition ${
              flowchartOpen
                ? 'border-[#f59e0b]/60 bg-[#f59e0b]/10 text-[#f59e0b]'
                : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] hover:text-[#f59e0b]'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            {flowchartOpen ? 'Hide flowchart' : 'Interactive flowchart'}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                flowchartOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-expanded={revealed}
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-semibold transition ${
              revealed
                ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0d0d0f]'
                : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] hover:text-[#f59e0b]'
            }`}
          >
            {revealed ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide solution
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Reveal diagnosis and fix
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Animated Troubleshooting Flowchart Workbench */}
      {flowchartOpen && (
        <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT COLUMN: ANIMATED SVG DECISION FLOWCHART */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0d0d0f]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272a] bg-[#18181b] px-3 py-2">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isSolved ? '#22c55e' : '#f59e0b' }}
                />
                <span className="font-semibold uppercase tracking-wider text-[#f4f4f5]">
                  {activeNode.stepTag}
                </span>
                <span className="hidden sm:inline text-[#71717a]">
                  · {activeNode.shortTitle}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-[#a1a1aa]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-[1px] bg-[#22c55e]" />
                  YES
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-[1px] bg-[#f59e0b]" />
                  NO
                </span>
              </div>
            </div>

            <div className="relative flex-1 bg-[#0d0d0f] pb-12">
              <svg
                viewBox="0 0 680 395"
                className="mx-auto h-auto max-h-[385px] w-full select-none"
                role="img"
                aria-label={`Scenario ${scenario.number} interactive troubleshooting flowchart`}
              >
                <defs>
                  <pattern
                    id={`ts-grid-${scenario.id}`}
                    width="54"
                    height="32"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M0,0 L54,32 M54,0 L0,32"
                      stroke="#27272a"
                      strokeWidth="1"
                      opacity="0.55"
                    />
                  </pattern>
                  <radialGradient
                    id={`ts-vignette-${scenario.id}`}
                    cx="50%"
                    cy="50%"
                    r="62%"
                  >
                    <stop offset="0%" stopColor="#0d0d0f" stopOpacity="0" />
                    <stop offset="78%" stopColor="#0d0d0f" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0d0d0f" stopOpacity="0.92" />
                  </radialGradient>
                </defs>

                <rect width="680" height="395" fill="#0d0d0f" />
                <rect
                  width="680"
                  height="395"
                  fill={`url(#ts-grid-${scenario.id})`}
                />
                <rect
                  width="680"
                  height="395"
                  fill={`url(#ts-vignette-${scenario.id})`}
                />

                {/* Connector Lines & Branch Badges */}
                {scenario.edges.map((edge, idx) => {
                  const pts = getEdgePoints(edge, nodeMap);
                  if (pts.length < 2) return null;
                  const edgeKey = `${edge.from}->${edge.to}`;
                  const isTraversed = traversedEdgeKeys.has(edgeKey);
                  const isActiveEdge =
                    activeEdge?.from === edge.from &&
                    activeEdge?.to === edge.to;
                  const isOutgoingFromActive = edge.from === activeNode.id;

                  const branchColor =
                    edge.branch === 'yes' ? '#22c55e' : '#f59e0b';
                  const pathD = pts
                    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`)
                    .join(' ');
                  const mid = samplePolyline(pts, 0.5);

                  return (
                    <g key={`${edgeKey}-${idx}`}>
                      {(isTraversed || isActiveEdge) && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={branchColor}
                          strokeWidth="6"
                          opacity={isActiveEdge ? 0.24 : 0.12}
                        />
                      )}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={
                          isActiveEdge || isTraversed
                            ? branchColor
                            : isOutgoingFromActive
                              ? branchColor
                              : '#3f3f46'
                        }
                        strokeWidth={
                          isActiveEdge ? 2.6 : isTraversed ? 2 : 1.3
                        }
                        strokeDasharray={
                          isTraversed || isActiveEdge ? undefined : '5 5'
                        }
                        opacity={
                          isActiveEdge || isTraversed
                            ? 1
                            : isOutgoingFromActive
                              ? 0.72
                              : 0.4
                        }
                      />

                      {/* Branch Label Pill */}
                      <g transform={`translate(${mid.x}, ${mid.y})`}>
                        <rect
                          x="-15"
                          y="-9"
                          width="30"
                          height="16"
                          rx="2"
                          fill="#0d0d0f"
                          stroke={
                            isActiveEdge ||
                            isTraversed ||
                            isOutgoingFromActive
                              ? branchColor
                              : '#27272a'
                          }
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          fill={
                            isActiveEdge ||
                            isTraversed ||
                            isOutgoingFromActive
                              ? branchColor
                              : '#71717a'
                          }
                          fontSize="8.5"
                          fontWeight="700"
                          style={{
                            fontFamily: 'var(--font-jetbrains-mono), monospace',
                          }}
                        >
                          {edge.label}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Animated Signal Dot Traveling Along Active Edge */}
                {activeEdgePoints.length >= 2 && (
                  <g>
                    <circle
                      cx={tail2.x}
                      cy={tail2.y}
                      r="2.2"
                      fill={activeColor}
                      opacity="0.3"
                    />
                    <circle
                      cx={tail1.x}
                      cy={tail1.y}
                      r="3.4"
                      fill={activeColor}
                      opacity="0.55"
                    />
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r="10"
                      fill={activeColor}
                      opacity="0.24"
                    />
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r="5"
                      fill={activeColor}
                      stroke="#0d0d0f"
                      strokeWidth="1.8"
                    />
                  </g>
                )}

                {/* Decision / Action / Solved Flowchart Nodes */}
                {scenario.nodes.map((node) => {
                  const isActive = node.id === activeNode.id;
                  const isVisited = visitedNodeIds.has(node.id);
                  const isSolvedNode = node.kind === 'solved';

                  const accent = isSolvedNode
                    ? '#22c55e'
                    : node.kind === 'action'
                      ? '#60a5fa'
                      : '#f59e0b';

                  const stroke = isActive
                    ? accent
                    : isVisited
                      ? `${accent}99`
                      : '#27272a';

                  const fill = isActive
                    ? isSolvedNode
                      ? '#102619'
                      : '#1f1c14'
                    : isVisited
                      ? '#18181b'
                      : '#121215';

                  const historyIdx = history.findIndex(
                    (h) => h.nodeId === node.id
                  );

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => {
                        if (historyIdx !== -1) {
                          handleJumpToHistory(historyIdx);
                        }
                      }}
                      className={
                        historyIdx !== -1 ? 'cursor-pointer' : 'cursor-default'
                      }
                    >
                      {isActive && (
                        <rect
                          x={-NODE_W / 2 - 4}
                          y={-NODE_H / 2 - 4}
                          width={NODE_W + 8}
                          height={NODE_H + 8}
                          rx="3"
                          fill="none"
                          stroke={accent}
                          strokeWidth="1.4"
                          opacity="0.45"
                        />
                      )}

                      <rect
                        x={-NODE_W / 2}
                        y={-NODE_H / 2}
                        width={NODE_W}
                        height={NODE_H}
                        rx="2"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive ? 2 : 1.2}
                      />

                      {/* Top Accent Strip */}
                      <rect
                        x={-NODE_W / 2}
                        y={-NODE_H / 2}
                        width={NODE_W}
                        height="3"
                        fill={isActive || isVisited ? accent : '#27272a'}
                      />

                      <text
                        x="0"
                        y="-12"
                        textAnchor="middle"
                        fill={isActive || isVisited ? accent : '#71717a'}
                        fontSize="8.5"
                        fontWeight="700"
                        letterSpacing="0.06em"
                        style={{
                          fontFamily: 'var(--font-jetbrains-mono), monospace',
                        }}
                      >
                        {node.stepTag}
                      </text>
                      <text
                        x="0"
                        y="5"
                        textAnchor="middle"
                        fill={
                          isActive
                            ? '#f4f4f5'
                            : isVisited
                              ? '#e4e4e7'
                              : '#a1a1aa'
                        }
                        fontSize="11.5"
                        fontWeight="700"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), sans-serif',
                        }}
                      >
                        {node.shortTitle}
                      </text>
                      <text
                        x="0"
                        y="20"
                        textAnchor="middle"
                        fill={isActive ? '#a1a1aa' : '#71717a'}
                        fontSize="9.5"
                        style={{
                          fontFamily: 'var(--font-jetbrains-mono), monospace',
                        }}
                      >
                        {node.shortSub}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Pinned Bottom-Right Flowchart Controls */}
              <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b]/95 p-1 shadow-lg">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={history.length <= 1}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1 text-[11px] font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={history.length <= 1}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1 text-[11px] font-semibold text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: ACTIVE STEP COMMANDS & INTERACTIVE YES / NO CONTROLS */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[2px] border border-[#27272a] bg-[#0d0d0f] p-3.5">
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                      isSolved
                        ? 'bg-[#22c55e]/15 text-[#22c55e]'
                        : 'bg-[#f59e0b]/15 text-[#f59e0b]'
                    }`}
                  >
                    {activeNode.stepTag}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717a]">
                    Step {history.length}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-bold text-[#f4f4f5]">
                  {activeNode.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
                  {activeNode.explanation}
                </p>
              </div>

              {/* Terminal-style Command Box */}
              {activeNode.commands && activeNode.commands.length > 0 && (
                <div className="rounded-[2px] border border-[#27272a] bg-[#121212]">
                  <div className="flex items-center justify-between border-b border-[#27272a] px-2.5 py-1.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
                      <Terminal className="h-3 w-3 text-[#f59e0b]" />
                      Run Command
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCommands}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#27272a] bg-[#18181b] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                    >
                      {copied ? (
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
                    {activeNode.commands.join('\n')}
                  </pre>
                </div>
              )}

              {/* Interactive Yes / No Branching Controls OR Solved Card */}
              {isSolved ? (
                <div className="rounded-[2px] border border-[#22c55e]/40 bg-[#22c55e]/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#22c55e]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Case Solved — Verification Complete
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#e4e4e7]">
                    Click &ldquo;Reveal diagnosis and fix&rdquo; to compare your
                    findings with the official root cause, or restart to explore
                    another branch.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2.5 py-1 text-[11px] font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restart Flowchart
                    </button>
                    {!revealed && (
                      <button
                        type="button"
                        onClick={() => setRevealed(true)}
                        className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#22c55e] px-2.5 py-1 text-[11px] font-bold text-[#0d0d0f] transition hover:bg-[#4ade80]"
                      >
                        Reveal Diagnosis &amp; Fix
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-[2px] border border-[#27272a] border-l-2 border-l-[#f59e0b] bg-[#18181b] p-3">
                  <p className="text-xs font-semibold text-[#f4f4f5]">
                    {activeNode.question}
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => handleBranch('yes')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#22c55e]/50 bg-[#22c55e]/15 px-3 py-2 text-xs font-bold text-[#22c55e] transition hover:bg-[#22c55e] hover:text-[#0d0d0f]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{activeNode.yesLabel ?? 'Yes'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBranch('no')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#f59e0b]/50 bg-[#f59e0b]/15 px-3 py-2 text-xs font-bold text-[#f59e0b] transition hover:bg-[#f59e0b] hover:text-[#0d0d0f]"
                    >
                      <XCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{activeNode.noLabel ?? 'No'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Decision Path Trail */}
            <div className="mt-3.5 border-t border-[#27272a] pt-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                Decision Path
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1 font-mono text-[10.5px]">
                {history.map((entry, idx) => {
                  const n = nodeMap.get(entry.nodeId);
                  if (!n) return null;
                  const isLast = idx === history.length - 1;
                  return (
                    <React.Fragment key={`${entry.nodeId}-${idx}`}>
                      {idx > 0 && (
                        <span
                          className={
                            entry.viaBranch === 'yes'
                              ? 'text-[#22c55e]'
                              : 'text-[#f59e0b]'
                          }
                        >
                          {entry.viaBranch?.toUpperCase()}→
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleJumpToHistory(idx)}
                        className={`rounded-[2px] border px-1.5 py-0.5 transition ${
                          isLast
                            ? 'border-[#f59e0b] bg-[#f59e0b]/15 font-semibold text-[#f4f4f5]'
                            : 'border-[#27272a] bg-[#18181b] text-[#a1a1aa] hover:border-[#f59e0b] hover:text-[#f4f4f5]'
                        }`}
                      >
                        {n.shortTitle}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revealed Diagnosis (with Hidden Title directly under Diagnosis & before Fix) */}
      {revealed && (
        <div
          data-testid={`troubleshoot-reveal-${scenario.id}`}
          className="mt-3 space-y-2.5 rounded-[2px] border border-[#27272a] border-l-2 border-l-[#f59e0b] bg-[#0d0d0f] px-4 py-3 text-xs"
        >
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">
              Diagnosis
            </div>
            <h4 className="mt-1 text-sm font-bold text-[#f4f4f5]">
              {scenario.hiddenTitle}
            </h4>
            <p className="mt-1 leading-relaxed text-[#a1a1aa]">
              {scenario.diagnosis}
            </p>
          </div>

          <div className="border-t border-[#27272a] pt-2.5">
            <p className="leading-relaxed text-[#f4f4f5]">
              <strong className="text-[#f59e0b]">Fix:</strong> {scenario.fix}
            </p>
          </div>

          <div className="border-t border-[#27272a] pt-2">
            <p className="font-mono text-[11px] text-[#22c55e]">
              <strong className="font-sans text-[#a1a1aa]">Verify: </strong>
              {scenario.verify}
            </p>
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
          Follow the interactive Yes/No troubleshooting flowcharts to isolate
          each Layer 2/3 fault before revealing the diagnosis and fix.
        </p>
      </div>

      <div className="divide-y divide-[#27272a]">
        {TROUBLESHOOT_SCENARIOS.map((scenario, idx) => (
          <ScenarioFlowchartCard
            key={scenario.id}
            scenario={scenario}
            defaultExpanded={idx === 0}
          />
        ))}
      </div>
    </div>
  );
}
