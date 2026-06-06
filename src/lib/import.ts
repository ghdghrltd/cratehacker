import Papa from "papaparse";

export interface RawTrack {
  artist: string;
  title: string;
  genre?: string;
  bpm?: number;
  musicalKey?: string;
  year?: number;
  comments?: string;
  rating?: number;
  filePath?: string;
  duration?: number;
}

// Field name aliases for different export formats
const FIELD_ALIASES: Record<string, string[]> = {
  artist: ["artist", "artists", "artist name", "performer"],
  title: ["title", "name", "track", "track name", "song", "song name"],
  genre: ["genre", "genres", "style"],
  bpm: ["bpm", "tempo", "beats per minute"],
  musicalKey: ["key", "musical key", "camelot", "tonality"],
  year: ["year", "date", "release year", "release date"],
  comments: ["comments", "comment", "notes", "note", "label"],
  rating: ["rating", "stars", "score"],
  filePath: ["filepath", "file path", "location", "path", "filename"],
  duration: ["duration", "time", "length", "playtime"],
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().trim().replace(/[_\-\s]+/g, " ");
}

function mapHeader(header: string): string | null {
  const normalized = normalizeHeader(header);
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    if (aliases.some((a) => normalized === a || normalized.includes(a))) {
      return field;
    }
  }
  return null;
}

export function parseCSV(content: string): RawTrack[] {
  const result = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  if (!result.data || !Array.isArray(result.data)) return [];

  const headers = result.meta.fields || [];
  const fieldMap: Record<string, string> = {};

  for (const header of headers) {
    const mapped = mapHeader(header);
    if (mapped) fieldMap[header] = mapped;
  }

  const tracks: RawTrack[] = [];

  for (const row of result.data as Record<string, string>[]) {
    const mapped: Record<string, string> = {};
    for (const [origKey, mappedKey] of Object.entries(fieldMap)) {
      if (row[origKey] !== undefined && row[origKey] !== "") {
        mapped[mappedKey] = row[origKey];
      }
    }

    if (!mapped.artist || !mapped.title) continue;

    tracks.push({
      artist: mapped.artist.trim(),
      title: mapped.title.trim(),
      genre: mapped.genre?.trim(),
      bpm: mapped.bpm ? parseFloat(mapped.bpm) || undefined : undefined,
      musicalKey: mapped.musicalKey?.trim(),
      year: mapped.year ? parseInt(mapped.year) || undefined : undefined,
      comments: mapped.comments?.trim(),
      rating: mapped.rating ? parseInt(mapped.rating) || undefined : undefined,
      filePath: mapped.filePath?.trim(),
      duration: mapped.duration
        ? parseDuration(mapped.duration)
        : undefined,
    });
  }

  return tracks;
}

function parseDuration(val: string): number | undefined {
  // Handle MM:SS or HH:MM:SS formats
  const parts = val.split(":").map(Number);
  if (parts.some(isNaN)) return undefined;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parseFloat(val) || undefined;
}

export async function parseExcel(buffer: ArrayBuffer): Promise<RawTrack[]> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    raw: false,
  });

  if (!json.length) return [];

  const headers = Object.keys(json[0]);
  const fieldMap: Record<string, string> = {};
  for (const header of headers) {
    const mapped = mapHeader(String(header));
    if (mapped) fieldMap[header] = mapped;
  }

  const tracks: RawTrack[] = [];

  for (const row of json) {
    const mapped: Record<string, string> = {};
    for (const [origKey, mappedKey] of Object.entries(fieldMap)) {
      if (row[origKey] !== undefined && row[origKey] !== "") {
        mapped[mappedKey] = String(row[origKey]);
      }
    }

    if (!mapped.artist || !mapped.title) continue;

    tracks.push({
      artist: mapped.artist.trim(),
      title: mapped.title.trim(),
      genre: mapped.genre?.trim(),
      bpm: mapped.bpm ? parseFloat(mapped.bpm) || undefined : undefined,
      musicalKey: mapped.musicalKey?.trim(),
      year: mapped.year ? parseInt(mapped.year) || undefined : undefined,
      comments: mapped.comments?.trim(),
      rating: mapped.rating ? parseInt(mapped.rating) || undefined : undefined,
      filePath: mapped.filePath?.trim(),
    });
  }

  return tracks;
}

// Serato XML export parser
export function parseSerato(content: string): RawTrack[] {
  const tracks: RawTrack[] = [];

  try {
    const parser = new DOMParser();
    const xml = parser.parseFromString(content, "text/xml");
    const trackElements = xml.querySelectorAll("TRACK");

    for (const el of Array.from(trackElements)) {
      const artist = el.getAttribute("Artist") || "";
      const title = el.getAttribute("Name") || "";
      if (!artist || !title) continue;

      tracks.push({
        artist: artist.trim(),
        title: title.trim(),
        genre: el.getAttribute("Genre") || undefined,
        bpm: parseFloat(el.getAttribute("Bpm") || "") || undefined,
        musicalKey: el.getAttribute("Tonality") || undefined,
        year: parseInt(el.getAttribute("Year") || "") || undefined,
        comments: el.getAttribute("Comment") || undefined,
        rating: parseInt(el.getAttribute("Rating") || "") || undefined,
        filePath: el.getAttribute("Location") || undefined,
      });
    }
  } catch {
    // Not valid XML - try CSV fallback
    return parseCSV(content);
  }

  return tracks;
}

// Rekordbox XML export parser
export function parseRekordbox(content: string): RawTrack[] {
  const tracks: RawTrack[] = [];

  try {
    const parser = new DOMParser();
    const xml = parser.parseFromString(content, "text/xml");

    // Rekordbox uses COLLECTION > TRACK structure
    const trackElements = xml.querySelectorAll("COLLECTION TRACK");

    for (const el of Array.from(trackElements)) {
      const artist = el.getAttribute("Artist") || "";
      const title = el.getAttribute("Name") || "";
      if (!artist || !title) continue;

      const totalTime = parseInt(el.getAttribute("TotalTime") || "0");

      tracks.push({
        artist: artist.trim(),
        title: title.trim(),
        genre: el.getAttribute("Genre") || undefined,
        bpm: parseFloat(el.getAttribute("AverageBpm") || "") || undefined,
        musicalKey: el.getAttribute("Tonality") || undefined,
        year: parseInt(el.getAttribute("Year") || "") || undefined,
        comments: el.getAttribute("Comments") || undefined,
        rating: parseInt(el.getAttribute("Rating") || "") || undefined,
        filePath: decodeURIComponent(
          (el.getAttribute("Location") || "").replace("file://localhost", "")
        ) || undefined,
        duration: totalTime || undefined,
      });
    }
  } catch {
    return parseCSV(content);
  }

  return tracks;
}
