import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface TrackAnalysisInput {
  artist: string;
  title: string;
  genre?: string;
  bpm?: number;
  year?: number;
  comments?: string;
}

export interface TrackIntelligenceProfile {
  energyScore: number;
  familiarityScore: number;
  commercialityScore: number;
  dancefloorScore: number;
  singalongScore: number;
  femaleAppealScore: number;
  maleAppealScore: number;
  weddingScore: number;
  clubScore: number;
  loungeScore: number;
  festivalScore: number;
  peakTimeScore: number;
  warmupScore: number;
  builderScore: number;
  closerScore: number;
  resetScore: number;
  undergroundScore: number;
  crossGenreScore: number;
  afrobeatsScore: number;
  amapianScore: number;
  dancehallScore: number;
  hipHopScore: number;
  rnbScore: number;
  houseScore: number;
  openFormatScore: number;
  vibe: string;
  moods: string[];
  djTags: string[];
  crowdReaction: string;
  transitionNotes: string;
  aiSummary: string;
  profileConfidence: number;
}

export async function analyzeTrackBatch(
  tracks: TrackAnalysisInput[]
): Promise<TrackIntelligenceProfile[]> {
  const trackList = tracks
    .map(
      (t, i) =>
        `${i + 1}. "${t.title}" by ${t.artist}${t.genre ? ` [${t.genre}]` : ""}${t.bpm ? ` ${t.bpm}BPM` : ""}${t.year ? ` (${t.year})` : ""}${t.comments ? ` - Notes: ${t.comments}` : ""}`
    )
    .join("\n");

  const prompt = `You are a professional DJ intelligence system. Analyze these tracks from a working DJ's perspective.

For each track, provide DJ intelligence scores (1-10) and metadata. Think like an experienced multi-format DJ who plays weddings, clubs, afrobeats events, hip hop nights, R&B parties, and open format sets.

Tracks to analyze:
${trackList}

Return a JSON array with exactly ${tracks.length} objects. Each object must have ALL these fields:

{
  "energyScore": <1-10, overall energy level>,
  "familiarityScore": <1-10, how well-known to a general crowd>,
  "commercialityScore": <1-10, mainstream vs underground>,
  "dancefloorScore": <1-10, dancefloor impact>,
  "singalongScore": <1-10, crowd singalong potential>,
  "femaleAppealScore": <1-10, appeal to female audience>,
  "maleAppealScore": <1-10, appeal to male audience>,
  "weddingScore": <1-10, suitability for weddings>,
  "clubScore": <1-10, club suitability>,
  "loungeScore": <1-10, lounge/cocktail hour suitability>,
  "festivalScore": <1-10, festival suitability>,
  "peakTimeScore": <1-10, peak time suitability>,
  "warmupScore": <1-10, warmup set suitability>,
  "builderScore": <1-10, energy building potential>,
  "closerScore": <1-10, closing track suitability>,
  "resetScore": <1-10, good for resetting energy>,
  "undergroundScore": <1-10, underground credibility>,
  "crossGenreScore": <1-10, works across multiple genres>,
  "afrobeatsScore": <1-10, fit for afrobeats sets>,
  "amapianScore": <1-10, fit for amapiano sets>,
  "dancehallScore": <1-10, fit for dancehall sets>,
  "hipHopScore": <1-10, fit for hip hop sets>,
  "rnbScore": <1-10, fit for R&B sets>,
  "houseScore": <1-10, fit for house sets>,
  "openFormatScore": <1-10, versatility for open format>,
  "vibe": <one short vibe phrase, e.g. "late night energy banger">,
  "moods": <array of 2-4 mood tags, e.g. ["euphoric", "nostalgic"]>,
  "djTags": <array of 3-6 DJ-relevant tags, e.g. ["anthem", "peaktime", "crossover"]>,
  "crowdReaction": <predicted crowd reaction, 1-2 sentences>,
  "transitionNotes": <brief mixing notes, 1 sentence>,
  "aiSummary": <2-3 sentence DJ intelligence summary>,
  "profileConfidence": <0.0-1.0, confidence in this analysis>
}

Return ONLY the JSON array, no other text.`;

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4000,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON array found");
    const results = JSON.parse(jsonMatch[0]);
    return results as TrackIntelligenceProfile[];
  } catch {
    // Return default profiles if parsing fails
    return tracks.map(() => defaultProfile());
  }
}

export function defaultProfile(): TrackIntelligenceProfile {
  return {
    energyScore: 5,
    familiarityScore: 5,
    commercialityScore: 5,
    dancefloorScore: 5,
    singalongScore: 5,
    femaleAppealScore: 5,
    maleAppealScore: 5,
    weddingScore: 5,
    clubScore: 5,
    loungeScore: 5,
    festivalScore: 5,
    peakTimeScore: 5,
    warmupScore: 5,
    builderScore: 5,
    closerScore: 5,
    resetScore: 5,
    undergroundScore: 5,
    crossGenreScore: 5,
    afrobeatsScore: 0,
    amapianScore: 0,
    dancehallScore: 0,
    hipHopScore: 0,
    rnbScore: 0,
    houseScore: 0,
    openFormatScore: 5,
    vibe: "unknown",
    moods: [],
    djTags: [],
    crowdReaction: "Unknown crowd reaction",
    transitionNotes: "Standard mixing",
    aiSummary: "Analysis pending",
    profileConfidence: 0,
  };
}

export interface RecommendationInput {
  currentTrack: {
    artist: string;
    title: string;
    genre?: string;
    bpm?: number;
    profile?: Partial<TrackIntelligenceProfile>;
  };
  currentEnergy: number;
  eventType: string;
  direction: string;
  candidateTracks: Array<{
    id: string;
    artist: string;
    title: string;
    genre?: string;
    bpm?: number;
    profile?: Partial<TrackIntelligenceProfile>;
  }>;
}

export interface TrackRecommendation {
  trackId: string;
  score: number;
  reasoning: string;
}

export async function getNextTrackRecommendations(
  input: RecommendationInput
): Promise<TrackRecommendation[]> {
  const candidateList = input.candidateTracks
    .slice(0, 50)
    .map(
      (t, i) =>
        `${i + 1}. [ID:${t.id}] "${t.title}" by ${t.artist}${t.genre ? ` [${t.genre}]` : ""}${t.bpm ? ` ${t.bpm}BPM` : ""}${
          t.profile
            ? ` Energy:${t.profile.energyScore?.toFixed(0)} Peak:${t.profile.peakTimeScore?.toFixed(0)} Familiar:${t.profile.familiarityScore?.toFixed(0)}`
            : ""
        }`
    )
    .join("\n");

  const prompt = `You are an expert DJ assistant helping choose the next track.

Current track: "${input.currentTrack.title}" by ${input.currentTrack.artist}${input.currentTrack.genre ? ` [${input.currentTrack.genre}]` : ""}${input.currentTrack.bpm ? ` ${input.currentTrack.bpm}BPM` : ""}
Current energy level: ${input.currentEnergy}/10
Event type: ${input.eventType}
Desired direction: ${input.direction}

Choose the best 5 next tracks from these candidates:
${candidateList}

Return a JSON array of 5 objects ranked best to worst:
[
  {
    "trackId": "<exact ID from the [ID:xxx] tag>",
    "score": <0.0-1.0 recommendation score>,
    "reasoning": "<1-2 sentence DJ explanation of why this track works here>"
  }
]

Think like a professional DJ. Consider energy flow, BPM compatibility, genre transition logic, crowd psychology, and the desired direction. Return ONLY the JSON array.`;

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON");
    return JSON.parse(jsonMatch[0]) as TrackRecommendation[];
  } catch {
    return [];
  }
}

export async function naturalLanguageSearch(
  query: string,
  tracks: Array<{
    id: string;
    artist: string;
    title: string;
    genre?: string;
    profile?: Partial<TrackIntelligenceProfile>;
  }>
): Promise<Array<{ trackId: string; relevance: number; reason: string }>> {
  const trackSample = tracks.slice(0, 100);
  const trackList = trackSample
    .map(
      (t, i) =>
        `${i + 1}. [ID:${t.id}] "${t.title}" by ${t.artist}${t.genre ? ` [${t.genre}]` : ""}${
          t.profile
            ? ` E:${t.profile.energyScore?.toFixed(0)} P:${t.profile.peakTimeScore?.toFixed(0)} S:${t.profile.singalongScore?.toFixed(0)} F:${t.profile.familiarityScore?.toFixed(0)}`
            : ""
        }`
    )
    .join("\n");

  const prompt = `You are a DJ assistant. Find tracks matching this natural language search query from a DJ's perspective.

Search query: "${query}"

Available tracks:
${trackList}

Return a JSON array of matching tracks sorted by relevance:
[{"trackId": "<ID>", "relevance": <0.0-1.0>, "reason": "<brief reason>"}]

Only include tracks with relevance > 0.3. Return up to 20 results. Return ONLY the JSON array.`;

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]);
  } catch {
    return [];
  }
}

export async function generateEventCrates(input: {
  eventType: string;
  audienceAge: string;
  crowdProfile: string;
  desiredVibe: string;
  setLength: number;
  availableTracks: Array<{
    id: string;
    artist: string;
    title: string;
    genre?: string;
    profile?: Partial<TrackIntelligenceProfile>;
  }>;
}): Promise<
  Array<{
    name: string;
    crateType: string;
    description: string;
    trackIds: string[];
    order: number;
  }>
> {
  const trackList = input.availableTracks
    .slice(0, 200)
    .map(
      (t) =>
        `[ID:${t.id}] "${t.title}" by ${t.artist}${t.genre ? ` [${t.genre}]` : ""}${
          t.profile
            ? ` E:${t.profile.energyScore?.toFixed(0)} Peak:${t.profile.peakTimeScore?.toFixed(0)} W:${t.profile.weddingScore?.toFixed(0)}`
            : ""
        }`
    )
    .join("\n");

  const prompt = `You are an expert DJ event planner. Build a complete crate structure for this event.

Event: ${input.eventType}
Audience age: ${input.audienceAge}
Crowd profile: ${input.crowdProfile}
Desired vibe: ${input.desiredVibe}
Set length: ${input.setLength} minutes

Available tracks:
${trackList}

Create a logical crate structure for this event. Return a JSON array of crates:
[
  {
    "name": "<crate name>",
    "crateType": "<warmup|builder|peak|closer|reset|commercial|underground|singalong>",
    "description": "<1 sentence description>",
    "trackIds": ["<id1>", "<id2>", ...],
    "order": <1, 2, 3... for set order>
  }
]

Create 4-8 crates appropriate for the event type and set length. Each crate should have 8-20 tracks. Choose tracks that genuinely fit each crate's purpose. Return ONLY the JSON array.`;

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]);
  } catch {
    return [];
  }
}
