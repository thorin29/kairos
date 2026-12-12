import Link from "next/link";
import { isMapPath } from "@/lib/csp";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/session";
import { BackLink } from "@/components/back-link";
import { LockButton } from "./lock-button";
import {
  ChoresIcon,
  PeopleIcon,
  CalendarPlusIcon,
  MapPinIcon,
  GamepadIcon,
  BibleIcon,
  DumbbellIcon,
  SchoolIcon,
  CartIcon,
  InfoIcon,
  ClockIcon,
  MailIcon,
  DeviceIcon,
  DollarIcon,
  StarIcon,
  TasksIcon,
  PaletteIcon,
  GearIcon,
  HockeyIcon,
  MapIcon,
  HeartIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

type Tile = {
  href: string;
  label: string;
  blurb: string;
  icon: React.ReactNode;
  ready: boolean;
};

const TILES: Tile[] = [
  {
    href: "/admin/settings",
    label: "Settings",
    blurb: "Device, appearance, email, household, and the season planner",
    icon: <GearIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/tasks",
    label: "Tasks",
    blurb: "Every one-off task; rename, re-date, reassign, or delete",
    icon: <TasksIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/calendar",
    label: "Calendar",
    blurb: "Subscribed feeds, holidays, event types, and saved addresses",
    icon: <CalendarPlusIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/chores",
    label: "Chores",
    blurb: "Master list, weekly assignments, shared chores",
    icon: <ChoresIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/bible",
    label: "Bible reading",
    blurb: "Build or import a plan, review it, publish it",
    icon: <BibleIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/school",
    label: "School",
    blurb: "School year, classes, curriculum, and assignments",
    icon: <SchoolIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/exercise",
    label: "Workouts",
    blurb: "Movements, programs and plans, equipment, and each person's week",
    icon: <DumbbellIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/groceries",
    label: "Shopping",
    blurb: "Stores and the catalog the shopping list remembers",
    icon: <CartIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/money",
    label: "Money",
    blurb: "Approve transactions, edit rows, and reconcile balances",
    icon: <DollarIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/hockey",
    label: "Ice time",
    blurb: "The ice-time connection for rink schedules",
    icon: <HockeyIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/places",
    label: "Family map",
    blurb: "Family locations from the Kairos app",
    icon: <MapIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/games",
    label: "Game time",
    blurb: "Each person's daily allowance and weekly tokens",
    icon: <GamepadIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/activity",
    label: "Activity",
    blurb: "Who changed what, and when",
    icon: <ClockIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/admin/health",
    label: "Health",
    blurb: "How fast the app is, the busiest phones, and refresh pushes",
    icon: <HeartIcon className="h-7 w-7" />,
    ready: true,
  },
  {
    href: "/about",
    label: "About",
    blurb: "Version, database check, and export",
    icon: <InfoIcon className="h-7 w-7" />,
    ready: true,
  },
];

export default async function AdminPage() {
  const admin = await currentAdmin();
  if (!admin) redirect("/unlock");

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <BackLink />

      <header className="mb-8 mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Admin
          </h1>
          <p className="mt-1 text-sm text-muted">
            Unlocked by {admin.name}. Everything here changes what the whole
            household sees.
          </p>
        </div>
        <LockButton />
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((tile) =>
          tile.ready ? (
            <li key={tile.href}>
              {/* A map page loads fresh (v0.865), for its map-friendly policy. */}
              {(() => {
                const inner = (
                  <>
                    <span className="text-accent">{tile.icon}</span>
                    <span className="font-display text-lg font-semibold">{tile.label}</span>
                    <span className="text-sm text-muted">{tile.blurb}</span>
                  </>
                );
                const cls =
                  "flex h-full flex-col gap-3 rounded-2xl border border-hairline bg-surface p-5 transition-all hover:border-accent hover:shadow-sm";
                return isMapPath(tile.href) ? (
                  <a href={tile.href} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <Link href={tile.href} className={cls}>
                    {inner}
                  </Link>
                );
              })()}
            </li>
          ) : (
            <li key={tile.href}>
              <div className="flex h-full cursor-not-allowed flex-col gap-3 rounded-2xl border border-dashed border-hairline p-5 opacity-60">
                <span className="text-muted">{tile.icon}</span>
                <span className="font-display text-lg font-semibold">
                  {tile.label}
                </span>
                <span className="text-sm text-muted">{tile.blurb}</span>
                <span className="mt-auto text-xs uppercase tracking-wide text-muted">
                  Not built yet
                </span>
              </div>
            </li>
          ),
        )}
      </ul>
    </main>
  );
}
