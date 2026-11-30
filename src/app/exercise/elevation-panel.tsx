"use client";

import { useEffect, useState } from "react";
import { elevationProfileAction } from "@/lib/actions/workouts";
import type { ElevationView } from "@/lib/workouts/elevation-profile";

const UP = "#2f6b3a";
const DOWN = "#8a5a2b";

/**
 * A tracked outing's or trip day's elevation (v0.823), opened from Recent
 * workouts: climb, descent, high and low, the profile, steepest stretch and
 * climbing pace.
 */
export function ElevationPanel({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<ElevationView | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    elevationProfileAction(sessionId)
      .then((d) => alive && setData(d))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, [sessionId]);

  if (data === undefined) return <p className="px-1 py-2 text-xs text-muted">Loading elevation…</p>;
  if (data === null) return <p className="px-1 py-2 text-xs text-muted">No elevation for this one.</p>;
  return (
    <div className="space-y-3 rounded-xl border border-hairline bg-surface px-3 py-3">
      <div className="grid grid-cols-4 gap-2 text-center">
        <Stat value={`↑ ${data.gainFt.toLocaleString()} ft`} label="Climb" color={UP} />
        <Stat value={`↓ ${data.lossFt.toLocaleString()} ft`} label="Descent" color={DOWN} />
        <Stat value={`${data.highFt.toLocaleString()} ft`} label="Highest" />
        <Stat value={`${data.lowFt.toLocaleString()} ft`} label="Lowest" />
      </div>
      <Profile points={data.profile} />
      <div className="space-y-1 text-sm">
        {data.steepestPct > 0 && (
          <Row label="Steepest stretch" value={`${data.steepestPct}% · mile ${data.steepestAtMi}`} />
        )}
        {data.climbFtPerHr > 0 && <Row label="Climbing pace" value={`${data.climbFtPerHr.toLocaleString()} ft/hr`} />}
      </div>
      <p className="text-xs text-muted">{data.source === "baro" ? "From the phone's barometer" : "From the map's terrain"}</p>
    </div>
  );
}

function Stat({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <div>
      <p className="text-sm font-bold tabular" style={color ? { color } : undefined}>
        {value}
      </p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="font-semibold tabular">{value}</span>
    </p>
  );
}

/** The profile: height over distance. */
export function Profile({ points }: { points: [number, number][] }) {
  if (points.length < 2) return null;
  const w = 600;
  const h = 120;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const maxX = Math.max(...xs) || 1;
  const lo = Math.min(...ys) - 20;
  const hi = Math.max(...ys) + 20;
  const px = (x: number) => (x / maxX) * w;
  const py = (y: number) => h - ((y - lo) / (hi - lo || 1)) * h;
  const line = points.map((p, i) => `${i ? "L" : "M"}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 -4 ${w} ${h + 22}`} className="w-full" role="img" aria-label="Elevation profile">
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={UP} fillOpacity={0.13} />
      <path d={line} fill="none" stroke={UP} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <text x={2} y={10} fontSize={12} className="fill-muted">
        {Math.round(hi - 20).toLocaleString()} ft
      </text>
      <text x={0} y={h + 16} fontSize={12} className="fill-muted">
        0 mi
      </text>
      <text x={w} y={h + 16} fontSize={12} textAnchor="end" className="fill-muted">
        {maxX.toFixed(1)} mi
      </text>
    </svg>
  );
}
