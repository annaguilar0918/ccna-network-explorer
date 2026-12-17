"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Layers } from "lucide-react";

export interface AnimationStep {
  stepNumber: number;
  title: string;
  description: string;
  activeNodeId: string;
  packetPosition: { x: number; y: number };
  pduLayer: "L7 Application" | "L4 Transport" | "L3 Network" | "L2 Data Link" | "L1 Physical";
  headers: { label: string; value: string; highlight?: boolean }[];
  tableUpdate?: { title: string; entries: string[] };
}

export interface TopologyNode {
  id: string;
  label: string;
  type: "pc" | "switch" | "router" | "server";
  ip?: string;
  mac?: string;
  x: number;
  y: number;
}

export interface TopologyLink {
  from: string;
  to: string;
  label?: string;
}

interface ModuleVisualizerProps {
  title: string;
  nodes: TopologyNode[];
  links: TopologyLink[];
  steps: AnimationStep[];
}

export default function ModuleVisualizer({
  title,
  nodes,
  links,
  steps,
}: ModuleVisualizerProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const step = steps[currentStepIdx] || steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
  };

  return (
    <div className="rounded-[2px] border border-[#27272a] bg-[#18181b] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[#27272a] bg-[#0d0d0f]">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#f59e0b]" />
          <h3 className="m-0 text-xs font-bold uppercase tracking-wider text-[#f4f4f5]">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset"
            className="p-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b] hover:border-[#f59e0b] text-[#f4f4f5] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
            disabled={currentStepIdx === 0}
            title="Previous Step"
            className="p-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b] hover:border-[#f59e0b] disabled:opacity-40 text-[#f4f4f5] transition"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0d0d0f] text-xs font-bold transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Animate"}
          </button>
          <button
            type="button"
            onClick={() => setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            disabled={currentStepIdx === steps.length - 1}
            title="Next Step"
            className="p-1.5 rounded-[2px] border border-[#27272a] bg-[#18181b] hover:border-[#f59e0b] disabled:opacity-40 text-[#f4f4f5] transition"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 relative h-72 sm:h-80 bg-[#0d0d0f] overflow-hidden select-none p-4">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#52525b 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {links.map((link, idx) => {
              const fromNode = nodes.find((n) => n.id === link.from);
              const toNode = nodes.find((n) => n.id === link.to);
              if (!fromNode || !toNode) return null;
              return (
                <g key={idx}>
                  <line
                    x1={`${fromNode.x}%`}
                    y1={`${fromNode.y}%`}
                    x2={`${toNode.x}%`}
                    y2={`${toNode.y}%`}
                    stroke="#3f3f46"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  {link.label && (
                    <text
                      x={`${(fromNode.x + toNode.x) / 2}%`}
                      y={`${(fromNode.y + toNode.y) / 2 - 3}%`}
                      fill="#a1a1aa"
                      fontSize="10"
                      textAnchor="middle"
                    >
                      {link.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {nodes.map((node) => {
            const isActive = step.activeNodeId === node.id;
            return (
              <div
                key={node.id}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col items-center transition-all duration-300"
              >
                <div
                  className={`px-3 py-1.5 rounded-[2px] border text-xs font-bold tracking-wide transition-all ${
                    isActive
                      ? "bg-[#f59e0b]/15 border-[#f59e0b] text-[#f4f4f5] scale-105"
                      : "bg-[#18181b] border-[#27272a] text-[#a1a1aa]"
                  }`}
                >
                  {node.label}
                </div>
                {node.ip && (
                  <span className="mt-1 text-[10px] font-mono tabular-nums text-[#71717a]">
                    {node.ip}
                  </span>
                )}
              </div>
            );
          })}

          <div
            style={{
              left: `${step.packetPosition.x}%`,
              top: `${step.packetPosition.y}%`,
            }}
            className="-translate-x-1/2 -translate-y-[2.75rem] absolute transition-all duration-700 ease-in-out z-10 pointer-events-none"
          >
            <div className="px-2 py-0.5 rounded-[2px] bg-[#f59e0b] text-[#0d0d0f] font-mono text-[10px] font-bold">
              PDU • {step.pduLayer.split(" ")[0]}
            </div>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5">
            {steps.map((s, idx) => (
              <button
                type="button"
                key={s.stepNumber}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStepIdx(idx);
                }}
                className={`h-1.5 flex-1 rounded-[1px] transition-all ${
                  idx <= currentStepIdx ? "bg-[#f59e0b]" : "bg-[#27272a]"
                }`}
                title={`Step ${s.stepNumber}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        <div className="p-4 border-t lg:border-t-0 lg:border-l border-[#27272a] flex flex-col justify-between bg-[#18181b]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f59e0b]">
                Step {step.stepNumber} of {steps.length}
              </span>
              <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-mono bg-[#0d0d0f] border border-[#27272a] text-[#a1a1aa]">
                {step.pduLayer}
              </span>
            </div>

            <h4 className="text-sm font-bold text-[#f4f4f5] mb-1">
              {step.title}
            </h4>
            <p className="text-xs text-[#a1a1aa] leading-relaxed mb-4">
              {step.description}
            </p>

            <div className="space-y-1 mb-4">
              <div className="text-[10px] font-semibold text-[#71717a] uppercase tracking-wider">
                Packet / Frame Headers
              </div>
              <div className="divide-y divide-[#27272a] border border-[#27272a] bg-[#0d0d0f]">
                {step.headers.map((h, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between px-2.5 py-1.5 text-xs font-mono tabular-nums ${
                      h.highlight
                        ? "bg-[#f59e0b]/10 text-[#f59e0b]"
                        : "text-[#f4f4f5]"
                    }`}
                  >
                    <span className="text-[#71717a]">{h.label}</span>
                    <span className="font-semibold">{h.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {step.tableUpdate && (
            <div className="p-2.5 rounded-[2px] bg-[#0d0d0f] border border-[#27272a] text-xs font-mono">
              <div className="text-[10px] text-[#22c55e] uppercase mb-1 font-bold">
                {step.tableUpdate.title}
              </div>
              {step.tableUpdate.entries.map((entry, idx) => (
                <div key={idx} className="text-[#f4f4f5] text-[11px]">
                  {entry}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
