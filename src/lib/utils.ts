import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatBPM(bpm: number | null | undefined): string {
  if (!bpm) return "—";
  return bpm.toFixed(1);
}

export function scoreColor(score: number): string {
  if (score >= 8) return "text-green-400";
  if (score >= 6) return "text-yellow-400";
  if (score >= 4) return "text-orange-400";
  return "text-red-400";
}

export function scoreBar(score: number): string {
  if (score >= 8) return "bg-green-500";
  if (score >= 6) return "bg-yellow-500";
  if (score >= 4) return "bg-orange-500";
  return "bg-red-500";
}

export function truncate(str: string, len: number): string {
  return str.length > len ? str.slice(0, len) + "…" : str;
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export const DEFAULT_USER_ID = "default-user";

export const EVENT_TYPES = [
  { id: "afrobeats", label: "Afrobeats", color: "#F97316", emoji: "🌍" },
  { id: "amapiano", label: "Amapiano", color: "#A855F7", emoji: "🎹" },
  { id: "dancehall", label: "Dancehall", color: "#22C55E", emoji: "🇯🇲" },
  { id: "hiphop", label: "Hip Hop", color: "#3B82F6", emoji: "🎤" },
  { id: "rnb", label: "R&B", color: "#EC4899", emoji: "🎵" },
  { id: "house", label: "House", color: "#06B6D4", emoji: "🏠" },
  { id: "openformat", label: "Open Format", color: "#EAB308", emoji: "🎧" },
  { id: "wedding", label: "Wedding", color: "#F9A8D4", emoji: "💍" },
  { id: "boilerroom", label: "Boiler Room", color: "#6B7280", emoji: "🔥" },
  { id: "throwback", label: "Throwback", color: "#D97706", emoji: "⏮️" },
  { id: "custom", label: "Custom", color: "#8B5CF6", emoji: "✨" },
] as const;

export const CRATE_TYPES = [
  { id: "warmup", label: "Warmup", scoreKey: "warmupScore" },
  { id: "builder", label: "Builder", scoreKey: "builderScore" },
  { id: "peak", label: "Peak", scoreKey: "peakTimeScore" },
  { id: "closer", label: "Closer", scoreKey: "closerScore" },
  { id: "reset", label: "Reset", scoreKey: "resetScore" },
  { id: "commercial", label: "Commercial", scoreKey: "commercialityScore" },
  { id: "underground", label: "Underground", scoreKey: "undergroundScore" },
  { id: "singalong", label: "Singalongs", scoreKey: "singalongScore" },
  { id: "dancefloor", label: "Dancefloor", scoreKey: "dancefloorScore" },
  { id: "weapons", label: "Weapons", scoreKey: "energyScore" },
] as const;

export type EventTypeId = (typeof EVENT_TYPES)[number]["id"];
export type CrateTypeId = (typeof CRATE_TYPES)[number]["id"];
