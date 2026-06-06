import { cn } from "@/lib/utils";

interface ScoreBarProps {
  label: string;
  value: number;
  max?: number;
  className?: string;
  compact?: boolean;
}

function scoreColor(v: number) {
  if (v >= 8) return "bg-green-500";
  if (v >= 6) return "bg-yellow-500";
  if (v >= 4) return "bg-orange-500";
  return "bg-red-500";
}

export default function ScoreBar({ label, value, max = 10, className, compact }: ScoreBarProps) {
  const pct = Math.round((value / max) * 100);

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2 text-xs", className)}>
        <span className="text-[#8888a0] w-20 shrink-0 truncate">{label}</span>
        <div className="flex-1 h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-500", scoreColor(value))}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-[#8888a0] w-5 text-right">{value.toFixed(0)}</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex justify-between text-xs">
        <span className="text-[#8888a0]">{label}</span>
        <span className="text-[#e8e8f0] font-mono">{value.toFixed(1)}</span>
      </div>
      <div className="h-2 bg-[#1e1e2e] rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", scoreColor(value))}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
