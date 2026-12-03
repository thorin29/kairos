"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { importLibrary } from "@googlemaps/js-api-loader";
import { deletePlacesZoneAction, renamePlacesZoneAction, savePlacesZoneAction, setPlacesZoneColorAction } from "@/lib/actions/places";
import { ZONE_PALETTE } from "@/lib/places/zone-colors";
import type { AdminZone } from "@/lib/places/zones-look";
import { PlaceMap } from "@/app/places/search-parts";
import { loadMaps } from "@/app/places/map-kit";

const card = "space-y-3 rounded-xl border border-hairline bg-surface px-4 py-4";
const label = "text-xs font-semibold uppercase tracking-widest text-muted";
const field = "h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm outline-none focus:border-accent";
const primary =
  "inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-sm transition-all hover:brightness-110 disabled:opacity-50";
const secondary =
  "inline-flex h-10 items-center rounded-full border border-hairline bg-surface px-4 text-sm font-medium hover:border-accent disabled:opacity-50";

const M_PER_FT = 0.3048;
const toFt = (m: number) => Math.round(m / M_PER_FT / 5) * 5;
const MIN_FT = 75;
const MAX_FT = 2500;

type Draft = {
  isNew: boolean;
  /** The saved name, to rename from (v0.837). */
  original: string;
  name: string;
  lat: number;
  lng: number;
  ft: number;
  wifi: string;
  trackInside: boolean;
  color: string;
  v: number;
};

/**
 * Zones (v0.819): where each zone is, kept in Kairos. The Kairos app's points
 * are placed in a zone by its circle, or by its Wi-Fi (Home). Also each
 * zone's colour on Family map. Zone names seen in older points (from Home
 * Assistant, before v0.828) show as not placed until they age out.
 */
export function ZonesEditor({
  zones,
  map,
  start,
}: {
  zones: AdminZone[];
  map: { mapKey: string; mapId: string } | null;
  /** Where a new zone starts: the newest location anyone sent. */
  start: { lat: number; lng: number } | null;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [pending, startT] = useTransition();

  const open = (z: AdminZone | null) => {
    setMsg(null);
    setAddress("");
    const at = z?.lat != null && z.lng != null ? { lat: z.lat, lng: z.lng } : start;
    if (!at) {
      setMsg("No location yet to start from — find an address below.");
    }
    setDraft({
      isNew: !z,
      name: z?.name ?? "",
      original: z?.name ?? "",
      lat: at?.lat ?? 39.5,
      lng: at?.lng ?? -98.35,
      ft: z?.radiusM != null ? toFt(z.radiusM) : z?.name === "Home" || !z ? 150 : 300,
      wifi: z?.wifi ?? "",
      trackInside: z?.trackInside ?? false,
      color: z?.color ?? ZONE_PALETTE[2],
      v: Date.now(),
    });
  };

  const find = () =>
    startT(async () => {
      if (!map || !address.trim()) return;
      try {
        await loadMaps(map.mapKey);
        const { Geocoder } = await importLibrary("geocoding");
        const res = await new Geocoder().geocode({ address: address.trim() });
        const loc = res.results[0]?.geometry.location;
        if (!loc) return setMsg("Couldn't find that address.");
        setDraft((d) => (d ? { ...d, lat: loc.lat(), lng: loc.lng(), v: Date.now() } : d));
        setMsg(null);
      } catch {
        setMsg("Couldn't find that address.");
      }
    });

  const save = () =>
    startT(async () => {
      if (!draft) return;
      // A new name for an existing zone (v0.837): renamed first, everywhere.
      const name = draft.name.trim();
      if (!draft.isNew && name !== draft.original) {
        const r = await renamePlacesZoneAction(draft.original, name);
        if (r.error) return setMsg(r.error);
      }
      const res = await savePlacesZoneAction({
        name,
        lat: draft.lat,
        lng: draft.lng,
        radiusM: draft.ft * M_PER_FT,
        wifi: draft.wifi,
        trackInside: draft.trackInside,
        color: draft.color,
      });
      if (res.error) return setMsg(res.error);
      setDraft(null);
      // Past visits follow the zone (v0.832); the days fill in over the next while.
      setNote(res.days ? `Saved. Rechecking ${res.days} past day${res.days === 1 ? "" : "s"} of visits; they update over the next hour or so.` : null);
      router.refresh();
    });

  const remove = () =>
    startT(async () => {
      if (!draft || draft.isNew) return;
      await deletePlacesZoneAction(draft.original);
      setDraft(null);
      router.refresh();
    });

  const pickColor = (c: string) => {
    if (!draft) return;
    setDraft({ ...draft, color: c });
    if (!draft.isNew) startT(async () => void (await setPlacesZoneColorAction(draft.original, c)));
  };

  return (
    <section className={card}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={label}>Zones</h2>
        {!draft && (
          <button type="button" className={secondary} onClick={() => open(null)} disabled={!map}>
            Add zone
          </button>
        )}
      </div>
      {!map && <p className="text-sm text-muted">Add the map key on Setup to place zones.</p>}

      {!draft && (
        <ul className="divide-y divide-hairline">
          {zones.length === 0 && <li className="py-2 text-sm text-muted">No zones yet. Start with Home.</li>}
          {zones.map((z) => (
            <li key={z.name}>
              <button
                type="button"
                onClick={() => open(z)}
                disabled={!map}
                className="flex w-full items-center gap-3 py-2.5 text-left disabled:opacity-60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: z.color }}>
                  {z.icon && (
                    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="#fff" aria-hidden>
                      <path d={z.icon} />
                    </svg>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{z.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {z.radiusM != null
                      ? [`${toFt(z.radiusM).toLocaleString()} ft`, z.wifi ? `Wi-Fi: ${z.wifi}` : null, z.trackInside ? "Tracks inside" : null]
                          .filter(Boolean)
                          .join(" · ")
                      : "Not placed — the app can't tell when someone's here"}
                  </span>
                </span>
                <span className="text-muted" aria-hidden>
                  ›
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {draft && map && (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && find()}
                placeholder="Find an address"
                className={field}
              />
              <button type="button" className={secondary} onClick={find} disabled={pending || !address.trim()}>
                Find
              </button>
            </div>
            <PlaceMap
              key={draft.v}
              mapKey={map.mapKey}
              mapId={map.mapId}
              lat={draft.lat}
              lng={draft.lng}
              radiusM={draft.ft * M_PER_FT}
              heightClass="h-[26rem] md:h-[34rem]"
              zoom={17}
              onCenter={(lat, lng) => setDraft((d) => (d ? { ...d, lat, lng } : d))}
            />
            <p className="text-xs text-muted">Drag the map to put the pin in the middle of the zone. Scroll or pinch to zoom.</p>
          </div>

          <div className="space-y-4">
            {draft.isNew || draft.original.toLowerCase() !== "home" ? (
              <label className="block space-y-1">
                <span className="text-sm font-medium">Name</span>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g. Home"
                  maxLength={40}
                  className={field}
                />
                {!draft.isNew && draft.name.trim() !== draft.original && (
                  <span className="block text-xs text-muted">
                    Renames it everywhere: past visits, History and alerts set on {draft.original}.
                  </span>
                )}
              </label>
            ) : (
              <p className="text-lg font-semibold">{draft.name}</p>
            )}
            <label className="block space-y-1">
              <span className="flex justify-between text-sm">
                <span className="font-medium">Size</span>
                <span className="text-muted">{draft.ft.toLocaleString()} ft</span>
              </span>
              <input
                type="range"
                min={MIN_FT}
                max={MAX_FT}
                step={25}
                value={draft.ft}
                onChange={(e) => setDraft({ ...draft, ft: Number(e.target.value) })}
                className="w-full accent-[var(--color-accent)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">Wi-Fi (optional)</span>
              <input
                value={draft.wifi}
                onChange={(e) => setDraft({ ...draft, wifi: e.target.value })}
                placeholder="Network name"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                maxLength={64}
                className={field}
              />
              <span className="block text-xs text-muted">On this Wi-Fi counts as here, even when GPS drifts.</span>
            </label>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={draft.trackInside}
                onChange={(e) => setDraft({ ...draft, trackInside: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>
                <span className="block text-sm font-medium">Track inside this zone</span>
                <span className="block text-xs text-muted">
                  On: walking paths around the grounds (a campus). Off: GPS rests here until they leave.
                </span>
              </span>
            </label>
            <div className="space-y-1">
              <span className="text-sm font-medium">Colour</span>
              <div className="flex flex-wrap gap-1.5">
                {ZONE_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => pickColor(c)}
                    aria-label={c}
                    aria-pressed={draft.color === c}
                    className={`h-7 w-7 rounded-full border border-hairline ${draft.color === c ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button type="button" className={primary} onClick={save} disabled={pending}>
                Save
              </button>
              <button type="button" className={secondary} onClick={() => setDraft(null)} disabled={pending}>
                Cancel
              </button>
              {!draft.isNew && (
                <button type="button" onClick={remove} disabled={pending} className="ml-auto text-sm font-medium text-red-700">
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {msg && <p className="text-sm text-red-700">{msg}</p>}
      {note && <p className="text-sm text-emerald-700">{note}</p>}
    </section>
  );
}
