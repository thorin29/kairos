import "server-only";
import { personPayload, type EnrolledPerson } from "@/lib/api/device-auth";
import { createSign } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { loadPrefs, quietUntil } from "@/lib/notify-prefs";
import { getSetting, setSetting, clearSetting } from "@/lib/settings";

/**
 * Push for the Kairos app (v0.759). A notification is stored here for the
 * person; their phones get a content-free Firebase Cloud Messaging ping
 * ("check your inbox") and fetch the text from Kairos. Names, places and
 * locations never pass through Google.
 *
 * Firebase is optional and per server: the admin pastes the project's app
 * values (sent to the household's phones at runtime — nothing is built into
 * the APK) and a service-account key (server only). Without them, messages
 * still queue and the app collects them on its own schedule.
 */

export const PUSH_FIREBASE = "push.firebase";
export const PUSH_SERVICE_ACCOUNT = "push.serviceAccount";

export type FirebaseClientConfig = {
  projectId: string;
  applicationId: string;
  apiKey: string;
  senderId: string;
};

type ServiceAccount = { project_id: string; client_email: string; private_key: string; token_uri?: string };

export async function firebaseClientConfig(): Promise<FirebaseClientConfig | null> {
  const raw = await getSetting(PUSH_FIREBASE);
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as FirebaseClientConfig;
    return c.projectId && c.applicationId && c.apiKey && c.senderId ? c : null;
  } catch {
    return null;
  }
}

async function serviceAccount(): Promise<ServiceAccount | null> {
  const raw = await getSetting(PUSH_SERVICE_ACCOUNT);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as ServiceAccount;
    return s.project_id && s.client_email && s.private_key ? s : null;
  } catch {
    return null;
  }
}

/** Save the Firebase settings. Blank service account keeps the saved one. */
export async function saveFirebase(input: {
  projectId: string;
  applicationId: string;
  apiKey: string;
  senderId: string;
  serviceAccountJson: string;
  clear?: boolean;
}): Promise<{ error: string | null }> {
  if (input.clear) {
    await clearSetting(PUSH_FIREBASE);
    await clearSetting(PUSH_SERVICE_ACCOUNT);
    return { error: null };
  }
  const c: FirebaseClientConfig = {
    projectId: input.projectId.trim(),
    applicationId: input.applicationId.trim(),
    apiKey: input.apiKey.trim(),
    senderId: input.senderId.trim(),
  };
  if (!c.projectId || !c.applicationId || !c.apiKey || !c.senderId) {
    return { error: "All four app values are needed." };
  }
  const sa = input.serviceAccountJson.trim();
  if (sa) {
    let parsed: ServiceAccount;
    try {
      parsed = JSON.parse(sa) as ServiceAccount;
    } catch {
      return { error: "The service account key isn't valid JSON." };
    }
    if (!parsed.client_email || !parsed.private_key || !parsed.project_id) {
      return { error: "That JSON isn't a service account key." };
    }
    if (parsed.project_id !== c.projectId) {
      return { error: `The key is for project ${parsed.project_id}, not ${c.projectId}.` };
    }
    await setSetting(PUSH_SERVICE_ACCOUNT, sa);
  } else {
    const saved = await serviceAccount();
    if (!saved) return { error: "Paste the service account key too." };
    if (saved.project_id !== c.projectId) return { error: "The saved key is for a different project." };
  }
  await setSetting(PUSH_FIREBASE, JSON.stringify(c));
  accessToken = null;
  return { error: null };
}

export async function pushStatus(): Promise<{ firebase: boolean; devices: number; waiting: number }> {
  const [cfg, sa, devices, waiting] = await Promise.all([
    firebaseClientConfig(),
    serviceAccount(),
    prisma.device.count({ where: { pushToken: { not: null }, revokedAt: null } }),
    prisma.pushMessage.count({ where: { deliveredAt: null } }),
  ]);
  return { firebase: Boolean(cfg && sa), devices, waiting };
}

// ---- Google OAuth for FCM (service-account JWT, no SDK) --------------------

let accessToken: { token: string; exp: number } | null = null;

function b64url(s: string | Buffer): string {
  return Buffer.from(s).toString("base64url");
}

async function fcmToken(sa: ServiceAccount): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  if (accessToken && accessToken.exp - 60 > now) return accessToken.token;
  const aud = sa.token_uri || "https://oauth2.googleapis.com/token";
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud,
      iat: now,
      exp: now + 3600,
    }),
  );
  let sig: string;
  try {
    sig = createSign("RSA-SHA256").update(`${head}.${claims}`).sign(sa.private_key, "base64url");
  } catch {
    console.warn("[push] service account key can't sign");
    return null;
  }
  try {
    const res = await fetch(aud, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${head}.${claims}.${sig}`,
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[push] Google token request failed: HTTP ${res.status}`);
      return null;
    }
    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;
    accessToken = { token: data.access_token, exp: now + (data.expires_in ?? 3600) };
    return data.access_token;
  } catch (e) {
    console.warn(`[push] Google token error: ${(e as Error).name}`);
    return null;
  }
}

/** Ping each of these people's phones to fetch their inbox. Best-effort. */
export async function pingPeople(userIds: string[]): Promise<void> {
  if (userIds.length === 0) return;
  await pingDevices(userIds, "inbox", "HIGH");
}

/**
 * Something on the server changed (an event, a task, a reminder): tell every
 * phone to refresh its reminders and screens (v0.772, `{k: "sync"}`). Writes
 * come in bursts, so this waits 20 seconds and sends one ping for the lot.
 * Normal priority: nothing is shown, so Android may batch it.
 */
let syncTimer: ReturnType<typeof setTimeout> | null = null;
// v0.873: what set the ping off ("Task.update ×2"), for the [sync] log line
// and Admin → Health, so a loop shows the moment it starts.
const syncTriggers = new Map<string, number>();
// A ceiling, not only spacing (v0.876.13): past 20 pings in an hour, the
// next waits until 10 minutes after the last. A new loop then costs six
// refreshes an hour instead of 180, and the log says what kept firing.
const SYNC_PER_HOUR = 20;
const SYNC_CAPPED_GAP_MS = 10 * 60_000;
const syncSent: number[] = [];
export function syncSoon(trigger?: string): void {
  if (trigger) syncTriggers.set(trigger, (syncTriggers.get(trigger) ?? 0) + 1);
  if (syncTimer) return;
  const now = Date.now();
  while (syncSent.length > 0 && syncSent[0] < now - 3_600_000) syncSent.shift();
  const capped = syncSent.length >= SYNC_PER_HOUR;
  const wait = capped ? Math.max(20_000, syncSent[syncSent.length - 1] + SYNC_CAPPED_GAP_MS - now) : 20_000;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    const triggers = [...syncTriggers.entries()].map(([k, n]) => `${k} ×${n}`).join(", ");
    syncTriggers.clear();
    syncSent.push(Date.now());
    if (capped) console.warn(`[sync] over ${SYNC_PER_HOUR} an hour; slowed to one per 10 min (${triggers})`);
    void import("@/lib/health").then((h) => h.recordSync(triggers)).catch(() => undefined);
    void pingDevices(null, "sync", "NORMAL").catch(() => undefined);
  }, wait);
  syncTimer.unref?.();
}

/**
 * Someone has Family map open (v0.821): tell the phones that share from the
 * Kairos app to go live (`{k: "live"}`), so the map shows where they are now
 * rather than minutes ago. v0.821.1: the phone stays live 3 minutes per
 * ping and pings repeat at most every 90 seconds while the map stays open,
 * so closing the map lets phones rest again within 3 minutes.
 */
const livePinged = new Map<string, number>();
export const LIVE_PING_MS = 90_000;
export async function pingLive(userIds: string[]): Promise<void> {
  const now = Date.now();
  const due = userIds.filter((id) => now - (livePinged.get(id) ?? 0) >= LIVE_PING_MS);
  if (due.length === 0) return;
  for (const id of due) livePinged.set(id, now);
  await pingDevices(due, "live", "HIGH");
}

/**
 * A command for someone's phones (v0.825, SOS): `{ k, ...data }`, high
 * priority. "sos" (a = extend | end, until = ms or "" for until found) and
 * "alarm" (fx = comma list of siren, strobe, flash, vibrate; or stop = "1").
 */
export async function commandDevices(userIds: string[], k: "sos" | "alarm", data: Record<string, string>): Promise<void> {
  await pingDevices(userIds, k, "HIGH", data);
}

async function pingDevices(
  userIds: string[] | null,
  kind: "inbox" | "sync" | "live" | "sos" | "alarm",
  priority: "HIGH" | "NORMAL",
  extra: Record<string, string> = {},
): Promise<void> {
  const [cfg, sa] = await Promise.all([firebaseClientConfig(), serviceAccount()]);
  if (!cfg || !sa) return;
  const devices = (await prisma.device.findMany({
    where: { ...(userIds ? { userId: { in: userIds } } : {}), pushToken: { not: null }, revokedAt: null },
    select: { id: true, pushToken: true },
  })) as { id: string; pushToken: string }[];
  if (devices.length === 0) return;
  const token = await fcmToken(sa);
  if (!token) return;
  for (const d of devices) {
    try {
      const res = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            token: d.pushToken,
            data: { k: kind, ...extra },
            android: {
              priority,
              ttl: kind === "live" ? "60s" : kind === "alarm" ? "300s" : "3600s",
              // A dozing phone gets one waiting "refresh" or "go live", not
              // every one sent while it slept (v0.876.13).
              ...(kind === "sync" || kind === "live" ? { collapse_key: kind } : {}),
            },
          },
        }),
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      });
      // Forget the token only when Google says it's the token (v0.876.13):
      // 404 UNREGISTERED, or a 400 about the registration token. Any other
      // 400 is our request, and wiping every phone's token for it silently
      // stopped pushes until each app was reopened.
      const tokenGone =
        res.status === 404 || (res.status === 400 && /registration token|UNREGISTERED/i.test(await res.text().catch(() => "")));
      if (tokenGone) {
        await prisma.device.update({ where: { id: d.id }, data: { pushToken: null, pushTokenAt: null } });
      } else if (!res.ok) {
        console.warn(`[push] FCM send failed: HTTP ${res.status}`);
      }
    } catch (e) {
      console.warn(`[push] FCM send error: ${(e as Error).name}`);
    }
  }
}

/** Queue a notification for people and ping their phones. */
export async function notify(
  userIds: string[],
  msg: { kind: string; title: string; body: string; link?: string | null; about?: string | null },
  opts: { quiet?: boolean } = {},
): Promise<void> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;
  // Quiet hours (v0.772): news that can wait is held until each person's
  // quiet hours end; safety alerts and tests aren't (opts.quiet false).
  const held = new Map<string, Date>();
  if (opts.quiet) {
    for (const id of ids) {
      const until = quietUntil((await loadPrefs(id)).prefs);
      if (until) held.set(id, until);
    }
  }
  await prisma.pushMessage.createMany({
    data: ids.map((userId) => ({
      userId,
      kind: msg.kind,
      title: msg.title,
      body: msg.body,
      link: msg.link ?? null,
      aboutUserId: msg.about ?? null,
      deliverAfter: held.get(userId) ?? null,
    })),
  });
  await pingPeople(ids.filter((id) => !held.has(id)));
}

/** The phone showed these (v0.876.13). */
export async function ackInbox(userId: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await prisma.pushMessage.updateMany({ where: { userId, id: { in: ids.slice(0, 200) }, ackedAt: null }, data: { ackedAt: new Date() } });
}

/** Ping people whose held notifications are now due (the background timer). */
export async function pingDue(since: Date): Promise<void> {
  const rows = (await prisma.pushMessage.findMany({
    where: { deliveredAt: null, deliverAfter: { gt: since, lte: new Date() } },
    select: { userId: true },
    distinct: ["userId"],
  })) as { userId: string }[];
  await pingPeople(rows.map((r) => r.userId));
}

let lastPurge = 0;

/** How long a handed-over notification waits for the phone to say it showed
 *  it before it's handed over again (v0.876.13). */
const ACK_WAIT_MS = 2 * 60_000;

/**
 * A person's undelivered notifications, marked delivered as they're handed
 * over. v0.876.13 (`acks`: an app that confirms what it showed): ones handed
 * over in the last day but not confirmed within 2 minutes come again, so a
 * dropped connection doesn't lose them. Without it (older apps), handing over
 * counts as shown, as before.
 */
export async function takeInbox(
  userId: string,
  acks = false,
): Promise<
  {
    id: string;
    kind: string;
    title: string;
    body: string;
    link: string | null;
    createdAt: string;
    about: ReturnType<typeof personPayload> | null;
  }[]
> {
  const now = Date.now();
  if (now - lastPurge > 60 * 60_000) {
    lastPurge = now;
    await prisma.pushMessage.deleteMany({ where: { deliveredAt: { lt: new Date(now - 7 * 24 * 60 * 60_000) } } });
  }
  const due = { OR: [{ deliverAfter: null }, { deliverAfter: { lte: new Date(now) } }] };
  const rows = (await prisma.pushMessage.findMany({
    where: acks
      ? {
          userId,
          AND: [
            due,
            {
              OR: [
                { deliveredAt: null },
                { ackedAt: null, deliveredAt: { lt: new Date(now - ACK_WAIT_MS), gt: new Date(now - 86_400_000) } },
              ],
            },
          ],
        }
      : { userId, deliveredAt: null, ...due },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: { id: true, kind: true, title: true, body: true, link: true, createdAt: true, aboutUserId: true },
  })) as { id: string; kind: string; title: string; body: string; link: string | null; createdAt: Date; aboutUserId: string | null }[];
  if (rows.length > 0) {
    await prisma.pushMessage.updateMany({
      where: { id: { in: rows.map((r) => r.id) } },
      data: acks ? { deliveredAt: new Date(now) } : { deliveredAt: new Date(now), ackedAt: new Date(now) },
    });
  }
  // Whom each is about (v0.859), for the picture on it.
  const aboutIds = [...new Set(rows.map((r) => r.aboutUserId).filter((x): x is string => !!x))];
  const people = aboutIds.length
    ? ((await prisma.user.findMany({
        where: { id: { in: aboutIds } },
        select: { id: true, name: true, displayName: true, color: true, avatarPath: true, avatarPosition: true, role: true, kind: true },
      })) as EnrolledPerson[])
    : [];
  const byId = new Map(people.map((p) => [p.id, personPayload(p)] as const));
  return rows.map(({ aboutUserId, ...r }) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    about: aboutUserId ? (byId.get(aboutUserId) ?? null) : null,
  }));
}
