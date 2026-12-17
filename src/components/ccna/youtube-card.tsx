import React from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { ModuleVideoMeta } from '@/data/module-study-meta';

export default function YouTubeCard({ video }: { video: ModuleVideoMeta }) {
  const thumbnailUrl = video.videoId
    ? `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`
    : null;

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-[#334155] bg-[#1E293B] p-3.5 transition hover:border-[#38BDF8] hover:bg-[#1E293B]/90"
    >
      {/* Compact YouTube Thumbnail with Subtle Play Overlay */}
      <div className="relative h-24 w-full sm:w-40 shrink-0 overflow-hidden rounded-lg border border-[#334155] bg-[#0F172A]">
        {thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover opacity-85 transition duration-200 group-hover:scale-105 group-hover:opacity-100"
          />
        ) : (
          <div className="flex h-full w-full items-end justify-center bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] pb-1.5">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#94A3B8]/80">
              CCNA Video
            </span>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/25 pb-2 transition group-hover:bg-[#0F172A]/10">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F172A]/85 border border-[#38BDF8]/70 text-[#38BDF8] shadow-md transition group-hover:scale-110 group-hover:bg-[#38BDF8] group-hover:text-[#0F172A]">
            <Play className="h-4 w-4 fill-current ml-0.5" />
          </span>
        </div>
      </div>

      {/* Video Title & Watch CTA */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
          Module Video Lecture
        </p>
        <h2 className="text-sm sm:text-base font-bold leading-snug text-[#F8FAFC] group-hover:text-[#38BDF8] transition">
          {video.title}
        </h2>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
          Watch on YouTube
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </div>
    </a>
  );
}
