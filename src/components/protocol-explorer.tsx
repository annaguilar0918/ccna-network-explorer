'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  GitBranch,
  Globe,
  Loader2,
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

const DEFAULT_TARGET_HOST = 'example.com';
const DEFAULT_TARGET_IP = '203.0.113.10';
const DEFAULT_TARGET_TTL = '300';

interface TargetBinding {
  host: string;
  ip: string;
  ttl: string;
}

function extractHostname(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withScheme);
    return parsed.hostname.toLowerCase().replace(/\.+$/, '');
  } catch {
    return trimmed
      .toLowerCase()
      .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '')
      .split(/[/?#:]/)[0]
      .replace(/\.+$/, '');
  }
}

function isValidHostname(host: string): boolean {
  if (!host || host.length > 253 || !host.includes('.')) return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
    host
  );
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every(
    (p) => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255
  );
}

function bindDynamicText(
  text: string,
  subnet: SubnetCalculation,
  target: TargetBinding
): string {
  return text
    .replaceAll('__CLIENT_IP__', subnet.clientIp)
    .replaceAll('__GATEWAY_IP__', subnet.gatewayIp)
    .replaceAll('__PEER_IP__', subnet.peerIp)
    .replaceAll('__BROADCAST_IP__', subnet.broadcastAddress)
    .replaceAll('__TARGET_HOST__', target.host)
    .replaceAll('__TARGET_IP__', target.ip)
    .replaceAll('__TARGET_TTL__', target.ttl);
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
      {/* Grounded dark contact shadow */}
      <ellipse cx="0" cy="30" rx={meta.shadowRx} ry="12" fill="#000000" opacity="0.65" />

      {/* Subtle active highlight halo behind the hardware render */}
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

      {/* High-detail realistic hardware render */}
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

export default function ProtocolExplorer() {
  const [ipInput, setIpInput] = useState('192.168.1.10');
  const [cidrInput, setCidrInput] = useState('24');
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('http');
  const [viewMode, setViewMode] = useState<'network' | 'sequence'>('network');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [animProgress, setAnimProgress] = useState<number>(0.65);

  const [targetUrlInput, setTargetUrlInput] = useState(DEFAULT_TARGET_HOST);
  const [resolvedTarget, setResolvedTarget] = useState<TargetBinding>({
    host: DEFAULT_TARGET_HOST,
    ip: DEFAULT_TARGET_IP,
    ttl: DEFAULT_TARGET_TTL,
  });
  const [isResolving, setIsResolving] = useState(false);
  const [resolveStatus, setResolveStatus] = useState<'default' | 'resolved' | 'error'>('default');
  const [resolveError, setResolveError] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const resolveAbortRef = useRef<AbortController | null>(null);

  const subnet = useMemo(
    () => calculateIpv4Cidr(`${ipInput.trim()}/${cidrInput.trim()}`),
    [ipInput, cidrInput]
  );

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

  const isWebProtocol =
    selectedProtocol.id === 'http' || selectedProtocol.id === 'https';

  const handleResolveTarget = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanHost = extractHostname(targetUrlInput);

    if (cleanHost) {
      setTargetUrlInput(cleanHost);
    }

    if (!cleanHost || !isValidHostname(cleanHost)) {
      setResolvedTarget({
        host: DEFAULT_TARGET_HOST,
        ip: DEFAULT_TARGET_IP,
        ttl: DEFAULT_TARGET_TTL,
      });
      setResolveStatus('error');
      setResolveError(
        `Enter a valid domain name (e.g. google.com) — using fallback ${DEFAULT_TARGET_IP}.`
      );
      return;
    }

    resolveAbortRef.current?.abort();
    const controller = new AbortController();
    resolveAbortRef.current = controller;

    setIsResolving(true);
    setResolveError(null);

    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=A`,
        {
          headers: { Accept: 'application/dns-json' },
          signal: controller.signal,
        }
      );

      if (!res.ok) {
        throw new Error(`DNS lookup returned HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        Status?: number;
        Answer?: Array<{ type?: number; TTL?: number; data?: string }>;
      };

      const aRecord = Array.isArray(data.Answer)
        ? data.Answer.find(
            (ans) =>
              ans.type === 1 &&
              typeof ans.data === 'string' &&
              isValidIpv4(ans.data.trim())
          )
        : undefined;

      if (data.Status !== 0 || !aRecord?.data) {
        setResolvedTarget({
          host: DEFAULT_TARGET_HOST,
          ip: DEFAULT_TARGET_IP,
          ttl: DEFAULT_TARGET_TTL,
        });
        setResolveStatus('error');
        setResolveError(
          `Could not resolve "${cleanHost}" to an IPv4 A record — using fallback ${DEFAULT_TARGET_IP}.`
        );
        return;
      }

      const ip = aRecord.data.trim();
      const ttl =
        typeof aRecord.TTL === 'number' && aRecord.TTL > 0
          ? String(aRecord.TTL)
          : DEFAULT_TARGET_TTL;

      setResolvedTarget({ host: cleanHost, ip, ttl });
      setResolveStatus('resolved');
      setResolveError(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setResolvedTarget({
        host: DEFAULT_TARGET_HOST,
        ip: DEFAULT_TARGET_IP,
        ttl: DEFAULT_TARGET_TTL,
      });
      setResolveStatus('error');
      setResolveError(
        `DNS lookup failed for "${cleanHost}" — using fallback ${DEFAULT_TARGET_IP}.`
      );
    } finally {
      if (resolveAbortRef.current === controller) {
        setIsResolving(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      resolveAbortRef.current?.abort();
    };
  }, []);

  const boundNodes: ProtocolNodeDef[] = useMemo(
    () =>
      selectedProtocol.nodes.map((n) => ({
        ...n,
        ip: bindDynamicText(n.ip, subnet, resolvedTarget),
      })),
    [selectedProtocol, subnet, resolvedTarget]
  );

  const boundSteps = useMemo(
    () =>
      selectedProtocol.steps.map((s) => ({
        ...s,
        sourceIp: bindDynamicText(s.sourceIp, subnet, resolvedTarget),
        destIp: bindDynamicText(s.destIp, subnet, resolvedTarget),
        tagDetail: bindDynamicText(s.tagDetail, subnet, resolvedTarget),
        info: bindDynamicText(s.info, subnet, resolvedTarget),
        explanation: bindDynamicText(s.explanation, subnet, resolvedTarget),
      })),
    [selectedProtocol, subnet, resolvedTarget]
  );

  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, boundSteps.length - 1));
  const currentStep = boundSteps[safeStepIdx];
  const currentBadge = BADGE_META[currentStep.badge];

  useEffect(() => {
    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = Math.round(2200 / speed);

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

  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = Math.round(2400 / speed);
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
    setCidrInput(String(nextPrefix));
  };

  const handleIpChange = (val: string) => {
    if (val.includes('/')) {
      const [ipPart, prefixPart] = val.split('/');
      setIpInput(ipPart);
      const digits = (prefixPart ?? '').replace(/\D/g, '').slice(0, 2);
      if (digits) setCidrInput(digits);
      return;
    }
    setIpInput(val);
  };

  const handleCidrChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 2);
    setCidrInput(digits);
  };

  return (
    <div className="space-y-4 text-[#f4f4f5]">
      {/* TOP HARDWARE PANEL: TWO COLUMNS SEPARATED BY CLEAN HAIRLINES */}
      <div className="rounded-[2px] border border-[#27272a] bg-[#18181b]">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* LEFT COLUMN: IP/CIDR INPUT + 32-BIT LED MATRIX + SUBNET METRICS */}
          <div className="md:col-span-5 flex flex-col divide-y divide-[#27272a] md:border-r md:border-[#27272a]">
            {/* IP / CIDR Input Row */}
            <div className="p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="protocol-ip-input"
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#a1a1aa]"
                >
                  Client IP / CIDR
                </label>
                <label className="inline-flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#a1a1aa]">
                  <span className="font-semibold text-[#f59e0b]">
                    /{subnet.prefix}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={subnet.prefix}
                    aria-label="CIDR prefix length"
                    onChange={(e) => handlePrefixSlider(Number(e.target.value))}
                    className="h-1.5 w-24 cursor-pointer accent-[#f59e0b]"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="protocol-ip-input"
                  type="text"
                  value={ipInput}
                  onChange={(e) => handleIpChange(e.target.value)}
                  placeholder="192.168.1.10"
                  aria-label="Client IPv4 address"
                  spellCheck={false}
                  className="min-w-0 flex-1 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2.5 py-1.5 font-mono text-sm font-semibold tabular-nums text-[#f4f4f5] outline-none transition focus:border-[#f59e0b]"
                />
                <div className="flex w-[68px] shrink-0 items-center rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-1.5 font-mono text-sm font-semibold tabular-nums transition focus-within:border-[#f59e0b]">
                  <span
                    aria-hidden="true"
                    className="select-none pr-1 text-[#f59e0b]"
                  >
                    /
                  </span>
                  <input
                    id="protocol-cidr-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={cidrInput}
                    onChange={(e) => handleCidrChange(e.target.value)}
                    placeholder="24"
                    aria-label="CIDR prefix digits"
                    spellCheck={false}
                    className="w-full min-w-0 bg-transparent text-[#f4f4f5] outline-none placeholder:text-[#71717a]"
                  />
                </div>
              </div>
              {!subnet.valid && (
                <p className="mt-1 font-mono text-[10px] text-[#f59e0b]">
                  Enter a valid IPv4 address and CIDR (0–32)
                </p>
              )}
            </div>

            {/* Signature Feature: 32-bit LED Bit-Matrix & Step-by-Step Breakdown */}
            <div className="space-y-2.5 bg-[#0d0d0f]/55 px-3.5 py-3">
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="font-sans text-[11px] font-semibold text-[#a1a1aa]">
                  Subnet Bit Matrix (32-bit)
                </span>
                <span className="text-[#a1a1aa]">
                  <span className="font-semibold text-[#f59e0b]">
                    {subnet.networkBits} net
                  </span>
                  {' · '}
                  <span className="text-[#71717a]">{subnet.hostBits} host</span>
                </span>
              </div>

              {/* 32 Tactile LED Squares in 4 Octets with Live Moving Network/Host Divider */}
              <div
                className="flex w-full items-center gap-1.5 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-2 py-2"
                role="img"
                aria-label={`Binary subnet mask: ${subnet.networkBits} network bits and ${subnet.hostBits} host bits`}
              >
                {[0, 1, 2, 3].map((octetIdx) => {
                  const startBit = octetIdx * 8;
                  const boundaryAtOctetStart =
                    octetIdx > 0 && subnet.prefix === startBit;

                  return (
                    <React.Fragment key={octetIdx}>
                      {octetIdx > 0 && (
                        <span
                          aria-hidden="true"
                          className={
                            boundaryAtOctetStart
                              ? 'h-5 w-[2px] shrink-0 bg-[#f4f4f5]'
                              : 'h-3 w-px shrink-0 bg-[#27272a]'
                          }
                        />
                      )}
                      <div className="flex flex-1 items-center gap-[2px]">
                        {Array.from({ length: 8 }, (_, bitInOctet) => {
                          const globalBitIdx = startBit + bitInOctet;
                          const isNetworkBit = globalBitIdx < subnet.prefix;
                          const showBoundaryRight =
                            bitInOctet < 7 && globalBitIdx + 1 === subnet.prefix;

                          return (
                            <React.Fragment key={bitInOctet}>
                              <span
                                title={`Bit ${globalBitIdx + 1}: ${
                                  isNetworkBit ? '1 (Network)' : '0 (Host)'
                                }`}
                                className={`h-3.5 flex-1 rounded-[1px] transition-colors ${
                                  isNetworkBit
                                    ? 'bg-[#f59e0b]'
                                    : 'border border-[#3f3f46] bg-[#18181b]'
                                }`}
                              />
                              {showBoundaryRight && (
                                <span
                                  aria-hidden="true"
                                  className="mx-[1px] h-5 w-[2px] shrink-0 bg-[#f4f4f5]"
                                />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Compact 4-Step Hairline Computation */}
              <ol className="divide-y divide-[#27272a]/70 font-mono text-[10.5px] leading-snug tabular-nums">
                <li className="flex items-baseline justify-between gap-2 py-1">
                  <span className="text-[#a1a1aa]">
                    <span className="text-[#f4f4f5]">1. Mask</span> (/{subnet.prefix})
                  </span>
                  <span className="font-semibold text-[#f59e0b]">
                    {subnet.subnetMask}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-2 py-1">
                  <span className="text-[#a1a1aa]">
                    <span className="text-[#f4f4f5]">2. Net ID</span> (IP AND Mask)
                  </span>
                  <span className="font-semibold text-[#f4f4f5]">
                    {subnet.networkAddress}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-2 py-1">
                  <span className="text-[#a1a1aa]">
                    <span className="text-[#f4f4f5]">3. Broadcast</span> (host→1)
                  </span>
                  <span className="font-semibold text-[#f4f4f5]">
                    {subnet.broadcastAddress}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-2 py-1">
                  <span className="text-[#a1a1aa]">
                    <span className="text-[#f4f4f5]">4. Hosts</span>
                  </span>
                  <span className="font-semibold text-[#22c55e]">
                    {subnet.usableFormula}
                  </span>
                </li>
              </ol>
            </div>

            {/* 4 Clean Summary Metrics separated by 1px hairlines (no nested cards) */}
            <div className="grid grid-cols-2 divide-x divide-y divide-[#27272a]">
              <div className="px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                  Subnet Mask
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#f59e0b]">
                  {subnet.subnetMask}
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                  Network ID
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#f4f4f5]">
                  {subnet.networkAddress}/{subnet.prefix}
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                  Broadcast
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#f4f4f5]">
                  {subnet.broadcastAddress}
                </div>
              </div>
              <div className="px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                  Usable Hosts ({subnet.usableHosts.toLocaleString()})
                </div>
                <div className="mt-0.5 space-y-0.5 font-mono text-[11px] font-semibold tabular-nums leading-tight text-[#22c55e]">
                  <div className="whitespace-nowrap">
                    <span className="text-[#71717a] font-normal">First: </span>
                    {subnet.firstUsable}
                  </div>
                  <div className="whitespace-nowrap">
                    <span className="text-[#71717a] font-normal">Last: </span>
                    {subnet.lastUsable}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: SEARCH, PROTOCOL DROPDOWN & PROTOCOL OVERVIEW (HAIRLINE DIVIDED) */}
          <div className="md:col-span-7 flex flex-col divide-y divide-[#27272a]">
            {/* Search + Protocol Dropdown Bar */}
            <div
              ref={dropdownRef}
              className="relative flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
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
                  placeholder="Search HTTP, OSPF, port 22..."
                  aria-label="Search protocols"
                  className="w-full rounded-[2px] border border-[#27272a] bg-[#0d0d0f] py-1.5 pl-8 pr-2.5 font-mono text-xs text-[#f4f4f5] placeholder:text-[#71717a] outline-none transition focus:border-[#f59e0b]"
                />
              </div>

              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((o) => !o)}
                className="inline-flex shrink-0 items-center justify-between gap-2.5 rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-3 py-1.5 text-xs font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b]"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
                    Protocol
                  </span>
                  <span className="font-mono font-bold text-[#f59e0b]">
                    {selectedProtocol.name} · {selectedProtocol.layerGroup}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#f59e0b] transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Select CCNA protocol"
                  className="absolute right-3.5 top-full z-30 mt-1 max-h-80 w-[calc(100%-1.75rem)] sm:w-80 overflow-y-auto rounded-[2px] border border-[#27272a] bg-[#0d0d0f] p-1 shadow-2xl"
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
                          className={`flex w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-xs transition ${
                            isSelected
                              ? 'bg-[#f59e0b] font-bold text-[#0d0d0f]'
                              : 'text-[#f4f4f5] hover:bg-[#18181b] hover:text-[#f59e0b]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className="font-mono font-semibold">
                              {p.name} · {p.layerGroup}
                            </span>
                            <span
                              className={`truncate text-[10px] ${
                                isSelected ? 'text-[#0d0d0f]/80' : 'text-[#71717a]'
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
                    <div className="px-3 py-2 font-mono text-xs text-[#71717a]">
                      No protocols match &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Protocol Overview (flat hairline structure — no nested box, no glowing ACTIVE pill) */}
            <div className="flex flex-1 flex-col justify-between p-3.5">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h2 className="m-0 text-lg font-bold tracking-tight text-[#f4f4f5]">
                      {selectedProtocol.name}
                    </h2>
                    <span className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#22c55e]">
                      {selectedProtocol.layerGroup}
                    </span>
                    <span className="text-xs text-[#a1a1aa]">
                      {selectedProtocol.fullName}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                    Protocol Overview
                  </span>
                </div>

                <p className="mt-2 font-mono text-xs leading-relaxed text-[#a1a1aa]">
                  {selectedProtocol.summary}
                </p>
              </div>

              <dl className="mt-3 grid grid-cols-1 gap-x-6 divide-y divide-[#27272a] border-t border-[#27272a] text-xs xl:grid-cols-2">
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
                    className="flex items-start justify-between gap-3 py-2"
                  >
                    <dt className="shrink-0 text-[11px] font-medium text-[#71717a]">
                      {row.key}
                    </dt>
                    <dd className="text-right font-mono text-[11px] font-medium tabular-nums text-[#f4f4f5]">
                      {row.val}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* HTTP / HTTPS Only: Live Target Website URL & DNS-over-HTTPS Resolution */}
            {isWebProtocol && (
              <div className="bg-[#0d0d0f]/55 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="protocol-target-url-input"
                    className="text-[11px] font-semibold uppercase tracking-wider text-[#a1a1aa]"
                  >
                    Target Website (URL)
                  </label>
                  <span className="font-mono text-[10.5px] tabular-nums text-[#71717a]">
                    {isResolving ? (
                      <span className="text-[#f59e0b]">Resolving via 8.8.8.8...</span>
                    ) : resolveStatus === 'resolved' ? (
                      <span className="text-[#22c55e]">
                        {resolvedTarget.host} → {resolvedTarget.ip}
                      </span>
                    ) : (
                      <span>
                        {resolvedTarget.host} → {resolvedTarget.ip} (default)
                      </span>
                    )}
                  </span>
                </div>

                <form
                  onSubmit={handleResolveTarget}
                  className="mt-1.5 flex items-center gap-2"
                >
                  <div className="relative min-w-0 flex-1">
                    <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
                    <input
                      id="protocol-target-url-input"
                      type="text"
                      value={targetUrlInput}
                      onChange={(e) => setTargetUrlInput(e.target.value)}
                      placeholder="example.com or https://www.google.com"
                      aria-label="Target Website URL"
                      spellCheck={false}
                      className="w-full rounded-[2px] border border-[#27272a] bg-[#0d0d0f] py-1.5 pl-8 pr-2.5 font-mono text-xs text-[#f4f4f5] placeholder:text-[#71717a] outline-none transition focus:border-[#f59e0b]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isResolving}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[2px] bg-[#f59e0b] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0d0d0f] transition hover:bg-[#fbbf24] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isResolving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Resolving
                      </>
                    ) : (
                      'Resolve'
                    )}
                  </button>
                </form>

                {resolveError && (
                  <p
                    role="alert"
                    className="mt-1.5 font-mono text-[10.5px] leading-snug text-[#f59e0b]"
                  >
                    {resolveError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TWO-COLUMN WORKSPACE: ANIMATION (LEFT 50%) + PACKET FLOW (RIGHT 50%) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN (50%): INTERACTIVE NETWORK / SEQUENCE ANIMATION PANEL */}
        <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-[2px] border border-[#27272a] bg-[#18181b]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272a] px-3.5 py-2">
            <div
              role="tablist"
              aria-label="Visualizer mode"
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
                onClick={() => setViewMode('sequence')}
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
                {currentStep.tagTitle}
              </span>
              <span className="hidden sm:inline text-[#71717a]">
                ({safeStepIdx + 1}/{boundSteps.length})
              </span>
            </div>
          </div>

          {/* Animation Box: relative positioning reference with top-left live explanation & bottom-right controls */}
          <div className="animation-box relative flex-1 bg-[#0d0d0f] pb-16">
            {/* Live Plain-English Step Explanation Overlay (top-left of diagram) */}
            <div
              aria-live="polite"
              data-testid="live-step-explanation"
              style={{ borderLeft: `2px solid ${currentBadge.color}` }}
              className={`pointer-events-none z-10 rounded-[2px] border border-[#27272a] bg-[#18181b]/92 px-3 py-2 shadow-md backdrop-blur-sm ${
                viewMode === 'network'
                  ? 'mx-3 mt-3 sm:absolute sm:left-3 sm:top-3 sm:mx-0 sm:mt-0 sm:max-w-[300px]'
                  : 'mx-4 mt-3 max-w-md'
              }`}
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
                {currentStep.explanation}
              </p>
            </div>

            {viewMode === 'network' ? (
              <div className="p-3 pb-0">
                <svg
                  viewBox="0 0 780 405"
                  className="mx-auto h-auto max-h-[385px] w-full select-none"
                  role="img"
                  aria-label={`${selectedProtocol.name} hardware network topology`}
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
                        stroke="#27272a"
                        strokeWidth="1"
                        opacity="0.7"
                      />
                    </pattern>
                    <radialGradient id="iso-vignette" cx="50%" cy="50%" r="58%">
                      <stop offset="0%" stopColor="#0d0d0f" stopOpacity="0" />
                      <stop offset="75%" stopColor="#0d0d0f" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#0d0d0f" stopOpacity="0.96" />
                    </radialGradient>
                  </defs>

                  <rect width="780" height="405" fill="#0d0d0f" />
                  <rect width="780" height="405" fill="url(#iso-blueprint-grid)" />
                  <rect width="780" height="405" fill="url(#iso-vignette)" />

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
                          stroke={isActiveLink ? currentBadge.color : '#3f3f46'}
                          strokeWidth={isActiveLink ? 2.4 : 1.6}
                          strokeDasharray="6 6"
                        />
                      </g>
                    );
                  })}

                  {/* Realistic Hardware Device Nodes + Sharp Label Plates */}
                  {boundNodes.map((node) => {
                    const isActive =
                      node.id === currentStep.fromNodeId ||
                      node.id === currentStep.toNodeId;
                    const labelW = Math.max(122, node.ip.length * 7.2 + 24);
                    return (
                      <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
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
                            style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                          >
                            {node.label}
                          </text>
                          <text
                            x="0"
                            y="30"
                            textAnchor="middle"
                            fill="#a1a1aa"
                            fontSize="10"
                            style={{ fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                          >
                            {node.ip}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  {/* Animated Packet Dot + Trailing Dots + Sharp Callout Tag */}
                  {activePathPoints.length >= 2 && (
                    <g>
                      <circle cx={tail3.x} cy={tail3.y} r="1.8" fill={currentBadge.color} opacity="0.24" />
                      <circle cx={tail2.x} cy={tail2.y} r="2.7" fill={currentBadge.color} opacity="0.38" />
                      <circle cx={tail1.x} cy={tail1.y} r="3.8" fill={currentBadge.color} opacity="0.56" />
                      <circle cx={dotPos.x} cy={dotPos.y} r="13" fill={currentBadge.color} opacity="0.22" />
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r="6"
                        fill={currentBadge.color}
                        stroke="#0d0d0f"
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
                          style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
                        >
                          {currentStep.tagTitle}
                        </text>
                        <text
                          x="0"
                          y="-12"
                          textAnchor="middle"
                          fill="#f4f4f5"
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
              <div className="overflow-x-auto p-4 pb-0">
                <div className="min-w-[600px]">
                  <div
                    className="grid border-b border-[#27272a] pb-3"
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
                            className={`inline-block rounded-[2px] border px-3 py-1.5 ${
                              isActive
                                ? 'border-[#f59e0b] bg-[#f59e0b]/10'
                                : 'border-[#27272a] bg-[#18181b]'
                            }`}
                          >
                            <div className="text-xs font-bold text-[#f4f4f5]">
                              {p.label}
                            </div>
                            <div className="font-mono text-[10px] tabular-nums text-[#a1a1aa]">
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
                          stroke="#27272a"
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
                              rx="2"
                              fill="#f59e0b"
                              opacity="0.08"
                            />
                          )}
                          <text
                            x="14"
                            y={y + 4}
                            fill={isCurrent ? '#f4f4f5' : '#71717a'}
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
                              rx="2"
                              fill="#18181b"
                              stroke={badge.color}
                              strokeWidth={isCurrent ? 1.2 : 0.7}
                            />
                            <text
                              x="0"
                              y="2.5"
                              textAnchor="middle"
                              fill={isCurrent ? '#f4f4f5' : badge.color}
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
        </div>

        {/* RIGHT COLUMN (50%): VERTICALLY SCROLLABLE PACKET FLOW STEPS */}
        <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-[2px] border border-[#27272a] bg-[#18181b] lg:max-h-[540px]">
          <div className="shrink-0 space-y-2 border-b border-[#27272a] px-4 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-xs font-bold uppercase tracking-wider text-[#f4f4f5]">
                Packet Flow
              </h3>
              <span className="font-mono text-[10px] text-[#71717a]">
                Click any packet row to jump
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.5px] font-medium text-[#a1a1aa]">
              {(Object.keys(BADGE_META) as StepBadgeType[]).map((key) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-[1px]"
                    style={{ backgroundColor: BADGE_META[key].color }}
                  />
                  <span>{BADGE_META[key].label}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#27272a] overflow-y-auto max-h-[440px] lg:max-h-none bg-[#0d0d0f]/60">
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
                  className={`block w-full px-4 py-3 text-left transition ${
                    isActive
                      ? 'bg-[#18181b] text-[#f4f4f5]'
                      : 'text-[#a1a1aa] hover:bg-[#18181b]/65 hover:text-[#f4f4f5]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] text-[10.5px] font-bold text-[#0d0d0f]"
                        style={{ backgroundColor: badge.color }}
                      >
                        {step.no}
                      </span>
                      <span
                        className="rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          color: badge.color,
                          backgroundColor: badge.bg,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {step.protocol}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#f4f4f5]">
                        <span>{step.sourceIp}</span>
                        <span style={{ color: badge.color }}>→</span>
                        <span>{step.destIp}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10.5px] text-[#71717a]">
                      <span>{step.time}</span>
                      <span>·</span>
                      <span>{step.size}</span>
                    </div>
                  </div>

                  <p
                    className={`mt-1.5 break-words font-mono text-[11.5px] leading-relaxed ${
                      isActive ? 'text-[#f4f4f5]' : 'text-[#a1a1aa]'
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
