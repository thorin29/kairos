/**
 * Export for AI (v0.848): one text a person pastes into any AI chat — what
 * they want, their week, plan and equipment, the movements Kairos knows, and
 * the exact file format to answer in — and, for the way back, pulling the
 * workouts file out of the AI's reply. Pure; ai-pack-run.ts gathers the facts.
 */
import { FILE_FORMAT, FILE_KIND } from "@/lib/workouts/plan-file";

export type AiPackFacts = {
  /** What the person typed: goals, days, anything. */
  request: string;
  /** "Mon: 5/3/1 Press day (Press, Chin-up) · Core", Monday first. */
  week: string[];
  /** "Core: Tue, Fri", "Cardio: Mon, Wed (Couch to 5K, week 3 of 9)". */
  parts: string[];
  restDays: string[];
  sport: string | null;
  equipment: string[];
  /** Category → muscle group → names, for "use these names". */
  movements: { category: string; group: string | null; names: string[] }[];
  /** "Back squat: 225 × 5 (Nov 30)", when asked for. */
  lifts: string[];
};

const PART_RULES = [
  '"core": rotating core workouts (about 15 min, after a workout); Kairos picks the workouts.',
  '"arms": rotating arm workouts (about 20 min).',
  '"iso": rotating isometric holds (about 15 min), away from leg days.',
  '"cardio": any cardio counts; add "plan": "c25k" (NHS Couch to 5K, 3 days with a rest day between) or "base" (8 weeks, 3 days: easy days and 4 × 4 min intervals) to follow a program.',
  '"conditioning": a HIIT / CrossFit-style day, picked on the day.',
  '"stretch": 10-minute stretching routines after a workout (2–3 days is enough).',
  '"splits": Goalie splits (middle and front splits); give the days for practice and Kairos places two 30-minute long sessions among them.',
];

/** The text to paste into an AI chat. */
export function aiPackText(f: AiPackFacts, todayISO: string): string {
  const lines: string[] = [];
  const h = (t: string) => lines.push("", `## ${t}`);
  lines.push(
    "# Build my workout plan for Kairos",
    "",
    "You are helping me build a weekly workout plan that I will import into Kairos, my household app.",
    "Ask me any questions you need first (one short round is fine). Base the plan on established, evidence-based training (for example ACSM / WHO guidelines, well-known programs) and tell me briefly why you chose it.",
    "When we agree, answer with ONE JSON code block in the format below, and nothing in the JSON that the format doesn't allow.",
  );
  h("What I want");
  lines.push(f.request.trim() || "(Ask me about my goals, the days I can train and how long I have each day.)");
  h("My week now");
  lines.push(...(f.week.length ? f.week.map((w) => `- ${w}`) : ["- Nothing planned yet."]));
  if (f.parts.length) lines.push("", "Parts of my plan:", ...f.parts.map((p) => `- ${p}`));
  lines.push("", `Rest days: ${f.restDays.length ? f.restDays.join(", ") : "none set"}.`);
  if (f.sport) lines.push(`Sport on my calendar: ${f.sport}. Avoid heavy leg work that day and the day before.`);
  h("Equipment I have");
  lines.push(f.equipment.length ? f.equipment.join(", ") : "Bodyweight only.");
  if (f.lifts.length) {
    h("Recent lifts (top set, last 12 weeks)");
    lines.push(...f.lifts.map((l) => `- ${l}`));
  }
  h("Movements Kairos knows");
  lines.push("Use these exact names when you can. A new name is fine; Kairos adds it.");
  for (const m of f.movements) lines.push(`- ${m.category}${m.group ? ` / ${m.group}` : ""}: ${m.names.join(", ")}`);
  h("Answer format");
  lines.push(
    "Days are numbers, Sunday first: 0 = Sunday, 1 = Monday … 6 = Saturday.",
    "`plan` lists each day's workouts (one entry per workout, several per day are fine). A rest day is `{ \"day\": 0, \"name\": \"Rest\", \"rest\": true }`.",
    'Each movement: `name`, `category` ("WEIGHTS", "ISOMETRIC", "STRETCHING", "MOBILITY", "HIIT", "CARDIO", "RUNNING", "ROWING", "RUCKING"), `muscleGroup` for WEIGHTS ("CHEST", "BACK", "SHOULDERS", "LEGS", "ARMS", "CORE", "FULL_BODY", "DEADLIFT"), and `scheme`:',
    '  - "same:SETSxREPS" (e.g. "same:3x5"), or "range:SETSxMIN-MAX" (e.g. "range:3x8-12": reach the top of the range on every set, then Kairos suggests more weight).',
    '  - Leave `scheme` out for holds, stretches and cardio.',
    "`parts` (optional) are things Kairos sets up and progresses itself; give the kind and the days:",
    ...PART_RULES.map((r) => `  - ${r}`),
    "`notes`: a few sentences on what the plan is and why, shown to me before I import it.",
    "",
    "```json",
    JSON.stringify(
      {
        kind: FILE_KIND,
        format: FILE_FORMAT,
        exportedAt: todayISO,
        name: "Three-day strength",
        notes: "Full-body strength three days a week with core twice, because …",
        plan: [
          { day: 0, name: "Rest", rest: true },
          {
            day: 1,
            name: "Full body A",
            category: "WEIGHTS",
            muscleGroup: "FULL_BODY",
            movements: [
              { name: "Back squat", category: "WEIGHTS", muscleGroup: "LEGS", scheme: "same:3x5" },
              { name: "Bench press", category: "WEIGHTS", muscleGroup: "CHEST", scheme: "same:3x5" },
              { name: "Dumbbell row", category: "WEIGHTS", muscleGroup: "BACK", scheme: "range:3x8-12" },
            ],
          },
        ],
        parts: [
          { kind: "core", days: [2, 5] },
          { kind: "cardio", days: [2, 4, 6], plan: "base" },
        ],
      },
      null,
      2,
    ),
    "```",
  );
  return lines.join("\n");
}

export { extractFileJson } from "@/lib/workouts/plan-file";
