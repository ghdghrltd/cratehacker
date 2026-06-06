import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";

export async function GET() {
  const [
    totalTracks,
    analyzedTracks,
    totalCrates,
    totalEvents,
    recentTracks,
    topPlayed,
    recentSearches,
    genreBreakdown,
  ] = await Promise.all([
    db.track.count({ where: { userId: DEFAULT_USER_ID } }),
    db.track.count({ where: { userId: DEFAULT_USER_ID, enriched: true } }),
    db.crate.count({ where: { userId: DEFAULT_USER_ID } }),
    db.event.count({ where: { userId: DEFAULT_USER_ID } }),
    db.track.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { profile: true },
    }),
    db.track.findMany({
      where: { userId: DEFAULT_USER_ID, playCount: { gt: 0 } },
      orderBy: { playCount: "desc" },
      take: 10,
      include: { profile: true },
    }),
    db.searchHistory.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { createdAt: "desc" },
      take: 5,
      distinct: ["query"],
    }),
    db.track.groupBy({
      by: ["genre"],
      where: { userId: DEFAULT_USER_ID, genre: { not: null } },
      _count: { genre: true },
      orderBy: { _count: { genre: "desc" } },
      take: 10,
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalTracks,
      analyzedTracks,
      pendingAnalysis: totalTracks - analyzedTracks,
      totalCrates,
      totalEvents,
      analysisProgress: totalTracks > 0 ? Math.round((analyzedTracks / totalTracks) * 100) : 0,
    },
    recentTracks,
    topPlayed,
    recentSearches: recentSearches.map((s) => s.query),
    genreBreakdown: genreBreakdown.map((g) => ({
      genre: g.genre,
      count: g._count.genre,
    })),
  });
}
