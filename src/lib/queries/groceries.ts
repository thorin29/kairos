import "server-only";
import { prisma } from "@/lib/prisma";
import { endStaleTrips } from "@/lib/groceries-core";
import { guessIconInfo } from "@/lib/groceries/catalog";

export type StoreView = {
  id: string;
  name: string;
  icon: string;
};

export type Person = {
  id: string;
  name: string;
  color: string;
  avatarPath: string | null;
  avatarPosition: string | null;
};

export type ShoppingItemView = {
  id: string;
  name: string;
  icon: string;
  storeId: string;
  note: string | null;
  /** 1-99, or null for "no quantity" — which renders exactly as it always has. */
  quantity: number | null;
  purchased: boolean;
  assignee: Person | null;
};

export type TripView = {
  id: string;
  storeId: string;
  shopper: Person;
  items: ShoppingItemView[];
  total: number;
  got: number;
};

export type CatalogSuggestion = {
  id: string;
  name: string;
  icon: string;
  defaultStoreId: string | null;
};

export type GroceriesData = {
  stores: StoreView[];
  saved: ShoppingItemView[]; // lines not in a trip (the saved list, per store)
  trips: TripView[]; // active runs, with their lines
  catalog: CatalogSuggestion[];
  roster: Person[];
};

const PERSON_SELECT = {
  id: true,
  name: true,
  color: true,
  avatarPath: true,
  avatarPosition: true,
} as const;

function itemView(i: {
  id: string;
  name: string;
  icon: string;
  storeId: string;
  note: string | null;
  quantity: number | null;
  boughtAt: Date | null;
  assignedTo: Person | null;
}): ShoppingItemView {
  return {
    id: i.id,
    name: i.name,
    icon: i.icon,
    storeId: i.storeId,
    note: i.note,
    quantity: i.quantity,
    purchased: i.boughtAt !== null,
    assignee: i.assignedTo,
  };
}

/**
 * Everything the grocery page needs. A line is either on the saved list
 * (`tripId` null) or pulled into an active trip; the two come back separately.
 * The catalog is returned whole (ordered by how often each thing has been
 * added) so the client can both show the common items as one-tap chips and
 * match the rest as you type. The roster feeds the "who's shopping?" picker.
 */
export async function loadGroceries(): Promise<GroceriesData> {
  // Yesterday's unfinished trip ends before anyone sees it (endStaleTrips).
  await endStaleTrips();
  const [stores, saved, trips, catalog, roster] = await Promise.all([
    prisma.store.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, icon: true },
    }),
    prisma.shoppingItem.findMany({
      where: { tripId: null },
      orderBy: [{ name: "asc" }],
      select: {
        id: true,
        name: true,
        icon: true,
        storeId: true,
        note: true,
        quantity: true,
        boughtAt: true,
        assignedTo: { select: PERSON_SELECT },
      },
    }),
    prisma.shoppingTrip.findMany({
      orderBy: [{ startedAt: "asc" }],
      select: {
        id: true,
        storeId: true,
        shopper: { select: PERSON_SELECT },
        items: {
          orderBy: [{ name: "asc" }],
          select: {
            id: true,
            name: true,
            icon: true,
            storeId: true,
            note: true,
            quantity: true,
            boughtAt: true,
            assignedTo: { select: PERSON_SELECT },
          },
        },
      },
    }),
    prisma.groceryItem.findMany({
      where: { isActive: true },
      orderBy: [{ useCount: "desc" }, { lastUsedAt: "desc" }, { name: "asc" }],
      take: 500,
      select: { id: true, name: true, icon: true, defaultStoreId: true },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: PERSON_SELECT,
    }),
  ]);

  return {
    stores,
    saved: saved.map(itemView),
    trips: trips.map((t) => {
      const items = t.items.map(itemView);
      return {
        id: t.id,
        storeId: t.storeId,
        shopper: t.shopper,
        items,
        total: items.length,
        got: items.filter((i) => i.purchased).length,
      };
    }),
    catalog,
    roster,
  };
}

export type CartData = {
  store: StoreView;
  trip: TripView;
} | null;

/**
 * The active trip for one store, for its own shopping page. Null when there's
 * no run under way (the page then shows an empty state and a way back).
 */
export async function loadCart(storeId: string): Promise<CartData> {
  // Yesterday's unfinished trip ends before anyone sees it (endStaleTrips).
  await endStaleTrips();
  const trip = await prisma.shoppingTrip.findUnique({
    where: { storeId },
    select: {
      id: true,
      storeId: true,
      store: { select: { id: true, name: true, icon: true } },
      shopper: { select: PERSON_SELECT },
      items: {
        orderBy: [{ name: "asc" }],
        select: {
          id: true,
          name: true,
          icon: true,
          storeId: true,
          note: true,
          quantity: true,
          boughtAt: true,
          assignedTo: { select: PERSON_SELECT },
        },
      },
    },
  });
  if (!trip) return null;
  const items = trip.items.map(itemView);
  return {
    store: trip.store,
    trip: {
      id: trip.id,
      storeId: trip.storeId,
      shopper: trip.shopper,
      items,
      total: items.length,
      got: items.filter((i) => i.purchased).length,
    },
  };
}

export type DashboardTrip = {
  tripId: string;
  storeId: string;
  shopperId: string;
  storeName: string;
  storeIcon: string;
  total: number;
  got: number;
};

/** Active trips summarised for the dashboard, so each person's card can carry a
 *  line into their cart. Grouped by shopper on the page. */
export async function loadDashboardTrips(): Promise<DashboardTrip[]> {
  // Yesterday's unfinished trip ends before anyone sees it (endStaleTrips).
  await endStaleTrips();
  const trips = await prisma.shoppingTrip.findMany({
    select: {
      id: true,
      storeId: true,
      shopperId: true,
      store: { select: { name: true, icon: true } },
      items: { select: { boughtAt: true } },
    },
  });
  return trips.map((t) => ({
    tripId: t.id,
    storeId: t.storeId,
    shopperId: t.shopperId,
    storeName: t.store.name,
    storeIcon: t.store.icon,
    total: t.items.length,
    got: t.items.filter((i) => i.boughtAt !== null).length,
  }));
}

export type AdminStore = {
  id: string;
  name: string;
  icon: string;
  isActive: boolean;
  itemCount: number;
};

export type AdminCatalogItem = {
  id: string;
  name: string;
  icon: string;
  iconLocked: boolean;
  /** Auto-guessed icon the matcher wasn't sure about (a compound/unknown name);
   *  surfaced in the admin so it can be confirmed or corrected. */
  needsReview: boolean;
  defaultStoreId: string | null;
  useCount: number;
  isActive: boolean;
};

export async function loadGroceryAdmin(): Promise<{
  stores: AdminStore[];
  catalog: AdminCatalogItem[];
}> {
  const [stores, catalog, counts] = await Promise.all([
    prisma.store.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, icon: true, isActive: true },
    }),
    prisma.groceryItem.findMany({
      orderBy: [{ name: "asc" }],
      select: {
        id: true,
        name: true,
        icon: true,
        iconLocked: true,
        defaultStoreId: true,
        useCount: true,
        isActive: true,
      },
    }),
    // How many lines currently sit under each store, so the admin can be
    // warned before deleting a store that still has things on the list.
    prisma.shoppingItem.groupBy({
      by: ["storeId"],
      _count: { _all: true },
    }),
  ]);

  const countByStore = new Map(counts.map((c) => [c.storeId, c._count._all]));

  return {
    stores: stores.map((s) => ({
      ...s,
      itemCount: countByStore.get(s.id) ?? 0,
    })),
    // A hand-set/confirmed icon (iconLocked) is never in review; otherwise flag
    // the ones the matcher couldn't resolve confidently.
    catalog: catalog.map((c) => ({
      ...c,
      needsReview: !c.iconLocked && !guessIconInfo(c.name).confident,
    })),
  };
}

/** v0.856: each active store with no trip under way and how many lines are on
 *  its list, for Action items (watching the lists before a shop). */
export async function loadStoreListCounts(): Promise<{ storeId: string; storeName: string; count: number }[]> {
  const [stores, counts, trips] = await Promise.all([
    prisma.store.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { sortOrder: "asc" } }),
    prisma.shoppingItem.groupBy({ by: ["storeId"], where: { tripId: null }, _count: { _all: true } }),
    prisma.shoppingTrip.findMany({ select: { storeId: true } }),
  ]);
  const shopping = new Set(trips.map((t) => t.storeId));
  const n = new Map(counts.map((c) => [c.storeId, c._count._all] as const));
  return stores.filter((s) => !shopping.has(s.id)).map((s) => ({ storeId: s.id, storeName: s.name, count: n.get(s.id) ?? 0 }));
}
