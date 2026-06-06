"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Music2,
  FolderOpen,
  Calendar,
  Zap,
  Upload,
  TrendingUp,
  Clock,
  Search,
  BarChart3,
  ChevronRight,
} from "lucide-react";

interface DashboardData {
  stats: {
    totalTracks: number;
    analyzedTracks: number;
    pendingAnalysis: number;
    totalCrates: number;
    totalEvents: number;
    analysisProgress: number;
  };
  recentTracks: Array<{
    id: string;
    artist: string;
    title: string;
    genre?: string;
  }>;
  topPlayed: Array<{
    id: string;
    artist: string;
    title: string;
    playCount: number;
  }>;
  recentSearches: string[];
  genreBreakdown: Array<{ genre: string; count: number }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = data?.stats;
  const isEmpty = !stats || stats.totalTracks === 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-[#8888a0] mt-1">Your DJ library at a glance</p>
      </div>

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Music2}
              label="Total Tracks"
              value={stats!.totalTracks.toLocaleString()}
              color="violet"
            />
            <StatCard
              icon={BarChart3}
              label="AI Analyzed"
              value={`${stats!.analyzedTracks.toLocaleString()} (${stats!.analysisProgress}%)`}
              color="green"
              sub={stats!.pendingAnalysis > 0 ? `${stats!.pendingAnalysis} pending` : undefined}
            />
            <StatCard
              icon={FolderOpen}
              label="Crates"
              value={stats!.totalCrates.toString()}
              color="blue"
            />
            <StatCard
              icon={Calendar}
              label="Events"
              value={stats!.totalEvents.toString()}
              color="orange"
            />
          </div>

          {/* Analysis Progress */}
          {stats!.pendingAnalysis > 0 && (
            <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-medium text-white">AI Analysis Progress</div>
                  <div className="text-sm text-[#8888a0] mt-0.5">
                    {stats!.pendingAnalysis} tracks waiting for intelligence profiles
                  </div>
                </div>
                <Link
                  href="/library"
                  className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Analyze Now
                </Link>
              </div>
              <div className="h-2 bg-[#1e1e2e] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 to-purple-500 rounded-full transition-all"
                  style={{ width: `${stats!.analysisProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Tracks */}
            <div className="lg:col-span-2 bg-[#12121a] border border-[#1e1e2e] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-[#1e1e2e]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-violet-400" />
                  <span className="font-medium">Recently Imported</span>
                </div>
                <Link href="/library" className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {data?.recentTracks.map((t) => (
                <div key={t.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-[#1e1e2e] last:border-0 hover:bg-white/5">
                  <div className="w-7 h-7 rounded bg-[#1e1e2e] flex items-center justify-center">
                    <Music2 className="w-3 h-3 text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{t.title}</div>
                    <div className="text-xs text-[#8888a0] truncate">{t.artist}</div>
                  </div>
                  {t.genre && (
                    <span className="text-[10px] text-[#8888a0] bg-[#1e1e2e] px-1.5 py-0.5 rounded-full shrink-0">
                      {t.genre}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Genre Breakdown */}
              {data?.genreBreakdown && data.genreBreakdown.length > 0 && (
                <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="w-4 h-4 text-violet-400" />
                    <span className="font-medium">Top Genres</span>
                  </div>
                  <div className="space-y-2">
                    {data.genreBreakdown.slice(0, 6).map((g, i) => {
                      const max = data.genreBreakdown[0].count;
                      return (
                        <div key={g.genre} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#8888a0] truncate">{g.genre}</span>
                            <span className="text-[#8888a0]">{g.count}</span>
                          </div>
                          <div className="h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-600 rounded-full"
                              style={{ width: `${(g.count / max) * 100}%`, opacity: 1 - i * 0.1 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Searches */}
              {data?.recentSearches && data.recentSearches.length > 0 && (
                <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Search className="w-4 h-4 text-violet-400" />
                    <span className="font-medium">Recent Searches</span>
                  </div>
                  <div className="space-y-1">
                    {data.recentSearches.map((q, i) => (
                      <Link
                        key={i}
                        href={`/search?q=${encodeURIComponent(q)}`}
                        className="flex items-center gap-2 text-sm text-[#8888a0] hover:text-violet-300 py-1 transition-colors"
                      >
                        <Search className="w-3 h-3 shrink-0" />
                        {q}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4">
                <div className="font-medium mb-3">Quick Actions</div>
                <div className="space-y-2">
                  {[
                    { href: "/import", icon: Upload, label: "Import Tracks", color: "text-violet-400" },
                    { href: "/events?new=1", icon: Calendar, label: "Plan an Event", color: "text-blue-400" },
                    { href: "/recommend", icon: Zap, label: "Get Recommendations", color: "text-yellow-400" },
                    { href: "/search", icon: Search, label: "Search Library", color: "text-green-400" },
                  ].map(({ href, icon: Icon, label, color }) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center gap-3 text-sm px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <Icon className={`w-4 h-4 ${color}`} />
                      <span className="text-[#e8e8f0]">{label}</span>
                      <ChevronRight className="w-3 h-3 text-[#4a4a6a] ml-auto" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top Played */}
          {data?.topPlayed && data.topPlayed.length > 0 && (
            <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 p-4 border-b border-[#1e1e2e]">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                <span className="font-medium">Most Played</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-0">
                {data.topPlayed.slice(0, 10).map((t, i) => (
                  <div key={t.id} className="flex items-center gap-2 px-4 py-2.5 border-b md:border-b-0 border-r border-[#1e1e2e] hover:bg-white/5 last:border-r-0">
                    <span className="text-xs text-[#4a4a6a] w-4 font-mono">{i + 1}</span>
                    <div className="min-w-0">
                      <div className="text-xs text-white truncate">{t.title}</div>
                      <div className="text-[10px] text-[#8888a0] truncate">{t.artist}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
  sub?: string;
}) {
  const colors: Record<string, string> = {
    violet: "bg-violet-600/20 text-violet-400",
    green: "bg-green-600/20 text-green-400",
    blue: "bg-blue-600/20 text-blue-400",
    orange: "bg-orange-600/20 text-orange-400",
  };

  return (
    <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${colors[color]}`}>
        <Icon className="w-4.5 h-4.5" />
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-[#8888a0] mt-1">{label}</div>
      {sub && <div className="text-[10px] text-orange-400 mt-0.5">{sub}</div>}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/20 to-purple-800/20 flex items-center justify-center mb-6">
        <Music2 className="w-10 h-10 text-violet-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Welcome to DJ Library Intelligence</h2>
      <p className="text-[#8888a0] max-w-md mb-8 leading-relaxed">
        Import your music library to get started. The AI will analyze every track and build
        intelligent profiles based on energy, familiarity, dancefloor impact, and more.
      </p>
      <Link
        href="/import"
        className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-colors"
      >
        <Upload className="w-4 h-4" />
        Import Your Library
      </Link>
    </div>
  );
}
