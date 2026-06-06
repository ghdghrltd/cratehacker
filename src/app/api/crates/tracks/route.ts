import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";

// GET /api/crates/tracks?crateId=xxx - get tracks in a crate
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const crateId = searchParams.get("crateId");
  if (!crateId) return NextResponse.json({ error: "Missing crateId" }, { status: 400 });

  const crate = await db.crate.findFirst({
    where: { id: crateId, userId: DEFAULT_USER_ID },
  });
  if (!crate) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const crateTracks = await db.crateTrack.findMany({
    where: { crateId },
    include: {
      track: { include: { profile: true } },
    },
    orderBy: [{ position: "asc" }, { addedAt: "asc" }],
  });

  return NextResponse.json(crateTracks.map((ct) => ct.track));
}

// POST /api/crates/tracks - add track to crate
export async function POST(req: NextRequest) {
  const { crateId, trackId } = await req.json();
  if (!crateId || !trackId) {
    return NextResponse.json({ error: "Missing crateId or trackId" }, { status: 400 });
  }

  await db.crateTrack.upsert({
    where: { crateId_trackId: { crateId, trackId } },
    create: { crateId, trackId, addedBy: "user" },
    update: {},
  });

  // Log feedback
  const track = await db.track.findUnique({ where: { id: trackId } });
  const crate = await db.crate.findUnique({ where: { id: crateId } });
  if (track && crate) {
    await db.feedbackLog.create({
      data: {
        userId: DEFAULT_USER_ID,
        trackId,
        action: "moved_to_crate",
        crateType: crate.crateType || undefined,
        eventType: crate.eventType || undefined,
      },
    });
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/crates/tracks - remove track from crate
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const crateId = searchParams.get("crateId");
  const trackId = searchParams.get("trackId");
  if (!crateId || !trackId) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  await db.crateTrack.deleteMany({ where: { crateId, trackId } });
  return NextResponse.json({ ok: true });
}
