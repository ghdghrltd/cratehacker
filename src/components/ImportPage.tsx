"use client";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  FileText,
  Music2,
  CheckCircle,
  XCircle,
  Loader2,
  Info,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ImportSource = "csv" | "excel" | "serato" | "rekordbox";

interface ImportResult {
  total: number;
  imported: number;
  failed: number;
  jobId: string;
}

const SOURCES: { id: ImportSource; label: string; ext: string; description: string }[] = [
  {
    id: "csv",
    label: "CSV File",
    ext: ".csv",
    description: "Generic CSV with columns: Artist, Title, Genre, BPM, Key, Year",
  },
  {
    id: "excel",
    label: "Excel File",
    ext: ".xlsx, .xls",
    description: "Excel spreadsheet with track information",
  },
  {
    id: "serato",
    label: "Serato Export",
    ext: ".xml, .csv",
    description: "Exported from Serato DJ Pro via File > Export > Crates/Library",
  },
  {
    id: "rekordbox",
    label: "Rekordbox XML",
    ext: ".xml",
    description: "Exported from Rekordbox via File > Export Collection in xml format",
  },
];

export default function ImportPage() {
  const [source, setSource] = useState<ImportSource>("csv");
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ jobId: string; total: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleImport = async () => {
    if (!file) return;

    setStatus("uploading");
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("source", source);

    try {
      const res = await fetch("/api/import", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Import failed");

      setResult(data);
      setStatus("success");
    } catch (err) {
      setError(String(err));
      setStatus("error");
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchSize: 10 }),
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Import Library</h1>
        <p className="text-[#8888a0] mt-1">
          Import your music library from Serato, Rekordbox, CSV, or Excel
        </p>
      </div>

      {/* Source Selection */}
      <div className="grid grid-cols-2 gap-3">
        {SOURCES.map((s) => (
          <button
            key={s.id}
            onClick={() => setSource(s.id)}
            className={cn(
              "text-left p-4 rounded-xl border transition-all",
              source === s.id
                ? "border-violet-600 bg-violet-600/10"
                : "border-[#1e1e2e] bg-[#12121a] hover:border-[#2e2e4e]"
            )}
          >
            <div className="font-medium text-white mb-1">{s.label}</div>
            <div className="text-xs text-[#8888a0]">{s.ext}</div>
            <div className="text-xs text-[#6a6a8a] mt-1 leading-relaxed">{s.description}</div>
          </button>
        ))}
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all",
          dragging
            ? "border-violet-500 bg-violet-600/10"
            : file
            ? "border-green-600/50 bg-green-600/5"
            : "border-[#1e1e2e] hover:border-violet-600/50 hover:bg-white/5"
        )}
      >
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          accept=".csv,.xlsx,.xls,.xml"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        {file ? (
          <div className="space-y-2">
            <FileText className="w-10 h-10 text-green-400 mx-auto" />
            <div className="font-medium text-white">{file.name}</div>
            <div className="text-sm text-[#8888a0]">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="w-10 h-10 text-[#8888a0] mx-auto" />
            <div className="font-medium text-white">Drop your file here</div>
            <div className="text-sm text-[#8888a0]">or click to browse</div>
          </div>
        )}
      </div>

      {/* Import Button */}
      {file && status === "idle" && (
        <button
          onClick={handleImport}
          className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Import {file.name}
        </button>
      )}

      {status === "uploading" && (
        <div className="flex items-center justify-center gap-3 py-3 text-[#8888a0]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Importing tracks…</span>
        </div>
      )}

      {status === "success" && result && (
        <div className="bg-[#0d1f0d] border border-green-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-green-400 font-medium">
            <CheckCircle className="w-5 h-5" />
            Import Complete
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-white">{result.total}</div>
              <div className="text-xs text-[#8888a0]">Total Found</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">{result.imported}</div>
              <div className="text-xs text-[#8888a0]">Imported</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-400">{result.failed}</div>
              <div className="text-xs text-[#8888a0]">Failed</div>
            </div>
          </div>

          <div className="border-t border-green-800/50 pt-4">
            <div className="flex items-start gap-2 text-sm text-[#8888a0] mb-3">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Run AI analysis to generate intelligence profiles for all imported tracks.
                Profiles include energy scores, event suitability, crowd reaction predictions, and more.
              </span>
            </div>
            {analysisResult ? (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <CheckCircle className="w-4 h-4" />
                Analysis started — {analysisResult.total} tracks queued
              </div>
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                {analyzing ? "Starting Analysis…" : "Run AI Analysis Now"}
              </button>
            )}
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="bg-[#1f0d0d] border border-red-800 rounded-xl p-4 flex items-start gap-2">
          <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-red-400">Import Failed</div>
            <div className="text-sm text-[#8888a0] mt-1">{error}</div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-5 space-y-3">
        <div className="font-medium text-white">Supported Formats</div>
        <div className="space-y-2 text-sm text-[#8888a0]">
          <p>
            <strong className="text-[#c0c0d0]">CSV:</strong> Any CSV with Artist and Title columns.
            BPM, Genre, Key, Year, Comments, Rating are auto-detected.
          </p>
          <p>
            <strong className="text-[#c0c0d0]">Serato:</strong> Export from File → Export → Library
            as CSV, or drag crates to export XML.
          </p>
          <p>
            <strong className="text-[#c0c0d0]">Rekordbox:</strong> Export via File → Export
            Collection in xml format, or use the xml export feature.
          </p>
          <p>
            <strong className="text-[#c0c0d0]">Large Libraries:</strong> Libraries with 100,000+
            tracks are supported. Import runs in batches.
          </p>
        </div>
      </div>
    </div>
  );
}
