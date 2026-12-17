'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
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
          <ellipse cx="0" cy="24" rx="34" ry="12" fill="#040812" opacity="0.65" />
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
          <polygon
            points="-22,-22 4,-34 4,-4 -22,8"
            fill="#0A1428"
            stroke={stroke}
            strokeWidth={strokeW}
          />
          <polygon
            points="-18,-18 0,-27 0,-8 -18,1"
            fill={active ? accentColor : '#38BDF8'}
            opacity={active ? 0.35 : 0.22}
          />
        </g>
      );

    case 'router':
      return (
        <g>
          <ellipse cx="0" cy="24" rx="34" ry="12" fill="#040812" opacity="0.65" />
          <line x1="-14" y1="-10" x2="-18" y2="-30" stroke={stroke} strokeWidth="2" />
          <circle cx="-18" cy="-31" r="2.2" fill={active ? accentColor : '#38BDF8'} />
          <line x1="12" y1="-12" x2="16" y2="-32" stroke={stroke} strokeWidth="2" />
          <circle cx="16" cy="-33" r="2.2" fill={active ? accentColor : '#38BDF8'} />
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
          <path d="M-9,-2 L9,-2 M0,-7 L0,3" stroke={active ? accentColor : '#38BDF8'} strokeWidth="1.5" />
          <circle cx="-18" cy="11" r="1.8" fill="#34D399" />
          <circle cx="-11" cy="14" r="1.8" fill="#34D399" />
          <circle cx="-4" cy="17" r="1.8" fill="#38BDF8" />
        </g>
      );

    case 'switch':
      return (
        <g>
          <ellipse cx="0" cy="22" rx="36" ry="12" fill="#040812" opacity="0.65" />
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
          <path d="M-12,0 L6,-4 M-6,6 L12,2" stroke={active ? accentColor : '#38BDF8'} strokeWidth="1.5" />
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
          <circle cx="0" cy="-1" r="9" fill="none" stroke={active ? accentColor : '#38BDF8'} strokeWidth="1.1" opacity="0.7" />
          <ellipse cx="0" cy="-1" rx="4.5" ry="9" fill="none" stroke={active ? accentColor : '#38BDF8'} strokeWidth="1" opacity="0.7" />
          <line x1="-9" y1="-1" x2="9" y2="-1" stroke={active ? accentColor : '#38BDF8'} strokeWidth="1" opacity="0.7" />
        </g>
      );

    case 'server':
    default:
      return (
        <g>
          <ellipse cx="0" cy="28" rx="30" ry="11" fill="#040812" opacity="0.65" />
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
          <line x1="-18" y1="-9" x2="-5" y2="-3" stroke="#38BDF8" strokeWidth="1.4" opacity="0.75" />
          <line x1="-18" y1="-1" x2="-5" y2="5" stroke="#38BDF8" strokeWidth="1.4" opacity="0.75" />
          <line x1="-18" y1="7" x2="-5" y2="13" stroke="#38BDF8" strokeWidth="1.4" opacity="0.75" />
          <circle cx="8" cy="-8" r="1.8" fill="#34D399" />
          <circle cx="15" cy="-11" r="1.8" fill={active ? accentColor : '#38BDF8'} />
        </g>
      );
  }
}

export default function ProtocolExplorer() {
  const [cidrInput, setCidrInput] = useState('192.168.1.10/24');
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('http');
  const [viewMode, setViewMode] = useState<'network' | 'sequence'>('network');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [animProgress, setAnimProgress] = useState<number>(0.65);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const subnet = useMemo(() => calculateIpv4Cidr(cidrInput), [cidrInput]);

  const filteredProtocols = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CCNA_PROTOCOLS;
    return CCNA_PROTOCOLS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.layerGroup.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.specs.defaultPort.toLowerCase().includes(q) ||
        p.specs.layer.toLowerCase().includes(q) ||
        p.specs.definedIn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const selectedProtocol: CCNAProtocolDef = useMemo(
    () => CCNA_PROTOCOLS.find((p) => p.id === selectedId) ?? CCNA_PROTOCOLS[0],
    [selectedId]
  );

  // Close dropdown on click outside or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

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
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setAnimProgress(eased);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedProtocol.id, safeStepIdx, speed]);

  // Playback timer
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
    setDropdownOpen(false);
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
  const seqWidth = 760;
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
  const seqRowHeight = 56;
  const seqTopPad = 20;
  const seqHeight = Math.max(230, seqTopPad + boundSteps.length * seqRowHeight + 22);

  const handlePrefixSlider = (nextPrefix: number) => {
    setCidrInput(`${subnet.clientIp}/${nextPrefix}`);
  };

  return (
    <div className="space-y-4 text-[#E2E8F0]">
      {/* COMPACT TWO-COLUMN TOP BOX */}
      <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-3.5 sm:p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* LEFT COLUMN: IP/CIDR INPUT + STEP-BY-STEP SUBNET CALCULATOR + 4 SUMMARY CARDS */}
          <div className="md:col-span-5 flex flex-col gap-2.5 md:border-r md:border-[#334155] md:pr-4">
            <div>
              <label
                htmlFor="protocol-cidr-input"
                className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]"
              >
                <span>Client IP / CIDR</span>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-normal ${
                    subnet.valid
                      ? 'border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]'
                      : 'border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      subnet.valid ? 'bg-[#34D399]' : 'bg-[#FBBF24]'
                    }`}
                  />
                  {subnet.valid ? 'LIVE BOUND' : 'FALLBACK'}
                </span>
              </label>
              <input
                id="protocol-cidr-input"
                type="text"
                value={cidrInput}
                onChange={(e) => setCidrInput(e.target.value)}
                placeholder="192.168.1.10/24"
                spellCheck={false}
                className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#F8FAFC] outline-none transition focus:border-[#38BDF8]"
              />
              {!subnet.valid && (
                <p className="mt-1 font-mono text-[10px] text-[#FBBF24]">
                  {subnet.error}
                </p>
              )}
            </div>

            {/* Step-by-Step IPv4 Subnet Calculator */}
            <div className="rounded-lg border border-[#334155] bg-[#0F172A] p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#334155]/70 pb-1.5">
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                  IPv4 Subnet Steps
                </span>
                <label className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#94A3B8]">
                  <span>/{subnet.prefix}</span>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={subnet.prefix}
                    aria-label="CIDR prefix length"
                    onChange={(e) => handlePrefixSlider(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-[#38BDF8]"
                  />
                </label>
              </div>

              <ol className="space-y-1.5 font-mono text-[10.5px] leading-snug tabular-nums">
                {/* Step 1: Subnet Mask & Color-Coded Binary */}
                <li className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1.5">
                    <span className="text-[#94A3B8]">
                      <strong className="text-[#F8FAFC]">1. Mask:</strong> /{subnet.prefix} ={' '}
                      <span className="text-[#38BDF8]">{subnet.networkBits} net</span>,{' '}
                      <span className="text-[#FBBF24]">{subnet.hostBits} host</span>
                    </span>
                    <span className="font-semibold text-[#38BDF8]">
                      → {subnet.subnetMask}
                    </span>
                  </div>
                  <div
                    className="overflow-x-auto whitespace-nowrap rounded bg-[#1E293B]/60 px-1.5 py-0.5 text-[9.5px] tracking-tight"
                    aria-label="Binary subnet mask"
                  >
                    {[0, 1, 2, 3].map((octetIdx) => (
                      <React.Fragment key={octetIdx}>
                        {octetIdx > 0 && (
                          <span className="text-[#64748B]">.</span>
                        )}
                        {subnet.maskBinaryBits
                          .slice(octetIdx * 8, octetIdx * 8 + 8)
                          .split('')
                          .map((bit, bitIdx) => (
                            <span
                              key={bitIdx}
                              className={
                                bit === '1'
                                  ? 'text-[#38BDF8]'
                                  : 'text-[#FBBF24]'
                              }
                            >
                              {bit}
                            </span>
                          ))}
                      </React.Fragment>
                    ))}
                  </div>
                </li>

                {/* Step 2: Network ID */}
                <li className="flex flex-wrap items-baseline justify-between gap-x-1.5 border-t border-[#334155]/50 pt-1">
                  <span className="text-[#94A3B8]">
                    <strong className="text-[#F8FAFC]">2. Net ID:</strong> IP AND Mask (host→0)
                  </span>
                  <span className="font-semibold text-[#F8FAFC]">
                    → {subnet.networkAddress}
                  </span>
                </li>

                {/* Step 3: Broadcast Address */}
                <li className="flex flex-wrap items-baseline justify-between gap-x-1.5 border-t border-[#334155]/50 pt-1">
                  <span className="text-[#94A3B8]">
                    <strong className="text-[#F8FAFC]">3. Bcast:</strong> All {subnet.hostBits} host bits→1
                  </span>
                  <span className="font-semibold text-[#A78BFA]">
                    → {subnet.broadcastAddress}
                  </span>
                </li>

                {/* Step 4: Usable Hosts */}
                <li className="border-t border-[#334155]/50 pt-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1.5">
                    <span className="text-[#94A3B8]">
                      <strong className="text-[#F8FAFC]">4. Hosts:</strong>{' '}
                      {subnet.usableFormula}
                    </span>
                    <span className="font-semibold text-[#34D399]">
                      {subnet.usableRange}
                    </span>
                  </div>
                </li>
              </ol>
            </div>

            {/* Compact 2x2 Summary Cards (No Truncation) */}
            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5">
                <div className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                  Subnet Mask
                </div>
                <div className="mt-0.5 break-words font-mono text-[11px] sm:text-xs font-semibold leading-snug tabular-nums text-[#38BDF8]">
                  {subnet.subnetMask}
                </div>
              </div>
              <div className="min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5">
                <div className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                  Network ID
                </div>
                <div className="mt-0.5 break-words font-mono text-[11px] sm:text-xs font-semibold leading-snug tabular-nums text-[#F8FAFC]">
                  {subnet.networkAddress}/{subnet.prefix}
                </div>
              </div>
              <div className="min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5">
                <div className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                  Broadcast
                </div>
                <div className="mt-0.5 break-words font-mono text-[11px] sm:text-xs font-semibold leading-snug tabular-nums text-[#A78BFA]">
                  {subnet.broadcastAddress}
                </div>
              </div>
              <div className="min-w-0 rounded-lg border border-[#334155] bg-[#0F172A] px-2.5 py-1.5">
                <div className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#94A3B8]">
                  Usable Hosts ({subnet.usableHosts.toLocaleString()})
                </div>
                <div className="mt-0.5 break-words font-mono text-[11px] font-semibold leading-snug tabular-nums text-[#34D399]">
                  {subnet.usableRange}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: SEARCH, PROTOCOL DROPDOWN & PROTOCOL OVERVIEW */}
          <div className="md:col-span-7 flex flex-col gap-2.5">
            {/* Search Input + Protocol Dropdown Row */}
            <div ref={dropdownRef} className="relative flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!dropdownOpen) setDropdownOpen(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setDropdownOpen(true);
                  }}
                  placeholder="Search protocols (HTTP, OSPF, ARP, port 22...)"
                  aria-label="Search protocols"
                  className="w-full rounded-lg border border-[#334155] bg-[#0F172A] py-1.5 pl-8 pr-2.5 font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B] outline-none transition focus:border-[#38BDF8]"
                />
              </div>

              {/* Single Collapsible "Protocol" Dropdown Button */}
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((o) => !o)}
                className="inline-flex shrink-0 items-center justify-between gap-2.5 rounded-lg border border-[#38BDF8]/60 bg-[#0F172A] px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-[#F8FAFC] transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="uppercase tracking-[0.12em] text-[#94A3B8] text-[10px]">
                    Protocol
                  </span>
                  <span className="font-mono text-[#38BDF8]">
                    {selectedProtocol.name} · {selectedProtocol.layerGroup}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#38BDF8] transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Expanded Protocol Dropdown List */}
              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Select CCNA protocol"
                  className="absolute right-0 top-full z-30 mt-1.5 max-h-64 w-full sm:w-72 overflow-y-auto rounded-xl border border-[#334155] bg-[#0F172A] p-1.5 shadow-2xl"
                >
                  {filteredProtocols.length > 0 ? (
                    filteredProtocols.map((p) => {
                      const isSelected = p.id === selectedProtocol.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelectProtocol(p.id)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                            isSelected
                              ? 'bg-[#1D4ED8] font-bold text-white'
                              : 'text-[#E2E8F0] hover:bg-[#1E293B] hover:text-[#38BDF8]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className="font-mono font-semibold">
                              {p.name} · {p.layerGroup}
                            </span>
                            <span
                              className={`truncate text-[10px] ${
                                isSelected ? 'text-white/80' : 'text-[#94A3B8]'
                              }`}
                            >
                              {p.fullName}
                            </span>
                          </span>
                          {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3 py-2 font-mono text-xs text-[#94A3B8]">
                      No protocols match &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Compact Protocol Overview Card directly under Dropdown */}
            <div className="rounded-lg border border-[#334155] bg-[#0F172A] p-3">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#334155]/70 pb-1.5">
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
                  Protocol Overview
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#34D399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                  ACTIVE
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 text-base font-extrabold tracking-tight text-[#F8FAFC]">
                  {selectedProtocol.name}
                </h3>
                <span className="rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#38BDF8]">
                  {selectedProtocol.layerGroup}
                </span>
                <span className="text-xs font-medium text-[#94A3B8]">
                  {selectedProtocol.fullName}
                </span>
              </div>

              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#CBD5E1]">
                {selectedProtocol.summary}
              </p>

              {/* Compact Spec Key-Value Grid */}
              <dl className="mt-2.5 grid grid-cols-1 gap-x-4 divide-y divide-[#334155]/70 border-t border-[#334155] text-[11px] xl:grid-cols-2">
                {[
                  { key: 'Layer', val: selectedProtocol.specs.layer },
                  { key: 'Default Port', val: selectedProtocol.specs.defaultPort },
                  { key: 'Transport', val: selectedProtocol.specs.transport },
                  { key: 'Data Format', val: selectedProtocol.specs.dataFormat },
                  {
                    key: 'Methods / Messages',
                    val: selectedProtocol.specs.commonMethods,
                  },
                  { key: 'Defined In', val: selectedProtocol.specs.definedIn },
                ].map((row) => (
                  <div
                    key={row.key}
                    className="flex items-start justify-between gap-2 py-1.5"
                  >
                    <dt className="shrink-0 text-[9px] font-bold uppercase tracking-[0.12em] text-[#94A3B8]">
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
      </div>

      {/* TWO-COLUMN WORKSPACE: ANIMATION (LEFT ~60%) + PACKET FLOW (RIGHT ~40%) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN (~60%): INTERACTIVE NETWORK / SEQUENCE ANIMATION PANEL */}
        <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-xl border border-[#334155] bg-[#1E293B] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#334155] px-4 py-2.5">
            <div
              role="tablist"
              aria-label="Visualizer mode"
              className="inline-flex rounded-lg border border-[#334155] bg-[#0F172A] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'network'}
                onClick={() => setViewMode('network')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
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
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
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
                className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-[#0F172A]"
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

          {/* Animation Box: relative positioning reference with controls pinned bottom-right */}
          <div className="animation-box relative flex-1 bg-[#0F172A] pb-16">
          {viewMode === 'network' ? (
            <div className="p-3 pb-0">
              <svg
                viewBox="0 0 780 390"
                className="mx-auto h-auto max-h-[370px] w-full select-none"
                role="img"
                aria-label={`${selectedProtocol.name} isometric network topology`}
              >
              <defs>
                <pattern
                  id="iso-blueprint-grid"
                  width="62.354"
                  height="36"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0,0 L62.354,36 M62.354,0 L0,36"
                    stroke="#1E293B"
                    strokeWidth="1"
                    opacity="0.9"
                  />
                </pattern>
                <radialGradient id="iso-vignette" cx="50%" cy="50%" r="58%">
                  <stop offset="0%" stopColor="#0F172A" stopOpacity="0" />
                  <stop offset="75%" stopColor="#0F172A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
                </radialGradient>
                <linearGradient id="iso-top" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#273B5E" />
                  <stop offset="100%" stopColor="#1B2A45" />
                </linearGradient>
                <linearGradient id="iso-left" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1E2F4D" />
                  <stop offset="100%" stopColor="#121E33" />
                </linearGradient>
                <linearGradient id="iso-right" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#17243D" />
                  <stop offset="100%" stopColor="#0D1628" />
                </linearGradient>
              </defs>

              <rect width="780" height="390" fill="#0F172A" />
              <rect width="780" height="390" fill="url(#iso-blueprint-grid)" />
              <rect width="780" height="390" fill="url(#iso-vignette)" />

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
                      stroke={isActiveLink ? currentBadge.color : '#334155'}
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
                    <g transform="translate(0, 42)">
                      <rect
                        x={-labelW / 2}
                        y="0"
                        width={labelW}
                        height="38"
                        rx="6"
                        fill="#1E293B"
                        stroke={isActive ? currentBadge.color : '#334155'}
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
                  <circle cx={tail3.x} cy={tail3.y} r="1.8" fill={currentBadge.color} opacity="0.24" />
                  <circle cx={tail2.x} cy={tail2.y} r="2.7" fill={currentBadge.color} opacity="0.38" />
                  <circle cx={tail1.x} cy={tail1.y} r="3.8" fill={currentBadge.color} opacity="0.56" />
                  <circle cx={dotPos.x} cy={dotPos.y} r="14" fill={currentBadge.color} opacity="0.22" />
                  <circle
                    cx={dotPos.x}
                    cy={dotPos.y}
                    r="6"
                    fill={currentBadge.color}
                    stroke="#0F172A"
                    strokeWidth="2"
                  />

                  <g
                    transform={`translate(${Math.max(92, Math.min(688, dotPos.x))}, ${Math.max(
                      58,
                      dotPos.y - 22
                    )})`}
                  >
                    <rect
                      x="-78"
                      y="-44"
                      width="156"
                      height="40"
                      rx="5"
                      fill="#1E293B"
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
                      fill="#0F172A"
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
          <div className="overflow-x-auto bg-[#0F172A] p-4">
            <div className="min-w-[640px]">
              <div
                className="grid border-b border-[#334155] pb-3"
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
                            ? 'border-[#38BDF8] bg-[#38BDF8]/15'
                            : 'border-[#334155] bg-[#1E293B]'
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

              <svg
                viewBox={`0 0 ${seqWidth} ${seqHeight}`}
                className="h-auto w-full"
                role="img"
                aria-label={`${selectedProtocol.name} sequence diagram`}
              >
                {seqParticipants.map((p) => {
                  const x = seqXFor(p.id);
                  return (
                    <line
                      key={p.id}
                      x1={x}
                      y1={8}
                      x2={x}
                      y2={seqHeight - 10}
                      stroke="#334155"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                    />
                  );
                })}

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
                          fill="#38BDF8"
                          opacity="0.1"
                        />
                      )}
                      <text
                        x="14"
                        y={y + 4}
                        fill={isCurrent ? '#F8FAFC' : '#94A3B8'}
                        fontSize="10"
                        style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                      >
                        {step.time}
                      </text>
                      <circle cx={x1} cy={y} r="3.5" fill={badge.color} />
                      <line
                        x1={x1}
                        y1={y}
                        x2={tipX - dir * 7}
                        y2={y}
                        stroke={badge.color}
                        strokeWidth={isCurrent ? 2.6 : 1.8}
                      />
                      <polygon
                        points={`${tipX},${y} ${tipX - dir * 9},${y - 4.5} ${
                          tipX - dir * 9
                        },${y + 4.5}`}
                        fill={badge.color}
                      />
                      <g transform={`translate(${midX}, ${y - 11})`}>
                        <rect
                          x="-106"
                          y="-10"
                          width="212"
                          height="18"
                          rx="4"
                          fill="#1E293B"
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
                          style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                        >
                          {step.no}. {step.tagTitle} · {step.tagDetail.slice(0, 18)}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          )}

          {/* Pinned Playback Controls: bottom-right inside animation box */}
          <div className="animation-controls absolute bottom-3 right-3 z-10 flex max-w-[calc(100%-24px)] flex-wrap items-center justify-end gap-2 rounded-xl border border-[#334155] bg-[#0F172A]/90 p-1.5 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              title="Toggle playback speed"
              className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 font-mono text-xs font-bold text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-white"
            >
              {speed}x
            </button>

            <button
              type="button"
              onClick={handlePrev}
              disabled={safeStepIdx === 0}
              aria-label="Previous step"
              title="Previous step"
              className="inline-flex items-center justify-center rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-w-[92px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm transition hover:bg-[#3B82F6]"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#E2E8F0] transition hover:border-[#38BDF8] hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              STEP
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset to step 1"
              title="Reset to step 1"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#94A3B8] transition hover:border-[#38BDF8] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RESET
            </button>
          </div>
        </div>
      </div>

        {/* RIGHT COLUMN (~40%): VERTICALLY SCROLLABLE PACKET FLOW STEPS */}
        <div className="lg:col-span-5 flex flex-col overflow-hidden rounded-xl border border-[#334155] bg-[#1E293B] shadow-sm lg:max-h-[520px]">
          <div className="shrink-0 space-y-2 border-b border-[#334155] px-4 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
                Packet Flow
              </h3>
              <span className="font-mono text-[10px] text-[#94A3B8]">
                Click any packet row to jump
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium text-[#94A3B8]">
              {(Object.keys(BADGE_META) as StepBadgeType[]).map((key) => (
                <span key={key} className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: BADGE_META[key].color }}
                  />
                  <span>{BADGE_META[key].label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Scrollable Clickable Packet Cards */}
          <div className="flex-1 divide-y divide-[#334155] overflow-y-auto max-h-[420px] lg:max-h-none bg-[#0F172A]/40">
            {boundSteps.map((step, idx) => {
              const badge = BADGE_META[step.badge];
              const isActive = idx === safeStepIdx;
              return (
                <button
                  key={step.no}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveStepIdx(idx);
                  }}
                  style={{
                    borderLeft: isActive
                      ? `3px solid ${badge.color}`
                      : '3px solid transparent',
                  }}
                  className={`block w-full px-3.5 py-2.5 text-left transition ${
                    isActive
                      ? 'bg-[#38BDF8]/12 text-[#F8FAFC]'
                      : 'text-[#E2E8F0] hover:bg-[#0F172A]/75'
                  }`}
                >
                  {/* Top meta line: step badge + protocol pill + time & size */}
                  <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#0F172A]"
                        style={{ backgroundColor: badge.color }}
                      >
                        {step.no}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          color: badge.color,
                          backgroundColor: badge.bg,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {step.protocol}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-[#94A3B8]">
                      <span>{step.time}</span>
                      <span className="text-[#64748B]">·</span>
                      <span>{step.size}</span>
                    </div>
                  </div>

                  {/* Source -> Destination */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums text-[#E2E8F0]">
                    <span className="break-all">{step.sourceIp}</span>
                    <span style={{ color: badge.color }}>→</span>
                    <span className="break-all">{step.destIp}</span>
                  </div>

                  {/* Packet Info */}
                  <p
                    className={`mt-1 break-words font-mono text-[11px] leading-snug ${
                      isActive ? 'text-[#E2E8F0]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {step.info}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
