import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";
import { generateEventCrates } from "@/lib/ai";

export async function GET(req: NextRequest) {
  const events = await db.event.findMany({
    where: { userId: DEFAULT_USER_ID },
    include: {
      crates: { include: { crate: { include: { _count: { select: { crateTracks: true } } } } } },
      _count: { select: { crates: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    name,
    eventType,
    venue,
    location,
    date,
    setLength,
    audienceAge,
    crowdProfile,
    desiredVibe,
    notes,
    generateCrates: shouldGenerate,
  } = body;

  if (!name || !eventType) {
    return NextResponse.json({ error: "Name and event type required" }, { status: 400 });
  }

  const event = await db.event.create({
    data: {
      userId: DEFAULT_USER_ID,
      name,
      eventType,
      venue,
      location,
      date: date ? new Date(date) : undefined,
      setLength,
      audienceAge,
      crowdProfile,
      desiredVibe,
      notes,
    },
  });

  if (shouldGenerate) {
    // Generate crates in background
    generateCratesForEvent(event.id, {
      eventType,
      audienceAge: audienceAge || "all ages",
      crowdProfile: crowdProfile || "general",
      desiredVibe: desiredVibe || "fun",
      setLength: setLength || 120,
    });
  }

  return NextResponse.json(event);
}

async function generateCratesForEvent(
  eventId: string,
  params: {
    eventType: string;
    audienceAge: string;
    crowdProfile: string;
    desiredVibe: string;
    setLength: number;
  }
) {
  try {
    const tracks = await db.track.findMany({
      where: { userId: DEFAULT_USER_ID, enriched: true },
      include: { profile: true },
      take: 300,
    });

    const availableTracks = tracks.map((t) => ({
      id: t.id,
      artist: t.artist,
      title: t.title,
      genre: t.genre || undefined,
      profile: t.profile
        ? {
            energyScore: t.profile.energyScore,
            peakTimeScore: t.profile.peakTimeScore,
            weddingScore: t.profile.weddingScore,
            warmupScore: t.profile.warmupScore,
            commercialityScore: t.profile.commercialityScore,
          }
        : undefined,
    }));

    const crateSpecs = await generateEventCrates({
      ...params,
      availableTracks,
    });

    for (const spec of crateSpecs) {
      const crate = await db.crate.create({
        data: {
          userId: DEFAULT_USER_ID,
          name: spec.name,
          crateType: spec.crateType,
          description: spec.description,
          isSystem: false,
          eventType: params.eventType,
        },
      });

      await db.eventCrate.create({
        data: { eventId, crateId: crate.id, order: spec.order },
      });

      if (spec.trackIds?.length) {
        await db.crateTrack.createMany({
          data: spec.trackIds.map((tid, i) => ({
            crateId: crate.id,
            trackId: tid,
            position: i + 1,
            addedBy: "ai",
          })),
          skipDuplicates: true,
        });
      }
    }

    await db.event.update({
      where: { id: eventId },
      data: { status: "ready" },
    });
  } catch (err) {
    console.error("Event crate generation error:", err);
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.event.delete({ where: { id, userId: DEFAULT_USER_ID } });
  return NextResponse.json({ ok: true });
}
