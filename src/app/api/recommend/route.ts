import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";
import { getNextTrackRecommendations } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { currentTrackId, currentEnergy, eventType, direction } = body;

  if (!currentTrackId || !direction) {
    return NextResponse.json(
      { error: "currentTrackId and direction required" },
      { status: 400 }
    );
  }

  const currentTrack = await db.track.findFirst({
    where: { id: currentTrackId, userId: DEFAULT_USER_ID },
    include: { profile: true },
  });

  if (!currentTrack) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }

  // Get candidate tracks (exclude current track, get tracks with profiles)
  const candidates = await db.track.findMany({
    where: {
      userId: DEFAULT_USER_ID,
      id: { not: currentTrackId },
      profile: { isNot: null },
    },
    include: { profile: true },
    take: 200,
    orderBy: { playCount: "desc" },
  });

  const candidateInput = candidates.map((t) => ({
    id: t.id,
    artist: t.artist,
    title: t.title,
    genre: t.genre || undefined,
    bpm: t.bpm || undefined,
    profile: t.profile
      ? {
          energyScore: t.profile.energyScore,
          peakTimeScore: t.profile.peakTimeScore,
          familiarityScore: t.profile.familiarityScore,
          commercialityScore: t.profile.commercialityScore,
          singalongScore: t.profile.singalongScore,
          warmupScore: t.profile.warmupScore,
        }
      : undefined,
  }));

  const recommendations = await getNextTrackRecommendations({
    currentTrack: {
      artist: currentTrack.artist,
      title: currentTrack.title,
      genre: currentTrack.genre || undefined,
      bpm: currentTrack.bpm || undefined,
      profile: currentTrack.profile
        ? {
            energyScore: currentTrack.profile.energyScore,
            peakTimeScore: currentTrack.profile.peakTimeScore,
          }
        : undefined,
    },
    currentEnergy: currentEnergy || 5,
    eventType: eventType || "openformat",
    direction,
    candidateTracks: candidateInput,
  });

  // Resolve track IDs to full track data
  const trackMap = new Map(candidates.map((t) => [t.id, t]));
  const results = recommendations
    .map((r) => ({
      ...r,
      track: trackMap.get(r.trackId),
    }))
    .filter((r) => r.track);

  // Store recommendations in DB
  await db.recommendation.createMany({
    data: results.map((r) => ({
      userId: DEFAULT_USER_ID,
      sourceTrackId: currentTrackId,
      recommendedTrackId: r.trackId,
      score: r.score,
      reasoning: r.reasoning,
      direction,
      context: { currentEnergy, eventType },
    })),
    skipDuplicates: true,
  });

  return NextResponse.json(results);
}
