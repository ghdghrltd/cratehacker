"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";

export default function TopBar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) {
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <header className="h-14 border-b border-[#1e1e2e] bg-[#0d0d14] flex items-center px-6 gap-4 flex-shrink-0">
      <form onSubmit={handleSearch} className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8888a0]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Try "peak time afrobeats" or "wedding singalong"…'
            className="w-full bg-[#12121a] border border-[#1e1e2e] rounded-lg pl-9 pr-4 py-2 text-sm text-[#e8e8f0] placeholder-[#4a4a6a] focus:outline-none focus:border-violet-600 transition-colors"
          />
        </div>
      </form>
      <div className="flex items-center gap-2 text-[#8888a0] text-xs">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span>AI Ready</span>
      </div>
    </header>
  );
}
