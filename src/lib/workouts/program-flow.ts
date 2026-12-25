/**
 * Program lifts done together (v0.894, owner): 5/3/1's two assistance lifts
 * alternate a set of each; 5/3/1 for Beginners' push, pull and single-leg or
 * core go round by round; Odd squad's density pair alternates sets of 5 for
 * its minutes. Pure: which of a day's program slots go together, in order.
 */
/** "clock" (v0.901): Simple & Sinister's swings then get-ups, each set on a clock. */
export type ProgramFlowKind = "pairs" | "circuit" | "density" | "clock";

export type ProgramFlow = { kind: ProgramFlowKind; title: string; roles: string[] };

const WENDLER_PAIRS: [string, string][] = [
  ["dip", "chin"],
  ["goodmorning", "legraise"],
  ["dbbench", "dbrow"],
  ["legpress", "legcurl"],
];

/** The flows a program's day can hold, given the role keys planned that day. */
export function programFlows(programKey: string, roles: string[]): ProgramFlow[] {
  const has = (r: string) => roles.includes(r);
  if (programKey === "wendler-531") {
    return WENDLER_PAIRS.filter(([a, b]) => has(a) && has(b)).map((pair) => ({ kind: "pairs" as const, title: "Assistance", roles: pair }));
  }
  if (programKey === "wendler-beginners") {
    const r = ["push", "pull", "legcore"].filter(has);
    return r.length >= 2 ? [{ kind: "circuit", title: "Assistance", roles: r }] : [];
  }
  if (programKey === "simple-sinister") {
    const r = ["swing", "getup"].filter(has);
    return r.length === 2 ? [{ kind: "clock", title: "Simple & Sinister", roles: r }] : [];
  }
  if (programKey === "odd-squad") {
    return roles
      .filter((r) => r.endsWith("-b1") && has(r.replace(/-b1$/, "-b2")))
      .map((r) => ({ kind: "density" as const, title: "Density pair", roles: [r, r.replace(/-b1$/, "-b2")] }));
  }
  return [];
}
