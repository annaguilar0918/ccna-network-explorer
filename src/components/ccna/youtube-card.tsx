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
      className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-[2px] border border-[#27272a] bg-[#18181b] p-3 transition hover:border-[#f59e0b]"
    >
      <div className="relative h-24 w-full sm:w-40 shrink-0 overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0d0d0f]">
        {thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover opacity-85 transition duration-200 group-hover:scale-105 group-hover:opacity-100"
          />
        ) : (
          <div className="flex h-full w-full items-end justify-center bg-[#0d0d0f] pb-1.5">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#71717a]">
              CCNA Video
            </span>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 pb-2 transition group-hover:bg-black/15">
          <span className="flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#0d0d0f]/90 border border-[#f59e0b] text-[#f59e0b] transition group-hover:bg-[#f59e0b] group-hover:text-[#0d0d0f]">
            <Play className="h-4 w-4 fill-current ml-0.5" />
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
          Module Video Lecture
        </p>
        <h2 className="text-sm sm:text-base font-bold leading-snug text-[#f4f4f5] group-hover:text-[#f59e0b] transition">
          {video.title}
        </h2>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#f59e0b]">
          Watch on YouTube
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </div>
    </a>
  );
}
