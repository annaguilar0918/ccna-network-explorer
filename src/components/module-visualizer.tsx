"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Layers } from "lucide-react";

export interface AnimationStep {
  stepNumber: number;
  title: string;
  description: string;
  activeNodeId: string;
  packetPosition: { x: number; y: number }; // percentage coordinates (0-100) on the topology canvas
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
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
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
    <div className="rounded-xl border border-[#334155] bg-[#1E293B] overflow-hidden shadow-sm">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#334155] bg-[#0F172A]/80">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#38BDF8]" />
          <h3 className="text-sm font-semibold text-[#F8FAFC]">{title}</h3>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset"
            className="p-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#38BDF8] text-[#E2E8F0] transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
            disabled={currentStepIdx === 0}
            title="Previous Step"
            className="p-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#38BDF8] disabled:opacity-40 text-[#E2E8F0] transition"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#0F172A] text-xs font-bold transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Animate"}
          </button>
          <button
            type="button"
            onClick={() => setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            disabled={currentStepIdx === steps.length - 1}
            title="Next Step"
            className="p-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#38BDF8] disabled:opacity-40 text-[#E2E8F0] transition"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Topology + Protocol Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3">
        {/* Topology Canvas */}
        <div className="lg:col-span-2 relative h-72 sm:h-80 bg-[#0F172A] overflow-hidden select-none p-4">
          {/* Subtle Grid Background */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#38BDF8 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          {/* SVG Links */}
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
                    stroke="#334155"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                  {link.label && (
                    <text
                      x={`${(fromNode.x + toNode.x) / 2}%`}
                      y={`${(fromNode.y + toNode.y) / 2 - 3}%`}
                      fill="#94A3B8"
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

          {/* Network Nodes */}
          {nodes.map((node) => {
            const isActive = step.activeNodeId === node.id;
            return (
              <div
                key={node.id}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col items-center transition-all duration-300"
              >
                <div
                  className={`px-3 py-2 rounded-xl border text-xs font-bold tracking-wide transition-all ${
                    isActive
                      ? "bg-[#38BDF8]/15 border-[#38BDF8] text-[#F8FAFC] shadow-[0_0_20px_rgba(56,189,248,0.35)] scale-105"
                      : "bg-[#1E293B] border-[#334155] text-[#E2E8F0]"
                  }`}
                >
                  {node.label}
                </div>
                {node.ip && (
                  <span className="mt-1 text-[10px] font-mono text-[#94A3B8]">
                    {node.ip}
                  </span>
                )}
              </div>
            );
          })}

          {/* Animated Travelling Packet */}
          <div
            style={{
              left: `${step.packetPosition.x}%`,
              top: `${step.packetPosition.y}%`,
            }}
            className="-translate-x-1/2 -translate-y-[2.75rem] absolute transition-all duration-700 ease-in-out z-10 pointer-events-none"
          >
            <div className="px-2.5 py-1 rounded-full bg-[#38BDF8] text-[#0F172A] font-mono text-[10px] font-bold shadow-[0_0_16px_rgba(56,189,248,0.65)] animate-pulse">
              PDU • {step.pduLayer.split(" ")[0]}
            </div>
          </div>

          {/* Step Progress Bar at Bottom of Canvas */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5">
            {steps.map((s, idx) => (
              <button
                type="button"
                key={s.stepNumber}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStepIdx(idx);
                }}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  idx <= currentStepIdx ? "bg-[#38BDF8]" : "bg-[#334155]"
                }`}
                title={`Step ${s.stepNumber}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        {/* Right Side: Live Header & State Inspector */}
        <div className="p-4 border-t lg:border-t-0 lg:border-l border-[#334155] flex flex-col justify-between bg-[#1E293B]">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                Step {step.stepNumber} of {steps.length}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#0F172A] border border-[#334155] text-[#E2E8F0]">
                {step.pduLayer}
              </span>
            </div>

            <h4 className="text-sm font-bold text-[#F8FAFC] mb-1">
              {step.title}
            </h4>
            <p className="text-xs text-[#E2E8F0] leading-relaxed mb-4">
              {step.description}
            </p>

            {/* Encapsulated Header Fields */}
            <div className="space-y-1.5 mb-4">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase">
                Packet / Frame Headers
              </div>
              {step.headers.map((h, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-mono border ${
                    h.highlight
                      ? "bg-amber-500/10 border-[#F59E0B] text-[#FDE68A]"
                      : "bg-[#0F172A] border-[#334155] text-[#E2E8F0]"
                  }`}
                >
                  <span className="text-[#94A3B8]">{h.label}</span>
                  <span className="font-semibold">{h.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Optional Switch/Router Table State */}
          {step.tableUpdate && (
            <div className="p-2.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-mono">
              <div className="text-[10px] text-[#38BDF8] uppercase mb-1 font-bold">
                {step.tableUpdate.title}
              </div>
              {step.tableUpdate.entries.map((entry, idx) => (
                <div key={idx} className="text-[#E2E8F0] text-[11px]">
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
