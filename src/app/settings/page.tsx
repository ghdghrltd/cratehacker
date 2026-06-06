"use client";

import { useState } from "react";
import { Settings, Database, Zap, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const [dbSetup, setDbSetup] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [dbError, setDbError] = useState("");

  const setupDatabase = async () => {
    setDbSetup("loading");
    try {
      const res = await fetch("/api/setup", { method: "POST" });
      if (!res.ok) throw new Error(await res.text());
      setDbSetup("success");
    } catch (err) {
      setDbError(String(err));
      setDbSetup("error");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-violet-400" />
          Settings
        </h1>
      </div>

      <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-medium text-white">
          <Database className="w-4 h-4 text-violet-400" />
          Database Setup
        </div>
        <p className="text-sm text-[#8888a0]">
          Initialize the database schema. Run this once when setting up the application,
          or after updating the schema.
        </p>
        <p className="text-xs text-yellow-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" />
          Requires DATABASE_URL environment variable to be set.
        </p>
        <button
          onClick={setupDatabase}
          disabled={dbSetup === "loading"}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg text-sm transition-colors"
        >
          {dbSetup === "loading" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Zap className="w-4 h-4" />
          )}
          Initialize Database
        </button>
        {dbSetup === "success" && (
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <CheckCircle className="w-4 h-4" />
            Database initialized successfully
          </div>
        )}
        {dbSetup === "error" && (
          <div className="text-red-400 text-sm">{dbError}</div>
        )}
      </div>

      <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5 space-y-3">
        <div className="font-medium text-white">Environment Variables</div>
        <div className="space-y-2 text-sm">
          {[
            { key: "DATABASE_URL", desc: "PostgreSQL connection string" },
            { key: "ANTHROPIC_API_KEY", desc: "Claude API key for AI features" },
          ].map(({ key, desc }) => (
            <div key={key} className="flex items-start gap-3 p-3 bg-[#0d0d14] rounded-lg">
              <code className="text-violet-300 font-mono text-xs">{key}</code>
              <span className="text-[#8888a0] text-xs">{desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5">
        <div className="font-medium text-white mb-3">About</div>
        <div className="text-sm text-[#8888a0] space-y-1">
          <p>DJ Library Intelligence v1.0</p>
          <p>Built for professional DJs with large music libraries</p>
          <p>Powered by Claude AI</p>
        </div>
      </div>
    </div>
  );
}
