// What a saved visit is called (0.885.0). A visit keeps only the stop itself:
// times, position, the zone its points were in, and the unconfirmed spot it
// sits on. Which confirmed place it belongs to is decided here, each time it's
// read, so confirming, moving or resizing a place changes every past visit at
// once with nothing to rewrite. A visit the family moved by hand (pinned)
// keeps the place they chose. Pure: no database.
import { metres, type Pt } from "@/lib/places/geo";

export type NameRow = {
  id: string;
  lat: number;
  lng: number;
  radiusM: number;
  userId: string | null;
  name?: string | null;
  googlePlaceId?: string | null;
};

/** Two places this close in distance from a stop are a toss-up: "Which one?". */
const TIE_M = 25;
/** A stop Google names as a confirmed place, this far past its edge at most, is that place (v0.827; ~100 ft). */
export const AUTO_EDGE_M = 30;
/** A stop's middle wanders a little: just past a confirmed place's edge still
 *  counts when no other place is closer (0.879.3). A quarter of its reach,
 *  at most 20 m. */
export const EDGE_SLACK_M = 20;
const slack = (radiusM: number) => Math.min(EDGE_SLACK_M, radiusM / 4);

/** Two confirmed places that are really one (same Google place or name; v0.826.2). */
function samePlace(a: NameRow, b: NameRow): boolean {
  if (a.googlePlaceId && a.googlePlaceId === b.googlePlaceId) return true;
  const n = (x: NameRow) => (x.name ?? "").trim().toLowerCase();
  return n(a) !== "" && n(a) === n(b);
}

/** The confirmed place a stop belongs to, and a second one when it's a toss-up. */
export function pickPlace(rows: NameRow[], p: Pt): { placeNameId: string | null; altPlaceNameId: string | null } {
  const all = rows.map((r) => ({ r, d: metres(p, { lat: r.lat, lng: r.lng }) }));
  let inside = all.filter((x) => x.d <= x.r.radiusM).sort((a, b) => a.d - b.d);
  if (inside.length === 0) {
    inside = all.filter((x) => x.d <= x.r.radiusM + slack(x.r.radiusM)).sort((a, b) => a.d - b.d);
  }
  if (inside.length === 0) return { placeNameId: null, altPlaceNameId: null };
  // The same place confirmed twice is no toss-up (v0.826.2).
  const other = inside.slice(1).find((x) => !samePlace(x.r, inside[0].r));
  // Small places side by side (v0.831: shops in one building) need a closer
  // call: half the smaller place's reach, at most TIE_M.
  const tie = other ? Math.min(TIE_M, Math.min(inside[0].r.radiusM, other.r.radiusM) / 2) : TIE_M;
  const alt = other && other.d - inside[0].d < tie ? other.r.id : null;
  return { placeNameId: inside[0].r.id, altPlaceNameId: alt };
}

export type StoredVisit = {
  userId: string;
  lat: number;
  lng: number;
  zone: string | null;
  pinned: boolean;
  /** Only meaningful on a pinned visit: the place the family chose. */
  placeNameId: string | null;
  spot: { id: string; googlePlaceId: string | null } | null;
};

export type VisitName =
  | { kind: "zone"; zone: string; key: string }
  | { kind: "name"; placeNameId: string; altPlaceNameId: string | null; key: string }
  | { kind: "spot"; spotId: string; key: string }
  | { kind: "none"; key: null };

/** Confirmed places by id and by Google place, built once per read. */
export type NameIndex = { rows: NameRow[]; byId: Map<string, NameRow>; byGoogle: Map<string, NameRow[]> };

export function nameIndex(rows: NameRow[]): NameIndex {
  const byGoogle = new Map<string, NameRow[]>();
  for (const r of rows) if (r.googlePlaceId) byGoogle.set(r.googlePlaceId, [...(byGoogle.get(r.googlePlaceId) ?? []), r]);
  return { rows, byId: new Map(rows.map((r) => [r.id, r])), byGoogle };
}

const mine = (r: NameRow, userId: string) => r.userId == null || r.userId === userId;

export function nameVisit(v: StoredVisit, idx: NameIndex): VisitName {
  if (v.zone) return { kind: "zone", zone: v.zone, key: `zone:${v.zone}` };
  if (v.pinned && v.placeNameId && idx.byId.has(v.placeNameId)) {
    return { kind: "name", placeNameId: v.placeNameId, altPlaceNameId: null, key: `name:${v.placeNameId}` };
  }
  const p = { lat: v.lat, lng: v.lng };
  const got = pickPlace(
    idx.rows.filter((r) => mine(r, v.userId)),
    p,
  );
  if (got.placeNameId) return { kind: "name", ...got, key: `name:${got.placeNameId}` } as VisitName;
  // Outside every circle, but Google named the spot as a place the family
  // already confirmed, just past its edge (v0.827). Same Google place only.
  const g = v.spot?.googlePlaceId ? idx.byGoogle.get(v.spot.googlePlaceId) : undefined;
  const hit = (g ?? [])
    .filter((r) => mine(r, v.userId))
    .map((r) => ({ r, d: metres(p, r) }))
    .filter((x) => x.d <= x.r.radiusM + AUTO_EDGE_M)
    .sort((a, b) => a.d - b.d)[0];
  if (hit) return { kind: "name", placeNameId: hit.r.id, altPlaceNameId: null, key: `name:${hit.r.id}` };
  if (v.spot) return { kind: "spot", spotId: v.spot.id, key: `spot:${v.spot.id}` };
  return { kind: "none", key: null };
}
