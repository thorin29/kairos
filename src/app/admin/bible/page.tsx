import { prisma } from "@/lib/prisma";
import { dayLabel } from "@/lib/bible/plan-edit";
import { listPlans } from "@/lib/actions/reading";
import { fromDateColumn, formatShort, todayISO } from "@/lib/dates";
import { AdminBack } from "@/components/admin-back";
import { AdminTabs, pickTab } from "@/components/admin-tabs";
import { Card, SectionHeading, ButtonLink } from "@/components/ui";
import { PlanImport } from "@/components/plan-import";
import { StartOverButton } from "@/components/bible-tracker";
import { PlanActions } from "./plan-actions";

export const dynamic = "force-dynamic";

export default async function AdminBiblePage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const today = todayISO();
  const plans = await listPlans();

  const published = plans.find((p) => p.isPublished);
  // The plan another one carries on from: the latest to end before it starts.
  const previousOf = (p: (typeof plans)[number]) => {
    if (!p.startISO) return null;
    const before = plans
      .filter((o) => o.id !== p.id && o.endISO && o.endISO < p.startISO!)
      .sort((a, b) => b.endISO!.localeCompare(a.endISO!))[0];
    return before ? { id: before.id, name: before.name } : null;
  };

  // Preview the next stretch of whatever is live, so publishing can be
  // checked at a glance rather than trusted.
  const upcoming = published
    ? await prisma.readingDay.findMany({
        where: { planId: published.id },
        orderBy: { day: "asc" },
        take: 400,
      })
    : [];

  const remaining = upcoming.filter((d) => fromDateColumn(d.day) >= today);
  const planDaysLeft = remaining.filter((d) => !d.isExtra).length;

  // Tabs (v0.797) instead of one long page.
  const tabs = [
    { key: "plans", label: "Plans" },
    { key: "progress", label: "Progress" },
    { key: "new", label: "New plan" },
  ];
  const tab = pickTab(tabs, (await searchParams).tab);

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <AdminBack />

      <header className="mb-4 mt-5 border-b border-hairline pb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Bible reading
        </h1>
        <p className="mt-2 max-w-xl text-muted">
          A plan is a dated list of passages. Import one as a draft, check it,
          then publish &mdash; nothing reaches anyone&rsquo;s list until you do.
          Plans live in your database, never in the code.
        </p>
      </header>

      <AdminTabs base="/admin/bible" tabs={tabs} active={tab} />

      {tab === "plans" && (
        <>
      <section className="mb-10">
        <SectionHeading>Plans</SectionHeading>
        {plans.length === 0 ? (
          <Card className="p-6 text-sm text-muted">
            No plans yet. Build or import one under New plan.
          </Card>
        ) : (
          <Card className="divide-y divide-hairline">
            {plans.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-[12rem] flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="tabular mt-0.5 text-xs text-muted">
                    {p.dayCount} days
                    {p.startISO && p.endISO
                      ? ` · ${formatShort(p.startISO)} – ${formatShort(p.endISO)}`
                      : ""}
                  </p>
                </div>
                <PlanActions
                  id={p.id}
                  name={p.name}
                  isPublished={p.isPublished}
                  combineWith={previousOf(p)}
                />
              </div>
            ))}
          </Card>
        )}
      </section>

      {published && (
        <section className="mb-10">
          <SectionHeading>
            Still to come in &ldquo;{published.name}&rdquo;
          </SectionHeading>
          <Card className="max-h-80 overflow-y-auto">
            {remaining.length === 0 ? (
              <p className="p-5 text-sm text-muted">
                This plan has run out. Time to build the next one.
              </p>
            ) : (
              <ul className="divide-y divide-hairline">
                {remaining.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center gap-4 px-5 py-2.5 text-sm"
                  >
                    <span className="tabular w-20 shrink-0 text-xs text-muted">
                      {formatShort(fromDateColumn(d.day))}
                    </span>
                    <span>{dayLabel(d.passage, d.extra)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <p className="tabular mt-2 text-xs text-muted">
            {planDaysLeft} days left
            {remaining.length > 0
              ? ` · runs out ${formatShort(fromDateColumn(remaining[remaining.length - 1].day))}`
              : ""}
          </p>
        </section>
      )}

        </>
      )}
      {tab === "progress" && (
        <>
      <section className="mb-10">
        <SectionHeading>Manually update family progress</SectionHeading>
        <p className="mb-3 max-w-xl text-sm text-muted">
          Tick off chapters your household has already read &mdash; before this
          app, or outside the loaded plan. The reading percentages count these
          straight away, so the figures reflect where you really are.
        </p>
        <ButtonLink href="/admin/bible/progress" variant="filled">
          Update family progress
        </ButtonLink>
      </section>

      <section className="mb-10">
        <SectionHeading>Reading history</SectionHeading>
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-md text-sm text-muted">
            Bring in reading from before Kairos, for the family or one person. It counts toward times read and
            milestones, and toward progress when it leads into the current plan.
          </p>
          <ButtonLink href="/admin/bible/history" variant="filled">
            Import history
          </ButtonLink>
        </Card>
      </section>

      <section className="mb-10">
        <SectionHeading>Start over</SectionHeading>
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-md text-sm text-muted">Reset the family&rsquo;s progress bars to 0%. The plan keeps going.</p>
          <StartOverButton
            ownerId={null}
            allowNewPlan={false}
            className="inline-flex h-10 items-center rounded-full border border-hairline px-5 text-sm font-medium hover:border-accent hover:text-accent"
          />
        </Card>
      </section>
        </>
      )}
      {tab === "new" && (
        <>
      <section className="mb-10">
        <SectionHeading>Build a new plan</SectionHeading>
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-md text-sm text-muted">
            Pick books and a pace and the dates are worked out for you. It can
            pick up where the published plan leaves off, so nothing gets read
            twice by accident.
          </p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/bible/plans?for=family" variant="outlined">
              Choose a plan
            </ButtonLink>
            <ButtonLink href="/admin/bible/generate" variant="filled">
              Build a plan
            </ButtonLink>
          </div>
        </Card>
      </section>

      <section>
        <SectionHeading>Import a plan</SectionHeading>
        <PlanImport target={{ scope: "family" }} plans={plans.map((p) => ({ id: p.id, name: p.name }))} />
      </section>

        </>
      )}
    </main>
  );
}
