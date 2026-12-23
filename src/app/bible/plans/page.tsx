import { redirect } from "next/navigation";
import { currentUser } from "@/lib/user-session";
import { isAdmin } from "@/lib/session";
import { todayISO } from "@/lib/dates";
import { LibraryPicker } from "./library-picker";

export const dynamic = "force-dynamic";

/** Choose a plan (0.887.0): the plan library. */
export default async function ChoosePlanPage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/bible");
  const parent = await isAdmin();
  const sp = await searchParams;
  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6 border-b border-hairline pb-5">
        <a href={sp.for === "family" ? "/admin/bible?tab=new" : "/bible"} className="text-sm text-muted hover:text-accent">
          ‹ Bible
        </a>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Choose a plan</h1>
        <p className="mt-2 text-sm text-muted">
          Start one for yourself{parent ? " or the family" : ""}. It becomes a normal plan: add readings, swap days and the
          tracker all work as usual.
        </p>
      </header>
      <LibraryPicker userId={me.id} canFamily={parent} startFamily={parent && sp.for === "family"} todayISO={todayISO()} />
    </main>
  );
}
