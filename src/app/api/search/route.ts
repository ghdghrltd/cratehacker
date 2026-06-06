import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";
import { naturalLanguageSearch } from "@/lib/ai";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const mode = searchParams.get("mode") || "smart"; // smart | keyword

  if (!q.trim()) {
    return NextResponse.json({ results: [], query: q });
  }

  await db.searchHistory.create({
    data: { userId: DEFAULT_USER_ID, query: q, resultCount: 0 },
  });

  if (mode === "keyword") {
    const tracks = await db.track.findMany({
      where: {
        userId: DEFAULT_USER_ID,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { artist: { contains: q, mode: "insensitive" } },
          { genre: { contains: q, mode: "insensitive" } },
          { comments: { contains: q, mode: "insensitive" } },
        ],
      },
      include: { profile: true },
      take: 50,
    });

    return NextResponse.json({ results: tracks.map((t) => ({ track: t, relevance: 1, reason: "Keyword match" })), query: q });
  }

  // Natural language / AI search
  const allTracks = await db.track.findMany({
    where: { userId: DEFAULT_USER_ID },
    include: { profile: true },
    take: 500,
    orderBy: { playCount: "desc" },
  });

  // First do a quick keyword pre-filter to keep the AI context manageable
  const keywords = q.toLowerCase().split(/\s+/);
  const preFiltered = allTracks.filter((t) => {
    const text = `${t.artist} ${t.title} ${t.genre || ""} ${t.comments || ""}`.toLowerCase();
    const profileText = t.profile
      ? `${t.profile.vibe || ""} ${(t.profile.moods as string[]).join(" ")} ${(t.profile.djTags as string[]).join(" ")}`.toLowerCase()
      : "";
    const combined = text + " " + profileText;
    return keywords.some((k) => combined.includes(k));
  });

  const trackPool = preFiltered.length >= 10 ? preFiltered : allTracks.slice(0, 200);

  const aiResults = await naturalLanguageSearch(
    q,
    trackPool.map((t) => ({
      id: t.id,
      artist: t.artist,
      title: t.title,
      genre: t.genre || undefined,
      profile: t.profile
        ? {
            energyScore: t.profile.energyScore,
            peakTimeScore: t.profile.peakTimeScore,
            singalongScore: t.profile.singalongScore,
            familiarityScore: t.profile.familiarityScore,
            vibe: t.profile.vibe || undefined,
          }
        : undefined,
    }))
  );

  const trackMap = new Map(allTracks.map((t) => [t.id, t]));
  const results = aiResults
    .map((r) => ({ ...r, track: trackMap.get(r.trackId) }))
    .filter((r) => r.track);

  return NextResponse.json({ results, query: q });
}
