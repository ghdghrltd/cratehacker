"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Music2,
  FolderOpen,
  Calendar,
  Search,
  Zap,
  Upload,
  Settings,
  Disc3,
} from "lucide-react";

const NAV = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/library", icon: Music2, label: "Library" },
  { href: "/crates", icon: FolderOpen, label: "Crates" },
  { href: "/events", icon: Calendar, label: "Events" },
  { href: "/search", icon: Search, label: "Smart Search" },
  { href: "/recommend", icon: Zap, label: "Next Track" },
  { href: "/import", icon: Upload, label: "Import" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 bg-[#0d0d14] border-r border-[#1e1e2e] flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-[#1e1e2e]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center">
            <Disc3 className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">DJ Library</div>
            <div className="text-[10px] text-violet-400 uppercase tracking-widest">Intelligence</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150",
                active
                  ? "bg-violet-600/20 text-violet-300 font-medium"
                  : "text-[#8888a0] hover:text-[#e8e8f0] hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-4 h-4", active && "text-violet-400")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-[#1e1e2e]">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#8888a0] hover:text-[#e8e8f0] hover:bg-white/5 transition-all"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
        <div className="mt-3 px-3">
          <div className="text-[10px] text-[#4a4a6a] uppercase tracking-widest">Version 1.0</div>
        </div>
      </div>
    </aside>
  );
}
