import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID, EVENT_TYPES, CRATE_TYPES } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const eventType = searchParams.get("eventType");
  const includeTrackCount = searchParams.get("includeTrackCount") !== "false";

  const where: Record<string, unknown> = { userId: DEFAULT_USER_ID };
  if (eventType) where.eventType = eventType;

  const crates = await db.crate.findMany({
    where,
    include: {
      _count: includeTrackCount ? { select: { crateTracks: true } } : undefined,
      crateTracks: includeTrackCount
        ? {
            take: 3,
            include: { track: { select: { artist: true, title: true } } },
          }
        : false,
    },
    orderBy: [{ eventType: "asc" }, { crateType: "asc" }, { name: "asc" }],
  });

  return NextResponse.json(crates);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, description, eventType, crateType, color, filterRules } = body;

  if (!name) {
    return NextResponse.json({ error: "Name required" }, { status: 400 });
  }

  const crate = await db.crate.create({
    data: {
      userId: DEFAULT_USER_ID,
      name,
      description,
      eventType,
      crateType,
      color,
      filterRules,
      isSmartCrate: !!filterRules,
      isSystem: false,
    },
  });

  return NextResponse.json(crate);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const crate = await db.crate.update({
    where: { id, userId: DEFAULT_USER_ID },
    data,
  });

  return NextResponse.json(crate);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.crate.delete({ where: { id, userId: DEFAULT_USER_ID } });
  return NextResponse.json({ ok: true });
}

// Auto-generate smart crates based on track profiles
export async function generateSmartCrates(userId: string) {
  const existingCrates = await db.crate.count({ where: { userId, isSystem: true } });
  if (existingCrates > 0) return; // Already generated

  const crateDefinitions = [];

  for (const eventType of EVENT_TYPES.slice(0, 8)) {
    for (const crateType of CRATE_TYPES.slice(0, 5)) {
      crateDefinitions.push({
        userId,
        name: `${eventType.label} - ${crateType.label}`,
        eventType: eventType.id,
        crateType: crateType.id,
        color: eventType.color,
        isSystem: true,
        isSmartCrate: true,
        filterRules: JSON.stringify({
          eventType: eventType.id,
          crateType: crateType.id,
          minScore: 6,
        }),
      });
    }
  }

  await db.crate.createMany({ data: crateDefinitions, skipDuplicates: true });
}
