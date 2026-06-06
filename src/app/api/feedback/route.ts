import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";

const ACTION_SCORE_DELTAS: Record<string, Record<string, number>> = {
  played_at_peak: { peakTimeScore: 0.3, energyScore: 0.2 },
  played_at_wedding: { weddingScore: 0.4 },
  played_at_warmup: { warmupScore: 0.4, energyScore: -0.1 },
  played_at_opening: { warmupScore: 0.3 },
  played_at_closing: { closerScore: 0.4 },
  crowd_loved: { dancefloorScore: 0.3, familiarityScore: 0.2, energyScore: 0.1 },
  crowd_flat: { dancefloorScore: -0.3, energyScore: -0.1 },
  moved_to_crate: {},
  rejected: { familiarityScore: -0.1 },
};

export async function POST(req: NextRequest) {
  const { trackId, action, eventType, crateType, context } = await req.json();

  if (!trackId || !action) {
    return NextResponse.json({ error: "trackId and action required" }, { status: 400 });
  }

  await db.feedbackLog.create({
    data: {
      userId: DEFAULT_USER_ID,
      trackId,
      action,
      eventType,
      crateType,
      context,
    },
  });

  // Update profile scores based on feedback
  const deltas = ACTION_SCORE_DELTAS[action];
  if (deltas && Object.keys(deltas).length > 0) {
    const profile = await db.trackProfile.findUnique({ where: { trackId } });
    if (profile) {
      const updates: Record<string, number> = {};
      for (const [key, delta] of Object.entries(deltas)) {
        const currentVal = (profile as unknown as Record<string, number>)[key] || 5;
        updates[key] = Math.max(1, Math.min(10, currentVal + delta));
      }

      await db.trackProfile.update({
        where: { trackId },
        data: { ...updates, userAdjusted: true },
      });
    }
  }

  // Update play count if played
  if (action.startsWith("played_")) {
    await db.track.update({
      where: { id: trackId },
      data: { playCount: { increment: 1 }, lastPlayedAt: new Date() },
    });
  }

  return NextResponse.json({ ok: true });
}
