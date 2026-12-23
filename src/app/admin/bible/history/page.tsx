import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/session";
import { listHistoryImports } from "@/lib/bible/history-import";
import { HistoryImport } from "./history-import";

export const dynamic = "force-dynamic";

/** Admin → Bible → Import history (0.886.0). */
export default async function BibleHistoryPage() {
  if (!(await isAdmin())) redirect("/admin/bible");
  const [people, imports] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, displayName: true } }) as Promise<
      { id: string; name: string; displayName: string | null }[]
    >,
    listHistoryImports(),
  ]);
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <header className="mb-6 border-b border-hairline pb-5">
        <a href="/admin/bible?tab=progress" className="text-sm text-muted hover:text-accent">
          ‹ Bible
        </a>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Import history</h1>
      </header>
      <HistoryImport people={people.map((p) => ({ id: p.id, name: p.displayName || p.name }))} imports={imports} />
    </main>
  );
}
