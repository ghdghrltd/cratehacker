"use client";

import { useState } from "react";
import { Music, ChevronDown, ChevronUp, Plus, Zap, ThumbsUp, ThumbsDown } from "lucide-react";
import { cn, truncate, formatBPM } from "@/lib/utils";
import ScoreBar from "./ScoreBar";

interface Track {
  id: string;
  artist: string;
  title: string;
  genre?: string | null;
  bpm?: number | null;
  year?: number | null;
  playCount: number;
  profile?: {
    energyScore: number;
    familiarityScore: number;
    commercialityScore: number;
    dancefloorScore: number;
    singalongScore: number;
    peakTimeScore: number;
    warmupScore: number;
    weddingScore: number;
    vibe?: string | null;
    djTags?: string[];
    moods?: string[];
    aiSummary?: string | null;
    crowdReaction?: string | null;
  } | null;
}

interface TrackCardProps {
  track: Track;
  onAddToCrate?: (trackId: string) => void;
  onRecommend?: (trackId: string) => void;
  onFeedback?: (trackId: string, action: string) => void;
  compact?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

export default function TrackCard({
  track,
  onAddToCrate,
  onRecommend,
  onFeedback,
  compact,
  selected,
  onClick,
}: TrackCardProps) {
  const [expanded, setExpanded] = useState(false);
  const p = track.profile;

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 border-b border-[#1e1e2e] hover:bg-white/5 cursor-pointer transition-colors",
          selected && "bg-violet-600/10 border-violet-600/30"
        )}
      >
        <div className="w-8 h-8 rounded bg-[#1e1e2e] flex items-center justify-center flex-shrink-0">
          <Music className="w-3.5 h-3.5 text-[#8888a0]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-[#e8e8f0] truncate">{track.title}</div>
          <div className="text-xs text-[#8888a0] truncate">{track.artist}</div>
        </div>
        {track.genre && (
          <span className="text-[10px] text-[#8888a0] bg-[#1e1e2e] px-2 py-0.5 rounded-full shrink-0">
            {track.genre}
          </span>
        )}
        {track.bpm && (
          <span className="text-[10px] text-[#8888a0] font-mono shrink-0">{formatBPM(track.bpm)}</span>
        )}
        {p && (
          <div className="flex gap-1 shrink-0">
            {[
              { label: "E", val: p.energyScore, color: "bg-red-500" },
              { label: "D", val: p.dancefloorScore, color: "bg-blue-500" },
              { label: "F", val: p.familiarityScore, color: "bg-green-500" },
            ].map(({ label, val, color }) => (
              <div key={label} className="flex flex-col items-center gap-0.5">
                <div className={cn("w-1 rounded-full", color)} style={{ height: `${(val / 10) * 24}px`, minHeight: 2 }} />
                <span className="text-[8px] text-[#8888a0]">{label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-[#12121a] border border-[#1e1e2e] rounded-xl overflow-hidden transition-all",
        selected && "border-violet-600/50 bg-violet-600/5"
      )}
    >
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] flex items-center justify-center flex-shrink-0">
          <Music className="w-4 h-4 text-violet-400" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-medium text-[#e8e8f0] truncate">{track.title}</div>
          <div className="text-sm text-[#8888a0] truncate">{track.artist}</div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#8888a0] shrink-0">
          {track.genre && (
            <span className="bg-[#1e1e2e] px-2 py-0.5 rounded-full">{track.genre}</span>
          )}
          {track.bpm && <span className="font-mono">{formatBPM(track.bpm)} BPM</span>}
          {track.year && <span>{track.year}</span>}
          {p && (
            <div className="flex items-center gap-1">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  background: `hsl(${p.energyScore * 12}, 70%, 50%)`,
                }}
                title={`Energy: ${p.energyScore}`}
              />
              <span className="text-[#8888a0]">E:{p.energyScore.toFixed(0)}</span>
            </div>
          )}
          {p?.vibe && (
            <span className="text-violet-400 italic text-[11px] hidden md:block">
              {truncate(p.vibe, 20)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 ml-2">
          {onAddToCrate && (
            <button
              onClick={(e) => { e.stopPropagation(); onAddToCrate(track.id); }}
              className="p-1.5 rounded hover:bg-white/10 text-[#8888a0] hover:text-white transition-colors"
              title="Add to crate"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
          {onRecommend && (
            <button
              onClick={(e) => { e.stopPropagation(); onRecommend(track.id); }}
              className="p-1.5 rounded hover:bg-violet-600/20 text-[#8888a0] hover:text-violet-400 transition-colors"
              title="Find next track"
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          )}
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-[#8888a0]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#8888a0]" />
          )}
        </div>
      </div>

      {expanded && p && (
        <div className="border-t border-[#1e1e2e] p-4 grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#8888a0] uppercase tracking-wider mb-3">DJ Scores</div>
            <ScoreBar label="Energy" value={p.energyScore} compact />
            <ScoreBar label="Dancefloor" value={p.dancefloorScore} compact />
            <ScoreBar label="Familiarity" value={p.familiarityScore} compact />
            <ScoreBar label="Singalong" value={p.singalongScore} compact />
            <ScoreBar label="Commercial" value={p.commercialityScore} compact />
            <ScoreBar label="Peak Time" value={p.peakTimeScore} compact />
            <ScoreBar label="Warmup" value={p.warmupScore} compact />
            <ScoreBar label="Wedding" value={p.weddingScore} compact />
          </div>

          <div className="space-y-4">
            {p.aiSummary && (
              <div>
                <div className="text-xs font-medium text-[#8888a0] uppercase tracking-wider mb-1">AI Analysis</div>
                <p className="text-sm text-[#c0c0d0] leading-relaxed">{p.aiSummary}</p>
              </div>
            )}
            {p.crowdReaction && (
              <div>
                <div className="text-xs font-medium text-[#8888a0] uppercase tracking-wider mb-1">Crowd Reaction</div>
                <p className="text-sm text-[#c0c0d0]">{p.crowdReaction}</p>
              </div>
            )}
            {p.djTags && p.djTags.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[#8888a0] uppercase tracking-wider mb-2">Tags</div>
                <div className="flex flex-wrap gap-1.5">
                  {p.djTags.map((tag) => (
                    <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-violet-600/20 text-violet-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {onFeedback && (
              <div>
                <div className="text-xs font-medium text-[#8888a0] uppercase tracking-wider mb-2">Feedback</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onFeedback(track.id, "crowd_loved")}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-green-600/20 text-green-400 hover:bg-green-600/30 transition-colors"
                  >
                    <ThumbsUp className="w-3 h-3" /> Crowd Loved It
                  </button>
                  <button
                    onClick={() => onFeedback(track.id, "crowd_flat")}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 transition-colors"
                  >
                    <ThumbsDown className="w-3 h-3" /> Crowd Was Flat
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
