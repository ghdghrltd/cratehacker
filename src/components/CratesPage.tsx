"use client";

import { useEffect, useState } from "react";
import {
  FolderOpen,
  Plus,
  Music2,
  Loader2,
  ChevronRight,
  Zap,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { cn, EVENT_TYPES, CRATE_TYPES } from "@/lib/utils";
import TrackCard from "./TrackCard";

interface Crate {
  id: string;
  name: string;
  description?: string | null;
  eventType?: string | null;
  crateType?: string | null;
  color?: string | null;
  isSmartCrate: boolean;
  isSystem: boolean;
  _count?: { crateTracks: number };
  crateTracks?: Array<{ track: { artist: string; title: string } }>;
}

interface Track {
  id: string;
  artist: string;
  title: string;
  genre?: string | null;
  bpm?: number | null;
  year?: number | null;
  playCount: number;
  profile?: {
    energyScore: number;
    familiarityScore: number;
    commercialityScore: number;
    dancefloorScore: number;
    singalongScore: number;
    peakTimeScore: number;
    warmupScore: number;
    weddingScore: number;
    vibe?: string | null;
    djTags?: string[];
    moods?: string[];
    aiSummary?: string | null;
    crowdReaction?: string | null;
  } | null;
}

export default function CratesPage() {
  const [crates, setCrates] = useState<Crate[]>([]);
  const [selectedCrate, setSelectedCrate] = useState<Crate | null>(null);
  const [crateTrackss, setCrateTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [tracksLoading, setTracksLoading] = useState(false);
  const [showNewCrate, setShowNewCrate] = useState(false);
  const [newCrateName, setNewCrateName] = useState("");
  const [newEventType, setNewEventType] = useState("");
  const [newCrateType, setNewCrateType] = useState("");
  const [populating, setPopulating] = useState(false);

  useEffect(() => {
    fetchCrates();
  }, []);

  const fetchCrates = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/crates");
      const data = await res.json();
      setCrates(data);
    } finally {
      setLoading(false);
    }
  };

  const selectCrate = async (crate: Crate) => {
    setSelectedCrate(crate);
    setTracksLoading(true);
    try {
      const res = await fetch(`/api/crates/tracks?crateId=${crate.id}`);
      const data = await res.json();
      setCrateTracks(data);
    } finally {
      setTracksLoading(false);
    }
  };

  const createCrate = async () => {
    if (!newCrateName.trim()) return;
    const res = await fetch("/api/crates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCrateName,
        eventType: newEventType || undefined,
        crateType: newCrateType || undefined,
      }),
    });
    const crate = await res.json();
    setCrates((prev) => [...prev, crate]);
    setShowNewCrate(false);
    setNewCrateName("");
    setNewEventType("");
    setNewCrateType("");
  };

  const populateCrate = async (crateId: string) => {
    setPopulating(true);
    try {
      await fetch("/api/crates/populate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crateId }),
      });
      if (selectedCrate?.id === crateId) {
        const res = await fetch(`/api/crates/tracks?crateId=${crateId}`);
        setCrateTracks(await res.json());
      }
      fetchCrates();
    } finally {
      setPopulating(false);
    }
  };

  const deleteCrate = async (crateId: string) => {
    await fetch(`/api/crates?id=${crateId}`, { method: "DELETE" });
    setCrates((prev) => prev.filter((c) => c.id !== crateId));
    if (selectedCrate?.id === crateId) {
      setSelectedCrate(null);
      setCrateTracks([]);
    }
  };

  const removeFromCrate = async (trackId: string) => {
    if (!selectedCrate) return;
    await fetch(`/api/crates/tracks?crateId=${selectedCrate.id}&trackId=${trackId}`, {
      method: "DELETE",
    });
    setCrateTracks((prev) => prev.filter((t) => t.id !== trackId));
    fetchCrates();
  };

  // Group crates by event type
  const grouped = crates.reduce<Record<string, Crate[]>>((acc, c) => {
    const key = c.eventType || "other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});

  const getEventTypeLabel = (id: string) =>
    EVENT_TYPES.find((e) => e.id === id)?.label || id;

  const getEventTypeEmoji = (id: string) =>
    EVENT_TYPES.find((e) => e.id === id)?.emoji || "📁";

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-72 border-r border-[#1e1e2e] flex flex-col bg-[#0d0d14]">
        <div className="p-4 border-b border-[#1e1e2e] flex items-center justify-between">
          <div>
            <h1 className="font-bold text-white">Crates</h1>
            <div className="text-xs text-[#8888a0]">{crates.length} crates</div>
          </div>
          <button
            onClick={() => setShowNewCrate(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#8888a0] hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showNewCrate && (
          <div className="p-4 border-b border-[#1e1e2e] bg-[#12121a] space-y-3">
            <input
              type="text"
              value={newCrateName}
              onChange={(e) => setNewCrateName(e.target.value)}
              placeholder="Crate name…"
              className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              onKeyDown={(e) => e.key === "Enter" && createCrate()}
            />
            <select
              value={newEventType}
              onChange={(e) => setNewEventType(e.target.value)}
              className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] focus:outline-none"
            >
              <option value="">No event type</option>
              {EVENT_TYPES.map((e) => (
                <option key={e.id} value={e.id}>{e.emoji} {e.label}</option>
              ))}
            </select>
            <select
              value={newCrateType}
              onChange={(e) => setNewCrateType(e.target.value)}
              className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] focus:outline-none"
            >
              <option value="">No crate type</option>
              {CRATE_TYPES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={createCrate}
                className="flex-1 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => setShowNewCrate(false)}
                className="flex-1 py-2 bg-[#1e1e2e] hover:bg-[#2e2e4e] text-[#8888a0] text-sm rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto py-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-[#8888a0]" />
            </div>
          ) : crates.length === 0 ? (
            <div className="p-6 text-center text-[#8888a0] text-sm">
              No crates yet. Create one or import tracks to auto-generate crates.
            </div>
          ) : (
            Object.entries(grouped).map(([eventType, groupCrates]) => (
              <div key={eventType} className="mb-2">
                <div className="px-4 py-1.5 text-[10px] text-[#8888a0] uppercase tracking-widest flex items-center gap-1">
                  <span>{getEventTypeEmoji(eventType)}</span>
                  <span>{getEventTypeLabel(eventType)}</span>
                </div>
                {groupCrates.map((crate) => (
                  <CrateRow
                    key={crate.id}
                    crate={crate}
                    selected={selectedCrate?.id === crate.id}
                    onSelect={selectCrate}
                    onDelete={deleteCrate}
                    onPopulate={populateCrate}
                    populating={populating}
                  />
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedCrate ? (
          <>
            <div className="border-b border-[#1e1e2e] px-6 py-4 flex items-center gap-3 flex-shrink-0">
              <div
                className="w-3 h-3 rounded-full"
                style={{ background: selectedCrate.color || "#6d28d9" }}
              />
              <div>
                <h2 className="font-bold text-white">{selectedCrate.name}</h2>
                {selectedCrate.description && (
                  <p className="text-xs text-[#8888a0]">{selectedCrate.description}</p>
                )}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-[#8888a0]">
                  {crateTrackss.length} tracks
                </span>
                {selectedCrate.isSmartCrate && (
                  <button
                    onClick={() => populateCrate(selectedCrate.id)}
                    disabled={populating}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-violet-600/20 hover:bg-violet-600/30 text-violet-400 rounded-lg transition-colors"
                  >
                    {populating ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                    Auto-populate
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-auto">
              {tracksLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
                </div>
              ) : crateTrackss.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <Music2 className="w-12 h-12 text-[#4a4a6a] mb-4" />
                  <div className="text-white font-medium mb-2">Empty crate</div>
                  <div className="text-sm text-[#8888a0] mb-4">
                    Auto-populate with AI or drag tracks from your library
                  </div>
                  {selectedCrate.isSmartCrate && (
                    <button
                      onClick={() => populateCrate(selectedCrate.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-colors"
                    >
                      <Zap className="w-4 h-4" />
                      Auto-populate
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  {crateTrackss.map((track) => (
                    <div key={track.id} className="group relative">
                      <TrackCard track={track} compact />
                      <button
                        onClick={() => removeFromCrate(track.id)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-600/20 text-[#8888a0] hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <FolderOpen className="w-12 h-12 text-[#4a4a6a] mb-4" />
            <div className="text-white font-medium mb-2">Select a crate</div>
            <div className="text-sm text-[#8888a0]">
              Choose a crate from the sidebar to view its tracks
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CrateRow({
  crate,
  selected,
  onSelect,
  onDelete,
  onPopulate,
  populating,
}: {
  crate: Crate;
  selected: boolean;
  onSelect: (c: Crate) => void;
  onDelete: (id: string) => void;
  onPopulate: (id: string) => void;
  populating: boolean;
}) {
  const getCrateTypeLabel = (id: string) =>
    CRATE_TYPES.find((c) => c.id === id)?.label || id;

  return (
    <div
      onClick={() => onSelect(crate)}
      className={cn(
        "group flex items-center gap-2 px-4 py-2 cursor-pointer transition-colors",
        selected ? "bg-violet-600/15 text-white" : "hover:bg-white/5 text-[#c0c0d0]"
      )}
    >
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: crate.color || "#6d28d9" }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{crate.name}</div>
        {crate.crateType && (
          <div className="text-[10px] text-[#8888a0]">{getCrateTypeLabel(crate.crateType)}</div>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {crate.isSmartCrate && (
          <button
            onClick={(e) => { e.stopPropagation(); onPopulate(crate.id); }}
            disabled={populating}
            className="p-1 rounded hover:bg-violet-600/20 text-[#8888a0] hover:text-violet-400"
            title="Auto-populate"
          >
            <Zap className="w-3 h-3" />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(crate.id); }}
          className="p-1 rounded hover:bg-red-600/20 text-[#8888a0] hover:text-red-400"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
      <span className="text-[10px] text-[#8888a0] group-hover:opacity-0 transition-opacity">
        {crate._count?.crateTracks || 0}
      </span>
    </div>
  );
}
