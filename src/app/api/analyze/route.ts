import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { DEFAULT_USER_ID, chunkArray } from "@/lib/utils";
import { analyzeTrackBatch } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const batchSize = Math.min(body.batchSize || 10, 20);
  const trackIds: string[] | undefined = body.trackIds;

  // Find tracks that don't have profiles yet
  const where: Record<string, unknown> = {
    userId: DEFAULT_USER_ID,
    profile: null,
  };
  if (trackIds?.length) {
    where.id = { in: trackIds };
  }

  const tracks = await db.track.findMany({
    where,
    take: 500,
    orderBy: { createdAt: "asc" },
  });

  if (!tracks.length) {
    return NextResponse.json({ message: "No tracks to analyze", processed: 0 });
  }

  // Create analysis job
  const job = await db.analysisJob.create({
    data: {
      userId: DEFAULT_USER_ID,
      status: "processing",
      totalTracks: tracks.length,
    },
  });

  // Process in background - return job ID immediately
  processInBackground(tracks, job.id, batchSize);

  return NextResponse.json({
    jobId: job.id,
    totalToProcess: tracks.length,
    message: `Analyzing ${tracks.length} tracks in background`,
  });
}

async function processInBackground(
  tracks: Array<{
    id: string;
    artist: string;
    title: string;
    genre: string | null;
    bpm: number | null;
    year: number | null;
    comments: string | null;
  }>,
  jobId: string,
  batchSize: number
) {
  const chunks = chunkArray(tracks, batchSize);
  let processed = 0;

  for (const chunk of chunks) {
    try {
      const inputs = chunk.map((t) => ({
        artist: t.artist,
        title: t.title,
        genre: t.genre || undefined,
        bpm: t.bpm || undefined,
        year: t.year || undefined,
        comments: t.comments || undefined,
      }));

      const profiles = await analyzeTrackBatch(inputs);

      for (let i = 0; i < chunk.length; i++) {
        const track = chunk[i];
        const profile = profiles[i];
        if (!profile) continue;

        await db.trackProfile.upsert({
          where: { trackId: track.id },
          create: {
            trackId: track.id,
            ...profile,
            lastAnalyzedAt: new Date(),
          },
          update: {
            ...profile,
            lastAnalyzedAt: new Date(),
          },
        });

        await db.track.update({
          where: { id: track.id },
          data: { enriched: true, enrichedAt: new Date() },
        });

        // Auto-assign tags
        if (profile.djTags?.length) {
          for (const tagName of profile.djTags) {
            const tag = await db.tag.upsert({
              where: { name: tagName.toLowerCase() },
              create: { name: tagName.toLowerCase() },
              update: {},
            });
            await db.trackTag.upsert({
              where: { trackId_tagId: { trackId: track.id, tagId: tag.id } },
              create: { trackId: track.id, tagId: tag.id, source: "ai" },
              update: {},
            });
          }
        }
      }

      processed += chunk.length;
      await db.analysisJob.update({
        where: { id: jobId },
        data: { processedTracks: processed },
      });

      // Small delay between batches to avoid rate limits
      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.error("Batch analysis error:", err);
    }
  }

  await db.analysisJob.update({
    where: { id: jobId },
    data: { status: "completed", processedTracks: processed },
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get("jobId");

  if (jobId) {
    const job = await db.analysisJob.findUnique({ where: { id: jobId } });
    return NextResponse.json(job);
  }

  const [total, analyzed] = await Promise.all([
    db.track.count({ where: { userId: DEFAULT_USER_ID } }),
    db.track.count({ where: { userId: DEFAULT_USER_ID, enriched: true } }),
  ]);

  return NextResponse.json({ total, analyzed, pending: total - analyzed });
}
