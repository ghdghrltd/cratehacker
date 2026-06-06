"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Music2,
  Search,
  Filter,
  Zap,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  SortAsc,
} from "lucide-react";
import TrackCard from "./TrackCard";
import { cn } from "@/lib/utils";

interface Track {
  id: string;
  artist: string;
  title: string;
  genre?: string | null;
  bpm?: number | null;
  year?: number | null;
  playCount: number;
  enriched: boolean;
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

const SORT_OPTIONS = [
  { value: "createdAt", label: "Recently Added" },
  { value: "artist", label: "Artist" },
  { value: "title", label: "Title" },
  { value: "bpm", label: "BPM" },
  { value: "year", label: "Year" },
  { value: "playCount", label: "Most Played" },
];

export default function LibraryPage() {
  const router = useRouter();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<{ analyzed: number; total: number } | null>(null);

  const limit = 50;

  const fetchTracks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        order,
      });
      if (q) params.set("q", q);

      const res = await fetch(`/api/tracks?${params}`);
      const data = await res.json();
      setTracks(data.tracks);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page, q, sortBy, order]);

  useEffect(() => { fetchTracks(); }, [fetchTracks]);

  useEffect(() => {
    fetch("/api/analyze")
      .then((r) => r.json())
      .then(setAnalysisStatus);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTracks();
  };

  const startAnalysis = async () => {
    setAnalyzing(true);
    try {
      await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchSize: 10 }),
      });
      // Poll status
      const interval = setInterval(async () => {
        const res = await fetch("/api/analyze");
        const data = await res.json();
        setAnalysisStatus(data);
        if (data.analyzed >= data.total) {
          clearInterval(interval);
          setAnalyzing(false);
          fetchTracks();
        }
      }, 3000);
    } catch {
      setAnalyzing(false);
    }
  };

  const handleFeedback = async (trackId: string, action: string) => {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId, action }),
    });
  };

  const pages = Math.ceil(total / limit);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="border-b border-[#1e1e2e] bg-[#0d0d14] px-6 py-3 flex items-center gap-4 flex-shrink-0">
        <form onSubmit={handleSearch} className="flex-1 max-w-sm relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8888a0]" />
          <input
            type="text"
            value={q}
            onChange={(e) => { setQ(e.target.value); if (!e.target.value) { setPage(1); } }}
            placeholder="Filter tracks…"
            className="w-full bg-[#12121a] border border-[#1e1e2e] rounded-lg pl-9 pr-4 py-2 text-sm text-[#e8e8f0] placeholder-[#4a4a6a] focus:outline-none focus:border-violet-600"
          />
        </form>

        <div className="flex items-center gap-2">
          <SortAsc className="w-4 h-4 text-[#8888a0]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#12121a] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            onClick={() => setOrder(order === "asc" ? "desc" : "asc")}
            className="px-2 py-2 bg-[#12121a] border border-[#1e1e2e] rounded-lg text-[#8888a0] hover:text-white text-xs transition-colors"
          >
            {order === "asc" ? "↑" : "↓"}
          </button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {analysisStatus && (
            <div className="flex items-center gap-2 text-xs text-[#8888a0]">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{analysisStatus.analyzed}/{analysisStatus.total} analyzed</span>
            </div>
          )}
          {analysisStatus && analysisStatus.analyzed < analysisStatus.total && (
            <button
              onClick={startAnalysis}
              disabled={analyzing}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {analyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
              {analyzing ? "Analyzing…" : "Analyze All"}
            </button>
          )}
          <div className="text-xs text-[#8888a0]">{total.toLocaleString()} tracks</div>
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
          </div>
        ) : tracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Music2 className="w-12 h-12 text-[#4a4a6a] mb-4" />
            <div className="text-lg font-medium text-white mb-2">No tracks found</div>
            <div className="text-sm text-[#8888a0]">
              {q ? "Try a different search term" : "Import tracks to get started"}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#1e1e2e]">
            {tracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                compact={false}
                onRecommend={(id) => router.push(`/recommend?trackId=${id}`)}
                onFeedback={handleFeedback}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="border-t border-[#1e1e2e] px-6 py-3 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 text-sm text-[#8888a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <span className="text-sm text-[#8888a0]">
            Page {page} of {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="flex items-center gap-1 text-sm text-[#8888a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
