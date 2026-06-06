-- DJ Library Intelligence - Initial Schema
-- Run this SQL against your PostgreSQL database to set up the schema

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

CREATE TABLE IF NOT EXISTS "UserSettings" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "defaultUserId" TEXT,
  "preferences" JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "UserSettings_userId_key" ON "UserSettings"("userId");

CREATE TABLE IF NOT EXISTS "Track" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "artist" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "genre" TEXT,
  "bpm" DOUBLE PRECISION,
  "musicalKey" TEXT,
  "year" INTEGER,
  "comments" TEXT,
  "rating" INTEGER,
  "filePath" TEXT,
  "duration" INTEGER,
  "importSource" TEXT,
  "externalId" TEXT,
  "enriched" BOOLEAN NOT NULL DEFAULT false,
  "enrichedAt" TIMESTAMP(3),
  "enrichmentData" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastPlayedAt" TIMESTAMP(3),
  "playCount" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "Track_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Track_userId_idx" ON "Track"("userId");
CREATE INDEX IF NOT EXISTS "Track_userId_genre_idx" ON "Track"("userId", "genre");
CREATE INDEX IF NOT EXISTS "Track_userId_bpm_idx" ON "Track"("userId", "bpm");
CREATE INDEX IF NOT EXISTS "Track_artist_title_idx" ON "Track"("artist", "title");

CREATE TABLE IF NOT EXISTS "TrackProfile" (
  "id" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "energyScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "familiarityScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "commercialityScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "dancefloorScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "singalongScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "femaleAppealScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "maleAppealScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "weddingScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "clubScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "loungeScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "festivalScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "peakTimeScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "warmupScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "builderScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "closerScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "resetScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "undergroundScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "crossGenreScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "afrobeatsScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "amapianScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "dancehallScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "hipHopScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "rnbScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "houseScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "openFormatScore" DOUBLE PRECISION NOT NULL DEFAULT 5,
  "vibe" TEXT,
  "moods" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "djTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "crowdReaction" TEXT,
  "transitionNotes" TEXT,
  "aiSummary" TEXT,
  "profileConfidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "lastAnalyzedAt" TIMESTAMP(3),
  "userAdjusted" BOOLEAN NOT NULL DEFAULT false,
  "userAdjustments" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TrackProfile_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "TrackProfile_trackId_key" ON "TrackProfile"("trackId");

CREATE TABLE IF NOT EXISTS "Tag" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "color" TEXT,
  CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "Tag_name_key" ON "Tag"("name");

CREATE TABLE IF NOT EXISTS "TrackTag" (
  "id" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "tagId" TEXT NOT NULL,
  "source" TEXT NOT NULL DEFAULT 'ai',
  CONSTRAINT "TrackTag_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "TrackTag_trackId_tagId_key" ON "TrackTag"("trackId", "tagId");

CREATE TABLE IF NOT EXISTS "Crate" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "eventType" TEXT,
  "crateType" TEXT,
  "color" TEXT,
  "icon" TEXT,
  "isSmartCrate" BOOLEAN NOT NULL DEFAULT true,
  "filterRules" JSONB,
  "isSystem" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Crate_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Crate_userId_idx" ON "Crate"("userId");
CREATE INDEX IF NOT EXISTS "Crate_userId_eventType_idx" ON "Crate"("userId", "eventType");

CREATE TABLE IF NOT EXISTS "CrateTrack" (
  "id" TEXT NOT NULL,
  "crateId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "position" INTEGER,
  "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "addedBy" TEXT NOT NULL DEFAULT 'ai',
  CONSTRAINT "CrateTrack_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "CrateTrack_crateId_trackId_key" ON "CrateTrack"("crateId", "trackId");
CREATE INDEX IF NOT EXISTS "CrateTrack_crateId_idx" ON "CrateTrack"("crateId");
CREATE INDEX IF NOT EXISTS "CrateTrack_trackId_idx" ON "CrateTrack"("trackId");

CREATE TABLE IF NOT EXISTS "Event" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "venue" TEXT,
  "location" TEXT,
  "date" TIMESTAMP(3),
  "setLength" INTEGER,
  "audienceAge" TEXT,
  "crowdProfile" TEXT,
  "desiredVibe" TEXT,
  "notes" TEXT,
  "status" TEXT NOT NULL DEFAULT 'preparing',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Event_userId_idx" ON "Event"("userId");

CREATE TABLE IF NOT EXISTS "EventCrate" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "crateId" TEXT NOT NULL,
  "order" INTEGER,
  CONSTRAINT "EventCrate_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "EventCrate_eventId_crateId_key" ON "EventCrate"("eventId", "crateId");

CREATE TABLE IF NOT EXISTS "Recommendation" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "sourceTrackId" TEXT,
  "recommendedTrackId" TEXT NOT NULL,
  "eventId" TEXT,
  "score" DOUBLE PRECISION NOT NULL,
  "reasoning" TEXT NOT NULL,
  "direction" TEXT,
  "context" JSONB,
  "accepted" BOOLEAN,
  "feedback" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Recommendation_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Recommendation_userId_idx" ON "Recommendation"("userId");
CREATE INDEX IF NOT EXISTS "Recommendation_sourceTrackId_idx" ON "Recommendation"("sourceTrackId");

CREATE TABLE IF NOT EXISTS "FeedbackLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "trackId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "context" JSONB,
  "eventType" TEXT,
  "crateType" TEXT,
  "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FeedbackLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "FeedbackLog_userId_trackId_idx" ON "FeedbackLog"("userId", "trackId");
CREATE INDEX IF NOT EXISTS "FeedbackLog_userId_eventType_idx" ON "FeedbackLog"("userId", "eventType");

CREATE TABLE IF NOT EXISTS "SearchHistory" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "query" TEXT NOT NULL,
  "resultCount" INTEGER NOT NULL,
  "selectedTrackId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SearchHistory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "SearchHistory_userId_idx" ON "SearchHistory"("userId");

CREATE TABLE IF NOT EXISTS "ImportJob" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "source" TEXT NOT NULL,
  "fileName" TEXT,
  "totalTracks" INTEGER NOT NULL DEFAULT 0,
  "processedTracks" INTEGER NOT NULL DEFAULT 0,
  "failedTracks" INTEGER NOT NULL DEFAULT 0,
  "errors" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ImportJob_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "AnalysisJob" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "totalTracks" INTEGER NOT NULL DEFAULT 0,
  "processedTracks" INTEGER NOT NULL DEFAULT 0,
  "errors" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AnalysisJob_pkey" PRIMARY KEY ("id")
);

-- Foreign Keys
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Track" ADD CONSTRAINT "Track_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TrackProfile" ADD CONSTRAINT "TrackProfile_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TrackTag" ADD CONSTRAINT "TrackTag_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TrackTag" ADD CONSTRAINT "TrackTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Crate" ADD CONSTRAINT "Crate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CrateTrack" ADD CONSTRAINT "CrateTrack_crateId_fkey" FOREIGN KEY ("crateId") REFERENCES "Crate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CrateTrack" ADD CONSTRAINT "CrateTrack_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Event" ADD CONSTRAINT "Event_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EventCrate" ADD CONSTRAINT "EventCrate_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EventCrate" ADD CONSTRAINT "EventCrate_crateId_fkey" FOREIGN KEY ("crateId") REFERENCES "Crate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_sourceTrackId_fkey" FOREIGN KEY ("sourceTrackId") REFERENCES "Track"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_recommendedTrackId_fkey" FOREIGN KEY ("recommendedTrackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Recommendation" ADD CONSTRAINT "Recommendation_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "FeedbackLog" ADD CONSTRAINT "FeedbackLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FeedbackLog" ADD CONSTRAINT "FeedbackLog_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SearchHistory" ADD CONSTRAINT "SearchHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
