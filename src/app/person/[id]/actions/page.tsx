import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { AreaHeader } from "@/components/area-page";
import { AlertIcon } from "@/components/icons";
import { loadActionItemsFor } from "@/lib/queries/action-items";
import { loadCoop } from "@/lib/queries/coop";
import { coopCard } from "@/lib/coop-card";
import { ActionItemsView } from "./actions-view";

export const dynamic = "force-dynamic";

/**
 * Action items (v0.854), from the Action items tile: everything waiting on
 * this person, a card per kind, each answered or opened in place. Shopping
 * is always here (Go shopping), so the tile always is too.
 */
export default async function PersonActionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const today = todayISO();
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) notFound();
  const items = await loadActionItemsFor(id, today);
  // The reward's own view, for the Plan it sheet (planned, re-planned).
  const goal = items.reward?.proposalId ? (coopCard(await loadCoop())?.goal ?? null) : null;

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <AreaHeader backHref={`/person/${id}`} icon={<AlertIcon className="h-5 w-5" />} color="#1d4ed8" title="Action items" />
      <ActionItemsView items={items} today={today} goal={goal} />
    </main>
  );
}
