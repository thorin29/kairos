# Kairos API (v1) — mobile client contract

Status: **built.** 202 route files under `src/app/api/v1/`; the phone app uses
all of them (see the inventory at the end). Sections marked *not built* are the
only exceptions. This document is the contract the native Android client and
the Next.js backend both hold to, so the client is never coupled to Next.js
implementation details.

The web app talks to the backend through Next.js Server Actions and will keep
doing so. This REST surface is **additive** — a second door onto the same
domain logic, not a replacement. Business rules (chore expiry, scoring, plan
generation, derived state) stay in one place on the server; both doors call the
same logic.

---

## The one decision that gates everything: identity

*Written when the web had no sign-in. Since v0.699 the web needs a parent's
sign-in on every page (ARCHITECTURE.md, "The web needs a parent's sign-in");
the phone identity below is unchanged.*

At the time the web dashboard was a **shared household screen with no
per-person sign-in**. Everyone saw everything; the only lock was the admin PIN.

A personal mobile app breaks that assumption: a phone belongs to one person and
should open to *their* chores, *their* points, *their* reading. So the mobile
client introduces the first genuine per-person identity the system has had.

**Decided (v0.177): option 1, per-person device tokens.** The three shapes that
were weighed are kept below for the record; the contract implements option 1.
The three shapes were:

1. **Per-person device tokens (recommended).** Enrollment binds a device to a
   `Person`. The token *is* the identity; there is no password login on the
   phone. A parent enrolls each device from the admin area (QR or short code).
   Fits the existing "no passwords, household-managed" model and needs no new
   credential system. The web app stays identity-free; identity lives only on
   the mobile edge.
2. **Full personal accounts.** Each person gets real credentials
   (email/password already exist in `accounts.ts`). More standard, but pulls
   real per-person auth into a system that deliberately avoided it, and raises
   the question of whether the web app should then know who's looking too.
3. **Single household token, person picked in-app.** Simplest; the phone is
   just a portable dashboard. Loses the "opens to just me" benefit that made
   native attractive in the first place.

**Chosen: option 1.** It preserves the household model, requires no new password
surface, and keeps the web app unchanged. Identity lives only on the mobile
edge; the web wall tablet stays identity-free.

As built: a parent invites a person from the admin area, which issues a
single-use **invitation code** (emailed to the address on file, and shown in the
admin panel). On the phone the person enters that code and sets or confirms a
password via `POST /auth/join`, which enrolls the device and returns a long-lived
**device token** (a bearer token) in one step. Only a SHA-256 of each secret is
stored — invitation codes and device tokens alike — so a database leak yields
nothing usable. The
token is rotatable (`/auth/refresh`) and revocable (`/auth/revoke`), and expires
on its own after a year. See DECISIONS.md for the full record and the concrete
request/response shapes under "Auth & identity" below.

Now that the token surface exists, the Authelia bypass is unblocked but must be
scoped to `/api/v1` only (DECISIONS.md). `/api/v1` authenticates every request
itself; it is exempt from the app's own login gate (`src/proxy.ts`) and never relies
on Authelia to protect it.

---

## Conventions

- Base path `/api/v1`. The major version is in the path; v1 never gets a
  breaking change, only additive fields. A breaking change is a new `/api/v2`.
- JSON only. `Content-Type: application/json`. UTF-8.
- Dates that mean a calendar day are `YYYY-MM-DD` strings, never timestamps —
  the app already treats a chore's day as a date, not an instant
  (ARCHITECTURE.md, "Dates are not timestamps"). Real instants (created-at,
  notification times) are RFC 3339 UTC.
- Money is integer minor units (cents), never floats.
- Auth: `Authorization: Bearer <device-token>` on every request except the
  public onboarding endpoints (`/auth/join`, `/auth/join/check`, `/auth/forgot`,
  `/auth/login`) and the version handshake (`/meta`).
- The client sends only inputs; the server derives everything else and rebuilds
  computed state on arrival (ARCHITECTURE.md, "Derived state is computed, not
  stored"). The client never sends a score, a streak, or an expiry it computed.

## Errors

Uniform envelope, so the client has one error path:

```
{ "error": { "code": "forbidden", "message": "human readable" } }
```

Codes: `unauthenticated`, `missing_bearer`, `invalid_token`, `device_revoked`,
`device_expired`, `forbidden`, `not_found`, `rate_limited`, `validation`,
`conflict`, `server`, `update_required` (0.884.0: 503, an app build below
`MIN_CLIENT_BUILD` in src/lib/api/device-auth.ts, read from `X-Client-Build`;
503 so an old app keeps its queued changes and retries; since 0.892.0 never
on location, SOS and the alarm — `ALWAYS_SERVED` — which serve every build). HTTP status mirrors the code. `validation` carries a
`fields` map. Never leak stack traces or which of identifier/secret was wrong
(matches the existing login behaviour).

Device-token rejection is split so clients (and logs) can tell a missing
credential from a dead one: `missing_bearer` (no Authorization header — a
transient/client-state issue, never a reason to drop enrollment), `invalid_token`
(unknown/inactive), `device_revoked`, `device_expired`. Login/reauth
wrong-password failures and the ingest-token check keep the generic
`unauthenticated`. Older clients that don't know the new codes treat any
unrecognised 401 as a recoverable server error, so the split is safe to roll out
before the app updates.

## Versioning & compatibility

- Additive-only within v1: new endpoints and new response fields are fine;
  removing or renaming a field is not.
- The client tolerates unknown fields.
- `GET /api/v1/meta` returns `{ apiVersion, appVersion, minClient }` so the
  backend can ask an old app to update.

---

## Endpoints (v1 proposal)

Grouped by the domains that already exist as server actions. This is the
surface a personal mobile client needs, not a mirror of every web feature.

### Auth & identity — **built**

```
POST /api/v1/auth/join          redeem an invitation code (+ set/confirm password) -> device token + person
POST /api/v1/auth/join/check    is this code valid, and does the account already have a password?
POST /api/v1/auth/forgot        request a password-reset code by name/email (always answers "ok")
POST /api/v1/auth/login         verify username/password -> person (backs the app's unlock flow)
POST /api/v1/auth/reauth        re-confirm the password after a credential change (keeps the device)
POST /api/v1/auth/refresh       rotate this device's token
POST /api/v1/auth/revoke        revoke (sign out) this device
GET  /api/v1/me                 the enrolled person
POST /api/v1/me/avatar          set the photo and/or its framing (multipart: image?, position)
POST /api/v1/me/avatar/companion  use an owned companion as the picture (v0.582, below)
GET  /api/v1/meta               version handshake (no auth)
```

**Onboarding model (DECISIONS.md).** A parent invites a person from the admin
area; that issues a single-use **invitation code** (emailed to the address on
file, and shown in the admin panel). The person enters the code in the app and
sets a password (new account) or confirms the existing one, and the phone is
enrolled — all in one `POST /auth/join`. There is no separate device-code step:
the invite *is* the enrollment. A leaked password alone can't enrol a new device
(it needs an invite); an invite alone can't take over a password account (joining
an existing account requires confirming its current password).

Every success response below is the raw JSON object (there is no `{ ok, data }`
envelope); errors are the shared `{ "error": { "code", "message", "fields"? } }`
shape, HTTP status mirroring the code.

**`POST /auth/join`** — no bearer. Public by design (a new phone anywhere),
guarded by the invite's short life, single use, and per-source + per-invite rate
limiting.
```
request:  { "token": "ABCD2345", "password": "…",
            "deviceName": "Ellie's Pixel" }              // deviceName optional
200:      { "token": "<device-token>",
            "expiresAt": "2027-08-28T00:00:00.000Z",
            "person": { …see /me… } }
403:      forbidden       — invite invalid/expired, or wrong password on an existing account
422:      validation      — token or password missing, or password too weak (<8 since v0.699; one MIN_PASSWORD)
429:      rate_limited
```
The `token` is the invitation code — case-insensitive, and spaces/dashes are
ignored. For a brand-new account any password ≥6 chars sets it; for an existing
account the password must match the current one (that is what makes joining an
existing account a second factor). The returned device `token` goes in
`Authorization: Bearer <token>` on every later request; store it in the OS
keystore.

**`POST /auth/join/check`** — no bearer. Lets the join screen show "create a
password" vs "confirm your password" before anything is submitted, and reveals
nothing else.
```
request:  { "token": "ABCD2345" }
200:      { "valid": true, "hasPassword": false,
            "name": "Ellie", "purpose": "join" }         // valid:false for a bad/expired code
429:      rate_limited
```

**`POST /auth/forgot`** — no bearer. Requests a password reset: takes a name or
email; if it matches an active account with an email on file, a one-time reset
code is mailed there. Always answers the same, so it can't be used to discover
which accounts exist.
```
request:  { "identifier": "ellie or ellie@…" }
200:      { "ok": true }        // always, whether or not anything was sent
429:      rate_limited
```

**`POST /auth/login`** — no bearer. Verifies a username/email + password and
returns the matching person. This is **not** an enrollment step: it backs the
app's **unlock** flow, where a locked phone re-confirms its enrolled person's
password before unlocking (the device token is kept across a lock). It never
says which of identifier/password was wrong.
```
request:  { "identifier": "ellie or ellie@…", "password": "…" }
200:      { "person": { …see /me… } }
401:      unauthenticated — wrong username or password
422:      validation      — identifier/password missing
429:      rate_limited
```
**`POST /auth/refresh`** — bearer required. Rotates the secret; the presented
token stops working immediately and the response carries its replacement.
```
200:      { "token": "<new-device-token>", "expiresAt": "…" }
401:      unauthenticated — missing/invalid/expired token
```

**`POST /auth/revoke`** — bearer required. Signs this device out for good;
re-enrolling needs a fresh code from a parent.
```
200:      { "revoked": true }
401:      unauthenticated
```

**`POST /auth/reauth`** — bearer required (v0.188). For a password account, any
request returns **`401 reauth_required`** once the account's password is changed
or disabled — the device stays enrolled but must re-confirm the password. This
endpoint takes the password and brings the device current, with no re-enroll.
Passwordless children never see this.
```
request:  { "password": "…" }
200:      { "person": { …see /me… } }
401:      unauthenticated — wrong password (or bad/revoked token)
422:      validation      — password missing
429:      rate_limited
```
Clients treat `reauth_required` differently from a dead token: keep the device
token, show a password prompt, call `/auth/reauth`. A dead device token
(`invalid_token` / `device_revoked` / `device_expired`) means re-enroll; a
`missing_bearer` is a missing/racing credential and must NOT drop enrollment.

**`GET /me`** — bearer required. The person this device is enrolled to.
```
200:      { "id": "clx…",
            "name": "Ellie",            // display name if set, else short name
            "shortName": "ellie",       // the unique dashboard handle
            "avatarUrl": "/api/avatars/…" | null,   // relative to the API base
            "avatarIcon": "🦊" | null,               // emoji when an icon was picked
            "color": "#0f5c63",                       // this person's colour (added v0.204)
            "role": "ADMIN" | "MEMBER",
            "kind": "CHILD" | "PARENT" }
401:      unauthenticated
```
Exactly one of `avatarUrl` / `avatarIcon` is non-null (both null means no
avatar). `kind` is additive over the original "id, name, avatar, role" sketch so
the client can scope child-only features.

### Dashboard (one call to paint the home screen) — **built (v0.185, phase 1)**
```
GET  /api/v1/dashboard          this person's day (query: ?date=YYYY-MM-DD, default today)
```
One aggregated read so the phone paints in a single round trip; every field is
derived server-side and mirrors the web personal view (src/app/person/[id]).
```
200: { "date": "2026-09-02",
       "percent": 72 | null,                 // school excluded, like the web header
       "categories": [                        // per-category bars, school excluded
         { "category":"CHORE","label":"Chores","total":4,"complete":3,"overdue":0,"percent":75 } ],
       "overdue": [ Task, … ],
       "groups":  [ { "category":"CHORE","label":"Chores","items":[ Task, … ] } ],
       "personalReading": { "passage":"John 3","read":false } | null,  // their plan's reading today; shown in the Bible group, toggled via /reading/mark
       "upForGrabs": [ {                       // chores anyone can take today (chores only; empty unless date is today)
         "id","title","isShared":bool,         // isShared = a shared/pool chore (else released from a person)
         "releasedByName":"Sam","isOverdue":bool,"dueDate":"YYYY-MM-DD" } ],
       // upForGrabs[].furthestBehind — "your turn": you did this shared chore longest
       //   ago among the people on its Turn reminder list (admin; v0.584). Someone
       //   left off it is never flagged, and their date doesn't set the bar.
       "alwaysOpen": [ {                        // always-open chores AVAILABLE TO YOU (v0.584), tap-to-complete
         "id","title","readyAtMs":int|null,     // readyAtMs set = on cooldown until then
         "myCount":int } ],                     // times you've done it today
       "schedule": [ {                          // whole household's events today ("Today's schedule")
         "title","allDay":bool,"timeLabel","startMin":int,
         "color":"#rrggbb","ownerName","location":str|null } ] }
```
Shared-chore actions (both act for the enrolled person — "anyone can take these"):
```
POST /api/v1/chores/claim          take an up-for-grabs chore
request: { "taskId":"…" }
200: { "status":"ok" }   422: already taken / you already have it today

POST /api/v1/chores/always-open    tap an always-open chore done
request: { "choreId":"…" }
200: { "status":"ok" }   422: unavailable / still on cooldown
```
`Task` on the wire:
```
{ "id","title","category","status","dueDate":"YYYY-MM-DD",
  "subtitle": string|null,        // e.g. school "Biology · Test · due 5/9"
  "isOverdue": bool, "stale": bool,
  "locked": bool,                 // generated from a chore (parent removes it)
  "isWorkout": bool,              // a workout prompt: shown, completed via the logger
  "completable": bool,            // false for workout prompts and stale rows
  "test": { "score":int|null, "scoreMax":int } | null }
```
**A specific day (v0.531–0.532).** `?date=` builds THAT day's page — schedule,
chore badges, reading-goal progress and (for admins) ready Bible rewards — so a
page the phone caches for tomorrow carries tomorrow's numbers. Sections that
describe "now" rather than the day stay today-only: up-for-grabs, always-open,
get-ahead / school progress, workoutOverdue and the admin money banner. Full
classification: DECISIONS.md, "Which dashboard sections are the day's" (v0.531).

Phase 1 is the grouped checklist + bars. The shared-dashboard extras (claimable
pool, day schedule, reminders, companion, progression) and workout-prompt
logging are later phases; the fields above are additive-only.

### Task completion — **built (v0.185)**
Completion is uniform across the day (any `Task` row), so it lives at task level
rather than only under chores.
```
POST /api/v1/tasks/{id}/complete     mark this person's task done  (idempotent)
POST /api/v1/tasks/{id}/uncomplete   mark it not-done             (idempotent)
200: { "id", "status": "COMPLETE" | "PENDING" }
403: forbidden   — the task isn't this device's person's
404: not_found
409: conflict    — workout prompts complete via the workout logger, not here
```

Repeating tasks (`recur` on `POST /api/v1/tasks/add` and task edit), v0.668:
`freq` DAILY | WEEKLY | MONTHLY | YEARLY, `interval` 1–999 (was capped at 52),
`startDate` is the first due date and counts from it. WEEKLY with an empty
`byday` lands on the start's weekday; MONTHLY on a day a month lacks lands on
its last day; YEARLY on Feb 29 lands on Feb 28 in other years. The task list's
repeat line reads "Every 90 days", "Weekly on Wed", "Monthly on the 30th",
"Yearly on Jan 30".

Due time and reminders (v0.839), on `POST /api/v1/tasks/add`, task edit
(top level for a one-off, inside `recur` for a series) and returned by
`GET /tasks/{id}/edit-data`:
`dueMinute` minutes after midnight or null (any time that day);
`reminders` signed minutes before the due time (60 = 1 hour before) or, with
no time, before the start of the due day (-480 = on the day at 8:00 AM,
300 = 1 day before at 7:00 PM). At most 5; on a series a reminder reaching
past the previous occurrence is dropped. Without `reminders`, a legacy
`notifyMinutes` n is read as [-n]; `notifyMinutes` is still returned.

`GET /notifications/upcoming` (v0.839): each task carries `dueMinute`,
`dueMs` (the due time, or the due day's start, epoch ms) and `alerts` (epoch
ms, household zone, from the last 36 h on so a phone can catch up; `minute`
went in 0.884.0). Events carry `allDay` (an all-day `startMs` is midnight
UTC of its date).

Calendar and dashboard (v0.852): calendar events and dashboard `schedule`
items add `reward` (a family reward's event: show a trophy) and `everyone`
(the whole household: show "Everyone" instead of names). Summary's
`familyGoal` adds `rewardsDone` (count of family rewards done).

v0.874.3: sprite URLs carry `r=<SPRITE_REV>` (`/api/v1/companion-sprite?p=…&r=3`,
`/companions/<id>/<stage>.png?r=3`), so a changed sprite is a new URL.

v0.874.2: `GET /api/avatars/<file>?w=128|256` serves a small WebP copy
(made once, kept in `uploads/.thumbs/`); without `w`, the original.

v0.874: `workoutCard.items[]` marks a skipped planned workout `skipped:
true` with `done: true` (it still counts), and its `detail` is "Skipped".
Clients show it grey, not as done.

v0.873: no contract change. The server counts every /api/v1 response per
path and per phone (Admin → Health, in memory) and logs `[busy]` when a
phone passes 60 requests in a minute, and `[sync]` for each refresh push.

v0.872: dashboard adds `readingBooks` ([{ bookId, title, unit, pct }]):
unfinished, unshelved books with no open goal, how far through (0–100).
Responses over 1 s or 512 KB are logged in the server log (`[slow]` /
`[big]`, with method, path, time, status, size).

v0.870: dashboard adds `shoppingOthers` ([{ storeId, storeName,
shopperName, got, total }]): shopping runs under way by someone else, for
the Action items page. Web `/groceries?store=<id>` shows that store alone.

v0.869: the Max test week is a program (`key: "max-test"`, 1 week; main
roles scheme `"max"`, optional). `POST workouts/programs/block` no longer
reads `maxTest`. Program choices add `maxTest: true`; a start (or preview)
whose day has no main pick skips that day (no companions; its weekday is
set to the first tested day's). Program info `maxTest` (same shape) is set
for this program only: `week` is its start, `inWeek` until it ends;
`blockDone` also once every tested lift has a single. `POST
workouts/programs/maxtest` answers it; the next program's preview carries
its training maxes (rep-scheme lifts start from them too).

v0.868 (replaced by v0.869): `POST workouts/programs/block` adds `maxTest: true` — a max test
week first (main lifts work up to a single, companions trimmed), the next
cycle after it. `POST workouts/programs/maxtest` (new): `{ programId?, use:
{ poolExerciseId: bool } }` — true sets that lift's training max to 90% of
its best single; ends the test either way. `GET workouts/programs` program
info adds `maxTest: { week, inWeek, results: [{ poolExerciseId, name, tm,
best, newTm }] } | null`, and in the week `label` "Max test week", `intent`
"TEST". Movement suggestions add `max-test` (pins or spotter for squat and
bench; answer only). Test-week sets are left out of "Last time".

v0.867: `GET workouts/plates` (new): `{ bars: [{ label, weight, ez }],
plates: [{ kind: "bumper"|"steel"|"change"|"fractional", weight, pairs }] |
null }` — null: no plates entered, any plate goes. Movement suggestions add
`lighter` (answer `use` puts the lighter bell in the sets).

v0.866: `POST workouts/programs/preview` (new): the start body's key,
days, picks, schemes, added, plus maxes and startWeights as changed so far;
returns `{ days: [{ day, weekday, name, lifts: [{ key, poolExerciseId, name,
kind: "tm"|"start"|"own", value, unit, sets (TargetSet), from, then, same?
}] }] }`. `POST workouts/programs/start` adds `startWeights` {poolExerciseId:
weight}; training maxes and starting weights not sent are worked out from
real sets. `GET workouts/programs` current extras add `finishers`
{weekday: kind}. (v0.866.1: the `tm-check` suggestion was removed.)

v0.864: `GET workouts/sets` adds `holdWeight` (weighted holds: newest
weight > 0 before today, or null).

v0.862: `GET workouts/sets` `last` adds `effort` (EASY, SOLID, HARD,
TOO_HARD, or null): how that day felt.

v0.861: Family map live people add `with` (names of the others in the same
car, or absent); they then share the freshest phone's lat/lng/at/mph.
History drive legs add `with` (names of who rode along, or absent).

v0.859: notify prefs add `drives` { all: boolean, people: string[] }; push
inbox messages add `about` (person payload, or null) for the picture.

v0.856: `POST /api/v1/coop/rename` { proposalId, title } (parents/admins)
renames a reward and its calendar event. Dashboard adds `shoppingStores`
([{ storeId, storeName, count }], stores with no trip under way). Cardio
activities add `distanceBests` [{ meters, sec, date }], `timeBests`
[{ minutes, meters, date }], and `pace.points[].short`.

Dashboard (v0.854): `familyReward` adds `proposalId`, `goal` (the /coop goal
shape: id, title, plannedDate, plannedTime, onCalendar…), `passed` (planned
day over) and `candidates` ([{ id, title }] on a tie).

Dashboard (v0.853): `familyReward.title` is "Family goal"; `sub` says what's
wanted (Pick the winner, Earned: plan it, the planned day, Did you do it?).

Dashboard (v0.851) adds `familyReward` ({ state: tie | earned | planned,
title, sub } | null) for parents: an Action items row that opens the goal.

Reading tracker (v0.850): no shape change. A section's or testament's bar
starts a new time through only from a plan or manual run that takes in the
whole level.

HIIT cards and the workout picker (v0.849) add `myBest`: the person's own
best result text (Rx, or Scaled if never done Rx), beside `last` and the
household `best`.

Export for AI (v0.848): `POST /workouts/plan/ai` { request?, lifts?: true }
→ { text }. `POST /workouts/plan/import` accepts the AI's whole reply as
`file` (the JSON is found inside it); files may carry `parts` ([{ kind,
days, plan? }]) and `notes`, and the preview adds `parts` ("Core: Tue, Fri"),
`notes` and `checks` (things to look at before importing).

Cardio programs (v0.847): `GET /workouts/parts/cardio?plan=c25k|base|any`
proposes days for that program (3 a week); the setup also returns
`cardioPlan` (the program it follows, null for any cardio). `POST
/workouts/parts/cardio` takes `plan` too; left out keeps it. The Cardio
entries' names carry the session due ("C25K W3 · …", "Base W4 · 4 × 4 min
hard, 3 min easy"), and `/workouts/parts` adds the week to Cardio's line.

`GET /workouts/build` (v0.846) → { sports: [7 counts], sportLine }: hockey
on the calendar for Build my plan. `POST /workouts/build/propose` { goals,
goalie, days, minutes, sports, counts?, program? } → { program: { key, name,
days, why } | null, programChoices, parts: [{ kind, label, count, why, roles
}], leftOut, week: [{ dow, rest, items, why, minutes }], restDays }; writes
nothing. `POST /workouts/build/start` (same body) writes rest days and the
parts; start the program first with programs/start on the proposal's
program days. `GET /workouts/programs` gains `partDays` (each weekday
without any program's entries): a new program's Other days start from it.

`GET /workouts/parts` (v0.845) → { parts: [{ key, label, days, line,
editable }], addable: [{ key, label, line }] }: what the plan is made of.
key is a part kind, "program:<id>", "endurance", "carry", "mobility",
"stretching" (routines) or "own". `GET /workouts/parts/{kind}` (core, arms,
iso, cardio, conditioning, splits, stretch) → the same shape as
`/workouts/splits`; roles "on" / "off" (splits keeps its own). `POST
/workouts/parts/{kind}` { roles: [7 roles] } puts the part on those days;
all "off" removes it. Nothing else in the plan changes. → { status: "ok" }.

`GET /workouts/stretching` (v0.844) → { days: [{ dow, role, why, holds }],
active, lookedAt }: General stretching's proposal (role "on" or "off",
Sunday first), or its days once in the plan. `POST /workouts/stretching`
{ roles: [7 roles] } puts it in the plan; all "off" removes it. → { status: "ok" }.
Day plans (v0.844): on a week with hockey, a Goalie splits entry can come
back as practice ("Splits · Practice · hockey today") or as a moved long
session ("Splits · Long: loaded · from Sat"), with that workout's movements.

`GET /workouts/splits` (v0.843) → { days: [{ dow, role, why, holds }], active,
lookedAt }: Kairos's Goalie splits proposal (roles "long", "short", "middle",
"off", Sunday first), or the roles in place once active. `POST
/workouts/splits` { roles: [7 roles] } puts it in the plan; all "off" removes
it.

`GET /dashboard` (v0.839): `workoutPause` { title, note } | null on a paused workout day (v0.841); each task has `dueMinute`; for today,
`upcomingTasks` [{ id, title, dueISO, dueMinute }] (category OTHER, after
today, a series once at its next date, at most 30 since v0.840) and `upcomingTaskCount`.

### Chores overview — **built (v0.206)**
The read-only chore overview the app's Chores screen paints, mirroring the web
`/chores` page. Completion is **not** here — it's on the dashboard (`/dashboard`
+ task completion); management is the PIN-gated `/admin/chores`, web-only. Scope
is role/kind aware, driven by the token's person: a **parent OR admin** sees the whole
active household (every parent and child); a non-admin child sees only themselves.
Always-open and shared (pool) chores are household-wide for everyone. Runs the
same chore reconcile the dashboard does before reading.
```
GET  /api/v1/chores             the chore overview (read-only)
200: { "today":"YYYY-MM-DD",
       "scope":"self" | "household",
       "pause": { "name","startISO","endISO" } | null,
       "people": [                          // scoped; ordered by sortOrder
         { "person": Person,                // same wire shape as /me's person
           "stats": { "due":int,"done":int,"open":int,"missed":int },  // this week; missed = all-time
           "rotation": [                     // this week's assigned chores, non-anytime
             { "dayOfWeek":0..6,"label":"Sun","chore":"Dishes",
               "complete":bool,"pastDue":bool } ] } ],
       "alwaysOpen": [ { "id","title","today":int,"week":int } ],   // household counts
       "pool": {
         "chores": [ {                        // shared chores, excludes always-open
           "id","title","intervalDays":int,"isPaused":bool,
           "nextDueISO":"YYYY-MM-DD"|null,"outstanding":bool,
           "claimedByName":string|null,"alwaysOpen":false,
           "cooldownMinutes":int,"effort":int,"effortLocked":bool } ] } }
         // (0.884.0: "tally" went; each chore's "people" carries it)
```
Pool *claim* (a write) stays a future dashboard action; this page only reports
status, like the web. Supersedes the earlier `/chores/pool` sketch.

### Money — **built: per-person ledger + add + admin reward approval (v0.248)**
Mirrors the web /money page, personal-scoped from the enrolled person: a child
sees only their own ledger; a parent (kind PARENT) sees themselves + every active
child; an admin device additionally gets the outstanding Bible-reward months to
approve (no PIN — the device token proves identity). Approving a filed
transaction, editing/deleting rows, setting starting funds, and CSV import remain
web-admin-only (behind the PIN). Amounts are whole cents on the wire.
```
GET  /api/v1/money              ?user=<id>  (optional; selects whose ledger)
200: { "today":"YYYY-MM-DD",                  // household tz; the add form's date default
       "participants": [ { "person": Person, "balanceCents":int } ],  // visible people who keep a ledger
       "selectedId": string|null,
       "rows": [ MoneyRow, … ],                 // selected person's, newest first
       "roster": [ Person, … ],                 // visible active people (the add picker)
       "frequentPayments": [ string, … ],       // top payment descriptions, quick-picks
       "isAdmin": bool,                          // admin device: may approve/edit/delete/starting
       "canApproveRewards": bool,               // admin device (== isAdmin)
       "rewardMonths": [ RewardMonth, … ],       // admin only; else []
       "pendingApprovals": [ AdminRow, … ] }     // admin only: household transactions awaiting a mark

AdminRow = MoneyRow + { "userId","userName" }

MoneyRow:
  { "id","date":"YYYY-MM-DD","direction":"DEPOSIT"|"PAYMENT",
    "category":string|null,"detail":string|null,"amountCents":int,
    "status":"PENDING"|"APPROVED","kind":"MANUAL"|"STARTING"|"BIBLE_REWARD"|"BIBLE_BONUS"|"IMPORT" }

RewardMonth:
  { "periodKey":"YYYY-MM","label":"November 2025","bonusAvailable":bool,"bonusCents":int,
    "completers": [ { "userId","name","baseCents":int,"needsBase":bool } ] }

POST /api/v1/money/entry        file a deposit/payment (lands PENDING)
request: { "userId","direction":"DEPOSIT"|"PAYMENT","amountCents":int,
           "category"?:"BIRTHDAY"|"GIFT"|"HOLIDAY"|"EARNINGS"|"BIBLE"|"OTHER",  // deposits only, required
           "detail"?:string, "date"?:"YYYY-MM-DD" }                            // date defaults today
200: { "status":"ok" }   // 403 if filing for someone you may not act for

POST /api/v1/money/rewards/approve-month   admin device only
request: { "periodKey":"YYYY-MM" }          approve base (+ bonus) for the whole month
200: { "status":"ok" }

POST /api/v1/money/rewards/approve-base     admin device only
request: { "userId","periodKey":"YYYY-MM" } approve one person's base reward
200: { "status":"ok" }

Admin transaction management (admin device only; the shared web tablet keeps
these behind the PIN). CSV import stays web-only.
POST /api/v1/money/approve        { "id" }                      → { "status":"ok" }
POST /api/v1/money/unapprove      { "id" }                      → { "status":"ok" }
POST /api/v1/money/approve-all    {}                            → { "status":"ok" }
POST /api/v1/money/update         { "id","direction","amountCents":int,
                                    "category"?,"detail"?,"date"? }  → { "status":"ok" }
POST /api/v1/money/delete         { "id" }                      → { "status":"ok" }
POST /api/v1/money/starting       { "userId","amountCents":int,"date"? }  → { "status":"ok" }
```
The dashboard read (`GET /api/v1/dashboard`) additionally carries, for an admin
device, `"money": { "pendingApprovals":int, "rewardMonths":int } | null` — the
household counts that drive the home reminder banner (Review opens Money).
`Person` is the standard wire person (id, name, shortName, color, avatarUrl,
avatarPosition, avatarIcon, role, kind) as sent by /me.

### Reading — leisure book-tracker (built v0.250)
Strictly **self-only** — every route acts on the enrolled person's own books and
no one else's (distinct from the Bible reading endpoints above). A book has a
title, optional author, and a size in **pages and/or chapters** (at least one;
both allowed — progress runs on pages when both are set). `position` is the
page/chapter the reader is up to; how far they've read (`read`) and the Scholar
XP both derive from it at read time (capped at length), so re-entering the page
never double-counts. `shelved` = To read; finishing sets the position to the full
length and moves the book to Read. The client buckets into the reading queue
(`!shelved && !finished`) and the bookshelf (to-read / read).
```
GET  /api/v1/books
200: { "books": [ Book, … ] }

Book:
  { "id","title","author":str|null,
    "unit":"PAGES"|"CHAPTERS","length":int,        // the progress unit (derived)
    "pages":int|null,"chapters":int|null,
    "position":int,"read":int,                     // read = min(position,length)
    "finished":bool,"shelved":bool,
    "pace": BookPace|null }                        // v0.817; null with no goals/finished/shelved

BookPace (v0.817; also on the dashboard's reading[] as "pace"):
  { "perDay","left","daysLeft","target","dueDate","position","onPace",
    "behind","missedDue":date|null,"ahead","barPct","tickPct","overdue" }
  perDay = left (to the goal in play, catch-up included) ÷ daysLeft (today
  counted). behind = short of the latest missed goal (missedDue), else below
  onPace. barPct (v0.829.1) = share of the stretch read, from the last goal
  reached (or the first goal's start) to the goal in play; tickPct = where
  onPace sits on it. overdue (v0.829.1) = every goal's date has passed short
  of it: perDay and daysLeft are 0

POST /api/v1/books/add       { "title","author"?,"pages"?:int,"chapters"?:int }  → { "status":"ok" }
POST /api/v1/books/log       { "id","page":int }          // the page/chapter you're up to
POST /api/v1/books/update    { "id","title"?,"author"?,"pages"?:int,"chapters"?:int,"position"?:int }
POST /api/v1/books/finish    { "id","finished":bool }     // finishing completes to 100% + un-shelves
POST /api/v1/books/shelf     { "id","shelved":bool }
POST /api/v1/books/delete    { "id" }
```
All mutations 403 unless the book is the enrolled person's own.


The person's own calendar for a view + date, mirroring the web personal calendar
(src/app/calendar/personal-calendar.tsx): events with colours already resolved
from their saved prefs, respecting their saved people/family/school-work/
subscription filters, plus the month grid + dots for the picker. Read-only —
editing, the options drawer, the time-grid views (week/3-day), and the colour
controls are later phases.
```
GET  /api/v1/calendar           ?view=(month|week|three_day|day|agenda) &date=YYYY-MM-DD
                                 both optional; fall back to saved view + today
200: { "today","view","date","heading",
       "rangeDays": [ "YYYY-MM-DD", … ],       // days this view covers
       "prevDate","nextDate",                   // paging anchors for this view
       "events": [ CalEvent, … ],               // in-range, filtered + recoloured
       "nowColor":"#rrggbb",                    // now-line colour for the time-grid views
       "monthDays": [ "YYYY-MM-DD", … ],        // 42-day grid for date's month
       "monthDots": { "YYYY-MM-DD": [ "#rrggbb", … ] },  // ≤3 colours/day
       "timezone":"America/Chicago",              // home/event tz; app localises timed events to the device tz
       "options": {                               // for the filters drawer (v0.212)
         "people": [ { "id","name","color" } ],
         "subscriptions": [ { "id","name","ownerName":str|null,"color" } ],
         "shownPeople": [ "userId", … ], "shownSubs": [ "subId", … ],
         "showFamily":bool, "showSchoolWork":bool,
         "canManageFamily":bool,                 // v0.220: parent/admin — may add to family + manage birthdays/repeats
         "eventTypes": [ { "id","name","color" } ] } }
```
`CalEvent` on the wire:
```
{ "id","eventId","title","location":str|null,"dayISO",
  "allDay":bool,"startMin":int,"endMin":int,"timeLabel":"9:00 AM",
  "color":"#rrggbb","memberColors":[ "#rrggbb", … ],   // >1 = shared, paint bands
  "isFamily":bool,"shade":bool,"kind":"APPOINTMENT",
  "ownerName","calendarName":str|null,
  "recurring":bool,"recurLabel":str|null,"external":bool,
  "schoolType":str|null,"schoolClassName":str|null }
```
```
POST /api/v1/calendar/event        create a basic personal event (v0.214, Phase 3a)
request: { "title", "allDay":bool, "date":"YYYY-MM-DD",
           "start"?:"HH:MM","end"?:"HH:MM","endDate"?:"YYYY-MM-DD",
           "location"?:str, "timezone"?:"America/Chicago",  // tz default home; sets the stored instant
           "repeat"?:"NONE"|"DAILY"|"WEEKLY"|"MONTHLY"|"YEARLY",  // v0.218; interval 1
           "isFamily"?:bool, "kind"?:"APPOINTMENT"|"CLASS"|"WORK"|"BIRTHDAY"|"OTHER",
           "eventTypeId"?:str,   // v0.220: owner (family needs parent/admin) + kind/type
           "participants"?:[ "userId", … ] }  // v0.222: share with other people
200: { "status":"ok" }   422: bad name / date / times
                                   // single occurrence, owner = enrolled person.
                                   // recurrence, participants, event types, family, editing = later.

POST /api/v1/calendar/event/update   edit an event (v0.217; recurring v0.219)
request: same body as create (incl. isFamily/kind/eventTypeId/participants) +
         "eventId","scope"?:"single"|"series","occurrenceISO"?   // v0.223: edit type/owner/participants
200: { "status":"ok" }   422: feed/not-yours/bad fields; series edit is parent-only
                                   // scope: single = just this occurrence (override);
                                   // series = the whole repeat (keeps the pattern).

POST /api/v1/calendar/event/delete   delete an event (v0.216)
request: { "eventId", "scope"?:"all"|"future"|"one", "occurrenceISO"?:"YYYY-MM-DD" }
200: { "status":"ok" }   422: feed event / not yours / repeating needs a parent
                                   // scope defaults "all"; non-admins limited to own/family;
                                   // recurring + birthdays admin-only.

POST /api/v1/reading/plan  now also accepts "endISO" (finish-by-date pace; overrides chaptersPerDay)
POST /api/v1/reading/plan/preview  { bookNames[], startISO, chaptersPerDay?|endISO? } -> { dayCount, totalChapters, startISO, endISO, days[] }  // v0.231

POST /api/v1/sport/confirm  { "eventId", "dateISO"? }  // v0.229: answer a home "Did you do X?" sport prompt (yes)
POST /api/v1/school/class-prompt { "classId", "userId"?, "dateISO", "attended", "work"?: { "title", "type", "dueDate" } } // v0.838: "After class" from Action items; for yourself, or a parent/admin for anyone
// GET /dashboard (v0.838) appends Action items: classPrompts [{ classId, className, dateISO, whenLabel }],
//   shoppingTrips [{ storeId, storeName, got, total }], rollover { fromTermName } | null (admins),
//   actionCount (with sportPrompts and money, the count the tile shows).
POST /api/v1/sport/decline  { "eventId", "dateISO"? }  // v0.229: (no). GET /dashboard now returns sportPrompts.

POST /api/v1/calendar/prefs        update filters/view (v0.212); all fields optional
request: { "shownPeople"?:[…], "shownSubs"?:[…], "showFamily"?:bool,
           "showSchoolWork"?:bool, "view"?:"month|week|three_day|day|agenda" }
200: { "status":"ok" }
```

### Groceries — shared shopping list (device API added v0.251)
**Shared family data**, not self-only — any enrolled device may read and write it
(the point is anyone can say "we're out of milk"). Multiple named **stores**
(Groceries, Costco…); each has a saved list of lines, a remembered **catalog**
(name → icon + default store), and at most one live **trip**. Store membership
follows the catalog: a typed name that matches a catalog item defaults to that
item's store (skip the picker when there's one store); a new item's store is
remembered on first add. Adds are attributed to the enrolled person.

A line sits on the saved list until a trip for its store is started, which pulls
it in; ticking it "bought" strikes it through but keeps it visible; completing the
trip drops the bought lines and returns the rest to the saved list. Store/catalog
editing stays web-admin only.
```
GET  /api/v1/groceries
200: { "stores":[ {id,name,icon} ],
       "saved":[ Item ], "trips":[ Trip ],
       "catalog":[ {id,name,icon,defaultStoreId:str|null} ],
       "roster":[ Person ] }

Item:   { "id","name","icon","storeId","note":str|null,
          "quantity":int|null,                    // 1-99; null = no quantity, render the name alone
          "purchased":bool,"assignee":Person|null }
Trip:   { "id","storeId","shopper":Person,"items":[ Item ],"total":int,"got":int }
Person: { "id","name","color","avatarPath":str|null,"avatarPosition":str|null }

POST /api/v1/groceries/add            { "name","storeId","note"? }        → { "status":"ok" }
POST /api/v1/groceries/add-catalog    { "catalogId","storeId"? }
POST /api/v1/groceries/remove         { "id" }                            // off the list / "got it"
POST /api/v1/groceries/quantity       { "id","quantity":int|null }        // ×N on the line, 1–99; null or out of range clears (v0.529)
POST /api/v1/groceries/purchased      { "id","purchased":bool }           // within a trip
POST /api/v1/groceries/trip/start     { "storeId","shopperId"? }          // shopper defaults to caller
     → { "ok":bool, "reason":str|null }                                   // reason "in-progress" if a run exists
POST /api/v1/groceries/trip/complete  { "tripId" }
POST /api/v1/groceries/move           { "id","storeId" }                 // move a saved line to another store
POST /api/v1/groceries/quantity       { "id","quantity":int|null }        // 1-99; null (or out of range) clears it
     // clients render a line with a quantity as "<name> \u00d7 <n>" and an item without one exactly as before

GET  /api/v1/characters                                                   // your own character sheet (companion, level, season, stats, streak, mastery)
GET  /api/v1/companion-sprite?p=<species>/<stage>.png                     // device-authed companion sprite (mirrors /public/companions)
POST /api/v1/characters/hatch         { "mode":"new"|"deepen" }            // hatch your ready egg (self only)
GET  /api/v1/characters/collection                                        // your gallery: creatures grouped by era, owned vs mystery (self only)
GET  /api/v1/coop                                                         // family goal: season, children progress, reward proposals + your votes
POST /api/v1/coop/propose            { "title","detail?" }                // propose a family reward (proposer = you)
POST /api/v1/coop/vote               { "proposalId" }                     // one vote a month: same idea = take it back, another = move it (v0.583)
POST /api/v1/coop/select             { "proposalId" }                     // parents/admins: break a tie once voting has closed (v0.830)
POST /api/v1/coop/grant              { "proposalId" }                     // parents/admins: We did it (SELECTED with the gate met, or EARNED); sets doneAt
POST /api/v1/coop/plan               { "proposalId","date","time?","addToCalendar" } // parents/admins: Plan it (v0.830); date YYYY-MM-DD, time HH:MM or null for all day
POST /api/v1/coop/remove             { "proposalId" }                     // parents/admins: remove a proposal
// GET /coop also carries "homeNudge": "vote" | "pick" | null — "vote" while voting
//   is open and THIS person hasn't voted, "pick" for a parent/admin on a tie (v0.830;
//   src/lib/coop-nudge.ts).
// v0.830 appends: closeLabel ("Dec 20"), votingOpen, card { state: tie|planned|earned|
//   missed|voting|working|done, goal } (src/lib/coop-card.ts), winner, tie { seasonLabel,
//   candidates }, todo (earned, not done), history [{ seasonLabel, outcome: DONE|EARNED|
//   MISSED|TIE|NONE, winner, runnerUp { title, votes } }]. A goal: id, title, detail,
//   seasonLabel, status, votes, gateMet, childrenMeeting, plannedLabel, plannedDate,
//   plannedTime (household local; null time = all day), onCalendar, doneLabel.
//   Proposal status may now be EARNED or MISSED. Votes and new ideas stop after close.
// Anyone may vote, parents included; nobody has to. Select / grant / remove are
//   parent-or-admin on the device API; on the web they need the admin PIN.
```

### Calendar — **built (personal calendar, editing, prefs; time model settled v0.521–0.526)**
One read paints the whole Calendar screen for the enrolled person, mirroring
`src/app/calendar/personal-calendar.tsx`: their saved view and filters, events with
colours already resolved server-side from their colour prefs, the 42-day month grid
and per-day dots, and the options-drawer data. Writes cover create, update and
delete (including recurring scope) plus prefs and reminders on subscribed events.

**Time model — read this before touching a date field.** Events are stored as real
`startsAt`/`endsAt` instants. The payload flattens each event into **per-day
segments** for layout (`dayISO`, `startMin`, `endMin`, where **`1440` means
end-of-day and is never an editable clock value**) and separately carries the
event's **true bounds** for editing (`startDayISO`, `startMinExact`, `endDayISO`,
`endMinExact`). An editor must load the exact bounds, so an overnight event opens
whole no matter which day-segment was tapped. **Midnight is `00:00` on the next
day, never `23:59`**; clock values stay in 0–1439. All-day events are **inclusive**
in the UI but **exclusive on the wire and in storage**: for `allDay: true` the
`endDate` a client sends is the day *after* the last covered day, so a one-day
all-day event on the 4th sends `date: "…-04"`, `endDate: "…-05"`. The client does
the ±1 conversion (−1 when loading into the form, +1 when saving) — see
`computeTimes()` in `src/lib/calendar/create-event.ts`. For a **timed** event
`endDate` is the real end day (used for an overnight or multi-day span), not
exclusive. The server rejects an end at or before the start.
```
GET  /api/v1/calendar?view=<month|week|three_day|day|agenda>&date=YYYY-MM-DD
     // both params optional: view falls back to the person's saved view, date to today
200: { "today","view","date","heading","timezone",
       "rangeDays":[ISO],"prevDate","nextDate",
       "events":[ CalEvent ],
       "nowColor",
       "monthDays":[ISO],                       // 42-day grid containing `date`
       "monthDots":{ ISO: [color,...] },        // up to 3 colours per day
       "options": CalendarOptions }

CalEvent: { "id","eventId","title","location":str|null,
            "dayISO","startMin","endMin","timeLabel",        // this day's segment (1440 = end of day)
            "startDayISO","startMinExact",                   // the event's true bounds —
            "endDayISO","endMinExact",                       //   use these to open the editor
            "allDay":bool,"color","memberColors":[str],"isFamily":bool,"shade":bool,
            "kind","bgKey":str|null,"ownerName","whoLabel","notes":str|null,
            "didNotAttend":bool,"attendees":[{name,state}],
            "ownerId":str|null,"eventTypeId":str|null,
            "reminders":[int],"reminderUserIds":[str],"memberIds":[str],
            "calendarName":str|null,"recurring":bool,"recurLabel":str|null,
            "external":bool,"schoolType":str|null,"schoolClassName":str|null,
            "background":bool,"feedTitle":str|null }   // v0.788: work/backpacking drawn behind; a work feed's own title

CalendarOptions: { "people":[{id,name,color}],
                   "subscriptions":[{id,name,ownerName,color}],
                   "shownPeople":[id],"shownSubs":[id],
                   "showFamily":bool,"showSchoolWork":bool,
                   "canManageFamily":bool,                    // parent or admin
                   "eventTypes":[{id,name,color,defaultMinutes,defaultReminder,backpacking}],
                   "colorPrefs":{ personalizeColors,othersMode,othersColor,holidayColor,
                                  familyColor,nowColor,kindColors,eventTypeColors,subColors },
                   "meColor","holidaySystemColor","familySystemColor","nowSystemColor" }

POST /api/v1/calendar/event
     { "title","date":"YYYY-MM-DD","allDay":bool,
       "start"?:"HH:MM","end"?:"HH:MM","endDate"?:"YYYY-MM-DD",
       //   timed:   endDate = the day the event actually ends (overnight/multi-day)
       //   all-day: endDate = EXCLUSIVE — the day AFTER the last covered day
       "location"?,"timezone"?,"repeat"?,"isFamily"?:bool,
       "kind"?,"eventTypeId"?,"participants"?:[id],
       "reminders"?:[minutesBefore],"reminderUserIds"?:[id],
       "notes"?:str,                  // Events (APPOINTMENT) and Medical (OTHER) only — see below
       "ownerId"?:id,                 // whose calendar; default the caller (v0.580)
       "clientId"? }                                              // offline idempotency key
     → { "status":"ok", "id" }        // validation error → { "error":"validation", ... }

POST /api/v1/calendar/event/update
     { "eventId", ...same fields as create...,
       "occurrenceISO"?:"YYYY-MM-DD",                             // which occurrence was tapped
       "scope"?:"series"|"single"|"future" }                      // default "series"
     // v0.597: occurrenceISO may be the day of ANY piece of the occurrence (the
     //   after-midnight piece of an overnight one); the server resolves it to the
     //   occurrence's start day (occurrenceOfRow). A series edit shifts the
     //   series only by how far `date` moved off that occurrence.
     → { "status":"ok" }

// notes (v0.580): kept only when takesNotes(kind, eventTypeId) — kind APPOINTMENT
//   or OTHER with NO custom eventTypeId (a custom type such as a hockey game
//   stores as OTHER but is deliberately excluded). Trimmed, capped at 500 chars;
//   anything else is stored as null, which also clears a note left by an
//   earlier type. One rule: src/lib/calendar/event-notes.ts (phone: NoteField.kt).
//   On update an omitted "notes" keeps the stored note.
// ownerId (v0.580): resolved once in create-event.ts (resolveOwner) and
//   re-checked — a non-parent can only file under themselves; never trusted
//   from the request. Ignored when isFamily is true.
// Importing an .ics (web 0.581 / app 0.389) adds no endpoint: the file only
//   fills in the New event form, which saves through this same call.

POST /api/v1/calendar/event/delete
     { "eventId", "scope"?:"all"|"future"|"one", "occurrenceISO"? }   // default "all"
     → { "status":"ok" }
     // v0.597: occurrenceISO resolved to its occurrence's start day, as on update
     // non-admins may delete only their own or family events; recurring events and
     // birthdays stay admin/parent-only; feed (subscribed) events cannot be deleted here

POST /api/v1/calendar/prefs
     // every field optional; only the ones present are written
     { "view"?, "shownPeople"?:[id], "shownSubs"?:[id],
       "showFamily"?:bool, "showSchoolWork"?:bool,
       "personalizeColors"?:bool, "othersMode"?:"own"|"grey"|"family",
       "othersColor"?, "holidayColor"?, "familyColor"?, "nowColor"?,   // "#rrggbb" or null to clear
       "kindColors"?, "eventTypeColors"?, "subColors"? }               // { key: "#rrggbb" }
     → { "status":"ok" }

POST /api/v1/calendar/subscribed-reminders
     { "eventId", "reminders":[minutesBefore] }    // v0.774: any event — this person's own; [] mutes it for them
     { "eventId", "reset": true }                  // back to the event's own reminders
     → { "status":"ok" }
     // In GET /calendar events: "reminders" = the viewer's (own, else the event's when they're on it),
     // "eventReminders" = the event's own, "myReminders" = they set their own.
```
Notes: the GET refreshes stale ICS feeds **in the background** (single-flight) and
returns what the database already holds, so a fresh feed shows up on the next load
rather than blocking this one. Colours arrive resolved — the client should not
re-derive them.

### Birthday — **built (v0.589)**
```
GET  /api/v1/me/birthday          200: { "birthday":"YYYY-MM-DD"|null }
POST /api/v1/me/birthday          { "birthday":"YYYY-MM-DD"|null|"" }  // null/"" clears
200: { "birthday" }   400 validation: not a real date, before 1900, or in the future
```
The same `User.birthday` the web profile edits (shown on the calendar yearly);
one rule for both, `checkBirthday` in src/lib/birthday.ts.

### Home-screen widget (Android) — **built (v0.588)**
```
GET /api/v1/widget?scope=family|mine          // anything but "mine" = family
200: { "today":"YYYY-MM-DD", "scope":"family"|"mine",
       "overdueTasks":int,                    // the person's open tasks from before today
       "days":[ { "date", "tasks":[ { "id","title" } ],
                  "events":[ CalEvent ] } ] } // only days with something on them
```
The next 7 days, today included. Events are the Calendar's own `CalEvent`
shape, filtered and colored by the person's calendar prefs
(`personalEventRules`, shared with `GET /calendar`); "family" includes every
active person's events, which then take the person's "others" color. Tasks are
only ever the person's own open general tasks (category OTHER), so the widget
can complete them with `POST /tasks/{id}/complete`.
An all-day event covering several days is listed once, on its first day in
view (v0.588.1); its `endDayISO` (exclusive) says how far it runs.
src/lib/queries/widget.ts.

### Bible reading — **built (v0.204)**
One aggregate read paints the whole Bible screen (mirrors src/app/bible/page.tsx
on a personal device): the family reading deck + coverage, and this person's own
coverage, plan, and hand-marked chapters. The family reading has **no completion
here** — like the web page, family completion is a BIBLE task on the dashboard,
not this screen. Writes go through a shared core (`lib/bible/personal-core.ts`),
the same one the web `"use server"` actions call.
```
GET  /api/v1/reading            the whole Bible screen
200: { "today":"YYYY-MM-DD",
       "family": {
         "havePlan": bool,
         "cards": [ { "iso":"YYYY-MM-DD","passage":"Acts 27-28","label":"Sunday, July 26, 2026" } ],
         "todayIndex": int,               // index of today's card (client centres it)
         "remaining": int,                // days left in the family plan
         "lastDayISO": "YYYY-MM-DD"|null, // when the plan runs out
         "stats": ReadingStats },
       "personal": {
         "color": "#0f5c63",              // this person's colour, for their bars/trophy
         "stats": ReadingStats,
         "plan": PersonalPlan|null,
         "readKeys": [ "Genesis|1", … ] } }
```
`ReadingStats` on the wire:
```
{ "totalChapters":1189, "readChapters":int, "wholeBible":bool,
  "ot": Group, "nt": Group,
  "groups": [ Group, … ] }               // Pentateuch … Revelation
Group = { "label":"Old Testament","chapters":int,"read":int,"percent":int }
```
`PersonalPlan` on the wire:
```
{ "id","name","remaining":int,
  "days": [ { "iso","label","passage","read":bool } ] }   // window −7 … +14 days
```

```
POST /api/v1/reading/plan          create (replacing) this person's plan
request: { "name","bookNames":[ "Genesis", … ],"startISO":"YYYY-MM-DD","chaptersPerDay":int }
200:     { "status":"ok" }
422:     validation   — no books, bad date, empty/over-long plan (message is shown)

POST /api/v1/reading/plan/delete   delete this person's plan (read chapters stay)
200:     { "status":"ok" }

GET  /api/v1/reading/tracker?scope=family|mine   // v0.724 (replaces /reading/eras)
200:     { "bible","ot","nt": Level, "sections":[Level], "books":[Level],
           "milestones":[ { "atISO"|null,"kind","label","detail","days"|null } ],
           "bests":[ { "label","days" } ], "plansCompleted":int,
           "totals": { "chapters","books" },        // 0.886.0, lifetime
           "manual": { "open","startedISO"|null,"untimed","chapters" } }
         Level = { "key","label","kind","testament"|null,"chapters","times","ahead",
                   "progress","sinceISO"|null }. atISO null: before tracking.
         kind: bible | testament | section | book | plan | manual | reset.
         milestones are rolled up (v0.727): a finished level hides the ones it's
         made of; plans kept; latest manual + start over only; at most 5
GET /api/v1/reading also carries family.endsWhenDone and personal.plan.endKind
("DATE" | "DONE") from v0.724; card passages show a day's extra after " + ".

POST /api/v1/reading/tracker       { "scope","action":"reset"|"startOver" } -> the same payload
         reset ends the manual reading; startOver (v0.726) sets every bar to 0%
         (times read kept). Family needs an admin (403 otherwise).
         milestone kind "reset" = a start over

scope=mine (0.886.0): times read, milestones and totals also count the family's
reading and imported history (source "history"); the bars count only this
person's own plan and marks, as before.

GET  /api/v1/reading/library        -> { "plans":[ { "key","name","blurb","kind":"bible"|"nt",
           "fit":"both"|"weekly"|"monthly","length","perDay" } ], "canFamily" }
POST /api/v1/reading/library        { "key","scope":"mine"|"family","startISO","weekdays":[0..6],
                                      "fit":"extend"|"stay","preview"? }
         0.887.0, the plan library. preview -> { "asWritten","extend","stay": { "endISO","perDay" } }
         and saves nothing; otherwise -> { "endISO" }. Family (a parent) is a new draft; mine
         replaces this person's plan from the start date. "weekly"/"monthly" plans always stay.

POST /api/v1/reading/log           { "passage","date":"YYYY-MM-DD","clientId" } -> the mine payload
         0.886.0: a passage read outside any plan. Counts like an added reading
         (times read, totals), never restarts a bar or moves a plan. The same
         clientId twice logs it once. Future dates are refused.

POST /api/v1/reading/plan/add      { "scope","readings":[ "Luke 2", … ],"startISO",
                                     "mode":"add"|"push","preview"? }
         add: additional readings (extras on the same days); push: inserted into
         the plan (counted; later readings move back). "mix" (≤0.728) = push
200:     { "planName","oldEndISO","endISO","rows":[ { "iso","passage","tag","fromISO"? } ] }
         family goes into the published plan that brackets startISO (else the
         last); family needs an admin. tag: "new" | "added" | "moved" | "".
         Readings are extras (v0.724): rows carry isExtra / extra. A plan that
         ends when done (endKind "DONE") always pushes back
         v0.816 — at a pace: send "passages":[ "Ruth","Jonah 1-2" ] and
         "pace": { "kind":"weekly","perWeekday":{ "0":1,"1":2,… } } or
         { "kind":"finish","endISO","weekdays":[0-6] }, plus "byVerses"?: bool
         (days even out by verse count; chapters never split). "readings" is
         then ignored. 200 adds "added":[ { "iso","passage","verses" } ],
         "planWeekdays":[0-6] (the plan's reading days), "chapters","verses"

POST /api/v1/reading/plan/import   { "scope","text","startISO"?,"weekdays"?:[0-6],"preview"? }
200:     { "name","dated","count","firstISO","lastISO","days":[ { "iso","passage" } ],
           "skipped":[string],"saved" }
         undated text needs startISO + weekdays. Mine replaces this person's plan
         from the first date; family (admin) replaces the published family plan
         from the first date, or starts a draft when there is none

GET  /api/v1/reading/plan/export?scope=family|mine
200:     { "name","fileName","text" }   // "# name" then "YYYY-MM-DD, passage" lines

POST /api/v1/reading/mark          tick/untick a day's reading
request: { "passage":"Acts 27-28","read":bool,"iso"? }   // read defaults true; iso (v0.724) picks the day
200:     { "status":"ok" }         // marks exactly that passage's chapters. idempotent

POST /api/v1/reading/books         replace one book's read chapters (staged Save)
request: { "bookName":"Psalms","chapters":[ 1,2,3 ] }
200:     { "status":"ok" }

POST /api/v1/reading/books/bulk    mark/clear whole books (OT/NT read, clear)
request: { "bookNames":[ "Genesis", … ],"read":bool }
200:     { "status":"ok" }
```
Passages are addressed by body, not a `{ref}` path — they carry spaces and
dashes ("Acts 27-28"). This supersedes the earlier `POST /reading/{ref}/complete`
sketch.

### Bible reading — today — **built (v0.829)**

`GET /api/v1/reading/today` (device auth). What the Bible home tile opens.

```jsonc
{
  "family": {
    "plan": "Bible in a year",                       // null when unknown
    "today": [{ "id": "…", "passage": "Psalm 23", "done": false }],
    "late": [{ "id": "…", "passage": "Psalm 21", "dueISO": "2026-11-29" }]   // oldest first
  },
  "personal": {                                      // null without an own plan
    "plan": "Gospels in 90 days",
    "today": { "passage": "John 3", "iso": "2026-12-01", "read": true },   // or null
    "late": [{ "passage": "John 2", "iso": "2026-11-30", "read": false }]  // last week, unread
  }
}
```

Tick family readings with `tasks/{id}/complete` / `uncomplete`, own-plan
readings with `reading/mark` (`{ passage, read, iso }`).

### Workouts — **built** (day-level v0.186; detailed logging v0.191; reworked v0.537–0.579)
Day-level "did you work out / rest" — the lightweight path (no set-by-set
detail). Body `{ "date": "YYYY-MM-DD" }` optional, defaults today. All idempotent.
```
POST /api/v1/workouts/complete     mark the day worked out (placeholder session)
POST /api/v1/workouts/uncomplete   undo a quick "worked out" (empty sessions only)
POST /api/v1/workouts/rest         mark a rest day (excuses the workout task)
200: { "date", "status": "worked" | "pending" | "rest" }
```
Shares the exact web logic (src/lib/workouts/mark.ts).

**The day's plan to log.**
```
GET  /api/v1/workouts?date=YYYY-MM-DD
200: { "date", "loggable": bool,
       "workouts": [ TodayPlanned ],            // every planned workout that day (Core, Arms, …)
       "overdue":  [ { "date", "workouts":[TodayPlanned],     // only when date is today
                       "warmups":[SimplePlan] } ],             // that day's Warm-up/Mobility/Stretching (v0.921)
       "title":str,                             // "Chest · Legs" — blocks.ts dayTitle (v0.608)
       "strip":{ "today","days":[ { "date","task":str|null,"rested","logged" } ],
                 "overdue":[date] } }           // the last 8 days (v0.608)
TodayPlanned:    { "plannedWorkoutId","name","muscleGroup":str|null,
                   "category":str|null,         // WEIGHTS, HIIT… — decides the set logger (v0.608)
                   "exercises":[ PlannedMovement ],
                   "sessionLogged":bool }       // the plan's own session exists (v0.586)
PlannedMovement: { "poolExerciseId","name","metric","unit",
                   "value":num|null,            // what is logged for this day (prefill + "Edit")
                   "loggedAs":{ poolExerciseId,name }|null,   // swapped for the day
                   "stats": MovementStats|null, // WEIGHT movements with history only
                   "tracked":bool,              // false = listed, no number asked (v0.586)
                   "reps":int|null,             // reps logged with a WEIGHT value (v0.586)
                   "skipped":bool,              // skipped for this day (v0.586)
                   "setCount":int,              // sets logged for the day (v0.608)
                   "summary":str,               // "5 sets · top 185 × 1" (v0.608)
                   "last":str }                 // last time's sets, same words (v0.608)
```
`value`/`reps` are the day's top set (heaviest, then most reps), so an older
client reads a multi-set day as its top set.

**One movement's sets (every-set logging, v0.608).**
```
GET  /api/v1/workouts/sets?date=YYYY-MM-DD&slot=<planned poolExerciseId>[&doing=<swap id>][&test=1]
200: { "sets":[ Set ], "loggedAs":{ poolExerciseId,name }|null,
       "last":{ "date","sets":[ Set ] }|null,   // hints; `doing` picks whose history
       "skipped":bool,
       "records":[ { "reps","weight","date" } ],  // best per rep count before this day (v0.610)
       "feedback":{ "effort","hurt" }|null,       // how it felt (v0.610)
       "target":{ "title","scheme",               // the planned scheme's targets (v0.611)
                  "sets":[ { "weight":num|null,"reps","top":bool } ] }|null,
       "suggestion": Suggestion|null,            // one card for this movement (v0.612)
       "recentTop":num|null,                     // heaviest in the last 14 days (big-jump note)
       "name":str, "about":str|null,             // the movement being done and its how-to (v0.613)
       "bar":"barbell"|"ez"|null }              // loaded on a bar (v0.791): plates on each set
Set: { "weight":num|null, "reps":int|null, "seconds":int|null }
v0.707: `test=1` (opened from the month's test card) makes `last` the last
TEST: the most recent earlier day every hold in the test was logged with one
set (null when there's none). The day payload's exercises do the same: a
movement in `coreTests` carries the last test's summary in `last`.

POST /api/v1/workouts/sets
request: { "date","plannedWorkoutId","slotId","loggedId",   // loggedId = a swap, else slotId
           "metric":"WEIGHT"|"REPS"|"DURATION","unit",
           "sets":[ Set ],                      // every saved set, in order; [] clears
           "completedOn":"YYYY-MM-DD"|null,     // set when logged late
           "open":true|false }                  // v0.716: sets left to tick, Log not pressed
200: { "date","status":"saved" }   404 not_found: the slot isn't in that plan
```
A replace, so the same call adds, edits and removes, and a queued offline copy
is safe to replay. One implementation: `logMovementSets` (src/lib/workouts/mark.ts).

**How it felt, and weekly training (v0.610).**
```
POST /api/v1/workouts/feedback
request: { "date","slot",                      // slot = the planned movement
           "effort":"EASY"|"SOLID"|"HARD"|"TOO_HARD"|null,
           "hurt":"NECK"|"SHOULDER"|"ELBOW"|"WRIST"|"UPPER_BACK"|"LOWER_BACK"|
                  "HIP"|"KNEE"|"ANKLE"|"OTHER"|null }
200: { "date","status":"saved" }              // the whole answer; both null clears
                                              // a hurt (not OTHER) also marks that area sore (v0.675)

GET  /api/v1/workouts/weekly
200: { "weeks":[ { "start","days","sets","minutes","trained",
                  "kinds":{ "lift","cardio","conditioning","sport","other" },  // days of each (v0.671)
                  "planned":int,                // workout days the plan had
                  "dayList":[ { "date","kinds":[kind],"label",               // Sun..Sat
                                "status":"done"|"planned"|"missed"|"rest"|null } ] } ],  // 12, oldest first
       "inARow":int }                          // records.ts weeksInARow
```
**Sore spots (v0.675).** Kept until marked better, never cleared on their own.
Also in the workouts payload as `heat.sore`; the day carries `sore: [area]`.
```
GET  /api/v1/workouts/sore
200: { "sore":[ { "area","since","from":string|null } ] }   // from: the movement whose "Something hurt?" marked it
POST /api/v1/workouts/sore
request: { "area":"NECK"|"SHOULDER"|"ELBOW"|"WRIST"|"UPPER_BACK"|"LOWER_BACK"|"HIP"|"KNEE"|"ANKLE",
           "sore":true|false }                 // false = better
200: { "sore":[ … ] }                          // the spots now marked; safe to replay
```
Adjust today's Hurt takes the same areas (the v0.658 ones — shoulder, elbow,
back, hip, knee, legs — are still read), plus `"replace":bool` (default true):
each movement left out gets a stand-in from the person's recent lifts, shown
in the preview as a line with `"standIn":true`, and opened in the logger as
that slot's swap. The preview also says `"canReplace"`. The day suggestion
`sore` answers `around:<AREA>` to make today a Hurt day on that area.

**Day suggestions, v0.676.** `game` (legs:light · legs:swap) on the workouts
day payload's `suggestion`, answered through `workouts/suggestion` as before.
Adjust modes gain `legs` (leg lifts at 70%), and Hurt takes area `LEGS` with
`"why":"game"`. 0.884.0: the cards are `sore`, `game` and the movement card
`hurt-swap`; `back`, `tournament`, `toobig`, `balance`, `hard`, `lighter`,
`next` and `stall` went.

**Family WOD, v0.679.**
```
GET  /api/v1/workouts/family-wod[?choices=1]
200: { "parent":bool, "next":Wod|null, "ahead":[Wod], "past":[Wod],
       "suggestions":[ { "id","date","hiitWorkoutId","name","byId","by","note" } ],
       "people":[ { "userId","name" } ],
       "choices"?:[ { "hiitWorkoutId","name","typeLabel","minutes","kind","movements":[string],"about" } ] }  // movements/about v0.680
GET  /api/v1/workouts/family-wod?id=<id>   200: { "wod": Wod|null }
Wod: { "id","date","hiitWorkoutId","name","type","typeLabel","movements":[string],
       "members":[ { "userId","name","how":"ASSIGNED"|"JOINED" } ], "who","mine":how|null,
       "board":[ { "userId","name","result","version":"RX"|"SCALED"|null,"rank","bestYet" } ],
       "waiting":string|null, "logged":n }
POST /api/v1/workouts/family-wod          // returns the GET payload
anyone:  { "join":"<id>", "on":bool } | { "suggest":{ "date","hiitWorkoutId","note"? } } | { "withdraw":"<id>" }
parents: { "set":{ "date","hiitWorkoutId","users":[ids],"suggestionId"? } } | { "remove":"<id>" } | { "decline":"<id>" }
```
Suggestions are all waiting ones for a parent (ADMIN or PARENT), the person's
own otherwise. The day payload carries `familyWod`: a Wod plus `plan` (a
conditioning card, `plannedWorkoutId` "fwod_<id>", logged through
`workouts/conditioning/log` as usual) when the person is in it, and `inPlan`
when their own plan already has the workout.

**Workout pauses, v0.678.**
```
GET  /api/v1/workouts/pause
200: { "pauses":[ { "kind":"household"|"admin"|"personal","id","label","reason":"SICK"|"HURT"|"VACATION"|"OTHER"|null,
                    "from","to" } ] }        // now and ahead; household ones from Admin
POST /api/v1/workouts/pause
request: { "reason":"SICK"|"HURT"|"VACATION"|"OTHER", "from"?:"YYYY-MM-DD", "until":"YYYY-MM-DD" }
         // v0.680: from defaults to today, may be up to a year ahead; at most 180 days long;
         // the person's own pauses it overlaps are trimmed, split or removed
      or { "end":"<pause id>" }              // ends it now (today is a normal day again); one ahead is removed
200: { "pauses":[ … ] }
```
The day payload carries `paused` ("Workouts paused · Sick through Fri, Nov 14")
or null; strip days carry `paused` and read as `restPlanned`.

**Swapped days, v0.677.** The game card may carry `swap:<weekday 0–6>` ("Swap
with Friday"): today and that day trade plans for this week. The day payload has
`swappedWith` (a weekday name or null); answering key `swap` with `undo` puts
both days back. Every plan read for a date follows the swap.

**Programs (v0.611).**
```
GET  /api/v1/workouts/programs
200: { "choices":[ ProgramChoice ], "active": ProgramInfo|null, "invite":bool }
ProgramChoice: { "key","name","blurb","weeks","defaultDays":[weekday],
                 "days":[ { "name","row":bool,
                            "roles":[ { "key","label","muscleGroup","main","optional","scheme",
                                        "defaultId"|null,"options":[ {id,name,best} ] } ] } ] }
                 // best: highest weight logged for that movement, or null (v0.619)
ProgramInfo:   { "key","name","week","weeks","label","intent":"LIGHT"|"TEST"|null,
                 "blockDone":bool,"maxes":[ { "poolExerciseId","name","weight" } ] }

POST /api/v1/workouts/programs/start  { "key","days":[weekday per program day],
                                        "picks":{ "<day>:<slot>": poolExerciseId|null },
                                        "tops":{ poolExerciseId: recent top weight } }
POST /api/v1/workouts/programs/end    { "restore":bool }   // true: back to the old plan
POST /api/v1/workouts/programs/version/forget  { "key" }   // forget your version (v0.666)
POST /api/v1/workouts/extras         { "date","kind","ref" }  // add to one day (v0.667) → { status, id }
GET  /api/v1/workouts/swap                                  // Swap day (0.883.0): { canSwap, options: [{ dow, date, label, title, game }] }
POST /api/v1/workouts/swap           { "withDow" }            // trade today with that weekday, this week only
POST /api/v1/workouts/extras/remove  { "id" }                 // take it off the day
GET  /api/v1/workouts/lift-next?movement=<poolExerciseId>  // { next: { date, weight, reps } | null } (v0.670)
POST /api/v1/workouts/programs/block  { "raise":bool }     // end of a block
POST /api/v1/workouts/programs/maxtest { "programId"?, "use":{ poolExerciseId: bool } }  // v0.868
POST /api/v1/workouts/programs/max    { "poolExerciseId","weight" }   // 0 clears
POST /api/v1/workouts/invite          { "answer":"later"|"never" }
200 (each): { "status":"ok" }
```
Starting writes the caller's weekly plan (`PlannedWorkout` rows with each
movement's `scheme`) and keeps the old plan to restore. `GET /api/v1/workouts`
also returns `program` (ProgramInfo for that day, or null). Progress points
carry `intent` ("LIGHT"/"TEST"), drawn hollow. Rules:
src/lib/workouts/programs.ts (`targetsFor`); running a program:
src/lib/workouts/program-run.ts.

v0.619: a slot's options are every active movement in its muscle group or whose
name matches the slot (pull-ups, deadlifts), any category. A timed movement
(logs as DURATION) keeps its metric when a program writes it. On a 5/3/1 set,
the movement's target sets carry `pct` (fraction of the training max). `GET
/api/v1/workouts` also returns `conditioningDone: [ { name, result|null } ]`,
the conditioning logged that day. A conditioning session no longer counts as
an unplanned workout that completes the day.

**Programs and My plans (v0.620).**
```
GET  /api/v1/workouts/programs → adds "current": { "warmup":bool, "cardioDays":[weekday], "conditioningDays":[weekday] }
     ProgramInfo.maxes[] adds "step" (the end-of-cycle raise to start from: 10 lower body, 5 upper; half in kg)
POST /api/v1/workouts/programs/start  adds, all optional:
     "maxes":{ poolExerciseId: training max },          // wins over "tops"
     "schemes":{ "<day>:<slot>": scheme },              // a companion lift's own sets
     "added":[ { "day", "poolExerciseId", "scheme"|null } ],
     "warmup":bool, "cardioDays":[weekday], "conditioningDays":[weekday]
     // "days" may repeat a weekday (two program days on one day)
POST /api/v1/workouts/programs/block  { "raises":{ poolExerciseId: amount } }   // 0 holds that lift
GET  /api/v1/workouts/plan/saved          → { "plans":[ { "id","name","summary","savedOn" } ] }
POST /api/v1/workouts/plan/saved          { "name" } → { "status":"ok","id" }   // 400 when the plan is empty
POST /api/v1/workouts/plan/saved/rename   { "id","name" }
POST /api/v1/workouts/plan/saved/delete   { "id" }
```
Programs: `wendler-531` (5/3/1, 4 days, deload week 4, + sets, Triumvirate
assistance), `wendler-bbb` (adds 5 × 10 at 50% after the main sets, none in
the deload), `wendler-beginners` (3 days, two lifts a day, FSL 5 × 5, 3-week
cycles, no deload), `wave-loading` (3-2-1 twice, rising weekly, week 4 light),
then `sets-of-ten`, `full-body-3`, `get-moving`, `maintain`. The old key
`strength-waves` reads as `wendler-531`. A target set adds `plus: true` on a
"+" set (as many good reps as you can). A saved plan is a SharedPlan with
status PRIVATE: only its owner lists or uses it (open it with
`plan/shared/use`), and it never shows under household plans or in Admin.
Starting a program saves the plan it replaces there first (skipped when empty
or the same as the last saved). Without the extras an older client gets the
program's rowing as before; with them, a day the old plan had cardio or
conditioning on keeps it, a program's rowing day reads "Rowing · <program>",
and a new day gets "Cardio" or "Conditioning" (picked on the day). Only a main
lift's target title names the program and week; a companion lift's names the
week only when it's light or a test.

v0.621: a program slot's option adds `timed: true` for a movement logged by
time; a target set adds `warmup: true` on a 5/3/1 warm-up set (40/50/60% ×
5/5/3, before the main sets, none in a light week). Companion slot labels are
types (Push, Pull, Hinge, Core, Legs, Hamstrings). The week's activity readout
gives rowing in metres and other distance in the household unit.

v0.897: the dashboard read (`GET /api/v1/dashboard`) adds `holiday`: null, or `{ key, label, text
(with {name}; null keeps the usual greeting), icon (one SVG path, 24 × 24, stroked), image (the
owner's picture, /api/v1/avatars/…), color }`.

0.916.0: on the device person's birthday, `holiday` is `{ key: "birthday", label: "Birthday", text:
"Happy birthday, {name}!" }`, with that day's holiday greeting after it, name left out, if there is one.

0.918.0: check-and-replace tasks. `POST /api/v1/tasks/add` and `/tasks/:id/update` take `check: { checks:
[6, 9], replace: 12, lastReplaced?: "YYYY-MM-DD" }` (months after the last replacement; it wins over `recur`).
One open task at a time: completing it (`/complete`) is "still good" and opens the next check; at the last
check it's a replacement. `POST /api/v1/tasks/:id/replaced` marks it replaced, and the checks start over from
today; `/uncomplete` puts back the latest answer. Dashboard tasks and `GET /api/v1/tasks` open rows add
`check: { last }` and the line ("Check 1 of 3 · replaced Jun 3") as `subtitle` / `repeat`; `edit-data` adds
`check: { checks, replace, lastReplaced }`.
0.931.0: open rows' `check` adds `lastReplaced`, `replaceBy` (YYYY-MM-DD) and `early` (its check isn't due yet).
`/complete` before the check is due is taken back (the task stays open, nothing moves); `/replaced` works any time.
0.919.0: `check` also takes `dueMinute` and `reminders` (same meaning as a task's; the request's own
`dueMinute`/`reminders` count too), put on every check. `edit-data` returns them at the top level and in `check`.
An update with no `reminders` keeps them.

0.920.0: sport calendars' play days. `POST /api/v1/sport/playing { eventId, dateISO, playing, userId? }` says
"I'm playing" / "Not playing" for one game from a sport-flagged subscribed calendar (your own, or anyone's for a
parent). A feed's games count for a person (the "Did you play?" prompt, planning around games, the day's sports)
only on the weekdays set for them on the feed (`ExternalCalendar.playDays`, web admin), every game when none are
set, with single-game answers on top. Calendar events from such a feed add `play: [{ userId, name, playing }]`;
a game its owner isn't playing has `didNotAttend` and their attendee mark DECLINED.

0.922.0: `POST /api/v1/sport/playing` takes any sport event (a sport event type too, not just a feed's game),
before or after it. Not playing on a non-feed event is the same `SportSkip` as "No" to "Did you play?": it stops
the event counting for that person (planning, the day's sport) and their day's sports show it `state: "skipped"`
with `ended: false`. Calendar events add `play` for every sport event with people on it.

0.923.0: `GET /api/v1/workouts` for today adds `lateDone: [{ date, workouts:[TodayPlanned], warmups:[SimplePlan],
liftMore: LiftMore|null }]` — late workouts finished today (sets logged today for an earlier day in the overdue window,
`completedOn`), which `overdue` no longer lists. `workouts` includes the day's extras, so Lift more's lifts show.
`liftMore` on a past day is offered only when that day was logged late today; `POST /api/v1/workouts/lift-more`
with that day's `date` adds to it. Today's own `liftMore` is unchanged.

0.924.0: one rule for a day, on time or late. `overdue` lists a day until everything on its plan (lifts, warm-up,
cardio) is done or skipped, the rule that settles its workout task; a rest day or a plain "I worked out" closes it.
Its `workouts` are every lifting entry (logged ones too, and Lift more's), and it may have none left, only warm-up or
cardio. Each `overdue`/`lateDone` day adds `cardio: [SimplePlan]`, and `overdue` days carry `liftMore` too. One
cardio covers every workout trained that day: a Cardio plan is done by cardio logged for the day, logged on the day
for another day, or on a day the day's workout was logged late. `SimplePlan.coveredBy: { name, date } | null` names
covering cardio logged for another day. `lateDone` is on any date (late workouts finished on it), and the response
adds `loggedLateOn: [date]` for a past day logged late. Home's `workoutOverdue`, the EXERCISE bar's `overdue` and a
workout row's `isOverdue` all come from the same late list.

0.924.1: a day is late only until it comes back up. Once everything still open on it (by `workoutKey`: lifting by
muscle group or name, cardio, warm-up, mobility, stretching, conditioning) is planned again on a later day through
today, or a program starts or begins a new cycle after it, it leaves `overdue`: it's missed, its task still open.

0.928.0: `POST /api/v1/workouts/sets` takes `missed: true` on a set (a Max test single tried and not made). It's kept
apart from the logged sets, never a lift or a best; the movement's log returns it in place with `missed: true`. Target
sets of a Max test carry `attempt: true` on the singles that can be missed. In the Max test week, program `maxes`
carry `est`, the estimated max (training max ÷ 0.9).

0.930.0: Weekly training's `dayList` entries carry `late: true` when the day's work was logged on a later day.

0.929.0: a movement's log adds `bestSeconds`, a hold's longest time before the day (either side, any weight), or null.

v0.904: GET `/api/v1/game-time/week?userId=&offset=` (weeks back, 0 = this week) returns `{ week: { userId,
start, end, label, range, days: [{ date, label, minutes, games: [{ game, minutes, platform }], sessions: [{ game,
source, platform, start, end, minutes, capped, openEnd, live }] }], total, average, previous, games, older, newer } }`
(v0.904.4: `openEnd` on a session cut at screen time, when the game was closed; `minutes` is the time counted),
for the caller or a person they can see. The collector's ingest takes `sessions` per day (collector 5.9.0+).

v0.903: the day read adds `liftMore`: null, or `{ group, groups: [{ group, label, lifts: [{ id, name,
scheme }] }] }` once every lifting entry of today's plan is done (its group first). POST
`/api/v1/workouts/lift-more` `{ date, group, ids }` adds them as a day extra (a WEIGHTS entry "More chest",
id `extra_…`, removed like any extra); POST `/api/v1/workouts/lift-more/dismiss` `{ date }` puts the card
away for the day. GET `/api/v1/workouts/extra-lifts` returns `{ lists: [{ group, label, lifts, saved }],
choices: { GROUP: [{ id, name }] } }`; POST it `{ group, ids, reset? }` to save a list (reset: the defaults).
New programs `arnold-split` and `phat`; new schemes `reps:10-6-4` and `speed:6x3@65`, targets as usual.

v0.902: USMC HITT. The day read adds `hitt`: `[{ plannedWorkoutId, type, n, title, done, started }]`, each a
session card (type WARRIOR | ATHLETE | COMBAT | RELOAD | COMPANY, card n = the program week). GET
`/api/v1/workouts/hitt?date=&plannedWorkoutId=` returns `{ session }`: the entry plus `card` (`{ title,
sections: [{ key, title, part: "list"|"lifts"|"circuit", lines: [{ name, sets?, reps?, yards?, time?, rest?, shown,
standIn?, marker? }], circuit?: { work, rest, rounds }, notes?, text? }] }`), `state` (`{ ticks: [section index],
lifts: { name: [{ weight, reps }] }, rounds: { "index": n } }`), `last` (each lift's sets last time) and `gear`
(`[{ key, label, have }]`). POST it `{ date, plannedWorkoutId, state, finish? }` to save; `finish` logs a HIIT
session with the lifts' sets. Program choices add `hitt` and `gear`.

v0.901: the movement set log adds `interval`: `{ every, reps }` or null, sets started on a clock
(Simple & Sinister); the app's Start runs the day's clocked movements in order, a minute apart, logging
each set (`logNext`) as its time runs out. `flows` can hold `kind: "clock"` for them; the log's own `flow`
stays null (one movement after the other). New schemes: `interval:10x10/30`, `amrap:5`, `ladderup`,
`train:9`; their targets come as usual.

v0.899: each of the day read's `picks` adds `suggest`: `{ hiitWorkoutId, name, type, minutes }` or null, the
conditioning rotation's workout for the day (done longest ago, gear on hand, 30 minutes or less, not the
same type as the last one). Opening it opens that workout as the monthly benchmark's does.

v0.894: the day read (`GET /api/v1/workouts`) adds `flows`: `[{ kind: "pairs"|"circuit"|"density", title,
moves: [{ slot, workoutId }] }]`, program lifts done together today (5/3/1 assistance, Odd squad's
density pair). The movement log's `flow` can also be "density".

v0.893: the movement set log adds `flow` ("pairs" | "circuit" | null): the order its rotation
workout is done in; the app lays the day's sets out in that order (pairs alternate a set of
each, circuits go round by round).

v0.890: `pyramid.side` is "alternate" (curl-up: switch the bent knee every hold), "each" (bird dog:
both sides every rep, switching every hold) or "block" (side plank: the set on one side, then the
other); the app runs the pyramid one movement at a time from the first open set.

v0.888: the movement set log adds `pyramid` (`{ "hold": 10, "side": "each"|"legs"|null }`,
null when not a pyramid) for a pyramid-holds movement (scheme `pyramid:6-4-2x10`, McGill
Big 3): its target sets are the rungs (reps = holds), `sides` is false, and its target
scheme reads "6-4-2 · 10 s holds each side". The app runs the day's pyramid movements
round by round with its guided timer.

v0.642: the movement set log adds `sides` (true for a movement done a side at
a time — a set per side). Core workouts' side-at-a-time movements always have
an even number of sets.

v0.641: `GET /api/v1/hockey` sections add `kind` ("hockey" or "skating") and
`eventTypeId` (the type "Add" uses for that section: a public skate never
gets the hockey type). `eventTypeId` at the top stays for older apps.

v0.640: the movement set log adds `repsUnit` ("yd" / "m" for a carry, else
null): the reps field is the distance walked, and the target reads "3 × 40 yd".

v0.639: `GET /api/v1/workouts` `workouts[]` add `core` (true for a Core day,
whose movements the clients log on one screen). The WEIGHTS category's label
is "Strength".

v0.638: `POST /api/v1/workouts/plan/add-pool` takes `warmup` ("lib:<key>" or
one's own routine id) for a Warm-up, set as it's created. The home card's
workout `title` is the day's main workout (program lifts, else strength incl.
a Core day, else conditioning, else cardio) and `subtitle` the rest, once
each, never the warm-up.

**Core days (v0.637).**
```
GET  /api/v1/workouts/core-workouts         → { "workouts":[CoreWorkout] }
     CoreWorkout: { "id","name","minutes","gear","mine":bool,"moves":[Move] }
     Move: { "name","poolExerciseId"|null,"kind":"REPS"|"TIME"|"WEIGHT","sets","min","max","label" }
     // TIME: min/max are seconds. Library ones first ("lib:<key>"), then the caller's own A–Z
POST /api/v1/workouts/core-workouts         { "id"?,"name","moves":[{ "poolExerciseId","kind","sets","min","max" }] } → { "status":"ok","id" }
POST /api/v1/workouts/core-workouts/delete  { "id" }                  // core days drop it from their rotation
POST /api/v1/workouts/plan/core             { "day","rotation":[id],"test":bool } | { "plannedWorkoutId","rotation","test" } → { "status":"ok","id" }
```
A Core day is a Weights · Core plan entry with a rotation. The server keeps
its movements on the workout now due (`syncCoreDays`, run when the plan or a
day is loaded): the next workout once the current one was logged on an
earlier day (a missed week repeats it), and on the first core day of a month
the Marine Corps PFT plank (`hold:1x70-225`) first. `GET /api/v1/workouts/plan`
workouts add `core` ({ rotation, test, at } or null); `plan/options` adds
`coreWorkouts`. Set schemes add `hold:SxMIN-MAX` (timed holds, seconds), and
a movement's `target.sets[]` carry `seconds` for those (reps 0).

**Warm-up routines (v0.622).**
```
GET  /api/v1/workouts/warmups         → { "routines":[ { "id","name","steps":[Step],"mine":bool } ] }
     Step: { "name","kind":"REPS"|"TIME","amount"?,"seconds"?,"sides"? }
     // library ones first ("lib:<key>"), then the caller's own A–Z
POST /api/v1/workouts/warmups         { "id"?,"name","steps":[Step] } → { "status":"ok","id" }   // a "lib:" id saves a copy
POST /api/v1/workouts/warmups/delete  { "id" }                        // entries using it become a plain check
POST /api/v1/workouts/plan/warmup     { "plannedWorkoutId","warmup":id|null }
POST /api/v1/workouts/day-warmup      { "date","plannedWorkoutId","warmup":id|null }   // v0.711: that day only
```
v0.659 Mobility: category `MOBILITY` (a plan entry with no movements, done
with `POST /workouts/warmup` like a Warm-up, and counting toward the day
unlike one); `GET /workouts/warmups?kind=mobility` lists Mobility routines
(library ids `lib:mob-*`), `POST /workouts/warmups` takes `kind`; steps add
`cue` (how to do it). A Mobility entry's `warmup` is one routine id or
`rot:<id>,…` (weekly); `plan/add-pool` accepts either for Warm-up or
Mobility. `simple[]` items can be `category: "MOBILITY"`; section kinds add
`MOBILITY` (after Conditioning by default).

`GET /api/v1/workouts` `simple[]` adds `routine` (a Warm-up's routine or
null); `GET /api/v1/workouts/plan` workouts add `warmup` (the id or null);
`GET /api/v1/workouts/programs` adds `warmups` (routines) and
`current.warmupRoutine`; `programs/start` takes `warmupRoutine` ("" a plain
check, unset keeps the old plan's).

v0.666: `GET /api/v1/workouts/programs` adds `versions: { [programKey]: {
savedOn, setup, extras } }` — the caller's own version of each program they
changed and then ended or switched (`setup` shaped like `setup` above, ready to
start from; `extras` like `current`). `POST programs/version/forget { key }`
removes one. Starting from a version is an ordinary `programs/start`.

v0.671: `heat.coreMoves: [{ movement, name, kind: "time"|"reps", points:
[{ date, value, weight|null }], best }]` — core movements by their longest
hold or most reps a day (weight as context), for Core's rows. The hinge family
(deadlifts, RDLs, good mornings, back extensions, swings) reports
`muscleGroup` and `shadePrimary` "DEADLIFT" whatever it is filed under.

v0.670: the progress read's `heat` gains `marks: [{ date, label }]` — days
changed by Adjust today or Lighter today ("Sick", "Hurt", "Low energy",
"Short", "Lighter"), marked on a lift's chart. `GET workouts/lift-next`
gives a lift's next planned top set (next planned day within two weeks with
nothing logged yet), or null.

v0.667 (day extras, "+ Additional"): `POST /api/v1/workouts/extras { date,
kind, ref }` adds to that day only — `kind` "warmup" (0.882.0: a second
warm-up, category WARMUP in `simple[]`), "mobility" or "stretching" with a
routine id (`GET workouts/warmups?kind=`), or "iso" with an isometric workout
id (`GET workouts/core-workouts?kind=iso`). On `GET /api/v1/workouts` an
isometric extra is a `workouts[]` entry (`core: true`, category ISOMETRIC) and
a routine is a `simple[]` entry, both with `extra: true` and a
`plannedWorkoutId` of "extra_<id>" that every set, skip and done call
accepts. Extras never count toward the day being done. `POST
workouts/extras/remove { id }` takes one off.

v0.813: `GET /api/v1/workouts` adds `tracked: [ { sessionId, activity, name,
label, distance, minutes, startAt } ]`: walks, runs, rucks and hikes tracked
in the app (and backpacking trip days), listed with the day's workouts and
left out of `loggedOther`. The home card's workout names use `name`
("Walk · 2.1 mi").

v0.623: `GET /api/v1/workouts` adds `loggedOther: [ { name, lines: [ { name,
summary } ] } ]` (logged that day outside its plans, cardio and conditioning
left out) and `loggedAny` (anything logged). A target set adds `supplemental:
true` on BBB / FSL sets.

v0.624: a program slot's options may include library movements not yet in the
pool, `{ id: "lib:<key>", name, best: null, add: true }`; `programs/start`
accepts "lib:<key>" in `picks` and `added` (they join the pool first).
`plan/share` answers `{ status: "shared" }` for a parent, else `"pending"`.
`GET /api/v1/workouts` adds `rested`.

v0.625: `GET /api/v1/workouts` `title` is the program's name on a day in a
running program, else the kinds of work ("Weights", "Cardio & weights"), not
the muscle groups; `program` is null on days before the program started.
`loggedOther[]` adds `label` (a game logged from the calendar by its event
type, e.g. "Hockey game"; otherwise the name), and a game's line is that label
with "Done". A companion slot's options include pool movements typed from
their names when untagged ("lunge" → Squat), and untyped weights movements
of the slot's muscle group.

v0.626: `GET /api/v1/workouts` `title` on a program day is the program and the
day's main lift ("5/3/1 · Bench press"), as on the home card. A game from a
subscribed calendar (no event type) is labelled by the calendar's name, else
"Sport". `GET /api/v1/workouts/programs` adds `setup` (the running program as
its setup shows it: `{ key, days, picks, removed, schemes, added, maxes }`, or
null) and each slot option adds `about`. `programs/start` takes `next: true`:
the running program carries into its next block with these changes (same
start date; maxes as sent), and plan entries the setup doesn't cover stay.
`GET /api/v1/workouts/plan` movements add `about`.

v0.656: `POST /api/v1/workouts/sport-session` { sessionId, minutes?, effort?,
hurt? } — change a calendar-confirmed session; minutes only when its event
type has `sportFlexTime` (new EventType column, migration 144). `loggedOther`
entries add `sport: { sessionId, minutes, flexTime, effort, hurt }`. Go light
`minutes` accepts 0 (any).

v0.655: a Warm-up entry's `warmup` may be a routine id, `"match"` (fits the
day's lifts, rotating among the matches weekly) or `"rot:<id>,<id>…"` (a
weekly rotation); `POST /workouts/plan/warmup` accepts all three. The day's
warm-up `routine` is resolved for the date, and on any day with a strength
entry it ends with Shoulder prep unless it already has rotator cuff work
(a plain check then becomes the "Shoulder prep" routine).

v0.658: `POST /api/v1/workouts/adjust` (today only; replaces `go-light`) —
`{ action: "short", minutes: 15|30|45, picks: [weights|cardio|conditioning],
cardioMin: 10|15|20 }` → `{ items: [{ label, minutes|null }], total, fits,
need, fixes: [{ label, drop?, minutes? }], weightsMin, conditioningMin,
available: { weights, cardio, conditioning } }`; `{ action: "preview", mode:
low | sick (how: light|easy) | hurt (area: shoulder|elbow|back|hip|knee|legs) }`
→ `{ title, tag, note, lines: [{ label, detail, dropped }], empty }`;
`{ action: "apply", mode, … }` (as above; a Short on time that doesn't fit is
a validation error); `{ action: "undo" }`. `GET /api/v1/workouts` replaces
`goLight` with `adjusted` (`{ mode, label, dropped: { plans, movements } }` or
null) and leaves dropped entries out of `workouts`, `simple`, `conditioning`
and `picks`.

v0.651: `GET /api/v1/workouts/strip?page=N` — one 8-day page of the week strip
(0 = up to today, + ahead, − back; clamped −8..4) → { days, overdue, today,
page }. Strip days add `planned` (the plan has a workout that weekday).
`GET /api/v1/workouts?date=` takes future dates (the plan's preview).
v0.690: `training.endurance.level` follows the same rise-and-ease rules (see
training-heat.ts); carries resolve to a group (farmer → ARMS, suitcase and
one-arm → CORE, overhead → SHOULDERS), also when filed under FULL_BODY.

v0.689: `training.groups[]` items may add `since` — "+31% since you started"
(each main movement's best of the last 6 weeks against its first 3 weeks,
averaged; 8 weeks of history needed). `level` is now earned by progress over
12 and 26 weeks and eases back when it stops (see training-heat.ts); shape
unchanged.

v0.664 Training heat map: the heat object (`GET /api/v1/workouts/progress` and
the web board) adds `training: { groups: [{ group, level, line }], endurance:
{ group: "ENDURANCE", level, line } | null, paused }` — level −3 (cold) to 5
(hot), 0 neutral; `line` says why. `ranges` holds only the "12w" range since
v0.696 (the 12-week summary under a muscle group with no weight charts); it
stays an array. v0.696: full-body lifts (cleans, snatches, thrusters, the
Turkish get-up) count for a muscle, and conditioning moves logged as sets
outside a conditioning workout add minutes to `training.endurance` (their time,
or a minute a set). Shapes unchanged.

v0.663 Stretching: a Stretching plan entry with no movements is a routine,
like Mobility (`warmup` holds one id or `rot:<ids>`, done with `POST
/workouts/warmup`, counts toward the day); `GET /workouts/warmups?kind=stretching`
(library ids `lib:str-*`); `simple[]` items can be `category: "STRETCHING"`.
A Stretching entry from before, with movements, still logs them. Plan options
mark STRETCHING `simple`. The day's `program` and `programTitle` (v0.663):
`program` is null on a weekday the active program put no work on, and the
title is then the day's own plan name ("Core · Core strength").

v0.662 Sport days: `GET /api/v1/workouts` adds `sportDay` — `{ label,
forSport, routine }` when the caller has a sport-flagged calendar event that
day (owner, participant, or a sport feed's owner/member), else null.
`POST /api/v1/workouts/warmup-for` `{ date, forSport }` is accepted and
ignored since 0.885.0 (the planned Warm-up hasn't gone to a sport since
v0.744).
v0.671: `label` is the sport the event's title, event type or calendar names
(v0.745: the type's or calendar's picked sport first, and "Sport" when none
names one, no longer Hockey);
`sportDay.state` is "done", "skip" or null, set with `POST warmup-for
{ date, state }` ("" or null clears) — it only marks the card.

v0.661 Isometric days: `kind: "iso"` everywhere Arms takes `kind` (`plan/core`,
`core-workouts`, `?kind=iso`); plan options add `isoWorkouts`; the entry is
category `ISOMETRIC` with no muscle group. With `test` on, the first
isometric day of a month opens with three max holds (wall sit, dead hang,
push-up hold). Day entries add `coreTests` (the test's pool ids — the plank
on Core, the three holds on Isometric) and `coreTestName` ("Plank test" /
"Monthly test"); `coreTest` stays the plank's id on Core days only.
Arms days: `POST /workouts/plan/core` and `POST /workouts/core-workouts` take
`kind: "arms"`; `GET /workouts/core-workouts?kind=arms`; plan options add
`armsWorkouts`; a plan entry's `core` adds `kind`.

v0.876.13 (always since 0.884.0; `acks` is ignored): `GET push/inbox` hands over again, after 2 minutes, any
notification not confirmed with `POST push/inbox {ids}`. `GET places/live`
and `places/view/live` take `?wake=1` to wake sharing phones (only while
someone is looking).

v0.876.7: `POST workouts/pause` takes a `from` up to 30 days back; the pause
list (GET and POST replies) includes pauses that ended in the last 30 days;
`{ end: id }` on a pause already over removes it. A program's week, cycle end
and next cycle hold through pauses (whole weeks, 4+ days a week).

v0.876.3: every response carries `Server-Timing: app;dur=<ms>`, the server's
own time. `GET workouts/programs?compact=1` sends each movement once in
`moves` ({id: {name, best, timed?, add?, about?}}) and each slot's choices as
`optionIds`; without it, slots carry `options` as before.

v0.876: the game-day suggestion's actions depend on the day. With a
program's own leg lift: `swap:<dow>` (when a day fits), `legs:light`
("Lighter extras"; program lifts stay at full weight) and `dismiss` ("Keep
as planned"). Otherwise `legs:light`, `legs:swap`, `swap:<dow>`, `dismiss`.
`legs:swap` on a program leg day only closes the card.

v0.875: Plan what's next. Program info adds `seventh` ("ask" | "deload" |
"test" | null), `lastWeek` (the cycle's last week under way), `endsOn` (its
last day) and `next` ({kind: "continue" | "switch", key, name} or null).
0.912.0: 5/3/1 programs add `spanEndsOn`, the 7th week's last day (on the
first of the two cycles, counted ahead), and `label` counts across the 7 weeks.

0.915.0: BBB's 5 × 10 with another lift (a variation). A main lift's role in
`choices` adds `suppOptions` (same shape as `options`, library ones "lib:<key>")
on BBB. Start and preview take `picks["<day>:<role>:supp"]` (a pool id or
"lib:<key>"; missing or the same lift keeps the book's 5 × 10 on the main lift)
and that lift's training max in `maxes` by its id (default 85% of the main
lift's). The preview lists it as a `tm` lift keyed "<day>:<role>:supp". The
setup (`setup`, `also[].setup`) carries the pick and its max; program info adds
`supplemental: [{ poolExerciseId, name, weight, of }]`. It moves with its main
lift each cycle; `programs/max` sets it like any training max. Its plan entry has
`programRole` "<role>:supp" and scheme "supp:5x10@50".
`POST workouts/programs/start` takes `plan: true` with `programId`: the setup
is saved to start by itself once that program's cycle ends (in its last week
or after; 400 otherwise). Continue or clear:
```
POST /api/v1/workouts/programs/plan
request: { "programId"?, "kind": "continue" | "clear", lifts? }
200: { "kind" }   404 before the cycle's last week
```
0.879.0: with "continue", `lifts` = { picks: { "<day index>:<slot key>": id },
schemes?: { same keys: sets } } changes next cycle's companion lifts (a pool
id, or "lib:<key>" from the slot's options). 404 when one doesn't fit its
slot. `next.lifts` returns them; they go into the plan when the cycle ends.
The dashboard adds `programPlan` ({name, endsOn, state: "plan" | "done",
continuing}) for Action items, counted in `actionCount`.

v0.783: 5/3/1's 7th week. A program's `label` can read "7th week",
"7th week · deload" or "7th week · test", and `seventhAsk` is true while
that week is under way and not picked. Pick it:
```
POST /api/v1/workouts/programs/seventh
request: { "programId"?, "kind": "deload" | "test" }
200: { "kind" }   404 when the cycle has no 7th week
```

v0.754: an `other` kind may be `endurance` (`@steady.<CARDIO>.<min>`,
`@int.<CARDIO>.<rounds>.<work s>.<rest s>`, or circuit ids; CARDIO is ROW,
RUN, RUCK, BIKE, WALK, HIKE or ROPE). `POST /workouts/programs/start` takes
`finishers` ({weekday: "none" | "core" | "iso" | "carry"[@ids][|test]}) and
`setup.finishers` returns them. `GET /workouts/core-workouts?kind=` also
takes `endurance` and `carry`. What's next `check[].suggest` may be negative
(a missed + set: the max drops); `POST /workouts/programs/block` `raises`
take it (down to a fifth of the max).

v0.753: `heat` adds `restDays` (dates rested on purpose: Rest / skip with
nothing else logged, or paused). Weekly training `dayList[].status` is
also `rest` for a finished day with nothing done and nothing due. An
`other` kind for `POST /workouts/programs/start` may carry its window's
picks: `core|arms|iso@<workout ids>[|test|notest]`,
`mobility|stretching@<routine id>`, `strength:<GROUP>@<pool ids>` (up to 12
ids); such a day is always made fresh.

v0.752: `GET /api/v1/workouts/programs` adds `plateau` (null, or `{title,
why, groups: [{group, movement: {poolExerciseId, name, weight, reps,
since}}], program: {key, name, blurb, days, weeks} | null}`; `program` is
the one to try with your own plan, null when a program that runs on is the
plan). Answer it:
```
POST /api/v1/workouts/plateau
request: { "answer": "light" | "swap" | "keep" }
200: { "answer" }   light: the next 7 days at 60%; each hides it for 4 weeks
```

v0.750: a day two programs share. `GET /api/v1/workouts` adds
`programBlocks` ([] unless two programs have entries that day): each
`{programId, name, plannedWorkoutIds, parts, done, skipped, doneCount,
total}`. Skip one program's workout for the day:
```
POST /api/v1/workouts/program-skip
request: { "date":"YYYY-MM-DD", "programId", "skipped":bool }
200: { "date", "skipped":bool }   404 when that program has no workout that day
```

v0.749: two programs can run at once. `GET /workouts/programs`: `active`
(the first) and each program carry `id`; `also` lists the others, each with
its `setup`. `POST /workouts/programs/start` takes `add` (beside the running
one: its own days only) and `programId` (the program changed or replaced);
`POST /workouts/programs/end` and `/block` take `programId`.

v0.748: `GET /api/v1/workouts/programs` adds `otherDays` (what each weekday
holds now, Sunday first: rest, skip, core, arms, iso, mobility, stretching,
cardio, conditioning, strength:<GROUP>, custom); `active` adds `cycle`,
`lastRaises` ({poolExerciseId: raise}), `check` ([{poolExerciseId, suggest,
reason}], with `blockDone`) and `harder` ({key, name, blurb, days, weeks} or
null). `POST /workouts/programs/start` takes `other` ({weekday: kind}); a day
whose kind matches what it holds keeps it. `GET /api/v1/workouts`: `program`
carries the same fields; a movement's `target` adds `up` ("↑ 5 from cycle 1")
and its title adds "Cycle N" from cycle 2.

v0.905: an `other` value may hold several adds joined by `;`
(`core@a,b|test;iso@c`), up to four, one per kind; the `other` read in
`GET /workouts/programs` returns them the same way. `mobility@id,id,...` with
more than one routine rotates them a week at a time.

v0.909: `warmupMatchDays` (weekdays, 0 = Sunday) puts those days' warm-up on `"match"` while the rest take `warmupRoutine`; the programs read's current extras return `warmupMatchDays`, and each program choice `liftGroups`.

v0.908: `warmupRoutine` may be `"match"` (each day's warm-up follows its muscle group). `GET /workouts/builder` movements carry `muscleGroup` (their own, else the library's).

v0.747: `GET /api/v1/workouts/programs` adds `plan`: `strip` (Monday first:
`day`, `label`, `kind` lift|core|iso|conditioning|cardio|other|rest|none,
`program`), `ends` (the plan's last day or null), `hasPlan`, and `others`
(the other days' workouts when a program runs). A running program changed
from the plan page is `POST /workouts/programs/start` with its own key, as
before (same week).

v0.746: a cardio `SPORT` activity's `label` lists its sports with commas
("Hockey, Soccer"); a `thisWeek.lines` entry names that week's only. Old
sessions whose event is gone take the person's one picked sport.

v0.745: cardio charts: activity keys add `HIKING`, `WALKING`, `CYCLING` and
`JUMP_ROPE` (CARDIO sessions by name); each activity adds `color`; `weeks[]`
adds `parts` (`key`, `minutes`, `color`, bottom first); `thisWeek.lines[]`
add `key` and `color`. `POST /workouts/cardio` takes `hike` and `walk`.
`GET /workouts/weekly`: each week adds `plannedParts` (planned parts plus the
week's sport events; null before they were saved). The dashboard adds
`workoutBlocks` (`{ done, total }` with two or more workouts on the day, else
null). v0.798: the dashboard adds `workoutCard` (`{ items: [{ name, done, detail }],
kinds: string[] }`, same days as `workoutBlocks`, else null; v0.805 `detail` is
the kinds line on the planned workout only, else null). A sport's `label` is the picked sport, else the names, else "Sport".

v0.744: workouts as blocks. `GET /api/v1/workouts` adds `sports` (each sport
event that day: `eventId`, `title`, `label`, `start`/`end` minutes, labels,
`ended`, `state` open|went|skipped, `sessionId`, `minutes`, `flexTime`,
`effort`, `hurt`) and `workoutTime` (`{ time, usual, changed }`, minutes from
midnight or null). `sportDay.forSport` is always false: the planned Warm-up is
never handed to a sport. Sport sessions leave `loggedOther`. New:
`POST /api/v1/workouts/time` `{ date, time }` (null for the usual; no client
calls it since v0.751, kept for older apps) and
`GET`/`POST /api/v1/workouts/usual-times` `{ times }` (seven, Sunday first).
`GET /workouts/weekly`: `kinds` adds `core` and `iso` and counts workouts and
parts, not days; warm-ups never count. Cardio charts add a `SPORT` activity.

v0.743: Family WOD days and choices add `moveNames` (each line's movement
name), for the ⓘ beside each line.

v0.740: `GET /api/v1/summary?goal=0` leaves `familyGoal` out. It needs
everyone's scoring and was most of the response time; the phone asks for it
once and sends `goal=0` when only the range or filter changes.

v0.736: in `GET /api/v1/workouts`, a movement already on an earlier card that
day carries `repeatOf` (that card's name) and `skipped: true`, with no value or
sets; clients leave it off the card.

v0.734: `GET /api/v1/workouts/programs` adds `garageFeet` and
`canEditGarage`; `POST /api/v1/workouts/garage { feet }` (5–200, a parent).
`GET /api/v1/workouts/progress` also lists bodyweight movements (logged in
reps, no weight) as `fixed` series with `unit: "reps"`, `value` the day's
best set. Events from a subscribed calendar marked as work come as `kind:
"WORK"` (still `external`).

v0.733: `GET /api/v1/summary?view=week|month&at=YYYY-MM-DD&f=all|chores|bible|school|workouts`
→ `{ seasonName, familyGoal: { text, kids }, view, from, to, today, filter,
rows: [{ id, name, color, avatarPath, avatarPosition, total, days: [{ date,
pct (null = nothing due), done, due, late, future }] }] }`. A parent's phone
gets everyone, a child's only themselves. A day counts what was due and done
by its deadline, plus late work finished that day (`late`). `GET
/api/v1/summary/day?userId&date` → `{ items: [{ title, category, done,
skipped, doneOn?, from? }], doneCount, assigned }` (a child: own only). A
parent phone's changes (non-GET) are written to the Activity log.

v0.732: `GET /api/v1/workouts/programs` choices add `builder` (Odd squad:
set up with the block builder) and roles add `block` ("A" | "B" | "C") and
`schemes` (option id → its own sets, for finishers); `current` adds `coreDay`
(the Core day's weekday or null). `programs/start` takes `coreDay`: the Core
day moves there (one is made if there's none). Core, Arms and Isometric days
now stay in place when a program starts or ends. New stored schemes:
`ladder` / `ladder:3`, `density:15`, `carry`, `clubs`; a shuttle carry's
`repsUnit` is "lengths". `GET /api/v1/workouts/progress` points add `est`,
`volume`, `total`, `seconds`, `density`; series add `fixed` and `program`
`{ name, label, tm, since }`.

v0.720: `GET /api/v1/coop` proposals add `voterNames` (string[]; parents only,
empty otherwise). A sport's warm-up beside the plan no longer counts toward the
day's workout or `workoutRemaining`.

v0.716: `GET /api/v1/dashboard` adds `workoutRemaining` (string[] | null):
once today's workout is started and not finished, what's left by movement or
plan name; null otherwise. A day's workout is done only when every movement is
finished (all sets ticked or Log pressed) or skipped, and warm-ups and cardio
are done or skipped (a sport's warm-up stopped counting in v0.720).

v0.650: `GET /api/v1/dashboard` adds `workoutRest` ("planned" | "skipped" |
null) and `workoutExtraLogged`; week strip days add `restPlanned`.

v0.646: `GET /api/v1/workouts` adds `restPlanned` — the plan makes this
weekday a rest day and nothing else is planned. `title` is then "Rest day",
and `loggedOther` also lists cardio and conditioning sessions (there are no
sections to show them).

v0.644: `GET /api/v1/workouts` workouts add `coreTest` — on a core day with
the month's plank test, the plank's pool id (it's also the first exercise);
clients show it as its own card. Plan `core` adds `withTest`.

v0.643: `heat` adds `plank: [{ date, seconds, pft }]` — each day's longest
plank (named Plank, Planks, Forearm plank or Plank test), oldest first, with
its PFT points (null under 1:10). The core's benchmark chart.

v0.636: `heat` adds `days: [{ date, groups }]` — groups trained without
weights that day (bodyweight or timed sets, not in a conditioning workout), for
Workout days. `bests` entries can be `kind` "time" (longest hold, seconds) with
`pft` (a plank's Marine Corps PFT points, 40–100, null under 1:10).

v0.635: `GET /api/v1/workouts/progress` adds `heat` — the body map's heat
view: `{ unit, ranges: [{ key, label, groups: [{ group, perWeek, heavyPerWeek,
level, bests: [{ name, kind, reps, from, to }] }] }] }`. `key` is 1w, 4w, 12w,
6m or all; `perWeek` hard sets a week (assisting muscles ½), `heavyPerWeek`
heavy sets a week, `level` 0–3 (none, under 4, 4–9, 10+); `bests` the best
weight at the most common rep count (`kind` "weight") or most reps ("reps"),
at the start of the range and now. Older servers omit it.

v0.627: `GET /api/v1/workouts/progress` `history` is one entry per day:
`{ id, ids, date, label, result, isRest }` — `ids` every session that day (to
delete the day), `label` what was trained with the program it was part of
("5/3/1 · Legs"; a warm-up only when it's all there was, cardio only when
nothing else was). `GET /api/v1/workouts` `program` is the program running on
that day (an earlier one after a change), and `title` on a past day whose plan
has changed is the program and what was logged; with nothing planned, what
was logged. `programs/start` with the running program's key carries it on
(same start and week, plan entries outside the setup kept, a blank training
max kept) instead of starting over.

v0.628: the dashboard's workout task carries `subtitle`: what else the day
holds besides a program's lifts (conditioning by name, cardio, a workout of
one's own), then a game on the calendar that day by its kind and start time
("Hockey game 7:30 PM"); null when there's nothing.

v0.629: bodyweight movements (a library bodyweight movement with no "Logs as"
of its own, or a movement from outside Weights in a weights plan) come with
`metric: "REPS"` (migration 141 fixes existing plans), so the set logger asks
for reps only.

**Suggestions (v0.612).**
```
Suggestion: { "key","title","why","actions":[ { "answer","label" } ],"weight":num? }
POST /api/v1/workouts/suggestion  { "date","key","slot"?,"answer" }  → { "date","status":"saved" }
```
`GET /api/v1/workouts` returns the day's `suggestion` and `light` (0.8 / 0.9 when
the day was made lighter, else null). Answering hides a card for the day;
"light" and "ease" also make the day lighter, and the loggers' `target` then
comes back at that share. A set more than 10% over `recentTop` is flagged on
each client (`bigJump`). Rules and thresholds: src/lib/workouts/suggest.ts.

v0.694: no shape change. A companion lift's `target` sets and the "Try … for
your top set?" `suggestion.weight` follow new rules. They step up only after
the movement last felt Easy, and only for sets that reached their reps. The
step size comes from the movement, not the plan slot. Dumbbell and kettlebell
weights land on a size in the household's equipment list (`bells.ts`), and at
the heaviest size owned there is no suggestion. Clients just show what comes
back.

**Cardio, Warm-up, day order, set structure (v0.615).**
```
GET  /api/v1/workouts adds:
  "order":[ "WARMUP"|"CARDIO"|"STRENGTH"|"CONDITIONING"|"STRETCH"|"SPORT" ],  // this weekday's
  "simple":[ { "plannedWorkoutId","name","category":"WARMUP"|"CARDIO","done","skipped" } ],
  "cardio":[ CardioEntry ]
CardioEntry: { "sessionId","name","summary",
               "concept2":{ "resultId","replaced":str|null }|null, "effort","hurt" }
POST /api/v1/workouts/cardio         { "date","activity":row|run|ruck|hike|walk|jump_rope|bike|other,
                                       "meters"?,"distance"?,"seconds"?,"load"?,"completedOn"? } → { "date","cardio" }
POST /api/v1/workouts/cardio/remove  { "date","sessionId" } → { "date","cardio" }   // a Concept2 row stays out
POST /api/v1/workouts/track          { "clientId","activity":walk|run|ruck|hike,"startAt","endAt" (ISO),
                                       "movingSec","distanceM","load"? (ruck),"path":[[lat,lng,ms]…] }
                                       → { "sessionId","date","trackId","cardio" }   // v0.777; same clientId again = no change; trackId v0.818
                                       // v0.823: a path point may carry a 4th number, the barometer's height (m); checked
                                       // against the map's terrain (offset + drift), kept if within 25 m RMS, else terrain
GET  /api/v1/workouts/track/fix?id=  → { "fix": { "start": { "fromISO","addMin","addM" }|null,
                                                  "end": { "toISO","cutMin","cutM" }|null }|null }   // v0.818: Start/Stop pressed late, per Home Assistant
POST /api/v1/workouts/track/fix      { "id","start"?:bool,"end"?:bool } → { "status":"ok" }   // the walk's start/end, minutes, distance, route and cardio log change; walker or parent
GET  /api/v1/workouts/backpacking    → { "today": { "date","day","of","status":asked|hiking|skip|null,"miles","eventId","title" }|null,   // eventId, title v0.787
                                         "lastTrip": { "from","to","days","miles","minutes","gainFt","lossFt" }|null }   // v0.778; lastTrip v0.779
POST /api/v1/places/phone-points     { "points":[{ "t" (ms),"lat","lng","acc"?,"speed"?,"alt"?,"baro"? }] } → { "stored" }   // v0.779, a trip's GPS; baro = barometer height (v0.823)
GET  /api/v1/workouts/elevation?sessionId= → { "elevation": { "source":"baro"|"map","gainFt","lossFt","highFt","lowFt",
                                       "steepestPct","steepestAtMi","climbFtPerHr","distanceMi","profile":[[mi,ft],…] }|null }
                                       // v0.823, Recent workouts: a tracked outing or trip day; history entries carry "elevId"
GET  /api/v1/places/sos              → { "sos":[{ "id","userId","name","silent","startedAt","until"|null,"battery","floors","climbFt",
                                       "lat","lng","accuracyM","lastAt" }] }   // v0.825, open SOSes with the newest position
POST /api/v1/places/sos              { "action":"start","silent"?,"battery"?,"floors"?,"climbM"? } → { "id","until" }   // alerts the family
                                     { "action":"update","battery"?,"floors"?,"climbM"? } | { "action":"safe" }
                                     { "action":"extend","userId","mode":"hour"|"found" } → { "until" } | { "action":"found","userId" }   // parents
POST /api/v1/places/alarm            { "userId","effects":["siren","strobe","flash","vibrate"],"stop"? } → { "ok" }   // v0.825, parents (or self)
POST /api/v1/places/view/sos         the WebView SOS card: { "op":"extend"|"found"|"alarm", "userId", "mode"?, "effects"?, "stop"? }
                                       // FCM to the SOS phone: { k:"sos", a:"extend", until:ms|"" } / { k:"sos", a:"end" };
                                       // { k:"alarm", fx:"siren,strobe,…" } / { k:"alarm", stop:"1" }
POST /api/v1/places/app-sharing      { "on": bool, "reason"?: "off"|"permission" } → { "ok": true }   // v0.824, Share my location switched
                                       // off (or permission removed) on a child's phone: every parent is told at once
GET  /api/v1/places/app-zones        → { "zones":[{ "name","lat","lng","radiusM","wifi","trackInside" }] }   // v0.820, device auth, on Family map;
                                       // the app rests its GPS in zones that aren't trackInside and wakes when it leaves
POST /api/v1/places/app-points       { "points":[{ "t" (ms),"lat","lng","acc"?,"speed"? (m/s),"course"?,"alt"?,"bat"?,"steps"?,
                                                   "act"?:still|walking|running|riding|driving,"wifi"? }] } → { "stored","zone" }
                                       // v0.819: Share my location; device auth; must be on Family map (else forbidden). Each point is
                                       // placed in a zone from Admin's zones (circle, or the zone's Wi-Fi; wifi isn't kept); newest runs
                                       // arrive/leave and safety checks. Same t again replaces. zone = the newest point's.
POST /api/v1/workouts/backpacking    { "hiking":bool } | { "start":true,"until":"YYYY-MM-DD" } | { "finish":true } → the same   // finish v0.787
POST /api/v1/workouts/warmup         { "date","plannedWorkoutId","done","completedOn"? } → { "date","status" }
GET  /api/v1/workouts/order          → { "everyDay":[kind…], "days":{ "1":[kind…] } }
POST /api/v1/workouts/order          { "day":0-6|null, "order":[kind…]|null } → the same   // null order resets
POST /api/v1/workouts/plan/scheme    { "plannedWorkoutId","poolExerciseId","scheme":""|"same:3x5"|"range:3x8-12"|"wave" }
```
`plan/options` categories are Weights, HIIT, Cardio, Warm-up, Stretching,
Isometric, Sport (Cardio and Warm-up come as kind `metricOnly` with
`simple: true`) and it adds `schemes` ([{key,label}]). `plan/add-pool`
exercises take `scheme`, and the body `name`. `plan` workouts add `kind`,
`category` and `exercises` ([{ poolExerciseId, name, tracked, scheme, weights }]).
Skipping a Warm-up or Cardio plan is the existing `workouts/skip` with an empty
poolExerciseId. Effort for a cardio entry or a sport event goes through
`workouts/feedback` with slot `cardio:<sessionId>` or `sport:<eventId>`.

**Conditioning (v0.616).** `GET /api/v1/workouts` adds
`"conditioning":[ ConditioningPlan ]`, the day's planned named workouts:
```
ConditioningPlan: { "plannedWorkoutId","hiitWorkoutId","name",
  "type": AMRAP|EMOM|TABATA|FOR_TIME|TIMED_STATIONS|STATIONS|PYRAMID|FOR_REPS|MAX_SETS,
  "capSec":int|null,                          // AMRAP cap, EMOM length, seconds per timed station
  "movements":[ { "name","reps","distance","weight","line" } ],
  "resultLabel","resultMetric":"REPS"|"DURATION",
  "today":str|null, "last":str|null, "best":{ "name","result" }|null,   // "8 rounds", "13:20"
  "effort","hurt" }
```
The timer runs on the client (rules: src/lib/workouts/timer.ts). The result
logs through `workouts/log` for the plan (poolExerciseId "", replace true);
how it felt through `workouts/feedback` with slot `hiit:<plannedWorkoutId>`.
`EMOM` is a new workout type (personal workouts and Admin take its length as
capSec).

**Conditioning, part 2 (v0.617).** `GET /api/v1/workouts` adds `"picks"` and
`"benchmark"`; each ConditioningPlan adds `"scaled"` (movements, or null when
Scaled is the same), `"about"` and `"version"` (RX|SCALED: today's if logged,
else the person's start — SCALED under 16). Results read "8 rounds · Scaled".
```
PickPlan:  { "plannedWorkoutId","name","done":[ { "name","result" } ],"effort","hurt","skipped" }
Benchmark: { "state":"OFFER"|"SUGGEST", "workout":{ "hiitWorkoutId","name","about","minutes" }|null } | null
GET  /api/v1/workouts/conditioning/choices?date= → { "date","choices":[ Choice ],"version","equipment":[ { "key","label","have","sizes","unit" } ] }
  Choice: { "hiitWorkoutId","name","type","capSec","minutes","kind":DAILY|BENCHMARK|HERO|BUILT|null,"mine",
            "about","equipment":[key],"movements","scaled"|null,"resultLabel","resultMetric","last","lastDate","best" }
POST /api/v1/workouts/conditioning/build { "minutes":8|12|15|20,"format":AMRAP|EMOM|TABATA|FOR_TIME|CHIPPER,
                                           "focus":ANY|KETTLEBELL|CLUBS|BALL|BODYWEIGHT,"seed":int }
     → { "built": Built|null, "movements":[line…], "scaled":[line…] }   // nothing saved
  Built: { "name","type","capSec","minutes","about","moves":[ { "name","reps","distance","weight" } ],"scaled":[ { "reps","weight" } ] }
POST /api/v1/workouts/conditioning/log { "date","value","version"?,"completedOn"?, "hiitWorkoutId" | "built" } → { "date","status":"logged" }
POST /api/v1/workouts/conditioning/save { "built" } → { "hiitWorkoutId" }      // the person's own, unapproved
POST /api/v1/workouts/benchmark { "date","answer":yes|later|never|skip } → { "date","benchmark" }
```
A log replaces that workout's earlier result the same day. A "pick on the day"
plan is done by any conditioning that day; skip it with `workouts/skip`
(empty poolExerciseId), and how it felt is slot `hiit:<plannedWorkoutId>`.
`plan/add-pool` with category HIIT, no exercises and name "Conditioning" adds
one.

**Workouts file and household plans (v0.618).**
```
GET  /api/v1/workouts/plan/export?history=1   → WorkoutsFile            // history only with ?history=1
POST /api/v1/workouts/plan/import { "file": WorkoutsFile | its text, "preview"?: true, "mode"?: "replace"|"add" }
     → preview: { "preview": Preview }   otherwise { "status":"ok", "added":{ "plans","movements","workouts" } }
POST /api/v1/workouts/plan/share  { "name" } → { "status":"pending" }   // 400 when the plan is empty
GET  /api/v1/workouts/plan/shared → { "plans":[ { "id","name","by","summary","status":"APPROVED"|"PENDING","mine" } ] }
POST /api/v1/workouts/plan/shared/use { "id","preview"?: true,"mode"?: "replace"|"add" } → as import
POST /api/v1/workouts/plan/shared/withdraw { "id" } → { "status":"ok" }  // the sharer's own, still PENDING
WorkoutsFile: { "kind":"kairos-workouts","format":1,"exportedAt","name"|null,
  "plan":[ { "day":0-6,"name","category","muscleGroup","rest","workout":name|null,
             "movements":[ { "name","category","muscleGroup","metric","tracked","scheme" } ] } ],
  "order":{ "everyDay":[kind…],"days":{ "1":[kind…] } }|null,
  "workouts":[ { "name","type","capSec","pyramidStart","pyramidEnd","pyramidStep","about","minutes","scaled",
                 "movements":[ { "name","category","reps","distance","weight" } ] } ],
  "history"?:[ { "date","name","category","type","rest","version","sets":[ { "movement","weight","reps","seconds","distance","meters","unit" } ] } ] }
Preview: { "newMovements":[ { "name","category","muscleGroup" } ],"newWorkouts":[name],"entries","days","summary","name","workoutCount" }
```
Names, never ids. Replace ends a running program; Add skips an entry already
on that day by name. History is never imported. Approving and removing shared
plans is Admin on the web.

**Concept2 Logbook (v0.614).** The person's own token; it never comes back.
```
GET    /api/v1/concept2                → Concept2Status
DELETE /api/v1/concept2                → { "status":"ok" }            // forget the token; rows stay
POST   /api/v1/concept2/connect  { "token" }        → Concept2Status  // 400 validation with Concept2's answer
POST   /api/v1/concept2/sync     { "date","force"? } → Concept2Status + { "added", "rows":[ Concept2Row ] }
POST   /api/v1/concept2/undo     { "resultId" }      → { "status":"ok" } // safe to replay
Concept2Status: { "connected":bool, "checkedAt":ISO|null, "error":str|null }
Concept2Row:    { "resultId", "summary",            // "2,000 m · 7:45 · 1:56.3 /500m"
                  "replaced":str|null }             // the hand entry it replaced; Undo puts it back
```
Without `force`, sync only goes to Concept2 when the last check is 5+ minutes
old. Rows are Rowing sessions named after the day's planned rowing (so the
Cardio block counts done), else "Rowing". Rules: src/lib/workouts/concept2.ts.

New bests and the record chips are worked out on each client from `records`
with the rules in src/lib/workouts/records.ts (`isNewBest`, `recordChips`).

```
MovementStats (src/lib/queries/movement-stats.ts — the history block, v0.568–0.570):
  { bestWeight, bestWeightReps, bestOn,          // heaviest ever (weight only)
    bestReps, bestRepsWeight, bestRepsOn,        // most reps ever, at the weight done
    lastWeight, lastReps, lastOn }               // the latest session, even below both
```
Exact shapes: `TodayPlanned` / `PlannedMovement` / `OverdueWorkoutDay` in
src/lib/queries/workout-log.ts.

**Logging.**
```
POST /api/v1/workouts/log
request: { "date":"YYYY-MM-DD",              // the day the workout was DUE
           "completedOn"?:"YYYY-MM-DD",      // the day it was actually done (v0.564)
           "plannedWorkoutId",
           "entries":[ { "poolExerciseId","metric","value":num,"unit",
                         "reps"?:int,         // on a WEIGHT entry: the set's reps (v0.537)
                         "swappedFrom"?:id } ],   // the planned movement this stood in for
           "replace"?:bool, "detectConflict"?:bool }
200: { "date", "status":"worked" }  |  { "date", "status":"conflict", "conflict":{…} }
```
- **One implementation**: the web's logging calls the same `logPlannedWorkout`
  (src/lib/workouts/mark.ts) — the web had its own copy until v0.566 and it had
  drifted (reps dropped, "Edit weight" creating a second session).
- A log replaces only the movements it sends (v0.539), so per-movement logging
  (v0.579 — each movement has its own Log button) never touches the others.
- `completedOn`: an overdue workout counts for its due day (adherence) but is
  shown on the day it was done (grid, charts, Recent workouts). An older client
  omits it and behaves as before.
- metric is WEIGHT / REPS / DISTANCE / METERS / DURATION; a held movement in a
  weights plan logs DURATION in seconds (entered as minutes:seconds, v0.546).
- `detectConflict` reports a conflict only when a movement being sent already
  has a set that day (v0.586); before, any session for the plan counted.
- An empty `entries` deletes nothing (v0.586). It used to clear the plan's
  whole session, so a Log tapped with a blank box wiped the other movements.

**An additional (unplanned) workout.**
```
POST /api/v1/workouts/log-custom
request: { "date"?:"YYYY-MM-DD", "metric", "value":num, "unit"?,
           "poolExerciseId"? | "hiitWorkoutId"? | "category"?,
           "load"?:num,                      // a carried load (rucking)
           "reps"?:int,                      // on a WEIGHT log (v0.587)
           "notes"?, "replace"?:bool, "detectConflict"?:bool }
200: { "date", "status":"worked" }  |  { "date", "status":"conflict", "conflict":{…} }
```
One implementation, `logCustomEntry` (src/lib/workouts/mark.ts); the web's
`logCustomWorkout` delegates to it since v0.587.

**Skipping one movement (v0.586).**
```
POST /api/v1/workouts/skip
request: { "date":"YYYY-MM-DD", "plannedWorkoutId",
           "poolExerciseId":id|"",           // "" = the plan as one result (HIIT)
           "skipped":bool }
200: { "date", "skipped":bool }   404 when the plan isn't the caller's
```
**When the day's workout is complete (v0.586).** Every planned movement the
plan asks a number for is logged or skipped (`planDone`), and something was
logged → COMPLETE. Everything skipped, nothing logged → SKIPPED (excused).
Otherwise PENDING — unless something unplanned was logged that day (a custom
log, a sport, "I worked out"), which completes it as it always did. A rest day
is never overridden; a log never reopens a day closed as SKIPPED, only a skip
change does. One rule, `settleWorkoutTask` in src/lib/workouts/mark.ts, run
after every planned log, HIIT log and skip. Logging a movement un-skips it.

**Progress (body map, charts).**
```
GET  /api/v1/workouts/progress   → WorkoutProgress (src/lib/queries/workout-log.ts)
  series[]: { poolExerciseId,name,muscleGroup,tracked,unit,
              points:[{date,value,reps,intent}], best, repMaxes,
              bands:[{key,label,points}],          // one rep range per line (v0.610)
              navRegion, shadePrimary, shadeSecondary[], view }   // body map, v0.549–0.551
  planDays[]: { day, groups[] }   defaultGroup   defaultId   history[] …
```
Read from logged history, not only the plan (v0.547), so a rotation or no plan
still shows what was lifted. The involvement table that decides `navRegion` and
shading stays on the server (src/lib/workouts/involvement.ts) — the phone draws
what it is sent rather than keeping a second table.

### Companions (collectible creatures)
```
GET  /api/v1/characters/collection   this person's gallery: every creature by era,
                                     owned (name, art, stage, isActive, shiny) or a
                                     mystery (rarity only). Self only.
POST /api/v1/characters/hatch        { "mode":"new"|"deepen" } → { "hatched": … | null }
POST /api/v1/characters/activate     { "species" } → { "activated": name }   (v0.576)
POST /api/v1/me/avatar/companion     { "species", "stage":0|1|2 } → { "person": Person }   (v0.582)
GET  /api/v1/companion-sprite        sprite art
```
Progression (v0.574–0.578), settled after three bugs from conflating them:
**`stage` is earned growth (hatchling → juvenile → adult); `phase` is what the
companion is doing now. Nothing about one may be inferred from the other** —
shiny does not mean adult. An egg appears only once the active companion is
fully grown; deepening is a phase worked through after that. Activating an
older companion banks the current one's growth, today so far included, and
resumes the returning one's, deepening included (`companions-tenure.ts`,
migrations 121 and 153; v0.697: a day splits at the switch). No shape change.
There is no monthly hatch cap.

**Growth and the month (v0.603, rules in docs/SCORING.md).** Each day is worth
the share of its effort finished (0..1, today live). `GET /api/v1/characters`
companion adds `pendingFrom` (squares from here on are today's — draw lighter)
and `growthLabel` ("7.4 / 12" while growing or deepening, else null); `xpCells`
are coloured by what earned the growth. The sheet adds
`"month": { "credit": 17.4, "target": 15 }` — days of work this month against
the family goal. `season` (tier) is still sent for older apps but no longer
drawn. `GET /api/v1/coop` children add `credit` (1 decimal); `cleanDays` is now
`floor(credit)` for older apps. `GET /api/v1/scoring/guide` →
`{ "sections": [{ "title", "lines": [string] }] }`, the "How scoring works" text
with live numbers (same as web `/scoring`).

**Companion as profile picture (v0.582, phone only).** Each owned gallery entry
carries `stageImages` — sprite URLs for the stages reached so far (index =
stage; unreached stages are absent, so their art is never sent). Choosing one
posts `{ species, stage }`; the server re-checks with `loadOwnedCompanions`
(src/lib/companions-owned.ts — the same rule the gallery's `stage` comes from)
that you own it and have reached that stage, stores `companion:<species>:<stage
name>` in `avatarPath`, deletes a replaced uploaded photo, and returns the
person. The person object gains:
```
"avatarCompanion": { "species", "stage":0|1|2, "image":"/api/v1/companion-sprite?p=…" } | null
```
Draw it whole (fit, not crop; no `avatarPosition`). `avatarUrl`/`avatarIcon` are
null when it is set, so an older app shows initials.

### Devices — **built (v0.189)**
This person's own devices, so anyone can see what's enrolled and revoke a phone
they don't recognise without the admin panel. On enrollment the person is
emailed a "new device added" alert (when SMTP is configured and they have an
email) — the tripwire for an unexpected enrollment.
```
GET  /api/v1/devices               this person's devices
200: { "devices": [
        { "id","name": string|null,
          "enrolledAt": ISO, "lastSeenAt": ISO|null,
          "status": "active" | "expired" | "revoked",
          "current": bool } ] }     // current = the calling device

POST /api/v1/devices/{id}/revoke   revoke one of your own devices
200: { "id", "revoked": true }
403: forbidden   — not your device
404: not_found
```

### Push and sync — *not built, not planned*

Notifications are local on the phone (`GET /notifications/upcoming` feeds the
alarms), so there is no push-token registration (FCM was ruled out; the path,
if ever wanted, is self-hosted UnifiedPush). There is no `/sync` endpoint
either: the phone repaints from its Room page cache and replays queued writes
through the same POSTs above.

### Meta — **built (v0.177)**
```
GET  /api/v1/meta               { "apiVersion": 1, "appVersion": "0.177.0", "minClient": 0 }
```
No auth. The handshake a fresh install uses to decide whether it can talk to
this server. `minClient` is the lowest client build this server still accepts
(0 = any); raise it to force old apps to update.

---

### School — student view — **built; `complete` + `needsAttendance` added v0.448**

`GET /api/v1/school` returns each person's school work for today. Two fields the
app's completion UI depends on (app 0.252 needs server 0.448 — deploy both):

- **`complete`** — per work item, a boolean: whether that assignment is marked
  done. Drives the green check in front of a completed item in the student's
  Today list. A completed item still appears (it isn't filtered out) so the list
  shows done-vs-still-due at a glance.
- **`needsAttendance`** — per person, a boolean derived from
  `pendingClassPrompts(today)`: an after-class "did you attend?" check-in is still
  open. While this is true the client holds off on "Complete for today!" even if
  every assignment is done, so the check-in isn't skipped.

- **v0.703:** each school progress row (here and in the dashboard's
  `school.progress`) gains `paused` (bool), `done` and `total` (ints). A paused
  class has no schedule: `pace`, `finishISO` and the catch-up fields are null,
  and the client shows "paused" with `done`/`total` instead (app 0.505).

"Complete for today!" is shown only when everything still *due today* is done
(it counts what's left, not the day's total) and no attendance prompt is pending.

### Game time — ingest (collector → server) — **built**

`POST /api/v1/game-time/ingest`. This is **not** a mobile endpoint — it's the
service contract for the standalone game-time collector
(`thorin29/kairos-game-collector`), which owns all Xbox/Steam integration and
sends Kairos only resolved numbers. Documented here because the collector depends
on this shape.

- **Auth:** a shared service secret in `GAMETIME_INGEST_TOKEN`, sent as
  `X-Ingest-Token: <token>` (or `Authorization: Bearer <token>`). This is the only
  external-ingest auth in the app — not a device/person session.
- **Body:** per-person **daily rollups** the collector has already resolved
  (Steam-primary merge applied):

```jsonc
{
  "days": [
    {
      "friend": "P1",              // matched by gamertag -> steamId -> name
      "gamertag": "gamer_tag",   // optional
      "steamId": "765...",            // optional
      "date": "2026-09-19",
      "minutes": 143,
      "games": [ { "game": "Grounded", "minutes": 143, "platform": "Windows" } ],
      "platforms": ["steam"],         // per-system icons = merge winners
      "status": { "gamerscore": 1240, "gamerpic": "https://...",
                  "hasGamePass": true, "msBalance": "$12.50" }
    }
  ]
}
```

- **Storage:** upserts `GameDay` (the day's `minutes`), **replaces** the whole
  `GameDayTitle` breakdown for that day (so a corrected push clears stale games),
  and upserts the person's `PlayerCard` (status + platforms).
- **Idempotent:** re-sending "today so far" repeatedly never accumulates. The
  collector includes in-progress sessions, so a still-playing kid shows current
  time.
- **Response:** `{ "matched": [...names], "unmatched": [...] }`. An entry that
  resolves to no Kairos person comes back as `unmatched`.
- **Health (0.880.0, collector 5.7.0+):** an optional top-level `collector`
  object; every push also counts as the collector checking in. Each part is
  `{ "state": "ok" | "off" | <problem>, "since"?: ISO, "error"?: string }`:

```jsonc
"collector": {
  "version": "5.7.0", "startedAt": "2026-12-21T17:00:00+00:00",
  "ha":    { "state": "ok" },                                  // or "down"
  "xbox":  { "state": "frozen", "since": "2026-12-20T19:06:41+00:00" }, // or "down", "ok"
  "steam": { "state": "failing", "since": "…", "error": "timed out" }
}
```

  Kairos decides how long a problem must last before admins are notified
  (src/lib/services-eval.ts) and shows it under Admin → Health → Connected
  services.

### Hockey — **built (v0.600)**

`GET /api/v1/hockey` (device auth). Kairos asks the ice-time container for the
week on every call; nothing is stored. Shaped by `buildHockeyView`, the same rule
the web page uses.

```jsonc
// Not set up:            { "state": "off" }
// ice-time unreachable:  { "state": "error", "error": "Couldn't reach ice-time…" }
{
  "state": "ok",
  "eventTypeId": "…",             // the "Hockey practice" type, or null
  "days": ["2026-10-26", …],      // 7 days, today first
  "rinks": ["Sample Arena"],
  "generatedAt": "…", "checkedAt": "…",   // checkedAt: oldest schedule's last read
  "warnings": [],
  "sections": [
    {
      "name": "Drop-in", "colA": "Skaters", "colB": "Goalies",   // colA "Signed up", colB null when unsplit
      "link": "https://…", "rink": "Sample Arena",
      "rows": [
        {
          "date": "2026-10-27", "start": "06:00", "end": "07:45", "endDayOffset": 0,
          "minutes": 105, "rink": "Sample Arena",
          "skaters": { "enrolled": 1, "max": 24, "remaining": 23 },
          "goalies": { "enrolled": 0, "max": 3, "remaining": 3 },
          "players": null,
          "link": "https://…",
          "add": { "title": "Drop-in: Sample Arena", "label": "Add goalie session",
                   "location": "1 Example Way" }   // location null when no saved address matches
        }
      ]
    }
  ]
}
```

Rows are local wall-clock times. A section with no rows this week is still listed.

**Layout (v0.601):** sections come in this person's order, each with
`"open": true|false` (everything starts collapsed). Save it with
`POST /api/v1/hockey/prefs` `{ "order": [names], "open": [names] }` — the whole
layout each time; returns `{ "ok": true, "order": [...], "open": [...] }`. The
phone's layout is the person's own; the web on a shared device keeps a separate
household layout (v0.602.2).

### Places — ingest (Home Assistant → server) — **removed (v0.828)**

`POST /api/v1/places/ingest` is gone: the Kairos app shares locations
(`places/app-points`). Points Home Assistant sent before then are kept
(`LocationPoint.source` null).

### Places — live positions — **built (v0.757)**

`GET /api/v1/places/live` (device auth). Everyone's current position, the
same `loadLive` the web Places page uses. Everyone sees everyone.

```jsonc
{
  "state": "ok",               // "off" until a map key, Map ID and a tracked person exist
  "asOf": "2026-11-23T16:00:00.000Z",
  "people": [{
    "id": "…", "name": "Alex", "color": "#1e5fa8",
    "avatarPath": null, "avatarPosition": "",
    "lat": 10.5, "lng": -20.25, "accuracyM": 12,
    "at": "2026-11-23T15:59:10.000Z",   // newest report
    "battery": 64,
    "mph": null,                         // speed while moving (v0.758; HA sends m/s)
    "motion": null,                      // while moving: drive (≥10 mph) | walk (<5) | move (v0.759)
    "moving": false,                     // two far-apart reports within 15 min, or raw speed ≥ 3
    "since": "2026-11-23T14:02:00.000Z", // arrived here (null while moving)
    "stale": false,                      // no report for 12 h (false while sharing is off)
    // "sharingOff": "2026-11-23T15:40:00.000Z", // 0.877.0: Share my location switched off then; spot greyed, never moving
    "place": { "name": "Target", "address": "1200 Main St, Springfield", "kind": "place" }
    // kind: saved (a saved address) | place (Google business) | address | unknown; null while moving
  }],
  "waiting": [{ "id": "…", "name": "Sam", "color": "…", "avatarPath": null, "avatarPosition": "" }]
}
```

Place names cost no Google call when known: a spot the family named
(`PlaceName`, v0.758 — the person's own first, then everyone's), a saved
address within ~120 m, or an answer Google gave within ~60 m in the last 30
days. Otherwise one Nearby
Search (then reverse geocoding), within Kairos's daily limits (140 / 280).

### Places in the app (WebView) — **built (v0.762)**

The app shows the web's Places pages in a WebView rather than drawing its own
map. Web sign-in is for parents, so the device hands itself over:

- `POST /api/v1/places/web` (device auth) `{ "to": "/places/embed" | "/places/embed/<personId>" }`
  → `{ "state": "ok", "path": "/places/embed/start?t=…&to=…" }` (`state: "off"` until Places is set
  up). The ticket is random, single use and good for 60 seconds (kept in memory).
- `GET /places/embed/start?t=&to=` swaps it for an `fd_places` cookie (12 hours,
  `p1.userId.deviceId.expires.hmac`) and redirects to `to`. The cookie opens only the
  `/places/embed` pages, GET only, never a server action (proxy.ts), and stops working when the
  device is revoked or the person turned off. An expired session answers the page with 401; the
  app asks for a new ticket.
- Page → app bridge (v0.793): the embed pages call `window.KairosPlaces.mapBottom(px)` with the
  map's bottom edge in CSS px (on load and resize) when the app provides that object; the app opens
  its menu on a rightward swipe below it. v0.812.2: `mapBand(top, bottom)` gives the topmost map's
  band (0, 0 for a page with none, on load, resize and scroll), and the app opens the menu on a swipe
  anywhere off it; `mapBottom` is still called when the app has no `mapBand`.
- "Not right?" in the app (v0.768): `GET /api/v1/places/view/choices?lat=&lng=&acc=` (nearby
  businesses), `GET /api/v1/places/view/search?lat=&lng=&q=` (Text Search near the spot, 40 a day →
  `{ choices: [{ name, address, placeId, lat, lng, distanceM }], error }`), and
  `POST /api/v1/places/view/name` `{ lat, lng, name, address, placeId, placeLat, placeLng, forUserId }`
  (`forUserId` is ignored since v0.827.1: every saved place is everyone's).
  These three need the header `x-kairos-embed: 1` (or a device token), which another site can't
  send with the cookie.
- Day corrections (v0.769), parents only, same header: `POST /api/v1/places/view/stops` with
  `{ op: "remove", personId, start }` (hide the recorded stop starting then), `{ op: "undo", editId }`
  (put it back / take an added stop away) or `{ op: "add", personId, from, to, lat, lng, name?, address? }`
  (a stop on the trip between from and to, at the time it passed nearest the spot). A day's
  `items[]` stops carry `editId` when added; `removed[]` lists removed stops `{ editId, start, end, place }`.
  v0.818.4: a stop may carry `trail` ([lat,lng][]): where they moved while there.
  v0.818: a tracked workout's leg carries `trackId` and `fix` ({ start: { fromISO, addMin, addM } | null,
  end: { toISO, cutMin, cutM } | null } | null); `{ op: "fix", trackId, start?, end? }` takes it — the
  walker as well as a parent.
- Places page (v0.795), Kairos's own visit records (no Google calls):
  `GET /api/v1/places/view/visits?q=&users=a,b&since=YYYY-MM-DD&until=YYYY-MM-DD&place=<key>&offset=` →
  `{ visits: [{ id, arrivedAt, leftAt, lat, lng, person: { id, name, color, avatarPath, avatarPosition },
  place, address, confirmed, placeKey, choices }], total, more }` (50 a page, newest first; `placeKey` is
  `name:<id>`, `spot:<id>` or `zone:<name>`; `choices` = two places when it's "Which one?").
  `GET /api/v1/places/view/places?from=YYYY-MM-DD&to=YYYY-MM-DD` → `{ rows: [{ key, name, address, confirmed,
  kind, type, visits, last, lat, lng, radiusM, justOne, who? }], toConfirm, whichOne }` (v0.813: `who`, the names of
  who stopped at an unconfirmed spot, for those who confirm everyone's places) (v0.812: dates count only
  visits in them; people who can't confirm everyone's places get only spots they stopped at).
  `POST /api/v1/places/view/visits` (header `x-kairos-embed: 1`): `{ op: "confirm", spotId, kind?, size? }`
  (parents, people in the `places.confirmAll` setting, or someone who stopped there; otherwise
  `{ error }`; v0.812.1 `lat`/`lng` move the centre up to 400 m, also on `update`), and parents only
  `{ op: "choose", visitId, placeNameId }`, `{ op: "move", visitId, name, address?, placeId?, lat?, lng? }`,
  `{ op: "update", placeNameId, name?, kind?, size? }`. `size` is small (60 m) / normal (120) / large (250);
  `kind` is a place type (v0.812: home, shop, grocery, school, sports, bigbox, park, campus), which sets the
  size and wins over `size`; the old business still reads. `POST /api/v1/places/view/name` also takes `kind` and `size`.
- The embed pages read through `GET /api/v1/places/view/live`, `GET /api/v1/places/view/tracks?ids=a,b`
  and count map loads with `POST /api/v1/places/view/mapload` (v0.778: called before the map opens; `{ ok: false }` past 300 a day, and the map isn't opened). These accept a device token, the
  `fd_places` cookie, or a parent's web session (`requirePlacesViewer`).

### Notification choices — **built (v0.771)**

`GET /api/v1/notify/prefs` (device auth) → `{ prefs, saved, options }`; `POST` `{ prefs }` → `{ prefs }`.
Each person's own, set on their phone and kept for their next one; `saved: false` until a phone
saves (the phone then sends its current switches).

```jsonc
{
  "prefs": {
    "calendar": { "mine": true, "family": true, "others": false },  // of reminders that name me: my events / family events / others' events I'm on
    "tasks": true,
    "assigned": false,                                  // "<name> gave you a task"
    "approvals": false, "familyWorkout": false, "choreTurn": false,  // v0.773
    "places": [{ "id": "r1", "about": "<userId>" /* or null = anyone */, "place": "z:Home" /* n:<id>, s:<id> */, "arrive": true, "leave": false }],
    "safety": { "speed": { "<childId>": 70 }, "noUpdateHours": 4, "lowBattery": 15 },  // parents only
    "reminderDefaults": { "APPOINTMENT": 30, "CLASS": -1 },  // v0.774; minutes, -1 none
    "quiet": { "from": "22:00", "to": "07:00" }      // or null; holds Family map news
  },
  "saved": true,
  "options": { "familyMap": true, "isParent": true, "people": [{ "id", "name", "color" }], "children": [...], "places": [{ "key": "z:Home", "label": "Home" }] }
}
```

The upcoming reminders feed honours `calendar` and `tasks`. Safety alerts arrive through the inbox
with `kind: "safety"`, task news with `kind: "task"`, and (v0.773) `approval`, `workout`, `chore`. After writes to events, tasks or reminders the
server sends every registered phone a data-only `{ "k": "sync" }` message (v0.772): refresh reminders
and screens.
When anyone loads the live Family map (web or app), the server sends `{ "k": "live" }` (v0.821, HIGH
priority, 60 s TTL) to people sharing from the Kairos app, at most once per person every 90 s (v0.821.1),
skipping anyone whose newest point is in a zone not tracked inside from the last 35 minutes; each ping keeps
the app live for 3 minutes (Share my location sends every 10 s).

### Push — config, token, inbox — **built (v0.759)**

General app notifications (first used by Places arrive/leave). Kairos stores
each notification for the person; their phones get a content-free Firebase
Cloud Messaging ping (`data: { k: "inbox" }`, high priority) and then fetch
the text here. Nothing about people or places goes through Google. Firebase is
optional per server and configured in Admin → Places → Instant push; nothing
is built into the APK.

- `GET /api/v1/push/config` (device auth) → `{ "firebase": { projectId, applicationId, apiKey, senderId } | null }`.
  The app starts Firebase at runtime with these (`FirebaseApp.initializeApp(context, FirebaseOptions)`,
  no google-services.json). Null = no Firebase on this server: collect the inbox on the app's own schedule.
- `POST /api/v1/push/token` (device auth) `{ "token": "<FCM token>" | null }` — register or clear this
  device's token. Kairos clears a token Google rejects.
- `GET /api/v1/push/inbox` (device auth) → `{ "messages": [{ id, kind, title, body, link, createdAt }] }`,
  oldest first, each handed over once (marked delivered). Delivered rows are deleted after a week.

Places notification text: title `"<Name> arrived at <Place>"` / `"<Name> left <Place>"`, body the
local time, `link` `/places`, `kind` `places` (`test` for Admin's Send test).

## Endpoint inventory (what exists vs what is written up here)

The sections above describe the surfaces in detail. The server currently exposes
**218 route files** under `src/app/api/v1/`, and the detailed sections cover the
ones a client needs to reason about; the rest are thin verbs over the same models
(a single-purpose POST that takes an id and returns `{ "status":"ok" }`).
Authoritative list — `find src/app/api/v1 -name route.ts`. Groups, so nothing is
silently invisible:

- **auth/** `login`, `join`, `join/check`, `forgot`, `recover`, `reauth`, `refresh`, `revoke`, `password` (change your own: `{ current, next }` → `{ ok, error? }`; v0.605) · **meta**, **me**, `me/avatar`, `me/avatar/companion`, `me/color`, `me/birthday`, **devices**, `devices/[id]/revoke`, `avatars/[file]`
- **dashboard**, **tasks** (`add`, `[id]/complete`, `[id]/uncomplete`, `[id]/update`, `[id]/edit-data`, `[id]/delete`), **chores** (`always-open`, `claim`, `claim-complete`, `release`)
- **calendar** (`event`, `event/update`, `event/delete`, `prefs`, `subscribed-reminders`), **event-names**, **event-bg**, **addresses**, **sport/confirm**, **sport/decline**, **notifications/meta**, **notifications/upcoming**
- **school** (`add`, `add-to-today`, `rename`, `delete`; `approvals` removed in v0.714), **classes**, **classes/form**
- **reading** (`books`, `books/bulk`, `mark`, `plan`, `plan/preview`, `plan/delete`, `plan/add`, `plan/import`, `plan/export`, `tracker`), **books** (`add`, `update`, `delete`, `finish`, `log`, `shelf`, `goals`), **settings/reading-reminder**
- **groceries** (`add`, `add-catalog`, `move`, `purchased`, `quantity`, `remove`, `trip/start`, `trip/complete`)
- **money** (`entry`, `update`, `delete`, `approve`, `approve-all`, `unapprove`, `starting`, `rewards/approve-base`, `rewards/approve-month`)
- **workouts** — the largest group: `week`, `browse`, `builder`, `progress`, `pool` (each exercise carries `about`, its how-to or null; v0.613), `rest`, `skip`, `expire`, `log`, `log-custom`, `sets`, `feedback`, `weekly`, `programs*` (incl. `start`, `end`, `block`, `max`), `invite`, `suggestion`, `complete`, `uncomplete`, `movement*`, `personal*` (incl. `personal/share`), `cardio`, `cardio/remove`, `warmup`, `order` (v0.615), `conditioning/choices`, `conditioning/build`, `conditioning/log`, `conditioning/save`, `benchmark` (v0.617), `plan*` (incl. `plan/scheme` (v0.615), `plan/active`, `plan/options` (each exercise carries `metric`, its own "Logs as" or null, v0.609, and `about`, v0.613), `plan/copy`, `plan/start` (`{date}` the start; v0.686 `{end}` the last day, returned as `weeklyEnd` by `GET plan`), `plan/rest`, `plan/add-hiit`, `plan/add-pool`, `plan/[id]/remove`, `plan/export`, `plan/import`, `plan/share`, `plan/shared`, `plan/shared/use`, `plan/shared/withdraw` (v0.618), `plan/saved`, `plan/saved/rename`, `plan/saved/delete` (v0.620), `plan/warmup` (v0.622)), `day-warmup` (one day, v0.711), `warmups`, `warmups/delete` (v0.622), `rotation*` (incl. `anchor`, `add-slot`, `move-slot`, `remove-slot`, `rest-days`, `start`, `stop`), `sessions/[id]/delete`, `strip` (v0.651), `adjust` (Adjust today, v0.658), `warmup-for` (v0.662), `core-workouts` (v0.637), `extras` (+ Additional, v0.667), `lift-next` (v0.670), `sore` (v0.675), `sport-session` (v0.656), `pause` (v0.678; admin one-person pauses read as `kind: "admin"`, v0.688), `family-wod` (v0.679), `core-workouts/delete`, `extras/remove`, `plan/core`, `programs/version/forget`, `garage` (v0.734), `time`, `usual-times` (v0.744), `program-skip` (v0.750), `plateau` (v0.752)
- **characters** (`collection`, `hatch`, `activate`), **companion-sprite**, **coop** (`propose`, `vote`, `select`, `grant`, `remove`)
- **game-time**, **game-time/ingest** (collector → server), **scoring/guide**, **nav** (drawer sections to hide, v0.604), **summary**, `summary/day` (v0.733)
- **hockey** (the week from ice-time), `hockey/prefs`
- **places/live** (v0.757), **places/web**, `places/view/live`, `places/view/tracks`, `places/view/mapload` (v0.762), `places/view/choices`, `places/view/search`, `places/view/name` (v0.768), `places/view/stops` (v0.769), `places/view/visits`, `places/view/places` (v0.795)
- **push/config**, **push/token**, **push/inbox** (v0.759), **notify/prefs** (v0.771)
- **concept2** (status / disconnect), `concept2/connect`, `concept2/sync`, `concept2/undo` (v0.614)
- **widget** (the Android home-screen widget's feed)

## What stays web-only

Household setup and editors (chores, the curriculum planner, Bible plan
drafts, SMTP, device settings, equipment, the Activity log and export) are
web admin. A parent's phone can approve and edit Money, pick and grant the
family goal, set the garage length and import a family Bible
plan; those routes check the device's role.

---

## Open questions

1. ~~Identity shape~~ — **closed (v0.177): per-person device tokens (option 1).**
2. ~~Enrollment UX~~ — **closed, then revised (v0.299): enrollment is a single
   invitation code entered in the app (`/auth/join`), which sets/confirms a
   password and enrols in one step.** The earlier per-person enrollment code + QR
   (`/auth/enroll`) was retired.
3. ~~Token lifetime~~ — **closed: invitation code single-use and short-lived;
   device token 365 days, rotated by `/auth/refresh` (client refreshes before
   expiry).**
4. ~~Admin management surface~~ — **closed (v0.179, revised v0.299): a per-person
   "Phone app" panel on the household page lists and revokes that person's
   enrolled devices.** Enrolling a new phone is done from the invite / "Add a
   phone" buttons, which issue an invitation code the app redeems at `/auth/join`.
   Broader parent-facing management (creating chores etc.) stays web-only for v1.
5. ~~Offline scope~~ — **closed: every screen works offline** from the
   phone's Room page cache, and writes queue and replay on reconnect.
