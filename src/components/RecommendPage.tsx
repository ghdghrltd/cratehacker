"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Zap, Search, Loader2, Music2, ArrowRight, ThumbsUp, ThumbsDown } from "lucide-react";
import { EVENT_TYPES } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Track {
  id: string;
  artist: string;
  title: string;
  genre?: string | null;
  bpm?: number | null;
  profile?: {
    energyScore: number;
    peakTimeScore: number;
    familiarityScore: number;
    vibe?: string | null;
  } | null;
}

interface Recommendation {
  trackId: string;
  score: number;
  reasoning: string;
  track?: Track;
}

const DIRECTIONS = [
  { id: "increase_energy", label: "Increase Energy", color: "text-red-400" },
  { id: "maintain_energy", label: "Maintain Energy", color: "text-green-400" },
  { id: "decrease_energy", label: "Drop Energy", color: "text-blue-400" },
  { id: "more_commercial", label: "More Commercial", color: "text-yellow-400" },
  { id: "more_underground", label: "More Underground", color: "text-purple-400" },
  { id: "more_singalong", label: "More Singalong", color: "text-pink-400" },
  { id: "more_female_vocals", label: "Female Vocals", color: "text-rose-400" },
  { id: "more_nostalgic", label: "More Nostalgic", color: "text-orange-400" },
  { id: "genre_transition", label: "Genre Transition", color: "text-cyan-400" },
];

export default function RecommendPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [searching, setSearching] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentEnergy, setCurrentEnergy] = useState(7);
  const [eventType, setEventType] = useState("openformat");
  const [direction, setDirection] = useState("increase_energy");
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);

  // Load track if passed via URL
  useEffect(() => {
    const trackId = searchParams.get("trackId");
    if (trackId) {
      fetch(`/api/tracks?q=${trackId}&limit=1`)
        .then((r) => r.json())
        .then((data) => {
          if (data.tracks?.[0]) setCurrentTrack(data.tracks[0]);
        });
    }
  }, [searchParams]);

  const searchTracks = async (q: string) => {
    if (!q.trim()) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(`/api/tracks?q=${encodeURIComponent(q)}&limit=10`);
      const data = await res.json();
      setSearchResults(data.tracks || []);
    } finally {
      setSearching(false);
    }
  };

  const getRecommendations = async () => {
    if (!currentTrack) return;
    setLoading(true);
    setRecommendations([]);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTrackId: currentTrack.id,
          currentEnergy,
          eventType,
          direction,
        }),
      });
      const data = await res.json();
      setRecommendations(data);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (recId: string, accepted: boolean) => {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trackId: recId,
        action: accepted ? "recommendation_accepted" : "recommendation_rejected",
      }),
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Zap className="w-6 h-6 text-violet-400" />
          Find My Next Track
        </h1>
        <p className="text-[#8888a0] mt-1">
          AI-powered next track recommendations based on your current vibe
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Setup */}
        <div className="space-y-4">
          {/* Current Track */}
          <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
            <div className="text-sm font-medium text-[#8888a0] uppercase tracking-wider mb-3">
              Current Track
            </div>
            {currentTrack ? (
              <div className="flex items-center gap-3 p-3 bg-violet-600/10 border border-violet-600/30 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-violet-600/20 flex items-center justify-center">
                  <Music2 className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{currentTrack.title}</div>
                  <div className="text-sm text-[#8888a0] truncate">{currentTrack.artist}</div>
                </div>
                <button
                  onClick={() => setCurrentTrack(null)}
                  className="text-xs text-[#8888a0] hover:text-red-400 transition-colors"
                >
                  Clear
                </button>
              </div>
            ) : (
              <div>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8888a0]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      searchTracks(e.target.value);
                    }}
                    placeholder="Search for current track…"
                    className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg pl-9 pr-4 py-2 text-sm text-[#e8e8f0] placeholder-[#4a4a6a] focus:outline-none focus:border-violet-600"
                  />
                </div>
                {searching && <div className="text-xs text-[#8888a0] px-1">Searching…</div>}
                {searchResults.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => { setCurrentTrack(t); setSearchResults([]); setSearchQuery(""); }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
                  >
                    <Music2 className="w-3.5 h-3.5 text-[#8888a0]" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate">{t.title}</div>
                      <div className="text-xs text-[#8888a0] truncate">{t.artist}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Energy Level */}
          <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
            <div className="flex justify-between items-center mb-3">
              <div className="text-sm font-medium text-[#8888a0] uppercase tracking-wider">
                Current Energy
              </div>
              <span className="text-lg font-bold text-white">{currentEnergy}/10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={currentEnergy}
              onChange={(e) => setCurrentEnergy(parseInt(e.target.value))}
              className="w-full accent-violet-600"
            />
            <div className="flex justify-between text-xs text-[#8888a0] mt-1">
              <span>Chill</span>
              <span>Euphoric</span>
            </div>
          </div>

          {/* Event Type */}
          <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
            <div className="text-sm font-medium text-[#8888a0] uppercase tracking-wider mb-3">
              Event Type
            </div>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] focus:outline-none"
            >
              {EVENT_TYPES.map((e) => (
                <option key={e.id} value={e.id}>{e.emoji} {e.label}</option>
              ))}
            </select>
          </div>

          {/* Direction */}
          <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
            <div className="text-sm font-medium text-[#8888a0] uppercase tracking-wider mb-3">
              Desired Direction
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DIRECTIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDirection(d.id)}
                  className={cn(
                    "text-xs px-2 py-2 rounded-lg border transition-all text-center",
                    direction === d.id
                      ? "border-violet-600 bg-violet-600/20 text-white"
                      : "border-[#1e1e2e] text-[#8888a0] hover:border-[#2e2e4e] hover:text-white"
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={getRecommendations}
            disabled={!currentTrack || loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            {loading ? "Finding tracks…" : "Get Recommendations"}
          </button>
        </div>

        {/* Right: Results */}
        <div className="space-y-3">
          {recommendations.length > 0 ? (
            <>
              <div className="text-sm font-medium text-[#8888a0] uppercase tracking-wider">
                Recommended Next Tracks
              </div>
              {recommendations.map((rec, i) => (
                <div key={rec.trackId} className="bg-[#12121a] border border-[#1e1e2e] rounded-xl overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-7 h-7 rounded-full bg-violet-600/20 flex items-center justify-center text-xs font-bold text-violet-400">
                        {i + 1}
                      </div>
                      {rec.track ? (
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-white truncate">{rec.track.title}</div>
                          <div className="text-sm text-[#8888a0] truncate">{rec.track.artist}</div>
                        </div>
                      ) : (
                        <div className="text-sm text-[#8888a0]">Track {rec.trackId.slice(0, 8)}</div>
                      )}
                      <div className="flex items-center gap-1 shrink-0">
                        <div
                          className="h-1.5 rounded-full bg-violet-500"
                          style={{ width: `${rec.score * 48}px` }}
                        />
                        <span className="text-xs text-[#8888a0]">{Math.round(rec.score * 100)}%</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-violet-300 italic">
                      <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                      {rec.reasoning}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => {
                          if (rec.track) setCurrentTrack(rec.track);
                          handleFeedback(rec.trackId, true);
                          getRecommendations();
                        }}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-lg transition-colors"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        Play This
                      </button>
                      <button
                        onClick={() => handleFeedback(rec.trackId, false)}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[#1e1e2e] hover:bg-[#2e2e4e] text-[#8888a0] rounded-lg transition-colors"
                      >
                        <ThumbsDown className="w-3 h-3" />
                        Skip
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Zap className="w-12 h-12 text-[#4a4a6a] mb-4" />
              <div className="text-white font-medium mb-2">Ready to recommend</div>
              <div className="text-sm text-[#8888a0]">
                Select your current track, set the energy level, and let AI find the perfect next track
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
