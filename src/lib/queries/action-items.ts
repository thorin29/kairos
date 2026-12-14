import "server-only";
import { prisma } from "@/lib/prisma";
import { pendingSportPrompts, type SportPrompt } from "@/lib/workouts/generate";
import { loadRolloverState, pendingClassPrompts } from "@/lib/queries/school";
import { pendingMoneyCount } from "@/lib/queries/money";
import { loadDashboardTrips, loadStoreListCounts, type DashboardTrip } from "@/lib/queries/groceries";
import { pendingBibleRewards } from "@/lib/bible-rewards";

/**
 * Action items (v0.838): what's waiting on a person, in one place instead of
 * stacked on their home card. The home card shows only how many; the
 * person's page (web and app) lists them in an Action items tile.
 *
 *   class    "Did you attend?" after a class (and any work assigned)
 *   sport    "Did you go?" after a sport event (Yes logs the workout)
 *   money    transactions to approve, Bible rewards to grant (admins)
 *   rollover a new school term to set up (admins)
 *   trip     a shopping run in progress (the shopper): back into the cart
 *   reward   the family reward (parents, v0.851): pick a tie, plan it, or
 *            say "We did it" — on the goal page; Home shows only its status
 */
/** v0.854: enough for the Action items page to act on it in place. */
export type RewardItem = {
  state: "tie" | "earned" | "planned";
  title: string;
  sub: string;
  /** The reward to plan, re-plan or check off (null on a tie). */
  proposalId: string | null;
  /** The reward with its plan split for the Plan it sheet (coopGoalDto). */
  goal: ReturnType<typeof import("@/lib/queries/coop").coopGoalDto> | null;
  /** Planned and its day is over: "We did it" / "Not yet". */
  passed: boolean;
  /** A tie's ideas to pick from. */
  candidates: { id: string; title: string }[];
};
export type ClassItem = { classId: string; userId: string; className: string; dateISO: string };
export type ActionItems = {
  classes: ClassItem[];
  sports: SportPrompt[];
  money: { count: number; bibleRewards: number } | null;
  rollover: { fromTermName: string | null } | null;
  trips: DashboardTrip[];
  /** The family reward waiting on a parent: "tie" | "earned" | "planned". */
  reward: RewardItem | null;
  total: number;
  /** v0.856: each store with no trip under way and its list's size, for the
   *  page's Shopping card (watching the lists before a shop). Not counted. */
  stores?: { storeId: string; storeName: string; count: number }[];
  /** v0.858: a parent (admin or PARENT account): the tile always keeps its
   *  "Shopping lists" row in view, however much else is waiting. */
  shoppingPinned?: boolean;
  /** v0.870: shopping runs under way by someone else ("Sam is shopping
   *  Costco"), shown where Go shopping is. Not counted. */
  othersShopping?: { storeId: string; storeName: string; shopperName: string; got: number; total: number }[];
  /** v0.875: the person's program in its last week with nothing planned, or
   *  ended and waiting ("Plan what's next"). Counted. */
  program?: import("@/lib/workouts/program-run").ProgramPlanItem | null;
};

const EMPTY: ActionItems = { classes: [], sports: [], money: null, rollover: null, trips: [], reward: null, total: 0 };

/** The family reward a parent has to act on (v0.851), or null. */
async function rewardItem(): Promise<ActionItems["reward"]> {
  const { loadCoop } = await import("@/lib/queries/coop");
  const { coopCard } = await import("@/lib/coop-card");
  const data = await loadCoop();
  const card = coopCard(data);
  if (!card) return null;
  // v0.853: named "Family goal" (the goal card under it names the reward);
  // the second line says what's wanted, or when it's planned.
  const { coopGoalDto } = await import("@/lib/queries/coop");
  const base = { proposalId: null, goal: null, passed: false, candidates: [] as { id: string; title: string }[] };
  if (card.state === "tie" && data.tie)
    return {
      ...base,
      state: "tie",
      title: "Family goal",
      sub: "Pick the winner",
      candidates: data.tie.candidates.map((c) => ({ id: c.id, title: c.title })),
    };
  if (card.state === "earned" && card.goal)
    return { ...base, state: "earned", title: "Family goal", sub: "Earned: plan it", proposalId: card.goal.id, goal: coopGoalDto(card.goal) };
  if (card.state === "planned" && card.goal) {
    const at = card.goal.plannedFor ? new Date(card.goal.plannedFor) : null;
    const passed = at != null && at.getTime() + (card.goal.plannedAllDay ? 86_400_000 : 0) <= Date.now();
    return {
      ...base,
      state: "planned",
      title: "Family goal",
      sub: passed ? "Did you do it?" : (card.goal.plannedLabel ?? "Planned"),
      proposalId: card.goal.id,
      goal: coopGoalDto(card.goal),
      passed,
    };
  }
  return null;
}

/** Everyone's, keyed by person id (the shared home). */
export async function loadActionItems(today: string): Promise<Map<string, ActionItems>> {
  const [sports, classes, trips, rollover, moneyCount, bible, admins, parents, reward] = await Promise.all([
    pendingSportPrompts(today),
    pendingClassPrompts(today),
    loadDashboardTrips(),
    loadRolloverState(today),
    pendingMoneyCount(),
    pendingBibleRewards(today),
    prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } }),
    prisma.user.findMany({ where: { isActive: true, OR: [{ role: "ADMIN" }, { kind: "PARENT" as never }] }, select: { id: true } }),
    rewardItem(),
  ]);
  const out = new Map<string, ActionItems>();
  const of = (id: string) => {
    let a = out.get(id);
    if (!a) out.set(id, (a = { ...EMPTY, classes: [], sports: [], trips: [], reward: null }));
    return a;
  };
  for (const c of classes) of(c.userId).classes.push({ classId: c.classId, userId: c.userId, className: c.className, dateISO: c.dateISO });
  for (const s of sports) of(s.userId).sports.push(s);
  for (const t of trips) of(t.shopperId).trips.push(t);
  // Household-wide, on every admin: whoever acts clears it for all.
  for (const { id } of admins) {
    if (moneyCount > 0 || bible.count > 0) of(id).money = { count: moneyCount, bibleRewards: bible.count };
    if (rollover.needed) of(id).rollover = { fromTermName: rollover.fromTerm?.name ?? null };
  }
  // Parents (admins and parent accounts): whoever acts clears it for all.
  if (reward) for (const { id } of parents) of(id).reward = reward;
  for (const a of out.values()) {
    a.classes.sort((x, y) => x.dateISO.localeCompare(y.dateISO));
    a.sports.sort((x, y) => x.dateISO.localeCompare(y.dateISO));
    a.total = a.classes.length + a.sports.length + (a.money ? 1 : 0) + (a.rollover ? 1 : 0) + a.trips.length + (a.reward ? 1 : 0);
  }
  return out;
}

/** One person's (their page, the app). */
export async function loadActionItemsFor(userId: string, today: string): Promise<ActionItems> {
  const { programPlanItem } = await import("@/lib/workouts/program-run");
  const [all, stores, user, trips, shoppers, program] = await Promise.all([
    loadActionItems(today),
    loadStoreListCounts(),
    prisma.user.findUnique({ where: { id: userId }, select: { role: true, kind: true } }),
    loadDashboardTrips(),
    prisma.shoppingTrip.findMany({ where: { shopperId: { not: userId } }, select: { id: true, shopper: { select: { name: true } } } }) as Promise<
      { id: string; shopper: { name: string } }[]
    >,
    programPlanItem(userId, today).catch(() => null),
  ]);
  const shoppingPinned = user?.role === "ADMIN" || (user?.kind as string | undefined) === "PARENT";
  const nameOf = new Map(shoppers.map((s) => [s.id, s.shopper.name]));
  const othersShopping = trips
    .filter((t) => t.shopperId !== userId && nameOf.has(t.tripId))
    .map((t) => ({ storeId: t.storeId, storeName: t.storeName, shopperName: nameOf.get(t.tripId) ?? "", got: t.got, total: t.total }));
  const mine = all.get(userId) ?? EMPTY;
  return { ...mine, total: mine.total + (program ? 1 : 0), stores, shoppingPinned, othersShopping, program };
}
