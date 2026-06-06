import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";

const EVENT_SCORE_KEYS: Record<string, string> = {
  afrobeats: "afrobeatsScore",
  amapiano: "amapianScore",
  dancehall: "dancehallScore",
  hiphop: "hipHopScore",
  rnb: "rnbScore",
  house: "houseScore",
  openformat: "openFormatScore",
  wedding: "weddingScore",
};

const CRATE_SCORE_KEYS: Record<string, string> = {
  warmup: "warmupScore",
  builder: "builderScore",
  peak: "peakTimeScore",
  closer: "closerScore",
  reset: "resetScore",
  commercial: "commercialityScore",
  underground: "undergroundScore",
  singalong: "singalongScore",
  dancefloor: "dancefloorScore",
  weapons: "energyScore",
};

// POST /api/crates/populate - auto-populate a smart crate
export async function POST(req: NextRequest) {
  const { crateId } = await req.json();
  if (!crateId) return NextResponse.json({ error: "Missing crateId" }, { status: 400 });

  const crate = await db.crate.findFirst({
    where: { id: crateId, userId: DEFAULT_USER_ID },
  });
  if (!crate) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Clear existing AI-added tracks
  await db.crateTrack.deleteMany({ where: { crateId, addedBy: "ai" } });

  const eventScoreKey = crate.eventType ? EVENT_SCORE_KEYS[crate.eventType] : null;
  const crateScoreKey = crate.crateType ? CRATE_SCORE_KEYS[crate.crateType] : null;

  // Find best matching tracks
  const tracks = await db.track.findMany({
    where: { userId: DEFAULT_USER_ID, profile: { isNot: null } },
    include: { profile: true },
    take: 1000,
  });

  // Score tracks by crate criteria
  const scored = tracks
    .map((t) => {
      if (!t.profile) return { id: t.id, score: 0 };
      const p = t.profile as unknown as Record<string, number>;
      let score = 0;

      if (eventScoreKey && p[eventScoreKey]) score += p[eventScoreKey] * 2;
      if (crateScoreKey && p[crateScoreKey]) score += p[crateScoreKey] * 2;
      score += (p.dancefloorScore || 5);

      return { id: t.id, score };
    })
    .filter((t) => t.score > 10) // min threshold
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);

  if (scored.length) {
    await db.crateTrack.createMany({
      data: scored.map((t, i) => ({
        crateId,
        trackId: t.id,
        position: i + 1,
        addedBy: "ai",
      })),
      skipDuplicates: true,
    });
  }

  return NextResponse.json({ populated: scored.length });
}
