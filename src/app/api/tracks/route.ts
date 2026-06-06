import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200);
  const skip = (page - 1) * limit;
  const genre = searchParams.get("genre");
  const q = searchParams.get("q");
  const crateId = searchParams.get("crateId");
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") || "desc";

  const where: Record<string, unknown> = { userId: DEFAULT_USER_ID };

  if (genre) where.genre = genre;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { artist: { contains: q, mode: "insensitive" } },
      { genre: { contains: q, mode: "insensitive" } },
    ];
  }
  if (crateId) {
    where.crateTracks = { some: { crateId } };
  }

  const validSortFields: Record<string, string> = {
    createdAt: "createdAt",
    artist: "artist",
    title: "title",
    bpm: "bpm",
    year: "year",
    playCount: "playCount",
  };

  const orderField = validSortFields[sortBy] || "createdAt";

  const [tracks, total] = await Promise.all([
    db.track.findMany({
      where,
      include: { profile: true, tags: { include: { tag: true } } },
      orderBy: { [orderField]: order as "asc" | "desc" },
      skip,
      take: limit,
    }),
    db.track.count({ where }),
  ]);

  return NextResponse.json({ tracks, total, page, limit });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.track.delete({ where: { id, userId: DEFAULT_USER_ID } });
  return NextResponse.json({ ok: true });
}
