"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Plus,
  Loader2,
  Zap,
  Clock,
  MapPin,
  Users,
  Music2,
  CheckCircle,
  FolderOpen,
  Trash2,
} from "lucide-react";
import { EVENT_TYPES } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface EventCrate {
  crate: {
    id: string;
    name: string;
    crateType?: string | null;
    _count: { crateTracks: number };
  };
}

interface Event {
  id: string;
  name: string;
  eventType: string;
  venue?: string | null;
  location?: string | null;
  date?: string | null;
  setLength?: number | null;
  audienceAge?: string | null;
  crowdProfile?: string | null;
  desiredVibe?: string | null;
  status: string;
  crates: EventCrate[];
  _count: { crates: number };
}

const STATUS_COLORS: Record<string, string> = {
  preparing: "text-yellow-400 bg-yellow-400/10",
  ready: "text-green-400 bg-green-400/10",
  completed: "text-[#8888a0] bg-[#1e1e2e]",
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    eventType: "openformat",
    venue: "",
    location: "",
    date: "",
    setLength: "120",
    audienceAge: "25-35",
    crowdProfile: "",
    desiredVibe: "",
    notes: "",
    generateCrates: true,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/events");
      setEvents(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async () => {
    if (!form.name || !form.eventType) return;
    setCreating(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          setLength: parseInt(form.setLength),
        }),
      });
      const event = await res.json();
      setEvents((prev) => [event, ...prev]);
      setShowNew(false);
      setForm({
        name: "",
        eventType: "openformat",
        venue: "",
        location: "",
        date: "",
        setLength: "120",
        audienceAge: "25-35",
        crowdProfile: "",
        desiredVibe: "",
        notes: "",
        generateCrates: true,
      });
    } finally {
      setCreating(false);
    }
  };

  const deleteEvent = async (id: string) => {
    await fetch(`/api/events?id=${id}`, { method: "DELETE" });
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Events</h1>
          <p className="text-[#8888a0] mt-1">
            Plan your events and let AI build the perfect crate structure
          </p>
        </div>
        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Event
        </button>
      </div>

      {/* New Event Form */}
      {showNew && (
        <div className="bg-[#12121a] border border-violet-600/30 rounded-xl p-6 space-y-4">
          <h2 className="font-bold text-white">Create Event</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Event Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Friday Night Afrobeats"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Event Type *</label>
              <select
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-[#e8e8f0] focus:outline-none"
              >
                {EVENT_TYPES.map((e) => (
                  <option key={e.id} value={e.id}>{e.emoji} {e.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Venue</label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Club XYZ"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="London"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Set Length (minutes)</label>
              <input
                type="number"
                value={form.setLength}
                onChange={(e) => setForm({ ...form, setLength: e.target.value })}
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Audience Age Range</label>
              <input
                type="text"
                value={form.audienceAge}
                onChange={(e) => setForm({ ...form, audienceAge: e.target.value })}
                placeholder="25-35"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-[#8888a0] mb-1 block">Crowd Profile</label>
              <input
                type="text"
                value={form.crowdProfile}
                onChange={(e) => setForm({ ...form, crowdProfile: e.target.value })}
                placeholder="Young professionals, music fans"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-[#8888a0] mb-1 block">Desired Vibe</label>
              <input
                type="text"
                value={form.desiredVibe}
                onChange={(e) => setForm({ ...form, desiredVibe: e.target.value })}
                placeholder="High energy, euphoric, mix of commercial and underground"
                className="w-full bg-[#0d0d14] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-600"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.generateCrates}
              onChange={(e) => setForm({ ...form, generateCrates: e.target.checked })}
              className="rounded"
            />
            <div>
              <div className="text-sm text-white">AI Generate Crates</div>
              <div className="text-xs text-[#8888a0]">
                Automatically build crate structure using your library and AI
              </div>
            </div>
          </label>

          <div className="flex gap-3">
            <button
              onClick={createEvent}
              disabled={creating || !form.name}
              className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {creating ? "Creating…" : "Create Event"}
            </button>
            <button
              onClick={() => setShowNew(false)}
              className="px-5 py-2.5 bg-[#1e1e2e] hover:bg-[#2e2e4e] text-[#8888a0] rounded-xl text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Events List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Calendar className="w-12 h-12 text-[#4a4a6a] mb-4" />
          <div className="text-white font-medium mb-2">No events yet</div>
          <div className="text-sm text-[#8888a0]">
            Create your first event and let AI prepare your crates
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const et = EVENT_TYPES.find((e) => e.id === event.eventType);
            return (
              <div key={event.id} className="bg-[#12121a] border border-[#1e1e2e] rounded-xl overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: et?.color + "20" }}
                      >
                        {et?.emoji}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{event.name}</h3>
                        <div className="text-sm text-[#8888a0]">{et?.label}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs px-2 py-1 rounded-full font-medium", STATUS_COLORS[event.status] || "text-[#8888a0]")}>
                        {event.status === "ready" ? "✓ Ready" : event.status}
                      </span>
                      <button
                        onClick={() => deleteEvent(event.id)}
                        className="p-1.5 rounded hover:bg-red-600/20 text-[#8888a0] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-[#8888a0] mb-4">
                    {event.venue && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {event.venue}
                      </div>
                    )}
                    {event.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 opacity-0" />
                        {event.location}
                      </div>
                    )}
                    {event.date && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(event.date).toLocaleDateString()}
                      </div>
                    )}
                    {event.setLength && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {event.setLength} min set
                      </div>
                    )}
                    {event.audienceAge && (
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        Age {event.audienceAge}
                      </div>
                    )}
                  </div>

                  {event.desiredVibe && (
                    <div className="text-xs text-violet-300 italic mb-3">&ldquo;{event.desiredVibe}&rdquo;</div>
                  )}

                  {event.crates.length > 0 && (
                    <div>
                      <div className="text-xs text-[#8888a0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FolderOpen className="w-3 h-3" />
                        Crates ({event._count.crates})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {event.crates.slice(0, 6).map((ec) => (
                          <div
                            key={ec.crate.id}
                            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[#1e1e2e] rounded-lg"
                          >
                            <Music2 className="w-3 h-3 text-violet-400" />
                            <span className="text-[#c0c0d0]">{ec.crate.name}</span>
                            <span className="text-[#6a6a8a]">
                              ({ec.crate._count.crateTracks})
                            </span>
                          </div>
                        ))}
                        {event.crates.length > 6 && (
                          <div className="text-xs px-3 py-1.5 text-[#8888a0]">
                            +{event.crates.length - 6} more
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {event.status === "preparing" && event.crates.length === 0 && (
                    <div className="flex items-center gap-2 text-sm text-yellow-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      AI is building your crate structure…
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
