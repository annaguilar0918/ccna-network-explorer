'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  GitBranch,
  Network,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipForward,
} from 'lucide-react';
import {
  BADGE_META,
  CCNA_PROTOCOLS,
  CCNAProtocolDef,
  IsoNodeKind,
  ProtocolLayerGroup,
  ProtocolNodeDef,
  StepBadgeType,
} from '@/data/protocol-explorer-data';
import { calculateIpv4Cidr, SubnetCalculation } from '@/lib/ipv4-cidr';

function bindDynamicText(text: string, subnet: SubnetCalculation): string {
  return text
    .replaceAll('__CLIENT_IP__', subnet.clientIp)
    .replaceAll('__GATEWAY_IP__', subnet.gatewayIp)
    .replaceAll('__PEER_IP__', subnet.peerIp)
    .replaceAll('__BROADCAST_IP__', subnet.broadcastAddress);
}

/** Interpolate (x, y) along a multi-hop polyline for progress t in [0, 1] */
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
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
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

function IsoNodeGraphic({
  kind,
  active,
  accentColor,
}: {
  kind: IsoNodeKind;
  active: boolean;
  accentColor: string;
}) {
  const stroke = active ? accentColor : '#4F74B8';
  const strokeW = active ? 2 : 1.4;

  switch (kind) {
    case 'client':
      return (
        <g>
          {/* Soft ground shadow */}
          <ellipse cx="0" cy="24" rx="34" ry="12" fill="#040812" opacity="0.65" />
          {/* Laptop base */}
          <polygon
            points="-28,10 2,-2 30,12 0,24"
            fill="url(#iso-top)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-28,10 0,24 0,28 -28,14"
            fill="url(#iso-left)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="0,24 30,12 30,16 0,28"
            fill="url(#iso-right)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          {/* Laptop screen */}
          <polygon
            points="-22,-22 4,-34 4,-4 -22,8"
            fill="#0A1428"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-18,-18 0,-27 0,-8 -18,1"
            fill={active ? accentColor : '#1D4ED8'}
            opacity={active ? 0.35 : 0.22}
          />
        </g>
      );

    case 'router':
      return (
        <g>
          <ellipse cx="0" cy="24" rx="34" ry="12" fill="#040812" opacity="0.65" />
          {/* Dual antennas */}
          <line x1="-14" y1="-10" x2="-18" y2="-30" stroke={stroke} strokeWidth="2" />
          <circle cx="-18" cy="-31" r="2.2" fill={active ? accentColor : '#60A5FA'} />
          <line x1="12" y1="-12" x2="16" y2="-32" stroke={stroke} strokeWidth="2" />
          <circle cx="16" cy="-33" r="2.2" fill={active ? accentColor : '#60A5FA'} />
          {/* Isometric cylinder / chassis */}
          <polygon
            points="0,-16 30,-2 0,12 -30,-2"
            fill="url(#iso-top)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-30,-2 0,12 0,25 -30,11"
            fill="url(#iso-left)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="0,12 30,-2 30,11 0,25"
            fill="url(#iso-right)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          {/* Routing cross arrows on top */}
          <path d="M-9,-2 L9,-2 M0,-7 L0,3" stroke={active ? accentColor : '#60A5FA'} strokeWidth="1.5" />
          {/* Port LEDs */}
          <circle cx="-18" cy="11" r="1.8" fill="#34D399" />
          <circle cx="-11" cy="14" r="1.8" fill="#34D399" />
          <circle cx="-4" cy="17" r="1.8" fill="#60A5FA" />
        </g>
      );

    case 'switch':
      return (
        <g>
          <ellipse cx="0" cy="22" rx="36" ry="12" fill="#040812" opacity="0.65" />
          {/* Flat 1U Switch chassis */}
          <polygon
            points="0,-12 34,2 0,16 -34,2"
            fill="url(#iso-top)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-34,2 0,16 0,24 -34,10"
            fill="url(#iso-left)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="0,16 34,2 34,10 0,24"
            fill="url(#iso-right)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          {/* Switch arrows on top */}
          <path d="M-12,0 L6,-4 M-6,6 L12,2" stroke={active ? accentColor : '#60A5FA'} strokeWidth="1.5" />
          {/* Front port LEDs */}
          <circle cx="-22" cy="11" r="1.6" fill="#34D399" />
          <circle cx="-16" cy="13.5" r="1.6" fill="#34D399" />
          <circle cx="-10" cy="16" r="1.6" fill="#34D399" />
          <circle cx="-4" cy="18.5" r="1.6" fill="#FBBF24" />
        </g>
      );

    case 'cloud':
      return (
        <g>
          <ellipse cx="0" cy="24" rx="36" ry="11" fill="#040812" opacity="0.55" />
          <path
            d="M-24,14 C-34,14 -36,0 -25,-4 C-24,-18 -6,-22 4,-14 C14,-22 30,-14 28,-1 C38,2 36,14 24,14 Z"
            fill="url(#iso-top)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <circle cx="0" cy="-1" r="9" fill="none" stroke={active ? accentColor : '#60A5FA'} strokeWidth="1.1" opacity="0.7" />
          <ellipse cx="0" cy="-1" rx="4.5" ry="9" fill="none" stroke={active ? accentColor : '#60A5FA'} strokeWidth="1" opacity="0.7" />
          <line x1="-9" y1="-1" x2="9" y2="-1" stroke={active ? accentColor : '#60A5FA'} strokeWidth="1" opacity="0.7" />
        </g>
      );

    case 'server':
    default:
      return (
        <g>
          <ellipse cx="0" cy="28" rx="30" ry="11" fill="#040812" opacity="0.65" />
          {/* Tall isometric server tower */}
          <polygon
            points="0,-32 24,-20 0,-8 -24,-20"
            fill="url(#iso-top)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-24,-20 0,-8 0,26 -24,14"
            fill="url(#iso-left)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="0,-8 24,-20 24,14 0,26"
            fill="url(#iso-right)"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          {/* Drive bay slats & status LEDs */}
          <line x1="-18" y1="-9" x2="-5" y2="-3" stroke="#3B82F6" strokeWidth="1.4" opacity="0.8" />
          <line x1="-18" y1="-1" x2="-5" y2="5" stroke="#3B82F6" strokeWidth="1.4" opacity="0.8" />
          <line x1="-18" y1="7" x2="-5" y2="13" stroke="#3B82F6" strokeWidth="1.4" opacity="0.8" />
          <circle cx="8" cy="-8" r="1.8" fill="#34D399" />
          <circle cx="15" cy="-11" r="1.8" fill={active ? accentColor : '#60A5FA'} />
        </g>
      );
  }
}

export default function ProtocolExplorer() {
  const [cidrInput, setCidrInput] = useState('192.168.1.10/24');
  const [searchQuery, setSearchQuery] = useState('');
  const [layerFilter, setLayerFilter] = useState<'ALL' | ProtocolLayerGroup>('ALL');
  const [selectedId, setSelectedId] = useState<string>('http');
  const [viewMode, setViewMode] = useState<'network' | 'sequence'>('network');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [animProgress, setAnimProgress] = useState<number>(0.65);

  const subnet = useMemo(() => calculateIpv4Cidr(cidrInput), [cidrInput]);

  const filteredProtocols = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CCNA_PROTOCOLS.filter((p) => {
      if (layerFilter !== 'ALL' && p.layerGroup !== layerFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.specs.defaultPort.toLowerCase().includes(q) ||
        p.specs.layer.toLowerCase().includes(q) ||
        p.specs.definedIn.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, layerFilter]);

  const selectedProtocol: CCNAProtocolDef = useMemo(
    () => CCNA_PROTOCOLS.find((p) => p.id === selectedId) ?? CCNA_PROTOCOLS[0],
    [selectedId]
  );

  const boundNodes: ProtocolNodeDef[] = useMemo(
    () =>
      selectedProtocol.nodes.map((n) => ({
        ...n,
        ip: bindDynamicText(n.ip, subnet),
      })),
    [selectedProtocol, subnet]
  );

  const boundSteps = useMemo(
    () =>
      selectedProtocol.steps.map((s) => ({
        ...s,
        sourceIp: bindDynamicText(s.sourceIp, subnet),
        destIp: bindDynamicText(s.destIp, subnet),
        tagDetail: bindDynamicText(s.tagDetail, subnet),
        info: bindDynamicText(s.info, subnet),
      })),
    [selectedProtocol, subnet]
  );

  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, boundSteps.length - 1));
  const currentStep = boundSteps[safeStepIdx];
  const currentBadge = BADGE_META[currentStep.badge];

  // Smooth packet dot animation along the active link path
  useEffect(() => {
    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = speed === 2 ? 1050 : 2100;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const raw = (elapsed % durationMs) / durationMs;
      // Ease-in-out motion so packet glides naturally between nodes
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setAnimProgress(eased);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedProtocol.id, safeStepIdx, speed]);

  // Playback timer to step automatically when PLAY is active
  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = speed === 2 ? 1100 : 2200;
    const id = setInterval(() => {
      setActiveStepIdx((prev) => {
        if (prev >= boundSteps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [isPlaying, speed, boundSteps.length]);

  const handleSelectProtocol = (id: string) => {
    setSelectedId(id);
    setActiveStepIdx(0);
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveStepIdx((i) => Math.max(0, i - 1));
  };

  const handleStep = () => {
    setIsPlaying(false);
    setActiveStepIdx((i) => (i + 1) % boundSteps.length);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setActiveStepIdx(0);
  };

  const handleTogglePlay = () => {
    if (!isPlaying && safeStepIdx >= boundSteps.length - 1) {
      setActiveStepIdx(0);
    }
    setIsPlaying((p) => !p);
  };

  // Build active polyline points for NETWORK view
  const activePathPoints = useMemo(() => {
    const ids =
      currentStep.pathNodeIds && currentStep.pathNodeIds.length >= 2
        ? currentStep.pathNodeIds
        : [currentStep.fromNodeId, currentStep.toNodeId];
    return ids
      .map((id) => boundNodes.find((n) => n.id === id))
      .filter((n): n is ProtocolNodeDef => Boolean(n))
      .map((n) => ({ x: n.x, y: n.y }));
  }, [currentStep, boundNodes]);

  const dotPos = samplePolyline(activePathPoints, animProgress);
  const tail1 = samplePolyline(activePathPoints, Math.max(0, animProgress - 0.055));
  const tail2 = samplePolyline(activePathPoints, Math.max(0, animProgress - 0.11));
  const tail3 = samplePolyline(activePathPoints, Math.max(0, animProgress - 0.165));

  // Active link set for glowing links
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

  // Sequence view layout metrics
  const seqParticipants = boundNodes;
  const seqWidth = 740;
  const seqMarginX = 95;
  const seqSpanX =
    seqParticipants.length > 1
      ? (seqWidth - seqMarginX * 2) / (seqParticipants.length - 1)
      : 0;
  const seqXFor = (nodeId: string) => {
    const idx = seqParticipants.findIndex((n) => n.id === nodeId);
    if (idx === -1) return seqMarginX;
    return seqParticipants.length === 1
      ? seqWidth / 2
      : seqMarginX + idx * seqSpanX;
  };
  const seqRowHeight = 58;
  const seqTopPad = 24;
  const seqHeight = Math.max(260, seqTopPad + boundSteps.length * seqRowHeight + 28);

  return (
    <div className="space-y-4 rounded-2xl border border-[#1E2D4A] bg-[#0A111F] p-4 sm:p-5 text-[#E2E8F0]">
      {/* TOP BAR 1: IP / CIDR INPUT & AUTO-SUBNET CALCULATOR */}
      <div className="rounded-xl border border-[#1E2D4A] bg-[#0F1A2E] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full lg:max-w-xs">
            <label
              htmlFor="protocol-cidr-input"
              className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]"
            >
              <span>Client IP / CIDR</span>
              <span
                className={`font-mono text-[10px] tracking-normal ${
                  subnet.valid ? 'text-[#34D399]' : 'text-[#FBBF24]'
                }`}
              >
                {subnet.valid ? 'LIVE BOUND' : 'USING FALLBACK'}
              </span>
            </label>
            <input
              id="protocol-cidr-input"
              type="text"
              value={cidrInput}
              onChange={(e) => setCidrInput(e.target.value)}
              placeholder="192.168.1.10/24"
              spellCheck={false}
              className="w-full rounded-lg border border-[#1E2D4A] bg-[#0A111F] px-3 py-2 font-mono text-sm font-semibold tabular-nums text-[#F8FAFC] outline-none transition focus:border-[#3B82F6]"
            />
            {!subnet.valid && (
              <p className="mt-1 font-mono text-[11px] text-[#FBBF24]">
                {subnet.error}
              </p>
            )}
          </div>

          <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-[#1E2D4A] bg-[#0A111F] px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                Subnet Mask
              </div>
              <div className="mt-0.5 font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#60A5FA]">
                {subnet.subnetMask}
              </div>
            </div>
            <div className="rounded-lg border border-[#1E2D4A] bg-[#0A111F] px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                Network ID
              </div>
              <div className="mt-0.5 font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#F8FAFC]">
                {subnet.networkAddress}/{subnet.prefix}
              </div>
            </div>
            <div className="rounded-lg border border-[#1E2D4A] bg-[#0A111F] px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                Broadcast
              </div>
              <div className="mt-0.5 font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#A78BFA]">
                {subnet.broadcastAddress}
              </div>
            </div>
            <div className="rounded-lg border border-[#1E2D4A] bg-[#0A111F] px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                Usable Hosts ({subnet.usableHosts.toLocaleString()})
              </div>
              <div
                className="mt-0.5 truncate font-mono text-[11px] sm:text-xs font-semibold tabular-nums text-[#34D399]"
                title={subnet.usableRange}
              >
                {subnet.usableRange}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TOP BAR 2: SEARCHABLE PROTOCOL SELECTOR */}
      <div className="rounded-xl border border-[#1E2D4A] bg-[#0F1A2E] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search protocols (HTTP, DNS, OSPF, ARP, port 22, RFC...)"
              aria-label="Search protocols"
              className="w-full rounded-lg border border-[#1E2D4A] bg-[#0A111F] py-2 pl-9 pr-3 font-mono text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#64748B] outline-none transition focus:border-[#3B82F6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: `ALL ${CCNA_PROTOCOLS.length}` },
                { id: 'L7', label: 'L7 APP' },
                { id: 'L4', label: 'L4 TRANS' },
                { id: 'L3', label: 'L3 NET' },
                { id: 'L2', label: 'L2 LINK' },
              ] as const
            ).map((chip) => {
              const active = layerFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setLayerFilter(chip.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                    active
                      ? 'border-[#3B82F6] bg-[#1D4ED8] text-white'
                      : 'border-[#1E2D4A] bg-[#0A111F] text-[#94A3B8] hover:border-[#3B82F6] hover:text-[#F8FAFC]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clickable Protocol Pills */}
        <div className="flex flex-wrap gap-2">
          {filteredProtocols.map((p) => {
            const isSelected = p.id === selectedProtocol.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProtocol(p.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold tracking-[0.08em] transition ${
                  isSelected
                    ? 'border-[#3B82F6] bg-[#1D4ED8] text-white shadow-[0_0_16px_rgba(29,78,216,0.45)]'
                    : 'border-[#1E2D4A] bg-[#0A111F] text-[#E2E8F0] hover:border-[#3B82F6] hover:text-white'
                }`}
              >
                <span>{p.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    isSelected
                      ? 'bg-white/15 text-white'
                      : 'bg-[#0F1A2E] text-[#60A5FA]'
                  }`}
                >
                  {p.layerGroup}
                </span>
              </button>
            );
          })}
          {filteredProtocols.length === 0 && (
            <p className="font-mono text-xs text-[#94A3B8]">
              No CCNA protocols match &ldquo;{searchQuery}&rdquo;.
            </p>
          )}
        </div>
      </div>

      {/* MAIN WORKSPACE: ANIMATED VISUALIZER (LEFT) + PROTOCOL OVERVIEW CARD (RIGHT) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* NETWORK / SEQUENCE VISUALIZER PANEL */}
        <div className="xl:col-span-8 flex flex-col overflow-hidden rounded-xl border border-[#1E2D4A] bg-[#0F1A2E]">
          {/* Visualizer Header with [NETWORK] / [SEQUENCE] Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] px-5 py-3">
            <div
              role="tablist"
              aria-label="Visualizer mode"
              className="inline-flex rounded-lg border border-[#1E2D4A] bg-[#0A111F] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'network'}
                onClick={() => setViewMode('network')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                  viewMode === 'network'
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                NETWORK
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'sequence'}
                onClick={() => setViewMode('sequence')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                  viewMode === 'sequence'
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                SEQUENCE
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span
                className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-[#0A111F]"
                style={{ backgroundColor: currentBadge.color }}
              >
                {currentStep.no}
              </span>
              <span className="font-semibold text-[#F8FAFC]">
                {currentStep.tagTitle}
              </span>
              <span className="hidden sm:inline text-[#94A3B8]">
                ({safeStepIdx + 1}/{boundSteps.length})
              </span>
            </div>
          </div>

          {/* Canvas Body */}
          {viewMode === 'network' ? (
            <div className="relative flex-1 bg-[#0A111F] p-3 sm:p-4">
              <svg
                viewBox="0 0 780 400"
                className="h-auto w-full select-none"
                role="img"
                aria-label={`${selectedProtocol.name} isometric network topology`}
              >
                <defs>
                  {/* 30-degree Isometric Blueprint Grid Pattern */}
                  <pattern
                    id="iso-blueprint-grid"
                    width="62.354"
                    height="36"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M0,0 L62.354,36 M62.354,0 L0,36"
                      stroke="#1E2D4A"
                      strokeWidth="1"
                      opacity="0.7"
                    />
                  </pattern>
                  <radialGradient id="iso-vignette" cx="50%" cy="50%" r="58%">
                    <stop offset="0%" stopColor="#0A111F" stopOpacity="0" />
                    <stop offset="75%" stopColor="#0A111F" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0A111F" stopOpacity="0.95" />
                  </radialGradient>
                  {/* Isometric 2.5D Node Face Gradients */}
                  <linearGradient id="iso-top" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1E355E" />
                    <stop offset="100%" stopColor="#132342" />
                  </linearGradient>
                  <linearGradient id="iso-left" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#162848" />
                    <stop offset="100%" stopColor="#0D182D" />
                  </linearGradient>
                  <linearGradient id="iso-right" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#101E38" />
                    <stop offset="100%" stopColor="#091224" />
                  </linearGradient>
                </defs>

                {/* Grid Background + Radial Vignette */}
                <rect width="780" height="400" fill="#0A111F" />
                <rect width="780" height="400" fill="url(#iso-blueprint-grid)" />
                <rect width="780" height="400" fill="url(#iso-vignette)" />

                {/* Dashed Links */}
                {selectedProtocol.links.map(([fromId, toId]) => {
                  const a = boundNodes.find((n) => n.id === fromId);
                  const b = boundNodes.find((n) => n.id === toId);
                  if (!a || !b) return null;
                  const isActiveLink = activeLinkKeys.has(`${fromId}::${toId}`);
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
                        stroke={isActiveLink ? currentBadge.color : '#2A3F66'}
                        strokeWidth={isActiveLink ? 2.4 : 1.75}
                        strokeDasharray="6 6"
                      />
                    </g>
                  );
                })}

                {/* Isometric Nodes + Label Plates */}
                {boundNodes.map((node) => {
                  const isActive =
                    node.id === currentStep.fromNodeId ||
                    node.id === currentStep.toNodeId;
                  const labelW = Math.max(122, node.ip.length * 7.2 + 24);
                  return (
                    <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                      {isActive && (
                        <circle
                          cx="0"
                          cy="0"
                          r="44"
                          fill={currentBadge.color}
                          opacity="0.09"
                        />
                      )}
                      <IsoNodeGraphic
                        kind={node.kind}
                        active={isActive}
                        accentColor={currentBadge.color}
                      />
                      {/* 2-line Label Plate */}
                      <g transform="translate(0, 42)">
                        <rect
                          x={-labelW / 2}
                          y="0"
                          width={labelW}
                          height="38"
                          rx="6"
                          fill="#0F1A2E"
                          stroke={isActive ? currentBadge.color : '#1E2D4A'}
                          strokeWidth={isActive ? 1.5 : 1}
                        />
                        <text
                          x="0"
                          y="15"
                          textAnchor="middle"
                          fill="#F8FAFC"
                          fontSize="11.5"
                          fontWeight="700"
                          style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                        >
                          {node.label}
                        </text>
                        <text
                          x="0"
                          y="30"
                          textAnchor="middle"
                          fill="#94A3B8"
                          fontSize="10"
                          style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                        >
                          {node.ip}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Glowing Animated Packet Dot + Trailing Dots + Callout Tag */}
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
                    {/* Outer Halo */}
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r="14"
                      fill={currentBadge.color}
                      opacity="0.22"
                    />
                    {/* Solid Packet Head */}
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r="6"
                      fill={currentBadge.color}
                      stroke="#0A111F"
                      strokeWidth="2"
                    />

                    {/* Floating 2-part Packet Callout Tag */}
                    <g
                      transform={`translate(${Math.max(
                        92,
                        Math.min(688, dotPos.x)
                      )}, ${Math.max(58, dotPos.y - 22)})`}
                    >
                      <rect
                        x="-78"
                        y="-44"
                        width="156"
                        height="40"
                        rx="5"
                        fill="#0F1A2E"
                        stroke={currentBadge.color}
                        strokeWidth="1.2"
                      />
                      <rect
                        x="-78"
                        y="-44"
                        width="156"
                        height="18"
                        rx="4"
                        fill={currentBadge.color}
                      />
                      <text
                        x="0"
                        y="-31.5"
                        textAnchor="middle"
                        fill="#0A111F"
                        fontSize="9.5"
                        fontWeight="800"
                        letterSpacing="0.08em"
                        style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                      >
                        {currentStep.tagTitle}
                      </text>
                      <text
                        x="0"
                        y="-12"
                        textAnchor="middle"
                        fill="#E2E8F0"
                        fontSize="9.5"
                        style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                      >
                        {currentStep.tagDetail.slice(0, 24)}
                      </text>
                    </g>
                  </g>
                )}
              </svg>
            </div>
          ) : (
            /* SEQUENCE VIEW: VERTICAL LIFELINES & ANIMATED ARROWS */
            <div className="flex-1 overflow-x-auto bg-[#0A111F] p-4">
              <div className="min-w-[640px]">
                {/* Sticky Participant Headers */}
                <div
                  className="grid border-b border-[#1E2D4A] pb-3"
                  style={{
                    gridTemplateColumns: `repeat(${seqParticipants.length}, minmax(0, 1fr))`,
                  }}
                >
                  {seqParticipants.map((p) => {
                    const isActive =
                      p.id === currentStep.fromNodeId ||
                      p.id === currentStep.toNodeId;
                    return (
                      <div key={p.id} className="px-2 text-center">
                        <div
                          className={`inline-block rounded-lg border px-3 py-1.5 ${
                            isActive
                              ? 'border-[#3B82F6] bg-[#1D4ED8]/20'
                              : 'border-[#1E2D4A] bg-[#0F1A2E]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#F8FAFC]">
                            {p.label}
                          </div>
                          <div className="font-mono text-[10px] tabular-nums text-[#94A3B8]">
                            {p.ip}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Lifelines & Step Arrows SVG */}
                <svg
                  viewBox={`0 0 ${seqWidth} ${seqHeight}`}
                  className="h-auto w-full"
                  role="img"
                  aria-label={`${selectedProtocol.name} sequence diagram`}
                >
                  {/* Vertical Dashed Lifelines */}
                  {seqParticipants.map((p) => {
                    const x = seqXFor(p.id);
                    return (
                      <line
                        key={p.id}
                        x1={x}
                        y1={8}
                        x2={x}
                        y2={seqHeight - 10}
                        stroke="#1E2D4A"
                        strokeWidth="1.5"
                        strokeDasharray="5 5"
                      />
                    );
                  })}

                  {/* Step Arrows */}
                  {boundSteps.map((step, idx) => {
                    const y = seqTopPad + idx * seqRowHeight + 24;
                    const x1 = seqXFor(step.fromNodeId);
                    const x2 = seqXFor(step.toNodeId);
                    const badge = BADGE_META[step.badge];
                    const isCurrent = idx === safeStepIdx;
                    const isPast = idx < safeStepIdx;
                    const opacity = isCurrent ? 1 : isPast ? 0.78 : 0.3;
                    const dir = x2 >= x1 ? 1 : -1;
                    const tipX = isCurrent
                      ? x1 + (x2 - x1) * Math.max(0.15, animProgress)
                      : x2;
                    const midX = (x1 + x2) / 2;

                    return (
                      <g
                        key={step.no}
                        opacity={opacity}
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveStepIdx(idx);
                        }}
                        className="cursor-pointer"
                      >
                        {isCurrent && (
                          <rect
                            x="6"
                            y={y - 24}
                            width={seqWidth - 12}
                            height={46}
                            rx="6"
                            fill="#1D4ED8"
                            opacity="0.12"
                          />
                        )}

                        {/* Timestamp on left */}
                        <text
                          x="14"
                          y={y + 4}
                          fill={isCurrent ? '#F8FAFC' : '#64748B'}
                          fontSize="10"
                          style={{
                            fontFamily: 'var(--font-jetbrains-mono), monospace',
                          }}
                        >
                          {step.time}
                        </text>

                        {/* Origin dot */}
                        <circle cx={x1} cy={y} r="3.5" fill={badge.color} />

                        {/* Arrow line */}
                        <line
                          x1={x1}
                          y1={y}
                          x2={tipX - dir * 7}
                          y2={y}
                          stroke={badge.color}
                          strokeWidth={isCurrent ? 2.6 : 1.8}
                        />

                        {/* Arrowhead */}
                        <polygon
                          points={`${tipX},${y} ${tipX - dir * 9},${y - 4.5} ${
                            tipX - dir * 9
                          },${y + 4.5}`}
                          fill={badge.color}
                        />

                        {/* Pill Label */}
                        <g transform={`translate(${midX}, ${y - 11})`}>
                          <rect
                            x="-92"
                            y="-10"
                            width="184"
                            height="18"
                            rx="4"
                            fill="#0F1A2E"
                            stroke={badge.color}
                            strokeWidth={isCurrent ? 1.2 : 0.7}
                          />
                          <text
                            x="0"
                            y="2.5"
                            textAnchor="middle"
                            fill={isCurrent ? '#F8FAFC' : badge.color}
                            fontSize="9.5"
                            fontWeight="700"
                            style={{
                              fontFamily: 'var(--font-jetbrains-mono), monospace',
                            }}
                          >
                            {step.no}. {step.tagTitle} · {step.tagDetail.slice(0, 14)}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: PROTOCOL OVERVIEW CARD */}
        <div className="xl:col-span-4 flex flex-col overflow-hidden rounded-xl border border-[#1E2D4A] bg-[#0F1A2E]">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] px-5 py-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
              Protocol Overview
            </h3>
            <span className="font-mono text-[10px] text-[#60A5FA]">
              {selectedProtocol.layerGroup}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            {/* Title + ACTIVE Pill */}
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
                {selectedProtocol.name}
              </h4>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#34D399]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                ACTIVE
              </span>
            </div>

            <p className="mt-1 text-xs font-semibold text-[#60A5FA]">
              {selectedProtocol.fullName}
            </p>

            {/* Technical Summary in Monospace */}
            <p className="mt-3 rounded-lg border border-[#1E2D4A] bg-[#0A111F] p-3 font-mono text-xs leading-relaxed text-[#CBD5E1]">
              {selectedProtocol.summary}
            </p>

            {/* Key-Value Specification Table with 1px horizontal dividers */}
            <dl className="mt-4 divide-y divide-[#1E2D4A] text-xs">
              {[
                { key: 'Layer', val: selectedProtocol.specs.layer },
                { key: 'Default Port', val: selectedProtocol.specs.defaultPort },
                { key: 'Transport', val: selectedProtocol.specs.transport },
                { key: 'Data Format', val: selectedProtocol.specs.dataFormat },
                {
                  key: 'Common Methods / Messages',
                  val: selectedProtocol.specs.commonMethods,
                },
                { key: 'Defined In', val: selectedProtocol.specs.definedIn },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-start justify-between gap-3 py-2.5"
                >
                  <dt className="shrink-0 text-[10px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                    {row.key}
                  </dt>
                  <dd className="text-right font-mono text-[11px] font-medium tabular-nums text-[#F8FAFC]">
                    {row.val}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* BOTTOM: PACKET FLOW TABLE & PLAYBACK CONTROLS */}
      <div className="overflow-hidden rounded-xl border border-[#1E2D4A] bg-[#0F1A2E]">
        {/* Header Bar + Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] px-5 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
              Packet Flow
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#94A3B8]">
              {(Object.keys(BADGE_META) as StepBadgeType[]).map((key) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: BADGE_META[key].color }}
                  />
                  <span>{BADGE_META[key].label}</span>
                </span>
              ))}
            </div>
          </div>

          <span className="font-mono text-[11px] text-[#94A3B8]">
            Click any packet row to jump
          </span>
        </div>

        {/* Packet Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#1E2D4A] bg-[#0A111F] text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
                <th className="w-16 px-4 py-2.5 font-sans">NO.</th>
                <th className="w-24 px-3 py-2.5 font-sans">TIME</th>
                <th className="w-40 px-3 py-2.5 font-sans">SOURCE</th>
                <th className="w-40 px-3 py-2.5 font-sans">DESTINATION</th>
                <th className="w-28 px-3 py-2.5 font-sans">PROTOCOL</th>
                <th className="px-3 py-2.5 font-sans">INFO</th>
                <th className="w-20 px-4 py-2.5 text-right font-sans">SIZE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]">
              {boundSteps.map((step, idx) => {
                const badge = BADGE_META[step.badge];
                const isActive = idx === safeStepIdx;
                return (
                  <tr
                    key={step.no}
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIdx(idx);
                    }}
                    className={`cursor-pointer transition ${
                      isActive
                        ? 'bg-[#1D4ED8]/20 text-[#F8FAFC]'
                        : 'text-[#CBD5E1] hover:bg-[#1E2D4A]/45'
                    }`}
                  >
                    <td
                      className="px-4 py-2.5"
                      style={{
                        borderLeft: isActive
                          ? `3px solid ${badge.color}`
                          : '3px solid transparent',
                      }}
                    >
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-[#0A111F]"
                        style={{ backgroundColor: badge.color }}
                      >
                        {step.no}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#94A3B8]">{step.time}</td>
                    <td className="px-3 py-2.5 font-medium text-[#E2E8F0]">
                      {step.sourceIp}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#E2E8F0]">
                      {step.destIp}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="inline-block rounded px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          color: badge.color,
                          backgroundColor: badge.bg,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {step.protocol}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#E2E8F0]">{step.info}</td>
                    <td className="px-4 py-2.5 text-right text-[#94A3B8]">
                      {step.size}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* PLAYBACK CONTROL BAR ANCHORED BELOW TABLE */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2D4A] bg-[#0A111F] px-5 py-3">
          <div className="font-mono text-xs text-[#94A3B8]">
            Step{' '}
            <span className="font-bold text-[#F8FAFC]">{safeStepIdx + 1}</span>{' '}
            of{' '}
            <span className="font-bold text-[#F8FAFC]">{boundSteps.length}</span>{' '}
            ·{' '}
            <span className="text-[#60A5FA]">{currentStep.protocol}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Speed Toggle (1x / 2x) */}
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              title="Toggle playback speed"
              className="rounded-lg border border-[#1E2D4A] bg-[#0F1A2E] px-3 py-1.5 font-mono text-xs font-bold text-[#E2E8F0] transition hover:border-[#3B82F6] hover:text-white"
            >
              {speed}x
            </button>

            {/* Previous Step (<) */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeStepIdx === 0}
              aria-label="Previous step"
              title="Previous step"
              className="inline-flex items-center justify-center rounded-lg border border-[#1E2D4A] bg-[#0F1A2E] px-2.5 py-1.5 text-[#E2E8F0] transition hover:border-[#3B82F6] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {/* Primary Blue PLAY / PAUSE Button */}
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-w-[98px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm transition hover:bg-[#3B82F6]"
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

            {/* STEP Button */}
            <button
              type="button"
              onClick={handleStep}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0F1A2E] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#E2E8F0] transition hover:border-[#3B82F6] hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              STEP
            </button>

            {/* RESET Button */}
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset to step 1"
              title="Reset to step 1"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0F1A2E] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#94A3B8] transition hover:border-[#3B82F6] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RESET
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
