"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Zap, Loader2, Sparkles } from "lucide-react";
import TrackCard from "./TrackCard";

interface SearchResult {
  trackId: string;
  relevance: number;
  reason: string;
  track: {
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
  };
}

const EXAMPLE_QUERIES = [
  "Big female singalong",
  "Peak time wedding anthem",
  "Commercial afrobeats closer",
  "2000s R&B slow jam",
  "Warmup amapiano",
  "Underground house weapon",
  "Safe crossover hit",
  "High energy dancehall",
  "Nostalgic hip hop anthem",
  "Late night R&B vibe",
];

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [mode, setMode] = useState<"smart" | "keyword">("smart");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = async (query: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&mode=${mode}`
      );
      const data = await res.json();
      setResults(data.results || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setQ(q);
      search(q);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      search(q.trim());
    }
  };

  const handleRecommend = (trackId: string) => {
    router.push(`/recommend?trackId=${trackId}`);
  };

  const handleFeedback = async (trackId: string, action: string) => {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId, action }),
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Smart Search</h1>
        <p className="text-[#8888a0] mt-1">
          Search your library using natural language — think like a DJ
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5 space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8888a0]" />
            <input
              ref={inputRef}
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Describe the track you need…"
              className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-xl pl-12 pr-4 py-3 text-[#e8e8f0] placeholder-[#4a4a6a] focus:outline-none focus:border-violet-600 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !q.trim()}
            className="flex items-center gap-2 px-5 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Search
          </button>
        </form>

        {/* Mode Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setMode("smart")}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${
              mode === "smart"
                ? "bg-violet-600/20 text-violet-300"
                : "text-[#8888a0] hover:text-white hover:bg-white/5"
            }`}
          >
            <Zap className="w-3 h-3" />
            AI Search
          </button>
          <button
            onClick={() => setMode("keyword")}
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
              mode === "keyword"
                ? "bg-violet-600/20 text-violet-300"
                : "text-[#8888a0] hover:text-white hover:bg-white/5"
            }`}
          >
            Keyword Match
          </button>
        </div>
      </div>

      {/* Example Queries */}
      {!results.length && !loading && (
        <div>
          <div className="text-xs text-[#8888a0] uppercase tracking-wider mb-3">
            Try these searches
          </div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUERIES.map((eq) => (
              <button
                key={eq}
                onClick={() => {
                  setQ(eq);
                  router.push(`/search?q=${encodeURIComponent(eq)}`);
                  search(eq);
                }}
                className="text-sm px-3 py-1.5 bg-[#12121a] border border-[#1e1e2e] hover:border-violet-600/50 text-[#8888a0] hover:text-violet-300 rounded-lg transition-all"
              >
                {eq}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center py-12 gap-3 text-[#8888a0]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>AI is searching your library…</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm text-[#8888a0]">
            {results.length} results for &ldquo;{q}&rdquo;
          </div>
          {results.map((result) => (
            <div key={result.trackId} className="space-y-2">
              {result.reason && (
                <div className="flex items-start gap-2 text-xs text-violet-400 italic px-1">
                  <Zap className="w-3 h-3 mt-0.5 shrink-0" />
                  {result.reason}
                </div>
              )}
              <TrackCard
                track={result.track}
                onRecommend={handleRecommend}
                onFeedback={handleFeedback}
              />
            </div>
          ))}
        </div>
      )}

      {!loading && q && results.length === 0 && (
        <div className="text-center py-12">
          <div className="text-white font-medium mb-2">No results found</div>
          <div className="text-sm text-[#8888a0]">
            Try a different search query or import more tracks
          </div>
        </div>
      )}
    </div>
  );
}
