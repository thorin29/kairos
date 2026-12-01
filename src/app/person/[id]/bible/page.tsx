import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { readingToday } from "@/lib/bible/today";
import { CATEGORY_COLORS } from "@/lib/colors";
import { AreaHeader } from "@/components/area-page";
import { BibleIcon } from "@/components/icons";
import { ReadingTodayView } from "./reading-today";

export const dynamic = "force-dynamic";

/** Today's reading, from the Bible home tile (v0.800; one card per plan,
 *  missed days inside it, v0.829). Plans and progress live on /bible. */
export default async function PersonBiblePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const today = todayISO();
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) notFound();
  const data = await readingToday(id, today);

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <AreaHeader backHref={`/person/${id}`} icon={<BibleIcon className="h-5 w-5" />} color={CATEGORY_COLORS.BIBLE} title="Today's reading" />
      <p className="mb-2 px-1 text-sm font-semibold">Today · {new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }).format(new Date(`${today}T00:00:00Z`))}</p>
      <ReadingTodayView userId={id} data={data} />
      <p className="mt-4 text-center">
        <Link href="/bible" className="text-sm font-semibold text-accent hover:underline">
          Plans and progress ›
        </Link>
      </p>
    </main>
  );
}
