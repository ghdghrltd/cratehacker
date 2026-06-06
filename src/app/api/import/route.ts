import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID, chunkArray } from "@/lib/utils";
import { parseCSV, parseSerato, parseRekordbox, parseExcel } from "@/lib/import";

// Ensure default user exists
async function ensureUser() {
  await db.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      email: "dj@cratehacker.app",
      name: "DJ",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    await ensureUser();

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const source = (formData.get("source") as string) || "csv";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Create import job
    const job = await db.importJob.create({
      data: {
        userId: DEFAULT_USER_ID,
        status: "processing",
        source,
        fileName: file.name,
      },
    });

    let rawTracks;

    if (source === "excel") {
      const buffer = await file.arrayBuffer();
      rawTracks = await parseExcel(buffer);
    } else {
      const text = await file.text();
      if (source === "serato") rawTracks = parseSerato(text);
      else if (source === "rekordbox") rawTracks = parseRekordbox(text);
      else rawTracks = parseCSV(text);
    }

    await db.importJob.update({
      where: { id: job.id },
      data: { totalTracks: rawTracks.length },
    });

    // Batch insert tracks
    const chunks = chunkArray(rawTracks, 100);
    let processed = 0;
    let failed = 0;

    for (const chunk of chunks) {
      try {
        await db.track.createMany({
          data: chunk.map((t) => ({
            userId: DEFAULT_USER_ID,
            artist: t.artist,
            title: t.title,
            genre: t.genre,
            bpm: t.bpm,
            musicalKey: t.musicalKey,
            year: t.year,
            comments: t.comments,
            rating: t.rating,
            filePath: t.filePath,
            duration: t.duration,
            importSource: source,
          })),
          skipDuplicates: true,
        });
        processed += chunk.length;
      } catch {
        failed += chunk.length;
      }

      await db.importJob.update({
        where: { id: job.id },
        data: { processedTracks: processed, failedTracks: failed },
      });
    }

    await db.importJob.update({
      where: { id: job.id },
      data: { status: "completed", processedTracks: processed, failedTracks: failed },
    });

    return NextResponse.json({
      jobId: job.id,
      total: rawTracks.length,
      imported: processed,
      failed,
    });
  } catch (err) {
    console.error("Import error:", err);
    return NextResponse.json(
      { error: "Import failed", detail: String(err) },
      { status: 500 }
    );
  }
}
