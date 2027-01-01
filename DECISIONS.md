# Decisions

## Tapping a check task asks, it doesn't tick (0.931.0)

A check task read like the job itself ("Change HVAC filter"), so a tap to see what it was answered April's check in January. A tap now opens the dates and the two answers. Before it's due, still good changes nothing, since there's nothing to record; only Replaced counts early. The server refuses an early plain tick too, so every path agrees.

## This week shows a late day, without moving it (0.930.0)

A workout done late still counts for its own day, so This week showed Tuesday as trained when the work happened on Wednesday. The day keeps its credit and gets a red outline instead: no label, and only in This week. The workout days grid stays as it is.

## Holds have a best time (0.929.0)

Only weighted lifts showed bests, so a hold never said when it was your longest. The best is the longest hold before today, either side and at any weight: one number per hold, as the hold is the measure. "New best" follows the lifts' rule (0.926.0): only the hold that sets it, and one that beats that.

## A missed single is its own record (0.928.0)

A failed Max test attempt had nowhere to go: unticked, the workout looked unfinished; logged as 0 reps, it would sit in history as a set, feed charts by its weight, and make estimated-max maths read the weight as lifted. Missed singles live in their own table and only the logger shows them. Missing one counts as done and ends that lift's test (NSCA: the max is the last single made). The ✕ shows only on Max test singles, beside the existing check, with no words. During the test week the card shows the estimated max next to the training max: an unlabeled training max read as a max, and made 100% look 10% too heavy.

## Deadlift days get a posterior-chain Lift more list (0.927.0)

A deadlift day offered the Legs list (lunges, split squats), which follows a deadlift poorly. It has its own list now, the posterior chain: hamstrings, glutes and lower back. Lunges stay on the Legs list for squat days.

## A new best is one set (0.926.0)

Each set was compared with history only, so every set of a 5 × 10 at a weight never lifted for 10 said "New best for 10 reps". A record is set once: the first set that beats history, and again only by a set that beats that. Later sets at the same weight say nothing.

## Wide-grip bench for BBB's 5 × 10 (0.925.0)

Bench day's 5 × 10 done wide-grip, set up the way the front squat is. Like the front squat, it's a lifter's variation, not Wendler's own prescription. It goes through the same supplemental setting (its own training max, starting from 85% of the bench's unless there's a logged best). Because it's in the bench matches, other programs' bench slots can offer it too.

## Late only until it comes back up (0.924.1)

A late workout is something you can still catch up on. Once the same workout is due again, it's missed, not late. Tuesday's chest is late until Friday's chest; a leftover cardio is late until the next day with cardio. The same goes for a new program or a new cycle of one. Each open part is matched by what it is (lifting by muscle group, else name; cardio; warm-up; mobility; stretching; conditioning). The day leaves the late list once all of its open parts have come back. A missed day's task stays open, so it still counts as missed. The fixed overdue window is only a cap now.

## One rule for a workout day, on time or late (0.924.0)

A day was judged three ways. Workouts' late list waited on its lifts. Its task (home chip, rows, week strip, scores) waited on the whole plan, cardio included. The late card counted lifts and warm-up. So a day could be neither late nor complete, and home said "1 overdue" while Workouts showed nothing. Now there is one rule, the task's: a day is done when everything on its plan is done or skipped, whether on its day or late. A late workout brings its cardio, and everything that shows a late workout reads the same list.

Cardio is where late and on-time meet, so one cardio a day covers every workout trained that day. Cardio logged for a day covers it. Cardio logged on a day covers that day and any late workout worked on it, and the other way round. Doing yesterday's and today's workouts together takes one cardio, logged from either page. Warm-ups stay per day.

A late workout done on a day stays listed on that day (red, Logged) and its own day says when it was done. Training charts already count it for its own day.

## Lift more on a late workout (0.923.0)

Lift more was today-only (0.903), so a late workout never offered it. It now shows in the late workout once that workout's lifts are done: its own muscle group, added to its own day, never to today's workout. "Doing it late" is told by the sets: a past day with a session logged today (`completedOn`). Browsing that day tomorrow, or a day done on time, doesn't offer it. A finished late workout is no longer late, so it would drop off today's list the moment the card should appear. Today's response lists it under `lateDone` (not `overdue`, which still drives the late count and Rest all) until the day ends.

## Not playing, before or after, on any sport event (0.922.0)

Only a league feed's games could be marked Not playing ahead of time, and only on the Calendar. Workouts asked only once a game ended, and a "No" on a game made in Kairos didn't stop it shaping the day. Now every sport event has Not playing before it starts, with Playing to undo. It is the same SportSkip as a "No" afterwards, so there's one answer and one rule: a game you aren't playing doesn't count. The wording is Playing / Not playing everywhere, and "Did you play?" after a game.

## A late workout's warm-up counts toward its progress (0.921.1)

This reverses part of 0.921.0. A normal day counts its warm-up toward progress, so a late day does too, and the same workout reads the same whenever it's done. A day still stops being late only when its lifts are logged or skipped, so a forgotten warm-up doesn't keep a finished workout on today's list.

## A late workout brings its warm-up (0.921.0)

Late workouts carried only their lifts, so the app's late page had no warm-up. Each overdue day now carries its own Warm-up, Mobility and Stretching, ticked against that day (completedOn today). They still don't count toward the late card's done/total, which stays the lifts, and that day's cardio still doesn't carry over.

## Who plays a league feed's games (0.920.0)

A league feed lists every game, but a person may play some days only. Their days live on the feed, per person; one game can be flipped either way. "Not playing" on one game is the same SportSkip as the prompt's "No", so a game said no to ahead of time never asks, and planning and the prompt read one rule (`playsIn`).

- Only a feed's own games. Events made in Kairos already say who's going, and a feed game someone was added to by name is theirs.
- No days set keeps every game, so nothing changes until someone picks days.
- "Not playing" on a game already logged only stops the question; the session stays.
- A not-played game is shown faded with a "did not attend" mark; `didNotAttend` is now drawn (it was set but never shown).

## A field the app can leave out needs a server default (0.919.1)

The app's JSON drops values equal to the DTO default. A request field that decides what a request is (`check.replace`) must either have no app default or be read with the same default on the server; both are now true for it.

## Check-and-replace reminders live on the check task (0.919.0)

Set once, copied onto each check as it opens, so every check reminds the same way and the phone's reminder feed needs no change: it already reads tasks' reminders.

## Check-and-replace tasks (0.918.0)

Repeating tasks run on a fixed calendar, so they can't restart when something is replaced early. A check-and-replace task is its own model with one open task at a time, made only when the last one is answered, rather than a recurrence rule.

- Ticking it off is "still good" on every client and path, so nothing that completes tasks needs to know about it beyond calling `afterCheckTask`. "Replaced" is the only new action. At the last check there is no "still good".
- Each answer is a done task, so the history and points work like any task's. The check task keeps what each answer changed, so un-ticking the latest puts it back.
- Points are months after the last replacement, not after the previous check, so a replacement at any point starts the same schedule over.
- Editing keeps the step it's on and moves the open task to that step's new date.

## No adult days before the egg (0.917.0)

0.913.0 held the egg for 3 growth after adult. Taken back out (owner): staying with a grown companion is what deepening is for, and the egg at adult is the choice to make. Supersedes "An adult for a few days before the egg (0.913.0)".

## Birthdays in the greeting (0.916.0)

Only the person whose birthday it is gets it, on their own greeting. It comes first; a holiday the same day follows it rather than being dropped. It rides on the dashboard's `holiday` field, which the app already shows with `{name}` filled in, so no app release.

## "By the end of the day" is the household's midnight (0.915.1)

A timestamp is compared with the instant the household day ends (`dayEndsAt`), never with a DATE column's midnight UTC, and a timestamp's day is `todayISO(at)`, never `toISOString().slice(0, 10)`. Found when a program changed at 7:54 pm Central emptied that day's plan: its rows were stamped the 29th in UTC.

## BBB's 5 × 10 with another lift (0.915.0)

Wendler's BBB does the 5 × 10 with the same lift. Front squats for the 5 × 10 after back squats is a known lifter variation (heavy sets keep the back squat's skill, the volume is easier on the lower back), so it's offered as one and labelled "variation" wherever it shows.

- Its own row in the plan after the main lift, not more sets on the main lift: it's logged as its own movement with its own history.
- Its own training max, stored with the program (`supplemental`) rather than in `trainingMaxes`, which everything reads as the main lifts (end-of-cycle checks, raises, success marks). It starts at 85% of the main lift's (a front squat is about 80–85% of a back squat) and moves by the same amount each cycle; it isn't asked about at the end of a cycle.
- BBB only. FSL's 5 × 5 follows the day's first set, so it stays on the main lift.
- A light, test or 7th week has no 5 × 10, the same as the main lift's own.

## Ends shows the cycle end, doesn't set it (0.914.0)

The plan's end date stops weekly prompts after it. A program carries on past its cycle (continue with raises, or the next program), so writing the cycle end in would stop the plan the day the next cycle should start. It's shown beside Ends when no date is set.

## An adult for a few days before the egg (0.913.0)

From the 28 Dec snapshot: a parent finishing a short list every day grows about 8–9 a week, so the hatchling and juvenile were each about five days, and the egg landed the same moment the adult did. The kids' pace (about 4–5 a week) was fine. Now the egg comes 3 growth after adult (15): about three days at a full list, four or five for the kids, who get an egg about every three weeks instead of two and a half.

- The adult days are part of `growing`, not a new phase, so the card, the app and the bar need no new state: the sprite is an adult, the row has a short third span, the label reads "x / 15".
- Hatched before 2026-12-28: egg stays at 12. Taking back eggs already showing would be worse than a few companions on the old rule.
- The snapshot rounded growth to the nearest tenth while the card rounds down, so a juvenile at 11.96 read "12 / 12" with no egg. It rounds down now.

## One picker for every choice list (0.912.0)

The browser's own drop-down matched nothing else on the site, and the app uses one full list everywhere. `Select` takes the place of `<select>` without changing callers: same props and children, and onChange still reads `e.target.value`. Its list is `PickerList`, shared with `OptionPicker` and `SelectField`, so a choice looks the same wherever it is.

## 5/3/1 counts 7 weeks (0.912.0)

5/3/1 Forever runs two 3-week cycles and then the 7th week (deload or training-max test). The data stays as it was, one row per 3-week cycle with the 7th week added to every other one, but the label counts across the span and the card shows when the 7th week ends. On the first cycle that's an estimate: this cycle's end plus the next cycle and the 7th week, without holds not yet taken.

## A new program brings nothing from the old plan it didn't show (0.911.0)

Switching from 5/3/1 to BBB carried the old plan's rowing on Tuesday and Friday: setup's Cardio step started from every day that had cardio before, and the server kept those days' old rows (named "Rowing"). Setting up a program is building a new schedule, so a new program's cardio and conditioning days now start from the program's own suggestion, and the days ticked get fresh rows. The running program's next cycle still keeps its days as they were. Also: Build my plan's program choice is `OptionPicker` (the app's picker, not the browser's list, and the same "· 4 days" labels as the app); `Modal`/`Popup` reset text alignment; the plan card shows the cycle's end date, since a program runs cycle after cycle and has no end of its own.

## Rowing is cardio in Your plan's parts (0.910.1)

A Cardio day set to Row becomes a ROWING row named "Rowing". Program setup's Cardio step starts from the days that had any cardio, rowing included, and keeps those rows, but the parts list only counted CARDIO rows as the Cardio part, so rowing days showed as "Your own workouts" with no way to drop them as cardio. The Cardio part now takes every cardio category (not a program's own rowing), and its Change can turn those days off.

## The week starts on Sunday (0.910.0)

The household's week starts on Sunday, and the calendar, Home and the date pickers already did; Workouts had drifted to Monday-first (lists, week buckets, swap weeks). Everything shown as a week now runs Sunday to Saturday. Day swaps are keyed by the week's Sunday; a swap stored under its Monday before this release keeps its old Monday–Sunday span until it expires, so nothing set this week moves. Weekly charts and counts regroup Sunday–Saturday, which can shift a session at a week's edge into the neighbouring week. Not changed: goalie splits' internal planning week and school term compiles, which aren't lists of days. Don't add a Monday-first list again.

## Match the day covers other days with work (0.909.1)

The server puts a warm-up on other days with core, arms, holds, strength or as it is (v0.748), but setup's day chips only listed the program's lifting days, so those days couldn't be set to match. Both clients now build the chip list with the server's rule, labelled with what the day holds ("Wed · Core + Isometric").

## More of the plan in program setup (0.909.0)

The warm-up step keeps one routine for the program's days and lets chosen days match their workout instead; before, that took Edit plan after Start, one day at a time, and setup again put every day back on one routine. A Lift more step shows the extra-lift lists for the muscle groups the program's slots train. The lists are the person's, kept across programs, so a change saves as it's made rather than waiting for Start. Order of the day and Starts on stay in Edit plan: one is rarely changed, the other is the whole plan's. The extra-lifts editor moved to its own page on web and app, per the pages rule.

## A new program keeps your main lifts (0.908.0)

Training maxes carry by exercise, and a program's main slot used to default to the first name in its match list. Someone on 5/3/1 with "Shoulder press" switching to BBB got "Overhead press" (first in the list, never logged), so no training max carried. Main slots now default to the movement the person's running program (else their latest) uses for a main slot, when it fits; otherwise the list order as before. The two are the same barbell press: "Shoulder press" is from the starting catalog, "Overhead press" from the library. Migration 219 merges them into the one with more logged sets (here Shoulder press), moving every reference, including ids stored inside JSON, and carrying the library key across so the library treats it as present. Tested against a scratch Postgres: rerunning does nothing.

Also: the starting weights read Monday first; setup's warm-up offers Match the day (it was only in the plan's warm-up editor); every list of all movements is grouped by muscle group A–Z, movements A–Z, Other last, the way the swap list already was.

## One overlay component on the web (0.907.0)

`components/modal.tsx` is the web's only overlay: a full page by default, `small` for a centred pop-up, `footer` pinned under the content, `layer` when it must sit above another full-screen surface (Places map z-80/90, a timer z-90). Hand-built overlays were moved onto it; their own headers and ✕ buttons went, the title moved to the Modal's bar, and a page's content sits on one white card. Pull-up sheets on phones (grocery pickers, place type, filters, action items, Something hurt) became centred pop-ups or pages, matching the app. Kept on purpose, not overlays in this sense: the Workouts person view (zooms out of its card), the full-screen map, event search (its search box is the bar), the Family WOD page (its own Back), the calendar options side drawer, the event detail popover anchored to its event, context and roll-down menus, and the sidebar.

## Web pop-ups match the app (0.906.0)

Audited every web overlay against "Full page vs small pop-up", with the app as the reference. Flows in the fixed-size `Popup` (Build my plan, Goalie splits, plan parts' setup, Add reminder) now pass `page`, which draws them as a full page; `Popup` without it stays for short lists (Add a part, Get ahead). Timer settings was a pull-up sheet on phones, which neither app nor web allows; it's a full page at z-90 so it sits above the timer. Not done lately, Done once and the day log moved to full pages, matching app 0.664; Swap today with moved to `Modal small`, matching the app's pop-up. Still open: about 40 overlays are hand-built rather than `Modal`/`Popup`; they mostly behave right but differ in header and spacing, and will move over area by area.

## Switching carries the end-of-cycle raise (0.905.1)

A finished cycle earns its raise whatever comes next: Wendler raises the training max at the end of each cycle and runs the next template, BBB included, off the new number. The raise used to live only in Continue, so switching dropped it. The carry now uses the same check the What's next window shows, so the two can't disagree. A planned switch saved its maxes before the cycle ended; at start, a max still equal to the old program's is raised, and one the person changed is left alone.

## Several adds a day, and Mobility rotation (0.905.0)

An other day's value is a `;`-joined list rather than a new field, so old plans, the API and the review read unchanged when a day holds one add. One add per kind keeps the plan rows unambiguous when reading a day back (`otherKindOf`); two rows of the same kind read as As it is. Four is the cap: past that the day is a full workout and belongs in Build my plan.

Mobility keeps its routine in `warmup`, as before, and the rotation sits beside it in `routineRotation`, so everything that shows the day's routine needed no change. It steps once per finished Mobility session on its weekday, counted from `since`, the day after. Days ahead on the week view still show the current routine, not the one it will rotate to; `routineAhead` exists for when that's wanted. Stretching is one routine, not a rotation, since it's a daily recovery piece rather than a progression.

## 0.904.5 — A finished chore turns the tile green

The Chores tile went green only when the person had chores assigned that day (or overdue) and none were left. On a free day it stayed plain even after they grabbed and did an up-for-grabs chore (owner: mowing the lawn). Now a chore finished that day also earns the green: `loadChoresDoneOn` counts the person's CHORE tasks completed on the household's day by completedAt (a grabbed task keeps its old due date). Undone up-for-grabs and always-open chores still don't block it. The dashboard API sends it as `choresDoneToday`, and the tile shows on such a day even with nothing else to show.

## 0.904.4 — Cut Ally sessions show when they were open

The collector caps an Ally day at its screen time by keeping each session's first minutes, so a game left open overnight read as played from midnight to 2:53 am. The minutes are right; which of them were play isn't known. Collector 5.9.1 sends `openEnd` with a cut session (when the game was really closed), stored on GameSpan (migration 217). The day view shows the open window ("12:00 – 8:22 am"), the time counted ("open, 2h 53m counted") and a striped bar; a cut session sent before 5.9.1 shows only when it opened ("from 12:00 am") until a backfill re-sends it.

## 0.904.3 — Plates for EZ bar lifts

`barOf` read only the pool movement's equipment, so a movement someone added by hand ("ez bar skull crusher", no equipment) had no plate button on the web, and the app's own name check missed anything not named "EZ bar". It now falls back to the library movement of the same name, then the name (`ez bar`/`ez`, `barbell`); equipment that is set and has no bar still wins. The web calculator takes `ez` and opens on the household's EZ bar. The app's pairs and circuits showed a blank where a bar lift's plates go (fixed rows hid the button with remove); app 0.662.2 shows it.

## 0.904.2 — Even sets when movements go together

Owner rule: movements done together (a library workout's pairs or circuit, a program's paired or round-by-round assistance) have the same number of sets, so none is left alone at the end. Carry and hold ladder's farmer carry went from 4 sets to 3 (three rounds, keeping its 20 minutes); Preacher and dips went to 4 + 4 in 0.904.1. Everything else already matched. test/even-flows.test.ts checks every library flow and every program flow; density pairs and clocked sets are by time, not set count, and are left out.

## 0.904.1 — Preacher and dips; where the workouts come from

Preacher and dips is 4 + 4 sets (owner): the two alternate set by set, and 3 against 4 left the last dip set alone. The plan entry takes it when the rotation next puts the workout in place.

An owner-requested audit of where each built-in workout comes from. From a published source: every program (programs.ts names its source; Lift more's 3 × 8–12 and 12–15 are standard ranges, not a program), USMC HITT, the CrossFit benchmarks and heroes (Cindy, Annie, Karen, Murph, Kalsu; Fran and Grace are home adaptations with stand-in movements), Couch to 5K, the aerobic base plan's 4 × 4 (Helgerud 2007; its easy-day growth is ours, as cardio-plans.ts says), the McGill Big 3, the PFT plank test, and Wendler's jumps-and-throws warm-up. Made by us, from the research notes in this file and claude/stretching-plan.md but not a published routine: the other core workouts, all arms workouts, the isometric workouts and their monthly test, the endurance circuits, the carry finishers, the goalie splits sessions, the stretching, mobility and other warm-up routines, the daily conditioning workouts (standard formats, our movements) and "Build one". New workouts follow a published protocol, or are named as ours when there isn't one.

## 0.904.0 — Game time history and sessions

Past weeks need nothing new: GameDay and GameDayTitle already keep every day Kairos was sent. The person's view (web overlay, app detail) loads one week at a time (`loadGameWeek`, GET /api/v1/game-time/week?userId=&offset=), with the same visibility as the page: a child sees only themselves, a parent themselves and the children, the shared tablet everyone. The back arrow stops at the first day with game time. The daily average is over the days so far in the current week. Swipe follows the Bible page: right for the week before, left for the next (web pointer events over the chart, app horizontal drag), plus arrow keys on the web.

Start and end times come from collector 5.9.0, which sends each day's sessions as credited: the winning stretches of its precedence merge, so they add up to the day's total, without Game Pass copies, cut to the day, the Ally cut to screen time (`capped`), the one still going `live`. They are stored in GameSpan (migration 216) and replaced whole with each push for the day, like the games; a push without `sessions` (an older collector) leaves them. Times show in the viewing device's time zone. A day with no sessions shows its games and says it has no times.

## 0.903.0 — Arnold split, PHAT, Lift more

Both programs follow their published sources. The Arnold split is Level I of The New Encyclopedia of Modern Bodybuilding as StrengthLog lays it out: three workouts twice a week, 5 × 8–12, pull-ups 4 × max, deadlift, stiff-legged deadlift and good morning at 10, 6, 4 (new scheme `reps:10-6-4`), abs every day. PHAT is Layne Norton's: power days at 3 × 3–5 (2 × 6–10 assistance), hypertrophy days at his ranges, each led by speed sets (new scheme `speed:6x3@65`: 65% of the heaviest 3–5 reps of that lift in the last 8 weeks; the power day's target skips sessions under 85% of the recent top, so the speed sets never set it). Norton calls for 65–70%; the low end is used. Both are double progression on every lift (`allProgress`): a range goes up a step once every set reaches the top, 10, 6, 4 once every set gets its reps. Week 8 is a light week in both: Norton deloads every 6–12 weeks; the Arnold split sets no deload, so it takes the same.

Machines and cables have home-gym stand-ins listed after them in each slot (hack squat → front squat, leg extension → sissy squat, leg curls → TRX hamstring curl and hip extension, cable row → TRX row, close-grip pulldown → band lat pulldown, machine press → push-ups, cable fly → incline dumbbell fly, rope pushdown → band pushdown, donkey and seated calf raises → single-leg and seated dumbbell calf raises). Fourteen library movements were added for them; a slot with nothing in the pool offers the library's (only for these two programs), so the stand-in comes in at setup when the equipment is on hand. Resistance bands are a default equipment entry for new households (have: false); an existing household adds them from the Equipment page. PHAT's roles have their own keys on each day (a role is looked up by key).

Lift more is a day extra of kind "lifts" (ref "CHEST|id|id|id"), so it shows, logs, removes and counts like the isometric extras, as an ordinary lifting entry for its group. Each lift is 3 × 8–12, or 3 × 12–15 for an isolation lift (fly, raise, curl, extension, calf), on companion rules. The card shows today only, once every lifting entry of the plan is done, until it's added or turned down (day note "liftMore"). Its group is the first lifting entry's (a deadlift day offers legs); it offers the person's list less what's already on the day. Lists are per person per group (ExtraLiftList, migration 215), not per program, so they survive a program change; never saved, a list is the defaults found in the pool, topped up with the group's other lifts (big barbell lifts last).

## 0.902.1 — Plan from Action items

Action items' Plan links to /exercise?plan=next; the program card opens Plan what's next once when the running program is in its last week, then drops the parameter from the address. The app's Action items page goes to the Programs planner route, as Workouts' own Plan does.

## 0.902.0 — USMC HITT

Built from the Marine Corps' CFT Prep Guidance (Semper Fit, 2016; a US government work, owner-supplied PDF): its 25-week schedule and all 125 cards, parsed into src/lib/workouts/hitt-cards.ts as printed (column values classed by unit: Yds. distance, Sec. time or rest by the card's own column order). Rules are in hitt.ts; plan doc claude/hitt-plan.md.

A HITT program day is one plan entry (category HIIT, `core.hitt` = the type), not program roles: lifts change card to card, so the card is the day. The week is the program's week (1–25, then again). The session screen (web and app) shows the card in parts: lists to tick, primary lifts (rows with reps, as the card says, all sets first) logged by set, circuits (rows on a time, Combat's strength, Reload's active recovery, Company's metcon) on a circuit timer. State saves as it goes in HittLog (migration 214); Finish writes a HIIT session "HITT · Warrior 3" with the lift sets under their movements (found by name, else made as the person's own), so they show in lift history, and settles the day. A HITT entry is not a Conditioning pick.

Owner decisions: Company HITT alone (stations as a circuit, 30 s each, 15 s to move, 2 rounds; the squad run as written, alone). Missing gear gets stand-ins (ammo can → dumbbell at 30 lb, the CFT can's weight; battle rope → slam ball, rope side plank → side plank; sled → sandbag drag or carry; tire flip → sandbag over shoulder) and marker notes for cones, ladder, hurdles and the foam roller; the eight new gear keys are on the Equipment page, and setup lists what's missing. With the gear, the card's own exercise shows. A program started mid-week starts on that day's card of week 1.

## 0.901.0 — Push/pull/legs, Simple & Sinister, Armstrong

All three from their published sources. Push/pull/legs is Metallicadpa's (r/Fitness): compounds on linear progression with a "+" last set (`plusLast`), 3 misses in a row dropping 10% as the novice programs do, accessories on double progression; cable movements have home-gym stand-ins first (pull-ups for pulldowns, dumbbell rows for cable rows, rear delt flys for face pulls, Bulgarian split squats for the leg press). Lateral raises are one 6-set slot, the two supersets of 3 in one place. Accessory keys differ from main keys on the other push day (`bench2`, `press2`), because a role is looked up by key.

Simple & Sinister is a program with a new scheme, `interval:10x10/30` (sets started on a clock), and a "clock" program flow that opens swings and get-ups together with a Start that runs both, a minute apart (web IntervalTimer, app IntervalTimer.kt). Each set is logged at its target when its time runs out. The bell steps like any companion lift: only after a session marked Easy, to the next bell owned, and it stays at the heaviest owned.

Armstrong adds `amrap:N` (beat last time set by set), `ladderup` (one rung past last time's top, then an all-out set) and `train:N` (a third of the best set in 8 weeks). Friday defaults to Monday's max sets; the book says repeat the hardest day, which only the person knows, so the blurb says to swap Friday. Push-ups are three max sets on each day rather than first thing in the morning.

USMC HITT is not built: Semper Fit doesn't publish the session cards online; it needs them.

## 0.900.0 — Operator's steady session

Tactical Barbell pairs its strength templates with easy, steady conditioning (30–60 minutes at talking pace). Operator now suggests one hard conditioning day (Tuesday, the rotation) and one Cardio day (Thursday). The Cardio day is named for its next date's session the way a cardio plan names it (cardio-plan-run.ts `syncCardioPlan`): 30 minutes in weeks 1–2, 35 in 3–4, 40 in 5–6 of the block, within the book's range; that build-up is Kairos's own choice, not the book's. With a rower, rowing and running alternate by week parity; without, it's a run. A cardio plan (Couch to 5K, Aerobic base) wins over it. Names go back to "Cardio" when the program ends. No app change: the app shows the entry's name.

## 0.899.0 — Tactical Barbell Operator and the conditioning rotation

Operator as K. Black wrote it: the cluster squat, bench, weighted pull-up, deadlift on day 3 in place of the pull-up; 3 sets (the low end of the book's 3–5) at 70/80/90, 75/85/95% of the training max for 5, 5, 3, 5, 3, 1; the block's raise is the usual +5 upper, +10 lower. No assistance lifts: arms and core come from the plan's parts. The weighted pull-up's percentages apply to the logged (added) weight, since Kairos keeps no body weight; the book counts body weight in the max.

The rotation (wod-run.ts `rotationPick`) is the server's, for every Conditioning entry with no workout chosen ahead, not only Operator's: least recently done first (never done first), gear on hand, 30 minutes or less, no hero or benchmark workouts, and not the same type as the last one done. It reads only what was done before the day, so the pick holds all day. It's a suggestion: Another, Generator and Create new stay. A steady (easy cardio) rotation for the second conditioning day is next.

## 0.898.0 — Novice programs and alternating weeks

StrongLifts 5×5 and Starting Strength alternate Workout A and B each session. The weekly plan is one set of entries per weekday, so alternation is a week parity on the entry (`PlannedWorkout.weekParity`, migration 213): with three days a week, A-B-A then B-A-B is each weekday flipping weekly. Weeks count from a fixed Sunday (src/lib/workouts/week-parity.ts), so a date's parity never depends on when anything started. Each weekday holds both workouts; a muscle group done the same in both (the squat) is one entry every week, the rest are "Chest · A"-style entries for their weeks. Day reads filter through `dayPlanWhere` and the handful of direct weekday reads; the weekly plan shows both.

The protocols as published: +5 lb a session on every lift but the deadlift (+10), so the squat carries `smallStep`; 3 sessions in a row of missed reps at one weight drops that lift 10% (`deloadAfter`, counted from the sessions themselves). Starting Strength is its phase 1 (press/bench alternate, deadlift every session, no power clean).

Boring But Big takes 5/3/1's structure (5/3/1 Forever's Leader): 3-week cycles and the every-other-cycle 7th week (deload or test), at the owner's request. A cycle already running renumbers to 3 weeks.

## 0.897.1 — No holiday icons

The owner found several drawn icons poor (the jack-o'-lantern and turkey, and the flags lack the US flag's canton) and chose no icons at all: no drawn set, no emoji, and no per-holiday image upload. The greetings stay. The dashboard read keeps `icon` and `image` (always null) so 0.657 apps draw nothing.

## 0.897.0 / app 0.657.0 — Holiday greetings

Owner: on holidays turned on in the calendar, the home greeting is the day's own, with an icon; he approved the full list and the drawn set first.

- `holiday-greeting.ts`: each holiday's text ({name}) and icon, the icons as one SVG path each (24 × 24, stroked) so web and app draw the same lines. Not listed (Confederate Heroes Day, Election Day, Daylight Saving): the usual greeting. Good Friday: the cross with the usual greeting. Day after Thanksgiving: text, no icon. Memorial Day "Remembering the fallen today", Patriot Day "We remember". Veterans Day without a thank-you line (owner). Thanksgiving: a live turkey (owner).
- `holidayGreetingFor(date)`: the first turned-on holiday that day with a greeting; the whole day, household time.
- Own pictures: Admin → Calendar → Holidays, per holiday, stored like the Family avatar (uploads, `holidays.image.<key>`), shown in place of the drawn icon. The Marine Corps emblem is the owner's to upload; Kairos doesn't draw it (a protected mark).
- The app's dashboard read carries `holiday` {text, icon, image, color}; the app strokes the path with PathParser.

## 0.896.0 — The minimum app version, where phones are listed

The oldest app the server serves lived only in code (MIN_CLIENT_BUILD 768). The Family page's Phones & app versions now says it as a version (`MIN_CLIENT_VERSION`, 0.647.0), that location and SOS work on any version (0.892.0), and marks a phone below it Update needed. (0.892.0's notes pointed at "Admin → Devices"; versions are on the Family page.)

## 0.895.0 / app 0.656.0 — One card for lifts done together

0.894.0 kept each paired lift on the day's list under its muscle group, both opening the same screen: two cards for one thing. Owner: one card, labeled by what's in it — the lifts' names, not "alternating"; only a card of more than three gets the group's name.

- The first of a flow's lifts in the list carries the card; the others are left off, and a section left empty is hidden. The card is "<lift> + <lift>" (up to three) with a line per lift (today's sets, or last time's) and Logged when all are done. More than three: the flow's title ("Assistance", "Density pair").
- The combined screen uses the same title.

## 0.894.0 / app 0.655.0 — Program lifts done together

Release 2 of laying workouts out in the order they're done (0.893.0 did rotation days). Owner: 5/3/1 assistance alternates; Odd squad's density pair is one alternating block with one timer.

- `programFlows` (program-flow.ts) says which of a day's program slots go together: 5/3/1's two assistance roles per day as a pair (only when both are planned), 5/3/1 for Beginners' push, pull and single-leg/core as a circuit, Odd squad's `-b1`/`-b2` as a density pair. Boring But Big has one assistance lift, so none. `dayFlows` maps them to today's planned slots and workouts (program days put lifts in a workout per muscle group, so a pair can span two).
- The day state (web) and the phone's day read carry `flows`. Opening any of those lifts opens them together on the same screen as 0.893.0's pairs and circuits (web `CoreLogger` with `flowKind` and a workout per move; app `CoreWorkoutScreen` with `CoreMoveRef.workoutId`). The day's list still shows each lift in its muscle group, with "Alternates with …", "In a circuit with …" or "Density pair with …".
- The movement log's `flow` also reports a program flow (with "density"), so the app's screen lays it out without a route flag.
- Density: laid out as alternating sets of 5; Start counts down the block's minutes, and each Round done logs the next open set of each movement at its target, ticked (`logNext`), adding a set like the last once the planned ones are done.

## 0.893.0 / app 0.654.0 — Pairs and circuits in the order they're done

Every rotation workout showed each movement's sets together, though several are meant to alternate: the arms workouts are biceps/triceps pairs, and five are circuits. Owner: lay everything out in the order it's done, no A1/A2 labels, timers only where something is timed, and a timer logs and ticks what it times.

- `CoreWorkout.flow` ("pairs" | "circuit") on the library's: arms (all but Heavy barbell, whose curl and close-grip bench are far apart in weight), High-rep dumbbell circuit, Bodyweight 100s, Carry and hold ladder, Sit-up and crunch circuit, Carry medley. `flowFor(planName)` finds it; `flowOrder` gives the steps (pairs: a set of each in turn, then the next pair; circuit: every movement once a round).
- Sets still save per movement: history, last time and progress are unchanged. Web: each movement's logger stays mounted for its state and portals each set's row into the slot the day's screen laid out (`flowSlots`); it reports its sets (`onRows`) so the screen can lay out rounds and mark the next set. App: `CoreMoveSection(onlyRow = n)` renders one set of a movement's view model, placed in the same order (`workoutFlowLayout`). No remove or Add set in a flow: the sets are its rounds.
- The movement log adds `flow` for the app (from the day's plan name).
- Timers log and tick: the hold timer, the each-side timer, McGill's pyramid and a single movement's timer save the sets they timed as done; sets not reached stay open. On a flow day the Timer picks the next timed set in the workout's order.
- Release 2: 5/3/1 assistance pairs and Odd squad's density pair (program days open each movement on its own page, so they need a combined one).

## 0.892.1 — Days named by their muscle groups

Swap day, the Log workout card and late-day cards named a non-program day with `dayHeadline`, the kinds of work, so an arms day read "Strength". They now use `dayTitle` (the groups, as the day page shows: "Arms", "Chest & legs") and fall back to the kind only when a day has no group.

## 0.892.0 — Location and SOS serve every app build

0.884.0 set MIN_CLIENT_BUILD (768, app 0.647.0) and turned every older build away with `update_required`, location uploads included. A teen's phone still on 0.644 went 20 hours without reporting its location; nobody saw the update prompt on a phone sharing in the background. Owner: that must not happen for location or SOS.

- `ALWAYS_SERVED` in device-auth.ts: app-points, phone-points, app-sharing, app-zones, sos, alarm and live are served to any build. Everything else still gets `update_required` below the cutoff.
- Rule for those routes: never change a request shape in a way an older app can't send. `test/always-served.test.ts` checks the list exists and is exempt.
- Raising MIN_CLIENT_BUILD again: only after the Family page's Phones & app versions shows no phone below the new number.

## 0.891.0 — Gerber lift-off hold; one Done on the last side

- "Arm lift-off hold" was the subscapularis lift-off (Gerber), and its how-to didn't say where the hand goes. Renamed "Gerber lift-off hold" with a plain how-to. Library keys come from names, so a rename would have added a second pool movement; `KEPT_KEYS` keeps the first key, and migration 212 renames the shared pool row (only if nothing else already has the new name), so plans and history stay on the same movement.
- The each-side timer showed Done and Finish on the last side, which do the same thing; that side now has one Done.

## 0.890.0 / app 0.652.0 — McGill Big 3: one exercise at a time

0.888.0 ran the Big 3 in rounds (all three at 6, then 4, then 2), and I told the owner that was how it's supposed to be done. It's one of two ways people write it up; most describe each exercise's pyramid in turn, which is also how the screen lists the sets, so the timer didn't match the page. It also always started at the curl-up's first set, ignoring ticked sets.

Owner's rules:
- One exercise at a time, in screen order: each movement's 6-4-2, then the next.
- Curl-up: switch the bent knee every hold ("alternate": a set of 6 is 6 holds).
- Side plank: every hold of the set on one side, then the same on the other ("block": 6 left, then 6 right).
- Bird dog: both sides every rep, switching sides every hold ("each": 6 per side).
- The timer starts at the first open set (a ticked set's rung is 0 and skipped) and fills only the sets it timed.
- The face says little: Hold / Reset / Switch sides / Rest; the rows say "Right knee bent · 2 of 4". The rest between sets (30 s) is also the rest before the next exercise.
- A pyramid's set rows have no remove and no Add set: the sets are the rungs.
- The movement log's `pyramid.side` is now "alternate" | "each" | "block" | null.

## 0.889.0 / app 0.651.0 — Workout days: lift groups only

Workout days had grown a category per movement: Russian twist, Farmer hold, Plate pinch, Ball slam, Club swipe, Overhead, Lower back. The grid gave any movement without a muscle group its own color and legend entry (by design since an ungrouped movement was rare), and recent releases started recording weights on holds, slams and twists, which put them on the chart.

Owner's rules:
- The grid shows only the lift groups: Arms, Back, Chest, Core, Deadlift, Full body, Legs, Shoulders (`src/lib/workouts/day-groups.ts`). Eight fit the four-column legend as two even rows.
- Lower back counts as Back (not Deadlift). The body map still shades the lower back.
- Anything without a group stays off the grid and sits in one "Other training" block on the progress page, after the lift groups, instead of a block each.
- A household copy saved without a group takes the library's group when the library files it as a lift (`liftGroupFor`): Russian twist → Core (owner), and Club swipe → Core with it, as Rotational slam already was.
- `test/day-groups.test.ts` fails if any library movement would add a ninth category.

## 0.888.0 / app 0.650.0 — McGill Big 3 as pyramid holds

McGill Big 3 ran as ordinary grouped sets: 3 × 5–6 curl-ups, side planks of 10–30 seconds, 3 × 5–6 bird dogs, progressing by longer holds. That isn't McGill's method. His Big 3 uses 10-second holds where each hold is a rep, in a descending (Russian) pyramid with short rests, usually done as a circuit at each rung, and progresses by adding reps, not hold time (Harvard Health, ACE, McGill's own writing).

- New scheme `pyramid:6-4-2x10` (`PYRAMID`): a set per rung, its reps the holds. A core move can carry `pyramid` and `hold`; the library's McGill Big 3 is the first. The side plank is logged as reps here (holds per side), not as time, and its rows don't alternate Left/Right.
- Start on the core day runs a guided timer round by round: curl-up (left knee bent, then right), side plank and bird dog left/right in turn, a 5-second reset between holds and 30 seconds between rounds (both adjustable, remembered on the device). Stopping keeps what was held; later rounds stay open.
- Progression: last time's rungs when all were done, plus one on every rung after an Easy day, up to 10-8-6. The owner's starting point is the standard 6-4-2.
- The movement log adds `pyramid {hold, side}` so the app can run the same timer.

## 2026-12 — The plan library (0.887.0)

Seven ready-made plans to pick and start, like workout programs
(src/lib/bible/plan-library.ts, readings in plan-library-data.ts, made from
the owner's own reading spreadsheets; translations dropped).

- **Whole chapters only** (owner's call): each chapter sits on the day its
  plan finished it, so the tracker counts each once. Days left with nothing
  were dropped; test/plan-library.test.ts checks every whole-Bible plan reads
  all 1,189 chapters exactly once however it's laid out.
- **Dropping reading days:** extend (same daily reading, later end) or stay
  (same end date; the plan's days are spread over fewer reading days, a day
  sometimes taking two, each day's readings kept together).
- **Daily Genre** keeps a kind of book on each weekday, so it only stays: a
  dropped weekday's reading moves to the next reading day. **Monthly New
  Testament** reads a passage every reading day of a month, months counted
  from the start date.
- **Starting one reuses the plan import** (dated text into importPlanCore):
  a family plan is a new draft to publish, a personal one replaces the
  person's plan from the start date. Nothing new to keep in step.
- The family's 2023 plan was left out: it can be built in Kairos by hand.

## 2026-12 — History can count toward progress (0.886.2)

0.886.0 made every history import count-only (times read, never the bars).
That was wrong for the family: its old checklist marks had been holding the
bars' place in the current time through, and the dated family history that
replaced them leads straight into the current plan. Clearing the marks and
importing left the bars far behind. Each import now has `countsProgress`
(BibleImport; Admin → Bible → Import history, switchable afterwards). On, its
reads are ordinary events for the bars too; off, they stay `countOnly`. It
defaults on for the family and off for one person, whose older history (a
monthly study read 30 times, say) would otherwise skew their own plan's bars.

## 2026-12 — Reading history (0.886.0)

The owner wants each person's full reading history in Kairos (exact times
each book, testament and the whole Bible were read), counting extra reading
too, without disturbing the current plan's status.

- **One ledger.** History is BibleRead rows with source "history" (an
  upload's id in `importId`, so it can be removed whole). Every count on the
  tracker already comes from that ledger.
- **History never touches the bars.** tracker.ts `countOnly`: those events
  count toward times read, completions and fastest times, and are left out
  of the reads the bars are drawn from. A plan in progress looks the same;
  test/bible-history.test.ts checks the bars are identical.
- **A person's lifetime takes in the family.** Everyone reads the family plan,
  so a person's tracker adds the family's reads as `countOnly` and shows the
  family's finished plans too. Their bars stay their own plan's.
- **Undated reading** (a year only) counts but isn't timed, at the end of its
  year, shown as "before tracking".
- **Dated plans in a file become finished plans** (ReadingPlanDone with the
  import's id) for the milestones.
- **Files stay out of the repo.** The history is personal, so it comes in
  through Admin → Bible → Import history (CSV `plan,date,passage`), with a
  preview that shows reads already in Kairos for those dates (plan days,
  checklist marks, the undated seed) so nothing counts twice by accident.
- **Log a reading** (web and app): a passage outside any plan, source
  "extra" in the person's scope, so it counts like an added reading and
  never restarts a finished book.
- Totals: `totals.chapters` is every chapter read; `totals.books` adds up
  each book's times read.

## 2026-12 — 7th-week test: assistance goes light (0.885.1)

In 5/3/1's 7th-week training-max test, every assistance lift (lunges, good
mornings, dips, rows, curls…) fell into the generic test-week path: worked up
to a heavy 3 at 50/70/85/100% of the best triple, with 5-3-3-3 reps. That path
is for programs whose test week tests every lift. In 5/3/1 only the main lifts
test, as Odd squad's `testMainOnly` already did. `liftIntent` in programs.ts
is now the one rule for both the targets and the "Work up to a heavy 3"
label: in a main-lifts-only test week, a lift that isn't a main lift (or
5/3/1's wave) is a light day, the same as a deload week's assistance (one set
fewer at 80%). Targets are computed when read, so the rest of the week is
fixed with no data change.

## 2026-12 — Simpler, second pass (0.885.0)

Area-by-area review for code doing a simple job in a complicated way
(claude/simplification-review.md in the project). One web release:

- **Visits are named when read (src/lib/places/visit-names.ts).** A visit
  stored its final name (zone, confirmed place, toss-up, spot), so every
  naming change rewrote history: `rematchAround` on every place confirm or
  edit, an hourly `redoCoveredSpots`, and migrations wiping saved days. Now a
  visit keeps the stop, its zone tag and the spot under it; `nameVisit` picks
  the confirmed place each read (in memory: a family has hundreds of places
  at most). A pinned visit keeps the place chosen by hand. Zone edits still
  retag points and redo those days, because points' zones shape the stops.
  Migration 208 clears stored places on unpinned visits and redoes days with
  a visit that has no spot yet.
- **Plan unit done from its task (src/lib/school/unit-done.ts).**
  `ClassPlanUnit.done` was a copy of the task's status that every completion
  path had to update (one didn't, which was a real bug) and two screens
  repaired. It now means only "ticked done without a task"; `unitDone` reads
  the task. `afterSchoolTask` keeps the paused-class hook. Migration 209
  clears the copies.
- **One set of program functions.** `loadActiveProgram`, the single
  `loadProgramOn`, `dayHasProgramWork` and the unused `programInfosFor` went.
  `programsOn` lists the programs running on a day; `dayProgram` picks the one
  whose planned work is on that weekday. Fixed on the way: the Programs page
  showed the newest program as the main card and again under "also", the
  light/test intent read only the first program, and a training max change
  always went to the first program.
- **Day notes (src/lib/workouts/day-notes.ts).** Adjust today, warm-up
  switches, the sport warm-up, workout time, planned parts and the rest are
  named in `DAY_NOTE` and read and written through four functions instead of
  hand-built upserts. The "warm up for the sport" choice (unused since
  v0.744) is no longer saved; the route still accepts it.
- **Shared helpers.** Date copies replaced by `src/lib/dates.ts` (new
  `isoWeekday`, `clockTime`); `safeEqual`, `looksLikeImage` (the stricter
  check everywhere), `epley` (with a rep cap) and `holdsOf` each have one copy.
- **Kept: the app's offline overlays.** The review proposed saving edited
  screens to the cache instead. Not done: each screen's overlay is a short
  table of queued requests, and it's needed because a fresh load can land
  before the queue sends, and offline creates carry temporary ids that later
  requests refer to.

## 2026-12 — Simpler where it was overbuilt (0.884.0, app 0.647.0)

The owner asked for over-engineered implementations made simpler, not
features removed. One web and one app release:

- **Drive paths, rebuilt (src/lib/places/roads.ts, route-check.ts).** They
  were fragile from layering: one gap over 400 m anywhere switched the whole
  drive to routing through waypoints 1 km apart (wrong streets), the snap was
  passed or failed for the whole drive (one bad stretch drew it all as
  straight lines), and a finer retry pass plus about a dozen thresholds were
  patches on those two. Now `drivePieces` splits a drive into stretches of
  close reports (snapped, ≤100 points a call) and gaps (routed through their
  own reports, ≤12 a call); a short stretch between gaps rides along with the
  route. Each piece is judged on its own with the same fit tests
  (`snapLooksRight`, `routeLooksRight`); a piece that fails is drawn as
  recorded and the rest keep their roads. At most 12 calls a drive. A failed
  call still means nothing is cached and it's asked again. Gone: the 1 km
  waypoint spacing, the 4-call spread, the 150 m finer retry. Migration
  207_redraw_drives clears the cached paths so every drive is redrawn.
- **Suggestion cards down to the used ones.** In 90 days only the game card
  was acted on (one swap); the rest were dismissed six times. Kept, by the
  owner's choice: game, sore spot, sore movement's swap. Went: welcome back,
  tournament, plan too big, balance, lighter day, a lighter bell, the next
  weight, the stalled lift, with their inputs (a week of feedback reads, an
  eight-week set scan for balance, plan-fit over three weeks, the movement
  history for next/stall). The movement card's big-jump note now reads one
  14-day maximum instead of eight weeks of sets.
- **Old-app support dropped.** The server serves app builds from
  MIN_CLIENT_BUILD (768, app 0.647.0) up; older ones get `update_required`
  (503, so their queued changes wait rather than drop). Gone with it: the
  workout day's single-plan fields, the task reminder's `minute`, the co-op
  `carried` goal, the companion's `eggCapped`, the chores `tally`, and the
  push inbox's no-confirm path. Kept: the old saved data those were for (a
  task's `notifyMinutes` is still read as a reminder).
- **One `asDayWorkout`** (src/lib/workouts/as-day-workout.ts) instead of
  three copies.
- **The changelog out of the code.** `CHANGES` had 957 entries (6,000 lines,
  all rendered on About). It keeps about 30; every release is in
  CHANGELOG.md.
- **Not done, on purpose:** having the server send the app finished day
  sections. The app works them out itself so a tap shows at once and works
  offline; moving it would make the app worse, not simpler.

## 2026-12 — Swap day (0.883.0, app 0.646.0)

- The weekly day swap (v0.677) could only be reached from the game card.
  Swap day offers it by choice: today with a later day this week (to
  Sunday), each with its workout title and a Game mark from the calendar.
  Rules (src/lib/workouts/day-swap-options.ts): only today; not once today
  has anything logged or is already swapped (undo first); a day already
  logged or swapped isn't offered; two rest days aren't offered (nothing
  would change). Earlier days this week aren't offered: moving a missed day's
  plan onto today would leave that day overdue with today's workout.
- Same swap storage as the game card, so a program keeps its week and Undo
  is the existing one. The "Swapped with … · Undo" line now also shows on a
  rest day, which a workout moved away from today leaves behind.
- GET/POST /api/v1/workouts/swap for the app; loadSwapOptions/swapTodayAction
  on the web.

## 2026-12 — Missed workouts as their own entries; a second warm-up (0.882.0, app 0.645.0)

- The phone drew a missed day's lifts as tinted sections under today's
  workout, and the day's list only counted today's, so the Log workout page
  gave no sign of it until you opened today. Now each missed day is its own
  entry above today's: red tint, "Mon Dec 21 · logging late", its name,
  parts and progress, counted in "2 workouts". Opening it shows only that
  day's lifts; today's workout is only today's. The website's yellow banner
  per day became the same card (with Skip, which the banner had); opening it
  goes to that day, and Back returns to today.
- **Warm-up and cardio stay one per day.** A missed day carries only its
  unlogged lifts (already so: overdue days never loaded their warm-up or
  cardio), so doing both workouts today is one warm-up and one cardio, and
  doing yesterday's today and today's tomorrow uses each day's own. No note
  saying so on the page; the owner found it unnecessary.
- **Two on purpose:** a second cardio was already its own entry (a tracked
  run, a Concept2 row). A second warm-up is now a day extra of kind
  "warmup" from Routines → Warm-up → Add to today: its own card under
  Warm-up, done once its session exists, never holding the day open, like
  mobility and stretching extras. Start (run it now, log nothing) stays.
- On the website, opening a missed day is still that day's whole page, its
  own warm-up and cardio included, as any past day in the strip is.

## 2026-12 — Health history (0.881.0)

- Admin → Health was memory only (v0.873), so every container update wiped
  it, usually just when it was needed. Now the counts go to the database
  every 5 minutes (and before the page reads), migration 206_health_history.
- **HealthHour:** one row per hour with the requests by path and by phone as
  JSON. Memory hands over only what's new since the last save (takeUnsaved),
  added to the row, so a restart mid-hour adds to it instead of overwriting
  it with a smaller count. A save that fails is offered again next time.
- **HealthEvent:** slow requests, refresh pushes and busy phones as rows, and
  service problems (when each began and cleared, from the connected-services
  check). The first three for 7 days, problems for 90; pruned hourly.
- The page reads the database for the last 24 hours by hour or the last 7
  days by day. Slow requests stay capped at the newest 50 and memory still
  keeps only 50 between saves, so a burst over 50 in 5 minutes loses the rest.

## 2026-12 — Game swap in a TM test week (0.880.1)

- Program light and test weeks hid every workout card, the game card
  included (light weeks need no lightening). A TM test day is heavy, though:
  a top set at 100% of the training max on squat or deadlift the day of a
  game is what the swap exists for. In a test week the game card now shows
  with only "Swap with …" and "Keep as planned", and only when there's a day
  to swap with: lightening would change the test, and the week stays the
  program's otherwise. Deload weeks (and a 7th week not picked yet, which
  counts as a deload) still show no card.

## 2026-12 — Connected services (0.880.0)

- On 20 Dec 2026 Home Assistant's Xbox integration froze at 1:06 PM and its
  sign-in expired at 9:54 PM; nobody knew until game time looked wrong the
  next day. Kairos now watches what it depends on and tells the admins.
- **Where:** the background timer (every 5 min) and Admin → Health. No new
  table: three settings hold the collector's last report, ice-time's last
  answer, and the open problems with when each was last told.
- **Game collector:** each push (every 5 min) counts as checking in and, from
  collector 5.7.0, carries how Home Assistant, its Xbox integration and Steam
  look from there. Kairos no longer talks to Home Assistant itself (closed out
  earlier), so the collector's view is the only one; Kairos only sets how long
  a problem must last before telling: silent 20 min, Home Assistant
  unreachable 10, Xbox unavailable 15 (an HA restart passes quietly), Xbox
  frozen at once (the collector's own check already waited for proof), Steam
  60.
- **ice-time:** Kairos asks its `/healthz` (no token) each check. Down after two
  missed checks; from ice-time 0.1.4 it also says how many schedules fail to
  read (told after an hour) and when it last read one (told if the reader
  stops for three poll intervals).
- **Telling:** to active admins, kind `service`, linking to Admin → Health,
  held during each person's quiet hours. Once when it starts, "Still: …" each
  day it lasts, and "… again" when it clears. A problem that turns into another
  in the same area (frozen → signed out) is told as the new one, not as fixed.
  While the collector is silent or can't reach Home Assistant, the problems
  behind it can't be seen, so they stay open untold instead of reading as
  fixed.
- **Not covered:** Kairos itself being down, which nothing here can report.

## 2026-12 — Busy home cards: tighter rows, not one-line rows (0.879.10)

- 0.879.9's one-line rows were checked on a card wider than the real one; at
  the real size (281 × 336 at the 1280 max width: three across beside the
  21rem column) the bars shrank to stubs. The owner rejected it.
- Measured first this time: about 170 px for areas. Four stacked rows fill
  it. Five keep the same stacked rows with 13 px text, a 4 px label gap and
  7 px between rows, and fit. Two columns were tried and still scrolled at
  five (the count has to drop to its own line). Six would need a smaller
  avatar or a taller card, both ruled out, so six still scrolls; it needs
  every kind of item due the same day.

## 2026-12 — Busy home cards fit without scrolling (0.879.9)

- Cards stay one size (v0.801, and the owner's "no scrolling, no change in
  size" from v0.838). Four areas stacked (name and count over the bar) fill
  the card; a fifth scrolled. From five areas each row becomes one line —
  name in a fixed column, bar, count in a fixed right column so the bars line
  up — and six tighten the spacing. Checked rendered at desktop and phone
  widths. Seven (every category at once) would still scroll; the scroll stays
  as the fallback rather than clipping.

## 2026-12 — Pages left open pick up updates (0.879.8)

- The app keeps one Family map WebView alive while the app runs, and Next's
  client navigation never reloads its code, so a deployed fix (the date
  picker staying on screen) didn't show in the app. StaleReload in the root
  layout compares the version the page loaded with /api/v1/meta's when it
  becomes visible and every 15 min, and reloads on a change unless a field
  has focus.

## 2026-12 — Home card workouts (0.879.7)

- The shared home's PersonCard counted the one generated "Workout" task
  (loadDay), while the person page and the app use workoutBlocksFor (each
  planned workout, sports from the calendar included) through workoutBar.
  app/page.tsx now runs the same workoutBar over loadDay's categories, with
  the same rest-day rule, so all three agree.

## 2026-12 — Drives on roads near home (0.879.5)

- Owner's drive data: both evening drives were "sparse" (fixes 400–530 m
  apart at speed) so they went to routedDrive, which marks the drive snapped
  if any stretch routed and draws failed stretches raw: straight lines
  through houses. The arrival stretch had fixes of 25–46 m accuracy jumping
  50–75 m every 5 s (map open), which fail the fit.
- sharpFixes: interior fixes worse than 25 m are left out of the Roads/Routes
  question (ends kept; replay and distance still use every point).
- finerRoute: a failed stretch is asked again through its own points 150 m
  apart before falling back to raw.
- leadPoint: a resting phone checks in every 30 min, so the trip started at
  the last check-in (a 22-minute drive showed 41). When the first moving point
  is 3+ min after the stop's last, departure = that point minus distance at
  8 m/s, and the stop ends then. The stop's spot is the resting points' middle.
- Migration 205 drops cached road paths and rewrites two weeks of visits.

## 2026-12 — Arriving home is Home (0.879.4)

- Owner's data (four spots over a week): each stop's points were mostly the
  drive in (driving/riding, 68–127 m out on the street) plus a few resting
  points tagged Home by Wi-Fi (the resting phone sends the zone's centre every
  30 min). mainZone needs half the points, so the drive-in points outvoted
  Home; the centroid landed across the street, past zoneNear, and became a
  spot. Home's pin and size were right (pin on the house, 23 m, Wi-Fi set).
- mainZone now counts only resting points (not driving/riding, under 3 m/s)
  when a stop has any. Migration 204 rewrites days with unpinned spot visits.
- 0.879.3's premise (a big Home) was wrong for this household; its zoneNear
  radius and place-edge slack stay, they're right on their own.

## 2026-12 — Unnamed spots inside zones (0.879.3)

- Owner: unnamed spots kept appearing inside the (enlarged) Home zone, and
  near confirmed places. Cause: a stop whose points weren't tagged with the
  zone was matched by `zoneNear` at a fixed 50 m from the centre, whatever the
  zone's size; enlarging Home only re-tagged points with fixes of 150 m or
  better. `ZoneCenter.radiusM` (Admin zones) now sets zoneNear's reach.
- pickPlace: when no confirmed circle covers a stop, one within its edge plus
  a quarter of its reach (max 20 m) does.
- redoCoveredSpots (hourly, with tidy): unpinned spot visits that zoneNear or
  pickPlace now covers, at the visit's own point (the same test the writing
  uses, so no day is redone forever), get their day written again; the empty
  spot is tidied. Forces a full walk so older days are rebuilt.

## 2026-12 — Family map day picker (0.879.1)

- TopDate hides on /places. DateField takes `trigger` (your own button),
  `align` and `clearable`; the day row's middle label opens it, max today,
  with its Today. Picking today goes to the plain day URL.

## 2026-12 — Next cycle's lifts (0.879.0, app 0.644.0)

- Owner asked to swap companion lifts at a cycle's end without a new setup.
  NextPlan "continue" carries `lifts` ({ picks, schemes? } by "<day>:<slot>").
- planNext checks each: a companion slot with a lift now, a movement from
  that slot's own options (loadProgramChoices), sets that parse; changes back
  to what's there are dropped.
- Applied when the cycle ends: startPlannedPrograms (the timer) puts them in
  the plan the day after the last day and leaves plain "continue" for the
  raises; nextBlock applies them too if the timer hasn't. Each slot's planned
  row (programRole on that weekday) gets the new movement; its sets change
  only if picked. A movement already on that day leaves the slot as it was.
  Library picks join the pool first.

## 2026-12 — Outside review, area 6: heavy database reads (0.878.0)

- Read-only reviewer; ten findings checked against the code; owner: do all in
  one release. test/heavy-reads.test.ts (DB, runs in CI) checks each new read
  against the old one on the same rows.
- Changed-row writes are counted per model in lib/prisma.ts (`writesTo`, on
  globalThis so the timer and pages share it). Progression and a person's
  set history are kept until a model they read is written (and at most
  60 s / 30 s: a write in a transaction counts before it commits). Raw SQL
  writes aren't counted; the only ones touch family Bible reads, which
  progression doesn't use. Tests (VITEST) always read fresh.
- Progression still reads every task since the scoring start when it does
  work it out: levels, streaks and the household baseline need the whole
  history. Bonus windows share one read; Bible chapters and team sport are
  counted by the database.
- Task.expiredAt: set once a day for misses that can't come back (chore
  superseded; workout past 6 days, the most the setting allows, so changing
  the setting still works). Rows stay PENDING; reports count them. The busy
  reads skip them; chore metrics count them with a groupBy.
- The board's, heat map's, bodyweight charts', movement stats' and
  comparisons' set reads became one per person (lib/queries/person-sets.ts)
  with each slice filtered exactly as its query was. The phone progress view's
  own weight-set read is kept: it also uses non-pool rows.
- Rep records: DISTINCT ON in SQL (bestByReps). Overdue workouts: last 6 days
  only (per-day plan loads stay sequential: they may write core days).
  Stale context memo 30 s per day. Zone list cached 1 h. Trips cached 60 s.
  Recurring prune once a day per process. LocationPoint(at) and
  Task(status, completedAt) indexes.
- Not changed: generateWorkoutTasks' past-pending stray cleanup (it deletes
  strays at any age; bounding it would leave them).

## 2026-12 — Outside review, area 5: timers and polling (0.877.2, app 0.643.8)

- Read-only reviewer; nine findings checked against the code; owner: fix all.
- timers.ts: the pingDue window advances only after a successful pass.
- backpackingTick / startPlannedPrograms: per-person try/catch. The hike is
  worked out only when the newest point changed (in-memory, per person/day).
- snapshotTick: all history once a day (until a full pass completes), else
  the last 14 days; tidy hourly.
- morningChoreTurns: per-person sent list for the day (setting
  notify.choreTurnSent); the day key is set after the loop.
- Web: day-log Concept2 and the Places clock skip hidden tabs.

## 2026-12 — Outside review, area 4: page loads that write (0.877.1)

- Read-only reviewer; five findings checked against the code; owner: fix all.
- Pool chore create -> createMany skipDuplicates (unique key already there).
- syncCoreDays rewrite: per-entry advisory lock, then re-read and skip if
  another request already moved the day; createMany skipDuplicates as backup.
- Saved-address geocoding: one pass at a time per process; a failed call is
  not retried for an hour (in memory; a restart retries sooner, fine).
- Calendar web pages use the API's background single-flight refresh instead of
  awaiting every stale feed; the page shows stored events at once.
- chores-today: refresh at most every 5 s, ticking a minute past "ready".

## 2026-12 — Outside review, area 3: location (0.877.0, app 0.643.7)

- Read-only reviewer; seven findings checked against the code; owner: fix all.
- SOS start: app sends one at a time; server creates under a per-person
  advisory lock (no new table or index needed).
- Late points delete the day's snapshot rather than rebuilding inline, so a
  batch upload stays fast; the 5-minute timer rebuilds.
- `before` older than 12 h is ignored for planning, still used for "last seen".
- Busy days: read up to 40,000, thin to 6,000 by time, last 2 h untouched.
- Sharing off (owner chose: keep the spot, greyed, "Sharing off since …") is
  recorded for adults too; the parent alert stays child-only. Points arriving
  10+ min after the off time clear it in case the "on" was lost.
- App: on/off reports go through WorkManager (network, retries ~a day); a 403
  "not on Family map" turns sharing off on the phone without telling the family.

## 2026-12 — Outside review, area 1: sync and pushes (v0.876.13, app 0.643.5)

- A read-only reviewer (fresh agent) went over sync/push; findings checked
  against the code; owner chose fix for all but one, changed below.
- Family map: `loadLive({ wake })`. Only an open/touched map (10 min) or
  following wakes the phones; GETs otherwise don't push (the one exception to
  "GETs never push" is now "only while watched").
- Pauses vs recurring tasks: owner: recurring tasks "don't care about pauses,
  like give the dog his vitamin". So the pause sweep skips `rtask:` rows
  (instead of teaching the recurring maker about pauses); ends the
  delete/recreate ping-pong.
- Inbox: `PushMessage.ackedAt` (migration 201). `?acks=1` hands over again
  what isn't confirmed (POST) within 2 min, for a day; old apps unchanged.
  pingDue starts 6 h back on server start.
- FCM: forget a token only on 404 or a 400 about the registration token;
  `collapse_key` on sync/live. syncSoon: at most 20 an hour, then one per
  10 min with a [sync] warning.
- App: inbox shown then confirmed, up to 4 pages; a ping during a check gets
  one follow-up check; tomorrow's dashboard only on periodic/midnight runs; a
  write refused 403 five passes running is dropped; a sign-in-refused queue is
  retried every 5 min, not every 15 s.

## 2026-12 — Get ready on every timer's face (v0.876.12, app 0.643.4)

- Owner: the wall sit's timer had no visible get-ready (his setting was
  presumably 0s, buried in ⚙). "Every timer should look the same, not buried
  in the settings. Get ready is standard"; switch time only on exercises set
  up to switch sides; multiple sets aren't a get-ready for the next.
- The hold (sides) timer and the conditioning timer now show Get ready chips
  on the idle face, like the warm-up timer; the hold timer adds "Time to
  switch sides" only for side-at-a-time holds. The web's bottom Timer times
  one set (or a side pair) at a time, as the app already did.

## 2026-12 — Russian twists take a weight (v0.876.11)

- Owner noticed Russian twists had no weight box (bodyweight REPS), though
  they're often done holding a ball, plate or dumbbell (and sit in the Slam
  ball and clubs workout). Library metric WEIGHT, the core move WEIGHT;
  migration 200 resets the pool movement's REPS and plan entries' REPS to
  weight. Weight stays optional: blank is bodyweight. Past sets unchanged.

## 2026-12 — Club work per side (v0.876.10)

- One-club moves are counted a side: club mill, swipe, front raise and torch
  press join worksEachSide. Shield cast and front swing stay with the CLUBS
  scheme, two hands then one hand "a side" from week 3, so a two-hand week
  isn't labelled per side.

## 2026-12 — Lunges, step-ups, dead bugs per side (v0.876.9)

- Owner: lunges and step-ups are counted per leg; dead bugs per side. Added
  to worksEachSide (holds like the lateral lunge hold still switch sides by
  set instead).

## 2026-12 — More "each side" movements (v0.876.8)

- Owner saw Rotational slam as "3 × 8–10" with no side; worksEachSide (v0.834)
  only knew windmills, get-ups, Pallof, rotational throws and a few more.
  Added: rotational slam, side bend, thoracic rotation, single-leg glute
  bridge and single-leg (kettlebell) deadlift, all usually written per side.
  Lunges, step-ups and dead bugs were left as they are until the owner says
  how he counts them (past logs read differently if they change).

## 2026-12 — Programs hold through pauses; pauses can be backdated (v0.876.7, app 0.643.3)

- A 5/3/1 user was sick a week without pausing; the week rolled on by the
  calendar and he wanted the missed week back. Program weeks were calendar
  only (blockStartedOn), and pauses couldn't start in the past.
- Now `programWeek`, `blocksDone` and `blockStartAfter` take the person's
  pauses (`ActiveProgram.holds`: their own, a parent's, the household's).
  Each pause holds whole weeks, rounded (4+ days = a week; a day or two off
  doesn't split a 5/3/1 week); only pause days before the day in question
  count, so a pause ahead doesn't move today. Nothing stored changes: remove
  the pause and the weeks are as before. The next cycle starts after the held
  weeks; the cycle check and Max test read the stretched block.
- Pauses can start up to 30 days back ("Add pause"); the Pause page lists the
  last 30 days' too, and Remove deletes one that's over.

## 2026-12 — Plates load heaviest first (v0.876.6, app 0.643.2)

- Owner: sets of 130, 150, 165 loaded 35+5+2.5, then 45+5+2.5, then 35+25
  a side: the 45 came off for a smaller plate. "No human loads a bar like
  that": you build up to the big plate and add to it. platesFromOwned chose
  the fewest plates; it now takes the heaviest plates that still make the
  closest load (lexicographically largest), so 60 a side is 45+10+5. Same
  total as before; only which plates. Web and app alike.

## 2026-12 — A drive past midnight is one drive (v0.876.5)

- Owner: driving home across midnight, yesterday ended "Last seen 11:59 PM"
  in the road with the line unfinished, and today began with a 1-minute drive
  from the road. He wants one coherent drive on the day it started, ending
  at the destination; today should start at home.
- loadDay: when the last fix before a day's end (within 10 min) was at
  driving pace, `spillAfter` reads up to 2 h past midnight and finds the
  first real stop (5 minutes, no "now", so a red light isn't one). The day
  before takes the fixes through that stop's first minutes (at least two
  there, so it ends on a stop); its arrival stop is `arrivedNextDay`
  ("Arrived 12:01 AM") and isn't a visit for that day. The next day drops
  its fixes before the arrival and starts from it. No stop within 2 h: left
  as before.
- Migration 199 clears the last 14 days' PlaceSnapshot rows so the visits
  timer writes them again (hand-moved visits stay), removing mid-road spots
  like the Dec 14 one; a spot left with no visits is cleaned up as usual.

## 2026-12 — Medium business place type (v0.876.4)

- Owner wanted a type between Shop or restaurant (200 ft) and Grocery store
  (400 ft): "Medium business", 300 ft from the pin, like the others' numbers.
  Labels keep measuring from the pin (owner: "do what you have been").

## 2026-12 — Lighter Programs, honest slow-call notes (v0.876.3, app 0.643.1)

- Health after the sync fix: 698 requests a day, nothing slow, but GET
  workouts/programs averaged ≈ 400 KB (every other call 1–15 KB): the same
  movements, with their how-to, sat in every slot of every program. With
  `?compact=1` (app 0.643.1+) each movement goes once in `moves`, slots
  carry `optionIds`; the app puts them back on load. Older apps get the full
  form.
- The phone's slow-call note said "server" for send-to-answer, so a weak
  signal at a rink read as a slow server while Health showed none. Every
  response now carries `Server-Timing: app;dur=<ms>` (from the same clock as
  Health); the app notes "server X · network Y", or "answer X" from an older
  server.

## 2026-12 — Midnight drives and thinner drives (v0.876.2, app 0.643.0)

- Unnamed spots in the middle of roads: a drive going at 11:59 PM. planDay
  counts the day's newest place as a stop even if short (meant for "still
  there"); the drive's last two fixes before midnight became a 6-second visit.
  Now not when the newest fix is still at driving pace (≈ 8 mph+). Someone who
  just pulled in has slowed, so arrivals still count.
- Owner asked how Google and Life360 keep maps smooth without a fix every
  5 s. Kairos already had their two main pieces: fast fixes only while
  someone has Family map open (live), and the dot gliding between fixes. The
  gap was a drive nobody watches: the app sent every 5 s fix (≈ 700 an hour).
  App 0.643 keeps only what shapes the path, like Google's timeline: a 20°
  turn, 400 m, 30 s, or anything under ≈ 7 mph (slowing, lights, arriving).
  On a sample suburban drive that's a third of the fixes; on a highway less.
  Live and SOS still send every fix. Stored history isn't rewritten.
- Home's circle (98 ft) was smaller than indoor drift (182 and 225 ft seen):
  owner is setting it to 200 ft in Admin. No code change.

## 2026-12 — Game days and lighter days don't bend a program (v0.876.0)

- Owner: Swap legs on a 5/3/1 leg day removed the squat, so its + set (the
  week that sets the raises) went missing; "Not today" read like skipping the
  workout. On any program, game-day options must be "swap with a day or
  lighter secondary exercises", nothing that breaks the program.
- Game card: a day whose leg lifts include a program's own (any
  `programRole`: 5/3/1, Sets of ten, Full body, ladders, Max test) offers
  Swap with <day> (same week, so the program week stays whole), Lighter
  extras (only if there are non-program leg lifts) and Keep as planned. No
  Swap legs; an old card answering it just closes. Lighter legs never lightens
  a program's own lift. Days without program lifts keep Lighter legs and
  Swap legs. "Not today" became "Keep as planned".
- Safety net, every program: days made lighter (`lightDaysFor`: Go light,
  ease in, plateau light week, tournament lighter week, Low energy, Sick) are
  skipped by the 5/3/1 cycle check, ladder steps, the Max test's best single,
  a density block's first total, and "last time" for targets (like test days
  since v0.863.1). A wave lift whose heavy week was only on lighter days shows
  "Done on a lighter day" and holds. Hurt and short-on-time days aren't
  lighter (weights stay), so they still count.

## 2026-12 — Plan what's next (v0.875.0, app 0.642.0)

- Owner: decide the next program ahead of time, not on workout day. During a
  cycle's last week (the 7th week when the cycle has one) the program card
  shows "Plan what's next" and Action items gets a row ("Plan what's next ·
  5/3/1 ends Sat"). Choices: Continue (cycle N+1), Max test week, or Switch
  program (the full setup now, saved with "Plan it").
- Stored on `PersonProgram.nextPlan` (migration 198): `{kind:"continue"}` or
  `{kind:"switch", input}` (the start input as set up). Start with `plan: true`
  stores rather than starts. The 5-minute timer starts a planned switch once
  the cycle has ended (a new block begins on that week's Sunday, as by hand);
  page loads never start anything. A plan that can't start is cleared and
  logged, and the person picks again.
- Continue: raises are still confirmed at the end (owner: "Confirm at the
  end"); the gate's button reads "Confirm raises". nextBlock clears the plan.
- Nothing planned when the cycle ends: What's next opens with Workouts (web:
  each load; app: once per visit, so Back doesn't loop), and Action items says
  "Pick what's next".
- A 7th week set to "test" with a Max test week planned: a note ("A deload
  before maxing usually gives better numbers") and "Make it a deload". After a
  test week ended, the note only. Never blocks.
- First program only; a second program alongside keeps What's next at its end.

## 2026-12 — "Didn't go" reads settled (v0.874.4, app 0.641.2)

- Owner: after answering No (from Action items), the game's page still showed
  "Did you go?" with both buttons and the warm-up, as if still asking. Now a
  skipped game shows one line, "You didn't go", with Change (which brings
  the question back), and no warm-up. "Went" is unchanged.

## 2026-12 — Sprites: cached old images, and a final fringe pass (v0.874.3)

- Owner, third report of white outlines. Checked properly this time: the
  0.874.2 images in the repo have no light edge pixels on the examples
  (Zapmouse 0, was 492), and they render clean in Chrome on dark at the
  shown size. The screenshots matched the original images: old copies were
  being shown from a cache. Sprite URLs never changed, so nothing forced a
  refetch (the app's sprite route even says max-age 1 day).
- `SPRITE_REV` in companions.ts goes into every sprite URL (web
  `stageAsset`, eggs, `appSpriteUrl` for the app). Bump it whenever sprite
  images change.
- Last pass (`clean-sprite-fringe.py`, now idempotent: a second run removes
  nothing): diagonal neighbors count, so stair-step corner stragglers go;
  only pixels lighter by 50+ than the pixel just inside them. 323 pixels.
- Lesson: verify what the browser actually gets, not only the file, and
  render at the shown size on dark before saying it's fixed.

## 2026-12 — Fringe, second pass; small avatar copies (v0.874.2)

- 0.874.1's near-white rule missed the fringe that is a grey blend of the
  dark outline and white (owner: still visible). New rule in
  `clean-sprite-fringe.py`: an edge pixel that's greyish and 50+ lighter
  than the pixel just inside it goes (up to two layers). Outlines are darker
  than their inside and edge-reaching white matches its inside, so both
  stay. Checked on the vintage black-and-white characters, eggs and pale ones.
- Profile photos looked grainy on the web: a full phone photo shrunk by the
  browser into a 64 px circle, scaled again by its crop zoom. `Avatar` now
  asks `/api/avatars/<file>?w=256` (128 for xs/sm); the route makes a WebP
  copy with sharp once and keeps it in `uploads/.thumbs/`. If sharp can't
  load, the original is served as before. The app downsamples natively and
  is unchanged.

## 2026-12 — Companion sprites: white fringe removed (v0.874.1)

- The sprites were cut out of a white background, leaving a line of
  near-white pixels on the outside edge: a white outline in dark mode
  (owner). `scripts/clean-sprite-fringe.py` peels up to two layers of
  near-white (min channel ≥ 215, nearly grey) pixels touching transparency;
  white inside a sprite sits behind its black outline and stays. Run once on
  all 163 images (35k pixels). New sprites: run it once before committing.

## 2026-12 — Skipped reads grey; feeds write only changes; Copy summary (v0.874, app 0.641.1)

- Owner: a skipped workout turned green on the Workouts tile, which reads as
  done. It still counts toward "1 of 2" (v0.540, unchanged), but the item now
  carries `skipped` (task SKIPPED, nothing logged), its detail says
  "Skipped", and both clients check skipped before done: grey, never green.
- Calendar feed sync (`syncCalendar`) compares each event with what's stored
  and writes only new or changed ones. Every refresh used to upsert all of
  them (69 on Dec 12), which counted as a change and pushed "refresh" to
  every phone up to every 15 minutes.
- Admin → Health: Copy summary (owner): the page as plain text.

## 2026-12 — Health page and loop guards (v0.873, app 0.641)

- Owner chose 1–4 of the guards proposed after the v0.872.1 refresh loop:
  1. `[sync]` log line per refresh push, naming the writes behind it
     (`syncSoon(trigger)` gathers `Model.operation ×n` over its 20 s).
  2. `[busy]`: a phone over 60 requests in a minute, once a minute while it
     lasts, with its most-asked request.
  3. Admin → Health (`src/lib/health.ts`, `/admin/health`): requests per hour
     and per path (count, avg, slowest, size), phones by requests, the last
     50 slow requests, refresh pushes with triggers, and warnings (busy phone;
     over 30 pushes in an hour). In memory, 24 hours, cleared by a restart:
     no table to grow, nothing kept beyond person names. Paths group ids.
  4. Rules in ARCHITECTURE.md → Conventions ("No loops, no storms"), and
     the app's ARCHITECTURE.md.
- Not built: an outside review pass (5); offered separately.

## 2026-12 — The slowness: a sync-ping loop (v0.872.1, app 0.640.1)

- Found with v0.872's timing: a bug report showed ~150 `GET /dashboard` in
  20 s, each waiting 5–15 s for a connection while the server took 0.2–1 s.
  Cause: `prisma.ts` sent `syncSoon()` (a "sync" push to every phone 20 s
  later) on any write to Task etc. Every dashboard load runs the generators,
  whose createMany / updateMany usually change nothing but still counted.
  So each load pinged all phones; each phone's NotificationWorker loaded the
  dashboard; which pinged again. Android batches normal-priority pushes, and
  `enqueueOnce` queued a separate worker per push, so phones released them
  in bursts. Also the 17.8 GB of traffic and the FCM timeouts.
- Fix: `changedRows(result)`: a batch write syncs only with count > 0 (or
  returned rows); single-row writes as before. App: one pending one-off run
  at a time (see app DECISIONS 0.640.1).

## 2026-12 — Finding the app's slowness; goal-free books on the tile (v0.872, app 0.640)

- **Evidence so far (Dec 12):** the website is fast; no long-running queries;
  `LocationPoint` is 92k rows / 31 MB (not the problem); Kairos and Postgres
  near 0% CPU. So the time is spent between the phone and the server, or
  in the app. Nothing measured request times, so now:
  - Server: `src/lib/api/timing.ts`. `requireDevice` starts a clock in an
    AsyncLocalStorage (before its first await, so the route shares it);
    `apiOk` / `apiError` log `[slow]` (≥ 1 s) or `[big]` (≥ 512 KB) with
    method, path, ms, status and size. `apiOk` serializes itself to know
    the size.
  - App: `SlowCallListener` breadcrumbs any call ≥ 2 s, split into waiting
    for a connection and the server's own time.
- **Saves outlive the screen (app):** see app DECISIONS 0.640.
- **Reading tile:** books being read with no open goal (`readingBooks`,
  `loadOpenBooks`) keep the tile (owner), after the goal books, with a grey
  bar and % through. Same on the web person page.

## 2026-12 — Faces centered on the spot (v0.871)

- Markers were anchored at their bottom edge, which with a speed showing was
  the speed chip, so a driver's face floated above the road. Owner's pick
  over a pin with a point or a dot on a stem: the face centered on the spot
  (as Find My). `Face` and `ClusterFace` end their box halfway down the
  54 px face (`-mb-[27px]`); the speed hangs below, outside the box, so it
  never moves the face. Tracks and a fanned group's spokes now end at the
  face's center. Fit padding back to even-ish (64 top, 72 sides and bottom
  for the speed), replacing v0.870.2's top-heavy padding.

## 2026-12 — Fit padding for faces (v0.870.2)

- Markers hang above their spot (anchored at the bottom), so an even 64 px
  fit cut off whoever was northmost. Padding is now 110 px top, 72 px
  sides (a group's pill), 40 px bottom.

## 2026-12 — Family map refits on return (v0.870.1)

- The map fit everyone only on its first load. The app keeps the page loaded
  between visits (0.602), so reopening Family map showed the old view, with
  people since moved off it. Now, back after 60 s or more hidden, the next
  refresh fits everyone again (same rules: one spot → neighborhood zoom).
  Not while following someone; a shorter look away keeps your pan.

## 2026-12 — Shopping on Action items (v0.870, app 0.639)

- **Tile line as totals** (owner's pick of four mocked options): "4 items ·
  3 stores"; one store is named ("Costco · 2 items"). Store names no longer
  run into an ellipsis.
- **A store row opens that store alone.** v0.856/0.633 scrolled to the
  store's card, which on a short page did nothing visible, so every row felt
  the same (owner: "a false choice"). Now: web `/groceries?store=<id>`, app
  `GroceriesViewModel.focusStore`. Only that store's card (or its run), a
  Shop button for it, "All stores" back; adding goes to that store with no
  store step. Back returns to Action items.
- **Someone else shopping** shows on the page only, not the tile (owner):
  "Sam is shopping Costco · 3 of 8" where Go shopping was, opening that
  store. Go shopping stays, outlined, while a store without a run is left
  (owner's pick: both).

## 2026-12 — Max test week as its own program (v0.869, app 0.638)

- **Replaces v0.868's add-on week.** Owner: the test is a full one-week
  program, chosen when a program ends, set up with the same workflow (days,
  lifts with companions, off days, starting numbers). Migration 197 drops
  `maxTestWeek`; `picks` (fresh companions) stays.
- **The big four** (owner's pick): Squat, Bench, Deadlift, Press tests, one
  a day (default Mon, Tue, Thu, Fri: squat and deadlift apart). Each main
  role is optional; "Skip this test" drops that day and its companions.
- **Companions** after a max effort: two lighter lifts, 3 × 8 or 3 × 10,
  started 2 reps short of failure. Squat: single leg, hamstrings. Bench:
  row, triceps. Deadlift: push, core (no more hinge work that day). Press:
  pull-up/chin, curl. All swappable.
- **Numbers.** Attempts start from the training max (carried from the
  program just run, else 90% of the 8-week estimate), NSCA work-up as in
  v0.868. Results: per lift, use (training max = 90% of the best single) or
  keep. The next program carries these training maxes, and its rep-scheme
  lifts start from them (2 in the tank) instead of "same as last time".
- **Done** when the week ends or every tested lift has a single; What's
  next is then only the results, then the program picker. Every other
  program's What's next offers the Max test week.

## 2026-12 — Max test week and fresh companion picks (v0.868, app 0.637)

- **Offered at a cycle's end, to anyone.** What's next adds "Max test next
  week, then cycle N+1" (`nextBlock(..., maxTest)`): `maxTestWeek` is the
  next week's start, the next cycle starts the week after. The test is a
  full workout: main lifts (those with a training max or a planned main
  role) get the test, everything else keeps its sets minus one (at least 2).
- **NSCA protocol** (as summarized by HPRC): warm-ups at 45% ×8, 65% ×4,
  85% ×2, then singles at 92%, 100% and 102.5% (upper) / 103% (lower) of
  the estimate (training max ÷ 0.9, else the best set in 8 weeks by
  Epley). Rest 2–4 min between singles; after a miss drop 2.5–5% upper,
  5–10% lower; done within 3–5 attempts. Fractional plates only here: the
  last single is rounded to 1 lb / 0.5 kg and `withinPlates` may use them.
- **Safety card** before squat and bench (`max-test`, once a day): pins set
  or a spotter, with the drop after a miss. Other lifts get the card
  without the pins line.
- **The result is the lifter's call.** Results show from the week's end
  (sooner once a single is made): best made single, training max, and the
  new one at 90%. Per lift: use it or keep the training max. Saving clears
  `maxTestWeek`. Test-week sets never feed "Last time" (intent TEST).
- **Fresh companions on a return.** `PersonProgram.picks` stores the picks
  at start. Starting a program again after a different one picks companion
  lifts (not the main lifts, not offers) that weren't last run's picks and
  weren't logged in 8 weeks, owned gear only; falls back to last time's
  options. Only programs started after this release have stored picks.
  New gear changes weights only, never the workouts.

## 2026-12 — Equipment by what it is (v0.867, app 0.636)

- Owner: the comma lists were confusing ("Barbell and plates" on one line,
  no counts). `EquipmentItem` gains `bars` (barbell / ez_bar: label,
  weight, EZ), `plates` (new "plates" item: kind bumper/steel/change/
  fractional, weight, **pairs** — owner chose pairs) and `counts` (bells:
  how many of each size). Saved lists upgrade on load (`upgrade`): bars
  45 / EZ 19, empty plates (= unset, any plate goes, as before), wall /
  rubber / slam balls apart (new `rubber_balls`, off).
- Editor (`equipment-editor.tsx`): bars, plate steppers by kind, size chips
  with counts, gear toggles from `GEAR_CATALOG` (keys the movements know).
- Calculator (web and app): the household's bars; only owned plates, in
  pairs, never fractional (owner: fractional only for a max test); loads the
  closest at or under a weight (`platesFromOwned`, bounded DP, tested).
  `GET /api/v1/workouts/plates` for the app.
- Barbell / EZ targets clamp to what the plates make (`withinPlates`).
- Bells: `bellsNeeded` (2 for one in each hand: dumbbell default, farmer,
  double; 1 for one-arm, goblet, swings, KB default) and `sizesWithEnough`
  limit the sizes a lift steps through. New sizes join the steps at once.
- Owner: new gear changes weights, never workouts. A bell lift that felt
  Hard or Too hard last time gets "Try 15 today?" (the next lighter size
  owned; suggestion `lighter`, answer `use`). No new movements suggested.

## 2026-12 — Switching programs: starting weights from real sets (v0.866, app 0.635)

- Owner (Dec 9) replaced the Nov 3 rule "training max = 90% of the highest
  weight ever logged" (it ignored reps and how long ago). Now one strength
  number per lift: the best Epley estimate (weight × (1 + reps/30), what
  5/3/1 uses) from sets of 1–10 reps in the last 8 weeks, else the newest
  day's best, marked older (`strength.ts`, tested). Used only to work out
  weights; charts still show actual numbers only (settled earlier).
- Owner: on every switch, every lift's week-1 sets are worked out
  (`previewProgramStart` in `program-start.ts`, the same `targetsFor` the
  logger uses) and shown on a Weights step that replaces Maxes for a new
  program (web `StartWeightsStep`, app `StartWeights.kt`; the next cycle and
  edits keep the Maxes step). Each lift says where its number comes from and
  how it moves on (`thenLine`, matching targetsFor and the cycle check):
  - training-max lift (WAVE main): carried from a running training-max
    program for that lift, else 90% of the estimate;
  - rep-scheme lift (RANGE/SAME, weighted): the weight for its lowest reps
    with 2 reps left in the tank (owner picked 2; reps-in-reserve as in
    Helms et al.), rounded down to a loadable weight or bell on hand —
    unless last time (within 8 weeks) was the same kind of sets, which carry
    on as they are (`same`, nothing stored);
  - no history: "find your weight in week 1";
  - timed holds, bodyweight reps and Odd squad's kinds follow their own sets.
- Start stores training maxes and `PersonProgram.startWeights` (migration
  195). The server works out anything the client didn't send, so older apps
  and the block builder get the same numbers. `movementTarget` uses a
  starting weight until the lift is first logged in that program.
- REMOVED in v0.866.1 (owner): not part of 5/3/1 — Wendler moves the
  training max only between cycles and wants it to start light; the
  end-of-cycle check already raises, holds or drops. Settled, don't re-add.
  Was: week-1 check (`firstWeekCheck` / `firstWeekSuggestion`): on a new
  program's week-2 day for a training-max lift, week 1's + set beaten by 5+
  reps offers 90% of what it shows; short of its reps offers −10%. A
  suggestion card ("tm:<n>" sets the max, the page reloads); asked once per
  lift per program start. Wendler's advice for a wrong training max.
- Finishers carry over (`carryFinishers`): kept on kept lift days, the rest
  moved in weekday order to the new program's days; `CurrentExtras.finishers`.
- Everything else already carried over and still does: warm-up, cardio,
  conditioning, Core/Isometric/Arms days and their tests, stretching,
  streaks.

## 2026-12 — Map pages and the page policy (v0.865)

- The Content-Security-Policy is per document, set by proxy.ts; only map
  paths allow Google's tiles, fonts and search. A client-side link into a
  map page (Admin → Family map) kept the Admin page's strict policy: the
  map script ran (the circle drew) but tiles, logo, controls and the
  Geocoder were blocked. Fixes: the Admin tile for a map path is a plain
  `<a>` (as the sidebar's `hard` link already was), and `loadMaps` reloads
  the page once when the browser reports a blocked Google request, for any
  link missed. Settled: the strict policy stays on non-map pages.
- Owner: zones get more colors. `ZONE_PALETTE` is 16; `defaultZoneColor`
  keeps picking from the original 8 so unpicked zones keep their color.
- Owner (again): US spelling everywhere except "grey". "Colour" → "Color".

## 2026-12 — Weighted holds save their weight (v0.864.1)

- `logMovementSets` (mark.ts) built DURATION rows from seconds only, so the
  weight beside a hold (v0.677.1 said "saved on the set like any other")
  was dropped on every save, from the app and the web. It now keeps a
  weight > 0 with the seconds. Earlier holds' weights weren't stored and
  can't be recovered; `holdWeight` fills in once one is saved.
- v0.864.2: the save rule is now `setRowsFor` (pure, test/set-rows.test.ts), with a
  test per metric that every field typed in comes back out to be saved.

## 2026-12 — Weighted holds' weight (v0.864, app 0.634)

- Owner: a weighted hold's last time needs its weight, filled in like the
  time. `loadMovementLog` adds `holdWeight` (newest weight > 0 for the
  movement before today) for weighted holds, so the app can fill it even
  when last time's sets had none. The web's last-time line shows it too.

## 2026-12 — Tests aren't "Last time" on regular days (v0.863.1)

- Owner: the iso dead hang's "Last time" showed the monthly test, not the
  last 3 sets. `testDaysFor` (test-history.ts) lists test days per
  movement: Isometric holds and plank on their test-shaped days (one set of
  each hold, same rule as `lastTestsFor`), plus anything on a program's
  test week (session intent TEST). Left out of: the movement page's last
  time and the targets built from it (`loadMovementLog`, also the
  same-program-week lookup), the day list's grey last-time line, and the
  Low energy / Sick / Hurt preview's lines. Not left out of bests or
  charts: a test's max hold is a real best.
- On the test card (test=1) last time stays the last test; on a program's
  own test week, earlier test weeks still count.

## 2026-12 — Store rows tap through (v0.863, app 0.633)

- Owner picked the chevron over "List" / "Open list" / "View" / Add: the
  whole store row is a link (`LinkRow` in src/components/check-list.tsx),
  trip rows to /groceries/shop/<store>, the others to /groceries#store-<id>.

## 2026-12 — How last time felt (v0.862, app 0.632)

- Owner: show the effort answered on the day "Last time" points at, after
  the date ("Last: Dec 1 · Solid"). `loadMovementLog` adds `last.effort`
  from that date's WorkoutFeedback (planned slot or the movement itself);
  in a program that's the same program week's day, matching the date shown.

## 2026-12 — Riding together (v0.861)

- Owner: people in the same vehicle showed at different spots and speeds.
  Now two tracks are "together" when, over the last 10 minutes, at least 3
  moving samples (≥ ~10 mph) of one fall within 200 m of where the other
  phone was at that moment (interpolated between its reports, gaps up to
  2 min), for 80% of samples. Tried both ways round so a phone that reports
  rarely still matches a busy one (`rodeTogether` in
  `src/lib/places/together.ts`, pure, tested).
- Family map: everyone in the car takes the freshest phone's spot, speed and
  time, so they draw as one marker with stacked faces; cards and the bubble
  say "With Sam". Stateless: recomputed each refresh, apart once one stops
  or their newest spots are over 500 m apart. Web only (the app's map is
  the web embed).
- History: finished drives list who rode along ("with Sam").
- Finished-drive notifications: whoever's drive ends first tells it for the
  whole car ("Alex and Sam"), to everyone listening to any rider but the
  riders; the others are marked `driveTold` so their same drive isn't told
  again (still told if it ran on more than 10 minutes longer).
- Owner: a child's speed alert is held while riding with a parent (admin or
  PARENT kind) over the last 5 minutes (70% of samples).
- Settled: battery saving for co-riders (the second phone reporting less)
  is not part of this; it would be an app change, not asked for yet.

## 2026-12 — Big-jump note once (v0.860.1, app 0.631.1)

- Owner: the "N% over your recent top" note is fine but shouldn't repeat on
  every set. It shows only on the first set over the threshold, and goes
  away once that set is ticked (web and app).

## 2026-12 — Hatch mix (v0.860)

- Owner: too many commons in a row, and the commons would run out leaving
  only rarer ones. `rarityWeights` now runs common 45→30, uncommon 28, rare
  18→28, legendary 9→14 by luck (was 74→38 / 18→26 / 6→24 / 2→12), and
  `pickHatch` scales each tier by the share of it still unhatched, so the
  mix holds as the collection fills. Pity after 3 commons (was 4).
  Simulated over 20 hatches at luck 0.3: commons 12 → 8, rares 2.5 → 4.6,
  legendaries 1.1 → 2.5 (test/hatch-mix.test.ts).

## 2026-12 — Program "Last time" = same week; DayLog hook crash (v0.859.1)

- Owner: in a program, "Last time" (each set's line and the header date)
  is the newest earlier day in the same program week of the same run
  (`sameProgramWeekDate`: `programWeek` from the run's start; hand-made
  waves too), so 5/3/1 week 2 compares with the last week 2. Programs of
  one week, a test, or no matching week yet fall back to the newest day.
  Targets and "how it felt last time" still use the newest day. The app gets
  it from /api/v1/workouts/sets with no app change. The day list's per-movement
  "Last time …" line still shows the newest day.
- Bug: DayLog returned early for an open movement / core day above the
  v0.836 Back-listener `useEffect`, so opening any movement changed the hook
  count and crashed the page. The returns now sit after every hook. A
  rules-of-hooks lint of all of src found no other real cases (the
  `use*` server actions it flags are false positives).

## 2026-12 — Finished-drive notifications with the person's picture (v0.859, app 0.631)

- Owner: people choose, on their phone, to hear when everyone or picked
  people finish a drive (`prefs.drives { all, people }`, Notifications →
  Family map). It reads: title = the person's name; body "Completed a 5.2
  mile drive · Top speed 48 mph"; their picture as the large icon. Arrive /
  leave notifications get the picture too.
- A drive (`checkDrives`, places/drives.ts): from the first point at 10+ mph
  (accuracy ≤ 100 m) until 5 minutes pass without one; checked on upload
  and by the 5-minute timer (`checkDriveEnds`) so a phone that goes quiet
  after parking still ends it. Told only if ≥ 0.5 mi and a trusted top
  speed ≥ 20 mph (not a short hop or a bike), within an hour of ending,
  and quiet hours hold it like other Family map news. Distance is the
  straight-line sum of points (History snaps to roads, so it can differ a
  little); top speed is `topTrustedSpeed`, the same check as speed alerts.
- `PushMessage.aboutUserId` (migration 194); the inbox returns `about`
  (personPayload) and the app draws it round (`NotifyFace`: photo with its
  crop, companion, or emoji/initials on their color).

## 2026-12 — Web Action items tile matches Tasks (v0.858.1)

- Owner: the web tile's rows are two lines like the Tasks tile (dot, bold
  name, small sub), two to a tile then "+N more", the same as the app (it
  was one line each, four to a tile). Parents: one item + Shopping lists.

## 2026-12 — Shopping lists on the Action items tile (v0.858, app 0.629)

- Owner: one row, "Shopping lists" over "Store (N) · Store (N)" (stores
  with items, fullest first; parentheses so a number in a store's name
  doesn't read as a count). It's last, under what needs the person, so a
  busy day pushes it into "+N more", except for parents (admin or PARENT
  kind, `shoppingPinned`), whose tile always keeps it in view (one action
  row + the lists row + "+N more" in the app). Shown, not counted: it
  doesn't set the tile's state or "All caught up". A store with a trip
  under way is left out (the trip row covers it).

## 2026-12 — State hues back on Home tiles (v0.857.1, app 0.628.1)

- Owner, after seeing 0.857: the border always stays the area's color
  (40%); only the face takes a hue when done (green), overdue (red) or
  paused (grey). Action items gets no hue, just its royal blue border.

## 2026-12 — Home tiles: light category border; Action items royal blue (v0.857, app 0.628)

- Owner (mocked: four Action items colors; no hue vs. a 5% hue vs. light
  and full borders): tiles are white with a 1px border at 40% of the
  area's color in every state; no tinted fills. Done = green check, overdue
  = red count, paused = grey pause, action = blue count.
- Owner: Action items is royal blue (#1d4ed8), used by no other Home tile;
  it was amber, which crowded Chores, Up for grabs and the goal card.

## 2026-12 — Row bests, store lists, reward names (v0.856, app 0.627)

- Owner: the best split/pace stays limited to 1,000 m+ rows (1 mi / 1.6 km
  for runs) and now says so ("1,000 m+" under it, "Best (1,000 m+)" in the
  legend); shorter pieces are drawn hollow (`points[].short`).
- Owner: rows add Best by distance and Best by time (`rowBests`). No
  workout type is stored, so it's read from the result: a whole number of
  500 m is a set-distance piece (best = fastest); otherwise a whole number of
  minutes is a timed piece (best = most meters); just-rows count for
  neither.
- Owner: the Action items page carries no explanatory text ("tap if you
  went", "check it off after", "did you do it?", "pick the winner", "Earned:
  plan it" are gone; the tile keeps the server's short sub). Change day is a
  calendar icon.
- Owner: Shopping on Action items lists every store with no trip under way
  and its list size (`loadStoreListCounts`, dashboard `shoppingStores`),
  with List (web: /groceries#store-<id>; app: Shopping) for adding before a
  shop. Trips still show got/total.
- Owner: parents rename a reward (pencil on the goal page's proposal and
  to-do cards, web and app), before or after it's picked; its calendar
  event's title follows (`renameCoopCore`, /api/v1/coop/rename).

## 2026-12 — Action items in the check-off style (v0.855, app 0.626)

- Owner: the Action items page uses the check-off pieces (CheckCard,
  CheckRow, ActionRow / CheckActionRow, TodayLine) like Bible, Chores and
  Tasks. Mocked and approved:
  - Questions: the round check is Yes; a red pill is No ("Didn't go" for a
    sport, "Missed" for a class). A sport checked Yes stays, checked, with
    the same effort slider as everywhere (EffortPicker / EffortChooser)
    right under its row until a feel is picked or Skip; it's not on the
    card beforehand. A class checked Yes opens its work fields under the row
    (PromptCard / ClassAsk with `attendedPreset`).
  - Family goal: before its day the check is disabled with "Change day";
    after it the check is We did it and "Not yet" picks a new day. Tie: a
    row per idea, tap to pick. Earned: Plan it.
  - Money: Review. Shopping: trips with Open list and a full-width Go
    shopping, always. School: on the website (app) / Open (web).
  - "All caught up" when nothing's waiting.
- Owner: a sport question from a subscribed feed uses the feed's given
  name (ExternalCalendar.name), not the event's feed title
  (`pendingSportPrompts`).

## 2026-12 — Action items page (v0.854, app 0.625)

- Owner: Action items opens a page like every other tile (web
  /person/[id]/actions, app Route.HomeActions). Mocked and approved: a card
  per kind with a count. Family goal: tie → the ideas as buttons (select);
  earned → Plan it (the goal page's Plan it sheet); planned → Open; once the
  day is over → We did it (grant) and Not yet. Questions: Answer opens the
  one-at-a-time pop-up (the mock's inline Yes/No became Answer, so a class's
  work and a sport's "how hard?" keep their flow). Money: Review. School:
  Open (web) / on the website (app).
- Owner: "Not yet" picks a new day (the Plan it sheet; `planCoopCore`
  moves the calendar event), not "keep asking".
- Owner: Shopping is always on the page with Go shopping (web: /groceries;
  app: Shopping with the store picker up), so the tile is always shown, last
  in the grid on web as in the app ("Nothing waiting" when empty).
- `RewardItem` (action-items.ts) adds `proposalId`, `goal` (`coopGoalDto`,
  moved to queries/coop.ts from the coop route), `passed` and `candidates`.
- Web: the tile is a preview (no separate taps; nested links aren't valid);
  the page's PlanDialog is the /coop one (exported). coop actions also
  revalidate /person.

## 2026-12 — Family goal in Action items (v0.853, app 0.624)

- Owner: the reward's Action items row is named "Family goal" (not the
  reward's own title; the goal card under the tiles names it). Its `sub`
  says what's wanted: tie "Pick the winner", earned "Earned: plan it",
  planned its day ("Tue, Dec 8 · 4:00 PM") until that's over, then "Did you
  do it?" (`rewardItem`, action-items.ts).
- Owner: the app's Action items tile drops its count badge (it cut off the
  name; the list and "+N more" show it) and shows rows on two lines like
  the Tasks tile: two fit, else one and "+N more".

## 2026-12 — Reward trophy, rewards-done count, Everyone (v0.852, app 0.620)

- Owner: a family reward's calendar event gets a gold trophy wherever its
  title shows (web calendar views, Home schedule, event details; app calendar,
  agenda and Home). `GridEvent.reward` is set when a CoopProposal's
  `eventId` points at the event. The app uses the trophy emoji in front of
  the title so it works in text-only chips.
- Owner: Summary's Family goal card carries a gold count pill of rewards
  done (option B of three mocked; not a trophy shelf or a separate card). A
  reward counts once it's GRANTED (We did it) or EARNED with its planned
  event over (`countRewardsDone`).
- Owner: an event for the whole household says "Everyone" on the Home
  schedule (and calendar agenda) instead of one name per line, so the row
  stays one line tall. `GridEvent.everyone` = a family event, or one whose
  people are every active person; `whoLabel` says "Everyone" for the latter.
  Attendance marks (sport, class) still list each person. The detail popup
  still lists every name.

## 2026-12 — Reward actions in Action items; Rebuild with Build my plan (v0.851, app 0.619)

- Owner: picking, planning and confirming the family reward are parent jobs.
  `rewardItem` (action-items.ts) puts the tie / earned / planned state on
  every admin and parent account's Action items (whoever acts clears it for
  all); the row opens /coop (app: the goal page), where the controls are.
  The Home family-goal card (web tile, app card) keeps only the status and
  the Vote nudge: no Pick / Plan it badges, no We did it button.
- Owner: Build my plan for a plan that's running, from Your plan ("Rebuild
  with Build my plan"). It starts from the plan as it is (`buildSetup`
  `current`: days, first program and its days, part counts, goalie), so the
  counts are explicit and the same program keeps its own days
  (`programDays`). Start with `rebuild`: saves "Before Build my plan"
  (auto), ends a running program if none was picked, deletes every entry
  that isn't the program's or a warm-up, then adds rest days and parts. A
  different program runs its setup first (which saves the plan it
  replaces), then the same rebuild. Web: ProgramCard's `rebuildLink` mode on
  the Parts card; app: `Route.ProgramsRebuild`.

## 2026-12 — Reward events are ordinary events (v0.850.1)

- `planCoopCore` created the calendar event as OTHER, which has been
  "Medical / Dental" since the kind was renamed. It now creates APPOINTMENT
  ("Event"). Migration 193 re-tags existing reward events that are still
  OTHER with no custom type; events a parent re-typed are left alone.

## 2026-12 — Rereading one book; All books by testament (v0.850, app 0.618)

- Owner: after the whole New Testament, a Hebrews plan read Hebrews again and
  the General letters dropped to 38% (13 of 34 chapters into a "new time
  through") while every book showed 100%. The bar rule said any plan reading
  or manual mark after a level finished starts it again. Now a read starts a
  level again only when its plan (or manual run) takes in that whole level:
  a Hebrews plan restarts Hebrews; a New Testament plan restarts its sections
  and the testament. Reads carry their plan (sourceKey) or run; a plan's
  chapters are its non-extra readings, a run's are its marks. Reads with no
  plan or run count as whole, as before. Times read and milestones unchanged.
- All books (web and app) shows one testament at a time with a switch showing
  each one's %; it opens on New when the Old is done and the New isn't, else
  Old. The web keeps the choice in `?t=ot|nt`.

## 2026-12 — Your best on HIIT / CrossFit cards (v0.849, app 0.617)

- Owner: everyone wants their own best in the app; the household best can be
  shown as well on the web. `personalBest` (hiit-best.ts): the person's best
  Rx result, else their best Scaled. Cards (conditioning-run) and the picker
  (wod-run) send `myBest`. Web shows Your last · Your best · Household best
  (only when it's someone else's); the app shows Your last · Your best.

## 2026-12 — Split holds, and day names after a hockey move (v0.848.1, app 0.616.1)

- The short Goalie splits session was "Practice", which read like hockey
  practice. Owner picked "Split holds" (middle-only: "Middle split holds");
  "Stretching" was ruled out because General stretching already shows as
  "Stretching · …". Library names changed, so syncCoreDays renames the
  entries; history is matched by movements, not names.
- Tasks and the Home Workouts tile read names by weekday; for the day shown
  they now apply that date's splits move (`loadWorkoutPlanNames(userId,
  dateISO)` / `loadWorkoutDayExtras`), so they match the day page.
- Settled with the owner, recorded under ROADMAP "Not doing": no progression
  for Mobility or Stretching routines, and HIIT / CrossFit progress is its
  scores, which the app already shows.

## 2026-12 — Export for AI and import from AI (v0.848, app 0.616)

- Built on the workouts file (v0.618) rather than a new format: an AI
  answers in `kairos-workouts` format 1, plus two optional fields, `parts`
  ([{ kind, days, plan? }], kinds core, arms, iso, cardio (+ c25k / base),
  conditioning, stretch, splits) and `notes`. Old files read as before.
- The pack is plain text with the person's request, week (Monday first),
  parts, rest days, hockey (calendar), equipment, optional top sets from the
  last 12 weeks, the pool's names by category and group, the answer format
  with an example (which the tests read back), and a request for an
  evidence-based plan with a short why. No names, contact details or ids.
- Import takes the whole reply: `readWorkoutsFile` falls back to
  `extractFileJson` (a ```json block, else the first balanced object naming
  the kind). Preview adds the notes, parts, new movement names and checks:
  parts on the file's rest days, leg work on calendar hockey days, library
  equipment the household lacks. Apply runs the parts after the plan, splits
  first, through the same code as "+ Add a part"; splits gets Kairos's roles
  on the file's days.

## 2026-12 — Cardio programs (v0.847, app 0.615)

- Step 4 of claude/build-my-plan.md: something real for an Endurance goal.
  Two programs on the Cardio part (not new rows or a schema change):
  Couch to 5K exactly as the NHS publishes it (27 runs over 9 weeks), and
  Aerobic base (8 weeks × 3 days, any cardio; 4 × 4 at 90–95% HRmax with
  3 min easy from week 3, per Helgerud 2007's 3 days × 8 weeks; the rest
  easy, polarized-style per Seiler and the 2024 Silva Oliveira
  meta-analysis). The easy days' +5 min every two weeks is ours, said so.
- A session moves on per cardio day logged since the program started (any
  CARDIO / ROWING / RUNNING / RUCKING session), not by date, so a missed day
  repeats it (the NHS plan says repeat when needed). Stored as a setting
  (`workouts.cardioPlan.<userId>`: key, startedOn).
- `syncCardioPlan` renames the Cardio part's entries for the sessions due
  this week (next plan day gets the next session; a day logged today keeps
  its own), called from loadTodayPlannedWorkouts, planParts and the Cardio
  setup. Any cardio still completes the day. Turning Cardio off, or "Any
  cardio", stops the program and names the entries "Cardio" again.
- Build my plan's Endurance goal suggests Cardio with Aerobic base.

## 2026-12 — Build my plan (v0.846, app 0.614)

- Step 3 of claude/build-my-plan.md. Goals (up to 3), days, time per day,
  hockey (calendar, or usual days when it has none), "do you play goal".
  `buildPlan` (pure) picks a program by goal and days (5/3/1 or Beginners
  for strength, BBB or Sets of 10 for muscle, In-season full body for a
  sports season, Just get moving / Maintain for staying healthy, Maintain
  as the 2-day floor), spreads its days off hockey, then places parts with
  the same rules as "+ Add a part" (counts adjustable; asked-for days that
  no rule allows go on the least-bad day with a "keep it easy" note), and
  flags days over the time per day. Equipment isn't asked: the household's
  equipment already drives lift choices.
- Writing: with a program, its normal setup runs in a builder mode on the
  placed days (Lifts, Warm-up, Maxes, Review only; no Other days, Cardio or
  Finishers), then `startBuiltPlan` adds rest days and the parts. Without
  one, the parts go straight in. Nothing is deleted by the builder.
- Entry: "No plan yet" and the invite (web and app, and the app's home
  invite) open Build my plan first, with Pick a program beside it. The
  invite's three starter programs were replaced by it.
- Reversed v0.748's "a new program starts the other days fresh": the owner
  wants switching programs to keep the rest of the plan. Other days now
  start from each day without any program's entries (`partDays`), and the
  server never counts the replaced program's own rows as a day's other part.

## 2026-12 — Your plan's parts (v0.845, app 0.613)

- Step 2 of the guided setup (claude/build-my-plan.md). A plan's parts are
  derived, not stored: running programs (by programId), rotations by kind,
  Cardio (CARDIO rows, not endurance), Conditioning (HIIT rows), Goalie
  splits, General stretching, Mobility / Stretching routine rows, and the
  rest as "Your own workouts". No migration.
- Core, Arms, Isometric, Cardio, Conditioning, General stretching and
  Goalie splits change here: on/off per day (splits keeps its own roles).
  A day turned off loses that part's entries; a day turned on gets one (a
  rotation copies the workouts it already rotates through, else the whole
  library of its kind). Nothing else is touched. Programs change on the plan
  card as before; the rest in the week.
- Placement (`proposePart`): rest days kept; Core 2 days spread out after a
  workout; Arms 1 day without pressing or pulling; Isometric 1 day away from
  legs and the day before; Cardio 2 days off leg days, the day before them
  and hockey days (interference effect; hockey counts as cardio);
  Conditioning 1 day with the same rules plus not the day before hockey.
- The Stretching card became the Parts card; splits and stretching keep
  their endpoints, and `workouts/parts/[kind]` delegates to them.

## 2026-12 — General stretching and hockey moves (v0.844, app 0.612)

- General stretching is its own rotation kind "stretch"
  (`STRETCH_ROTATION_LIBRARY`): seven ~10-minute routines of timed holds,
  every area kept under about 4 minutes a session (more adds little; ~10 min
  per area a week is enough). Entries are WEIGHTS with no muscle group, like
  splits, and outlive a lifting program change (`stretchRow`, `setupRow`).
- Placement (`proposeStretchWeek`): 3 spread-out training days on its own, 2
  beside Goalie splits; never a rest day or a long splits day. On a splits
  day the rotation skips hips (and hamstrings unless middle-only), so other
  stretching can share the day without repeating splits' work. Changing
  splits re-points those rotations (`refreshStretchRotations`).
- Hockey moves (`splitsWithHockey`, pure): a long splits session on a day
  with a sport event becomes practice; the long one moves to the nearest
  practice day that week with no sport that day or the next, no legs or
  deadlifts that day or legs the next, and not next to the other long day.
  Nothing fits → practice only that week. Applied per day where the day's
  plan is read (`withSplitsMove` in loadTodayPlannedWorkouts, and
  `plannedSlotFor` for the sets), so the stored weekly plan never changes.
  Task and tile names still show the weekly entry's name.
- Sport events now come from the calendar ahead (next 4 weeks for setup,
  the week for moves), not logged history. `sportDaysBetween` gains
  `playingOnly`: an event's owner counts only when it lists no one else or
  lists them too, so a parent's entry for a kid's game isn't theirs.
- The older Front splits / Middle splits stretching routines are hidden
  from pickers while Goalie splits is in the plan; Goalie hips stays.

## 2026-12 — Goalie splits (v0.843, app 0.611)

- Owner wants deeper splits (middle and front), for himself and optionally a
  goalie son, without piling on workouts; Sunday stays rest; Isometric stays.
  No tests (progress is seen over time). Plan doc: claude/stretching-plan.md.
- Research used: static and contract-relax both build range; regular
  exposure (≥5 days a week) matters and gains fade after 2–6 weeks off;
  about 10 min per area a week; long holds right before strength or power
  cost about 4–5%; strength through the range builds range like stretching;
  adductor strength protects against groin strains (Tyler 2001, Harøy 2019);
  goalies' hip risk is end-range internal rotation, so rotation work is
  active only. Cycles and light weeks have no evidence for flexibility and
  were dropped.
- Built on the rotation machinery as a new kind "splits"
  (`SPLITS_LIBRARY`): Long: contract-relax, Long: loaded (the two long days
  alternate so each week has both), Practice, Middle split practice. Holds
  and reps are ranges (double progression). Entries are WEIGHTS with no
  muscle group (like Endurance). New library movements: the split holds and
  contract-relax rounds, frog and butterfly stretches, seated knee drops,
  90/90 hip lift-off, Cossack squat, pancake good morning, Copenhagen
  adduction, side-lying hip adduction.
- Where it fits (`proposeSplitsWeek`, pure): rest days off; two long days at
  least two days apart, never a leg or deadlift day or the day before legs,
  preferring the weekdays with the fewest hockey sessions in 12 weeks;
  middle split only after deadlifts; practice on the other days.
  `splitsRow` entries count as setup rows (Other days ignore them) and are
  kept when a lifting program starts or changes.
- Not yet: a long session moving off a day with a hockey event that week
  (the proposal avoids hockey-heavy days instead); General stretching as a
  logged rotation (the Stretching routines still cover it); the shared
  "where it fits" step for every kind of program.

## 2026-12 — One scroll bar on the workouts pane (v0.842.1)

- The person's full-screen workouts pane (`fixed inset-0 overflow-y-auto`)
  scrolled itself while the page behind kept its own scroll bar. The pane now
  sets `overflow: hidden` on html and body while open and restores them on
  close.

## 2026-12 — Chores page all round checks, Your turn (v0.842, app 0.610)

- The Chores page still used Done buttons on Always open and Up for grabs,
  so it didn't read like Tasks. Both are round checks now (one tap logs or
  claims-and-completes, as the buttons did); Get ahead keeps "Do it now".
- Always open: today's count sits in the circle, ring and number in the
  chore's badge color (`CHORE_ICONS[icon].hex`; Chores orange without one);
  `alwaysOpen` rows carry `icon` on web and in `/dashboard`.
- Your turn (`furthestBehind` on a shared chore): its own red card on the
  page ("You last did it N days ago, longer than anyone else") and a red
  "YOUR TURN" box on the tile, web and app; the rest stay amber (owner: the
  page and tile colors always match). Up for grabs lines: "Shared · you last
  did it N days ago", "Shared · you've never done it", "Released by Sam",
  plus "· due Dec 3" in red when overdue. The web tile shows Your turn for
  the first time. The notification is unchanged.

## 2026-12 — Tile heights, up for grabs, paused workouts (v0.841, app 0.609)

- A grid row is as tall as its tallest tile; the Tasks tile's three
  two-line entries made its row taller. Tasks now copies the Workouts line
  (tiny dot, 11 px detail) and shows two, then "+N more", web and app.
- Up for grabs on the Chores tile: the owner picked option E of four, an
  amber bar on the left of a light amber block holding a hand, "UP FOR GRABS"
  and the chore ("+N more" for several). The app keeps its red "Your turn"
  line above it.
- Paused workouts: `tilePause` (pause-run.ts) gives "Paused until Dec 12"
  with the reason (none for "Other"), or "Family pause" with the household
  pause's name and end. Only for someone with an exercise prompt in the last
  60 days. HomeTile gained a "paused" state (slate tint, faded icon, grey
  pause badge); `/dashboard` sends `workoutPause`.

## 2026-12 — One check-off style (v0.840, app 0.608)

- The owner wants ticking things off from a home tile to feel the same
  everywhere and liked Today's reading best. Chores and Tasks pages were
  rebuilt from its pieces, now shared in `components/check-list.tsx` (web)
  and `ui/home/CheckList.kt` (app): a card per group (dot + small caps
  label), the big round check with the whole row as the tap target, late
  items in a red "N to catch up" box inside Today, one narrow column under
  "Today · Fri, Dec 4", a green "All done today", and a link to the full list
  at the bottom.
- "Mark all" stays on Bible only (owner): ticking a week of chores in one tap
  defeats the point.
- No delete on these pages (a slip shouldn't delete); Release stays on the
  web for a shared chore. Up for grabs keeps its one-tap Done (claim and
  complete), as both apps did.
- The app's Tasks tile opens the new Tasks page (`TasksTodayScreen`), not the
  household list; that list is "All tasks ›". The dashboard sends up to 30
  upcoming tasks.
- `OpenTasks`, `AlwaysOpenChores` and `GetAheadRow` were only used by the old
  Chores page and are deleted. School keeps its page for now (the owner named
  Chores and Tasks).

## 2026-12 — Tasks tile opens the page (v0.839.1, app 0.607.1)

- The owner wants the Tasks tile to work like Chores, School and Bible: the
  whole tile opens the area's page, which is where things are checked off.
  The tile's lines are a read-only list (dots, not checkboxes) and the "›"
  header link is gone. The web Tasks page gained an Upcoming card
  (`loadUpcomingTasks`, up to 50) under Today; the app opens its Tasks
  section.

## 2026-12 — Task reminders and the Tasks tile (v0.839, app 0.607)

- Tasks had one reminder, a time on the due day, so "a day before" couldn't
  be set and every alert read like "it's due now". The owner asked for
  several reminders and clear wording; events keep their reminders as they
  were, only their wording changed.
- Model (migration 192): `Task.dueMinute` / `RecurringTask.dueMinute` (local
  minutes, null = any time that day) and `reminders Int[]`, signed minutes
  before an anchor: the due time when there is one (60 = 1 hour before), else
  the start of the due day (-480 = on the day at 8:00 AM, 300 = 1 day before
  at 7:00 PM). The migration turned each `notifyMinutes` n into [-n];
  `notifyMinutes` is still written (first reminder on the due day) for old
  apps. Rules in `src/lib/tasks/reminders.ts` (pure) and the app's
  `TaskReminders`; at most 5.
- Repeating tasks: a reminder's lead must be shorter than the shortest gap
  between occurrences (`periodMinutes`), so it never lands in the previous
  occurrence; `resolveReminders` drops one that does. Each occurrence copies
  the series' due time and reminders; editing the series re-makes pending
  occurrences, so their alerts move.
- `GET /notifications/upcoming` sends each task's `alerts` (epoch ms worked
  out in the household zone), `dueMinute` and `dueMs`; events gain `allDay`.
  The phone schedules alerts keyed task|id|time; a task done early leaves the
  feed and its alarms are cancelled. A missed alert (phone off) is posted
  once, the latest only, while the task or event is still ahead.
- Wording is computed when the notification shows (`AlertText`): "Due in 1
  hour · 7:00 PM", "Due now", "Due tomorrow", "Due today"; events "In 1 day ·
  Sat 3:00 PM · place", "Starting now", "Tomorrow · all day".
- Tasks tile (web `TasksTile`, app `TasksHomeTile`, category OTHER; the tile opens the Tasks page, v0.839.1): late,
  today, then upcoming (`loadUpcomingTasks`: a series once, at its next date,
  not at all when it shows today), three lines and "+N more", each with
  `taskWhen` ("Tomorrow · 7:00 PM", "Dec 30, 2026").
- Web edit matches the app's Edit task: Admin → Tasks' pencil opens the full
  form (`TaskFormPopup`, shared with the + button); the old inline title/date
  editor and `editTask` are gone.

## 2026-12 — Action items (v0.838)

- Home cards are one size (v0.801), so a day with many prompts scrolled
  inside the card. The owner asked for no scrolling and no change in size:
  everything waiting on a person moved to their page.
- `loadActionItems` (src/lib/queries/action-items.ts) gathers per person:
  class prompts, sport prompts, money (approvals, Bible rewards: every
  admin), a new school term (every admin), shopping runs (the shopper);
  `total` counts each question and trip and one each for money and the term.
- Home: PersonCard takes only `actionCount`; a pill "N action items ›"
  beside "x of y done" links to /person/<id>#actions. Its old reminder
  components (sport prompts, money, rollover, shopping) are deleted;
  class-prompts.tsx keeps PromptCard and whenLabel for the pop-up.
- Person page (any device, not only a phone): ActionItemsTile first in the
  grid, HomeTile's new "action" state (amber, amber count). Trips open the
  cart, money /admin/money, the term /admin/school; questions open a pop-up
  one at a time (n of m, Skip for now). The open question is held in
  state, so a sport's "how hard?" survives the reload that removes it.
- App (0.606): the same tile and pop-up; GET /dashboard appends
  classPrompts, shoppingTrips, rollover, actionCount; POST
  /school/class-prompt (`answerClassPromptCore`, shared with the web action).

## 2026-12 — Renaming a zone (v0.837)

- Zones are held by name in several places, so a rename is one
  transaction (`renameZone`, zones-look.ts): PlacesZone's id,
  LocationPoint.zone, PlaceVisit.zone, PlacesNotifyRule.zone and
  PlacesAlertState's "z:<name>" key; then each NotifyPrefs row whose place
  rules say "z:<old>". Refused: an empty name, a name another zone has (any
  case), and renaming Home or to Home (Home is treated specially by name:
  drawn at its centre, its default size).
- The editor's Name field is now editable for existing zones (not Home),
  with a line saying what follows the rename; Save renames first, then saves
  the rest. Tested against a scratch Postgres.

## 2026-12 — Web catches up with the app (v0.836)

- The owner: the app is right; the web matches it. This round covers what
  changed in the app this week and wasn't on the web yet.
- Workout log (app 0.605.6): with a workout open from Today's workouts, the
  area page's Back goes back to the day's list. `StepBackLink`
  (components/step-back-link.tsx) fires a cancelable "kairos:back" event
  before following its link; DayLog listens while a workout is open and
  cancels it. The "← Today's workouts" link is gone; the week strip and
  Another day are hidden there.
- Due dates (app 0.605.1): `formatDue` ("Dec 30, 2026") on tasks (due,
  next due), reading goals and the Bible plan's end; `formatDueShort`
  ("Dec 30") on school (due, finishes, school year ends, moved from), chores
  (next, due), Bible days on Today's reading and the rotation's next 10 days
  (which now show the date too). Admin pages, charts and week headers keep
  theirs.
- Already matched earlier: Left/Right on sets (0.834), timers (0.835),
  family goal (0.830).

## 2026-12 — The Dec 2 blip, fully (v0.835.1)

- The owner's points showed it: a network fix 130 m from home (47 m
  accuracy), then a good fix at home 3 s later reading 100 mph (the jump over
  3 s), then still. 0.835.0 still believed it (the only neighbour was the jump
  itself, 3 s away) and planDay made a 260 m "drive".
- `trustedSpeed` now checks against the nearest sharp fix on each side at
  least 10 s and at most 10 min away (the faster side, reading ≤ 1.5× + 5
  m/s), rejects a fix sitting alone away from neighbours that agree with each
  other, and believes nothing with no neighbour. Speed alerts read 15 minutes
  of points to check the last five.
- `withoutSpikes`: before a day is planned, a fix 80 m+ from both
  neighbours, which sit within 40 m of each other within 15 minutes, and that
  was fuzzy (over 25 m) or got there faster than 40 m/s, is dropped.
- `topSpeed`'s fallback median needs three point-to-point estimates.
- The test of planDay's totals used a 70 mph reading over 25 mph of ground;
  it now uses believable numbers.

## 2026-12 — Speeds must fit the movement; timers easier to hit (v0.835)

- A speed alert said a child was going 100 mph at a time he wasn't in a
  car, and History showed 99 mph. The app sent a speed worked out from the
  jump since its previous fix whenever the fix had none, so one bad fix made
  a parked phone fast (app 0.605.3 now sends only the phone's measured
  speed). Server: `trustedSpeed` (src/lib/places/speed-check.ts, pure,
  tested). A reading under ~30 mph passes; a faster one needs a fix of 50 m
  or better and has to agree with the straight-line speed between the sharp
  points up to two minutes either side, the point itself left out (reading
  ≤ 1.5 × that + 5 m/s). With nothing around it, only a fix of 20 m or better
  counts. Used for a drive's top speed and day totals (`topSpeed` in
  day.ts, so past days change too), the live map's mph, and speed alerts,
  which now check the last five minutes' points except the newest (it waits
  for the next report to vouch for it).
- Timers (web TimerFace, app TimerFace): tapping anywhere on the face presses
  the main filled button, with a "Tap anywhere: Switch" line, and the buttons
  are 76 px/dp tall. Every timed hold on a lift or Core/Isometric day runs
  through SidesTimer (`sides` false for both-sides holds: numbered sets), so
  it gets the get-ready and the time to switch between sets instead of a
  one-set stopwatch.

## 2026-12 — Scheduled workouts out of Additional; sides (v0.834)

- A scheduled Isometric showed on its card (under the day's workout) and
  again under Additional, because three of its logged movements didn't match
  the plan's movement ids. `loggedOtherFor` now skips any session named like
  one of the day's cards, whatever its sets. The owner asked where Isometric
  belongs: on the schedule it's a section of the day's workout, like Warm-up
  and Cardio, so it stays there and only there.
- Web workout log: under each set number of a `switchesSides` movement,
  "Left"/"Right", alternating from the timer's first side (as the app,
  0.605.2).
- `worksEachSide` (core-library): movements that work both sides inside each
  set (windmill, Turkish get-up, Pallof press, rotational throw,
  concentration curl) get "each side" on their target and library label.
  They keep their set counts; only `switchesSides` movements split sets by
  side.

## 2026-12 — Warm-up skips the test's holds on test day (v0.833)

- The owner's custom warm-up has planks; on plank-test day they tire the
  test. `withoutTestHolds` (warmup-library.ts, pure) drops steps that match
  the day's test: every plank hold, front, side or back, timed or counted
  (the owner asked for all of them), and Isometric's wall sit, dead hang and
  push-up hold. Moving drills stay (shoulder taps, jacks, walk-outs). `testHoldsOn` reads this week's Core/Isometric entries'
  `withTest` for the weekday, only within a week of today. Applied in
  `dayWarmupRoutines` and to a Warm-up switched for the day (`daySwaps`), so
  the web day and the app's day payload both get it; the saved routine is
  untouched.

## 2026-12 — Saving a zone retags the past (v0.832)

- Each point keeps the zone it was in when it arrived, so a zone placed a
  couple hundred metres off left the real place's stops unnamed and put
  stops near the wrong spot in the zone, and moving it fixed only new points.
- `retagZone` (src/lib/places/zone-retag.ts) runs on every zone save: points
  marked in the zone but outside it now (size + the app's leave margin, or
  the fix's accuracy up to 100 m) lose it; points in no zone inside it now
  (fix 150 m or better) gain it. Two UPDATE … RETURNING statements with a
  flat-earth distance. The finished days that changed lose their
  PlaceSnapshot, so the visits timer writes them again (6 days per 5-minute
  run). Pinned visits stay. Points on the zone's Wi-Fi can't be told after
  the fact (Wi-Fi isn't stored), so only position counts. Applies to Home
  Assistant–era points too.

## 2026-12 — Bigger satellite map; shop in a shared building (v0.831)

- The confirm dialog's map was too small to steer. It's now 50dvh (60vh on
  wider screens) in a dialog up to 3xl wide, starts on satellite (hybrid, so
  roads and names stay), has a Map/Satellite button and zoom buttons.
  `PlaceMap` takes `satellite`; Admin's zone editor keeps the map view.
- Place type "Shop in a shared building", 50 ft (15 m), for a barber next
  to a smoothie shop. A small place starts at zoom 20 so its circle isn't a
  dot.
- `pickPlace`'s toss-up was a flat 25 m, which would ask "Which one?" for
  every stop between two shops a few metres apart. Now it's half the smaller
  place's reach, at most 25 m (7.5 m for two 15 m shops). Phone GPS indoors
  is often 10–20 m off, so some stops there will still ask.

## 2026-12 — Due date formats (v0.830.2)

- The owner wants due and scheduled dates as "Dec 30, 2026", and the year
  left off for near, repeating ones (school, chores, workout rotations, the
  family goal): "Dec 30". `formatDue` / `formatDueShort` in src/lib/dates.ts.
  The app's school lines (dashboard-api: due, moved from, ahead of) now say
  "Dec 30" instead of "12/30". The family goal's labels were already short.
  Month and season labels and chart axes keep their shapes. The website's
  own due dates are unchanged for now.

## 2026-12 — Next due date in the app's Tasks (v0.830.1)

- The web Tasks page got "next due <date>" in v0.827.2, but GET
  /api/v1/tasks still sent `dueISO: ""` for repeating tasks, so the app
  (0.603.6+) showed "next due" with nothing after it. It now sends the
  soonest open occurrence's day and `overdue`, as the web does.

## 2026-12 — Family goal lifecycle (v0.830)

- A month's winner existed only once a parent pressed Select, and unpicked
  ideas dropped out of view at month end, so November's winner was lost. Now
  the calendar drives it: voting closes on a set day (`coop.voteCloseDay`,
  default 20; day N of the window in N-week seasons; votes count through that
  day), then the most votes wins. A tie (or nobody voting among 2+) asks a
  parent; a lone idea wins with no votes.
- New statuses EARNED and MISSED. When a month ends its winner is judged on
  that month's gate. GRANTED is "done" and now has `doneAt`. `plannedFor`,
  `plannedAllDay` and `eventId` hold Plan it; the family calendar event is
  optional and moves (or goes) with the plan.
- Resolution happens on read in `loadCoop` (`resolveCoop` in
  src/lib/coop-lifecycle.ts, pure and tested): no scheduler, idempotent,
  each write guarded on the status it expects. It also backfills earlier
  months from their votes.
- Parents can't pick while voting is open; votes and new ideas stop at close.
- Home shows one state at a time (`coopCard` in src/lib/coop-card.ts): tie,
  planned, earned, missed (first three days of the next month), voting,
  working, done. `coopHomeNudge` now asks parents to vote too (their vote
  counts like anyone's) and to pick only on a tie.
- Older apps keep working: `carried` is the oldest earlier-month EARNED
  reward, and grant accepts EARNED.

## 2026-12 — Home reading tile: % when on track (v0.829.2)

- The owner wants the % on the home Reading tile whenever a book isn't
  behind (he'd said so before; v0.829.1 swapped it for pages left). It's the
  stretch % from v0.829.1; "N behind" in red only once a goal date is missed.

## 2026-12 — Reading bar per stretch; overdue goals (v0.829.1)

- `bookPace().barPct` was position ÷ the goal's page, so monthly goals read
  ~94% at the start of every month. Now it's the share of the stretch read:
  from the last goal reached (or the first goal's start) to the goal in play.
  Home shows pages left ("23 left"), or "N behind" in red once a goal date is
  missed.
- New `overdue`: every goal's date has passed short of it. perDay and
  daysLeft are 0 (they were "54 in 1 day"); the Reading page says "Set a new
  goal" and "54 · goal date passed". Singular "page a day" at 1.

## 2026-12 — Today's reading (v0.829)

- The Bible tile on a person's page grew a check line per late day plus the
  personal reading. Now `BibleTile`: two lines at most, green when all read,
  red with the family plan's late count; it links to /person/[id]/bible,
  which is now Today's reading: a card per plan (family, then own), today's
  reading with a big check, missed days inside the card with Mark all read,
  and "Plans and progress" to /bible. Own-plan missed days are the last week's
  unread days (the personal plan's window), from the plan's start.
- `readingToday` (src/lib/bible/today.ts) feeds the page and GET
  /api/v1/reading/today for the app (0.604).

## 2026-12 — Home Assistant out of Family map (v0.828)

- The Kairos app's Share my location does the collecting now, so Kairos no
  longer takes locations from Home Assistant. Removed: `POST
  /api/v1/places/ingest` and its parser, the Places token (create action,
  Admin → Family map → Setup card, `places.ingestTokenHash/CreatedAt` and
  `places.unlinked` settings), `PlacesPerson.entityId` (migration
  190_drop_ha_ingest) and its People-tab box and "Home Assistant:" line, HA
  zone icons (`noteZoneIcons`), `sharingFromApp`, docs/places-home-assistant.md.
- Kept: every point HA sent (`source` null) as history, and the code that reads
  them (day building prefers app points; live prefers app rows). Telling HA
  when someone's home (the other direction) is a later, separate feature.

## 2026-11 — Cardio legend; repeating tasks' next date (v0.827.2)

- The Cardio card named only this week's kinds, so an earlier week's colour
  (Walking's purple) had no name. A legend under the bars lists every kind in
  the 12 weeks (from `activities`), when there are two or more.
- Tasks: a repeating task reads "Every 90 days · next due Dec 14" (its
  soonest open occurrence), overdue in red like any task.

## 2026-11 — Saved places are everyone's (v0.827.1)

- The owner: what matters is an accurate place, not private names; everyone
  can share the same saved places. Migration 189_places_for_everyone merges
  twins across people (same Google id, or same name within 150 m; keeps the
  family-wide one, else the oldest, at its own size), sets every
  `PlaceName.userId` to NULL, and re-runs the Google-place match for waiting
  stops. `saveFamilyName` ignores `forUserId`; the "For everyone / Just X"
  choice is gone from the name sheet. The column stays for now.

## 2026-11 — Merge place twins; match by Google place (v0.827)

- Migration 188_merge_place_twins (data only): `PlaceName` rows for the same
  people (`userId`, or both family-wide) that share a Google place id, or the
  same name within 150 m, merge into the oldest; visits, alternatives, notify
  rules repoint, alert state for the twin is dropped, the keeper takes a
  missing kind/address/Google id. The keeper keeps its own size.
- Unconfirmed stops (`spotId`) whose spot Google named as a confirmed place,
  within that place's radius + 30 m (~100 ft), move to it — in the migration
  for what's there and in `snapshotDay`/`rematchAround` from now on
  (`confirmedByGoogle`). Same Google id only, never the name alone; a place
  never grows by itself. The owner wanted small places and no 300 m reach.
- `confirmSpot` reuse by name now within 150 m (was 300).

## 2026-11 — No "Which one?" between twins (v0.826.2)

- `confirmSpot` always created a new `PlaceName`, so confirming a second
  spot at a place already saved (another day's visit) made a twin; the next
  visit there landed between the two and asked "Which one?" with the same
  name twice. Now it reuses a place with the same Google id (or the same name
  within 300 m), as `moveVisit` already did. `pickPlace` skips an alternative
  that's the same place (same Google id or name), and the visit list drops
  the choice when both names match, for visits matched before.

## 2026-11 — Family map refresh in parallel (v0.826.1)

- `loadLive` built each person one after another (2–3 queries and a place
  name each). Now `Promise.all` over people, with zone centres, trips and
  open SOSes alongside; order is kept. App 0.602 keeps the Family map page
  loaded between visits and pauses it while hidden, so the page's own
  visibility check stops its refreshes (and the phone wakes) when nobody's
  looking.

## 2026-11 — Is their location coming in? (v0.826)

- People tab, per person: newest point from the app (`source = "app"`) and
  from Home Assistant (`source IS NULL`), each looked up within 30 days with
  the (userId, at) index; amber "No location since …" past an hour; an
  active `SafetyAlertState` kind "sharing" shows as Share my location off.
  Phones: `Device` rows not revoked, with clientVersion, lastSeenAt and
  "no push" when `pushToken` is null. Replaces the one-line source (v0.819).

## 2026-11 — Waking phones without a table scan (v0.825.1)

- `wakeSharers` (v0.821) ran on every `loadLive` and asked for every app
  point of the last day across everyone (`distinct` on userId, which Prisma
  does in memory). `LocationPoint` is only indexed by (userId, at), so each
  map refresh scanned the table. Now: once per 30 s at most, one indexed
  `findFirst` per tracked person.

## 2026-11 — SOS (v0.825)

- `SosEvent` (migration 187): one open per person; `until` an hour on, null
  = until found; battery, floors and climb from the phone. Recipients:
  parents and admins other than the sender, else everyone else. Alerts go
  as push kind "sos" (app 0.601 plays them on an alarm channel that may ring
  through Do Not Disturb). Silent: "Silent SOS from X — text, don't call".
- Parents (or the sender for themselves) extend (+1 h from the later of now
  and the current end, or until found), end (Found), or set off the alarm;
  commands reach the phone as FCM data (`commandDevices`: k "sos" / "alarm").
- At 5% battery or less during an SOS, one "battery almost gone" alert.
- SOSes past `until` end on the next read; the phone stops by itself too.
- Family map's live data carries `sos`; a red card above the map (only while
  one is open) with Follow, Find (the app's native finder via the
  `KairosPlaces.find` bridge), Sound alarm (choose effects), More time,
  Found. `?sos=<user>` follows them.
- Ultra-wideband: the app shows whether the phone has it; pinpointing isn't
  built — none of the family's phones have the chip. Bluetooth close-range
  finding is the next step.

## 2026-11 — Sharing-off alerts; removed stops age out (v0.824)

- `POST /api/v1/places/app-sharing` (app 0.600): Share my location switched
  off, or the app found its location permission (or "all the time") gone.
  For a child, `sharingChanged` tells every parent at once (safety state
  kind "sharing", once until it's switched back on). Not behind a setting:
  it's the alert the "no update after N hours" setting was standing in for.
- The "no update" alert says "may have died" when the last report had 5% or
  less battery.
- History's Removed list only shows stops removed in the last 7 days
  (`REMOVED_SHOWN_MS`, by the edit's createdAt); older removals stay applied
  but can no longer be put back.

## 2026-11 — Family map pages locked in the app (v0.823.1)

- The embed pages (live map, a person's day, search) are fixed frames where
  only the list/timeline scrolls, but the document itself could still scroll
  when a swipe started on an edge, a border or a gap, sliding the map off
  screen. `EmbedProvider` now locks `html`/`body` (overflow hidden, height
  100%, overscroll none) while mounted; the frames clip (`overflow-hidden`)
  and every inner scroll area and dialog list uses `overscroll-contain` so
  reaching its end never drags the page. App 0.599 also turns off the
  WebView's own overscroll stretch.

## 2026-11 — Elevation from the barometer (v0.823)

- App 0.598 reads the barometer on Track and backpacking trips and sends
  each point's height (track path 4th number; trip phone-points `baro`,
  stored as `LocationPoint.baroM`). The phone holds height still whenever it
  isn't moving, so weather changes during stops and overnight at camp don't
  read as climbing.
- The server checks it against the map's terrain (`terrainAt`, one Elevation
  call, ≤512 points): least-squares fit of terrain − barometer = offset +
  drift·hours (offset only under 10 minutes). Kept, corrected, when the fit
  is within 25 m RMS; otherwise the terrain is used. No key or quota: the
  barometer as sent. Trip days are fitted one day at a time.
- `WorkoutTrack.path` keeps the corrected height per point; `elevSource`
  ("baro"/"map") on WorkoutTrack and BackpackDay. Phones without a barometer
  get terrain heights per point (filled between samples) as before.
- History: entries carry `elevId` (tracked outing or trip day) and open a
  profile (`elevationForSession`): climb/descent (3 m steps), high/low,
  steepest over ≥100 m, climbing pace. Trip day profiles use the barometer
  readings as sent (no Google call on view).

## 2026-11 — Follow zooms in and glides (v0.822)

- Pressing Follow pans to the person and zooms to at least 17 (streets and
  buildings); zooming out afterwards is kept, dragging still stops it.
- While following, the live map polls every 10 s (a live phone sends every
  10 s) instead of 30 s. The followed marker glides linearly over the time
  since its last update (2–15 s), starting from where it's drawn, so a drive
  moves continuously rather than hopping; the camera follows each frame
  (`moveCamera`). Other markers keep the short ease-out glide.
- Straight-line gliding between 10 s updates can cut a corner at speed; the
  history track still shows the real path.

## 2026-11 — Live only while watched (v0.821.1)

- Pings repeat at most every 90 s per person (was 5 min) with a 60 s TTL,
  and app 0.597 stays live 3 minutes per ping (was 10): an open, visible map
  keeps phones live; closing it lets them rest within 3 minutes.
- `wakeSharers` skips anyone whose newest app point is in a zone not tracked
  inside and under 35 minutes old (the 30-minute check-in keeps that
  fresh): their place is known and their phone reports leaving by itself.

## 2026-11 — Live while Family map is open (v0.821)

- `loadLive` (every view and poll of the live map, web and app) fires
  `pingLive` for people with an app point in the last day: an FCM data
  message `{k: "live"}`, HIGH priority, 300 s TTL, at most once per person
  per 5 minutes (in memory). App 0.596 goes live for 10 minutes per ping, so
  an open map keeps phones current and a closed one lets them rest again.
  The ping never holds up the map.

## 2026-11 — Zones the phone rests in (v0.820)

- `PlacesZone.trackInside` (default off), set in Admin → Family map → Zones.
  App 0.595 fetches `GET /api/v1/places/app-zones` and turns its GPS off in
  any zone that isn't tracked inside (Home, a gym), waking when it leaves;
  in a tracked zone (a campus) it records walking paths as anywhere else.
- The server's zone placement (`zoneFor`) is unchanged; the flag only steers
  how hard the phone looks.

## 2026-11 — Map on Admin → Family map (v0.819.1)

- The Zones map drew grey: the wider Content-Security-Policy Google Maps
  needs was only given to `/places` paths. `isMapPath` now includes
  `/admin/places` (only that page, not the rest of Admin).
- The zone editor puts a tall map on the left and the settings on the right
  on wide screens (stacked on a phone); `PlaceMap` takes a height and a
  starting zoom.

## 2026-11 — Location from the Kairos app; zones kept in Kairos (v0.819)

- Home Assistant's location feed is throttled on GrapheneOS phones unless HA
  holds the digital-assistant role, which Android drops at boot on some
  phones. App 0.594 sends location itself (Share my location) to
  `POST /api/v1/places/app-points`, stored with source "app".
- Zones now live in Kairos: `PlacesZone` gains lat, lng, radiusM and wifi,
  set in Admin → Family map → Zones. Kairos places app points with
  `zoneFor`: on a zone's Wi-Fi, or inside its circle on a fix sharper than
  150 m; once in, it stays until past the size plus 40 m (or the fix's
  accuracy, up to 100 m), so the edge doesn't flicker. HA's zones were
  imported once by hand (not in the repo); a household without HA adds its
  own. A zone's name is fixed once saved — past points and arrive/leave
  choices use it.
- `PlacesPerson.entityId` is nullable: "On Family map" no longer needs an HA
  entity.
- Both feeds can run for one person while a phone is tested. App points win:
  `preferPhone` drops HA points within 5 minutes of an app point, the live
  map uses only app points once one came in the last 15 minutes, and HA's
  ingest skips arrive/leave and safety checks for that person, so the two
  never disagree.
- Each app point carries `steps` and `activity` (the phone's own read from
  its step detector and GPS speed). History: a trip mostly walking/running is
  on foot whatever its speed; mostly driving is a drive. A cluster 60%+ on
  foot with sharp (outdoor) fixes is a walk, not a stop. Riding (no steps,
  bike speeds) is left to speed. The live card's icon follows it, and
  "still" settles the person.

## 2026-11 — Moves inside a stop (v0.818.4)

- A stop is one marker, so a morning spread across a church campus showed
  as "Church, 9:05–12:10" with nothing of the walking between buildings,
  though phones reporting every minute had it. `loadDay` now gives a stop a
  `trail` — its sharp points (50 m or better), at most 400 — when there are
  five or more and they reach 40 m from it. Not at Home, not for added
  stops. Selecting a stop that has one draws it faint (dotted, the person's
  colour) and zooms to it, the day's trips faded; the row says "Tap to see
  moves here". Phones that reported every 15 minutes have nothing to show.

## 2026-11 — Only Home stacks people at its centre (v0.818.3)

- Settled in a Home Assistant zone, the live map drew a person at the zone's
  centre, so a family spread across a church campus showed as one stack.
  Now only Home does that (the family at home is together, and GPS wobble
  there isn't news). In any other zone each person is drawn at their
  phone's position, still labelled with the zone ("Church"); markers that
  really overlap still group at the current zoom and fan out on a tap.
  History stops are unchanged (a stop in a zone stays at its centre).

## 2026-11 — Book goals: red only when a goal date is missed (v0.818.1, app 0.592.2)

- Seen: page 342, goal page 367 by Nov 30, 9 pages a day to make it — and a
  red bar with "23 pages behind pace". Steady-reading pace said you should be
  nearly done three days early, so a reachable goal looked like a failing
  one. Being behind that line isn't being behind.
- Now red, and the note, only once a goal's date has passed short of it
  ("54 pages behind the Sep 30 goal"). Inside a goal, falling behind shows
  as a bigger pages-a-day number. The bar is the way to the goal's page
  (342 of 367 = 93%), no tick, and "On pace today" is gone. v0.818.2: the
  home tile shows that % (not pages a day); once a goal is missed, "54 left"
  in red — the pages to the goal in play. Pages a day stays on the Reading
  page. `onPace`,
  `ahead` and `tickPct` stay in the API for 0.591 apps.

## 2026-11 — Start or Stop pressed late on a tracked walk (v0.818.0, app 0.592.0)

- Seen: left home at 11:21, remembered to press Start at 11:24; the walk on
  the map began up the road. Home Assistant reported every minute, so it
  had the missing part.
- `trackFix` (pure, tested) against Home Assistant's own stops, before a
  workout trims them, and its points:
  - started earlier — a stop ended 1–30 min before Start and the way from it
    to the walk's first point is 40 m+: begin the walk when the stop ended,
    with those points on its route;
  - ended earlier — a stop began 1–30 min before Stop and the route after it
    stays within 120 m: end the walk there, dropping the rest.
  Added stops don't count.
- Asked twice: on Save in the app (`GET /workouts/track/fix`, trackId now
  in the save response), and as a link on the walk in Family map History
  ("Started at 11:21? Add 3 min" / "Back at 12:20? End it there"). Yes
  (`applyTrackFix`) changes the walk itself: start/end, moving time,
  distance, route, the session's minutes and the cardio log's time and
  distance. The walker or a parent; once taken, the offer is gone (the
  stop now meets the walk).

## 2026-11 — Book goals as pages a day (v0.817.0, app 0.591.0)

- The % was progress through the goal in play's stretch; once a goal's date
  passed it went negative and showed red without the minus, so a bar *grew*
  as you fell further behind ("68%" = 68% of the next stretch short of its
  start). It never said pages, ignored time inside a goal, and didn't add
  the catch-up to the next goal.
- `bookPace` (src/lib/reading-pace.ts, tested): pages a day = pages left
  to the goal in play (catch-up included) ÷ days left, today counted. On
  pace = steady reading from where the first unmet goal began (its start
  page, from the day its stretch began) to the goal in play. Behind = short
  of a missed goal ("68 pages behind the Nov 30 goal"), else below on pace.
  The bar is pages read across that stretch, so it only grows; a tick marks
  on pace. Once caught up, the stretch is just the goal in play.
- Home tile: pages a day where the % was, red with the gap when behind.
  Reading page: each book with goals leads with the number, a note (behind,
  or ahead by 5+), and Now / Goal / Pages left / On pace today. v0.817.1:
  the home tile dropped its red "N pages behind" line — two long lines made
  it taller than its neighbour; red pages a day says behind, the Reading
  page says by how much. `pct` and
  `behind` stay in the dashboard for older apps; `pace` is added there and
  to each book.

## 2026-11 — Adding readings at a pace (v0.816.0, app 0.590.0)

- Add readings put one reading per day; two chapters on one day took a
  long-press nobody found. It's now What → Pace → Where:
  - What: a "Whole book" button on each book (tap the name for chapters),
    or typed passages. The pick shows chapters and verses.
  - Pace: "Chapters a day" (a count on chosen weekdays, or "Different on
    some days" — a count per weekday, – to skip) or "Finish by" a date on
    chosen weekdays. Reading days start as the plan's own (`planWeekdays`)
    and can be changed. "Even out by verses" is an option on either; it
    starts on for a finish date and off for a count.
  - Where: Alongside (extras on those dates) or Insert (the readings take
    their dates as plan readings; the plan's readings from the start date
    follow after the last, on the plan's weekdays, in order).
- The days come from `buildPlan`, the same builder a whole plan uses
  (verse balancing never splits a chapter, so Psalm 119 stays one day);
  `addPaced` places them. The web previews with the same functions; the app
  previews through `/reading/plan/add` (`passages` + `pace` + `byVerses`,
  `preview: true`), which also returns the plan's weekdays and the pick's
  size. The old one-reading-a-day request still works for older apps.

## 2026-11 — Recent lists rotation days by the rotation (v0.815.4, v0.815.5)

- A rotation's session is named "Arms · Dumbbell pump". In Recent, with the
  program in front and several sessions joined, those days read alike.
  `groupHistory` now lists one as "Arms rotation" (Core, Isometric, Circuit,
  Carry the same) and puts the workout first in the line under it
  (`asRotation`). v0.815.5: that line is just the workout's name, not its
  movements after it. The stored session names are unchanged; the web and the
  app both take Recent from the server, so the app needs nothing.

## 2026-11 — Rotation days ahead show the workout due then (v0.815.3, app 0.589.0)

- Seen: "Arms has been Dumbbell pump for three weeks; Core has been Hanging
  core every Wednesday." The logs showed both rotating in order every week
  (EZ bar classic → Dumbbell pump; Core strength → Rotation and power →
  Bodyweight core → Hanging core). What didn't move was the preview: a
  rotation entry holds the workout in place now (`syncCoreDays` steps it a
  week after the log), so every day ahead showed that one again.
- `projectedRotation` works out the workout due on a day ahead, counting on
  each being done in turn: a step a week from the day the one in place was
  logged, or from its next weekday when it isn't done yet
  (`rotationStepsAhead`, tested). The month's test shows on the first such
  day of a month it isn't done in. `loadTodayPlannedWorkouts` uses it for
  days ahead (as `asLoggedRotation` does for days past), and
  `plannedSlotFor` falls back to it so a projected movement's preview has
  its planned sets.
- Your plan names the entry "<Kind> rotation" and its link "Up now: <workout>
  · 2 of 7", so it reads as a rotation rather than one fixed workout.

## 2026-11 — A slow walk isn't a stop when the phone says it was moving (v0.815.2)

- Seen: a dog walk, 8 minutes inside the 120 m stop radius, came out as a
  stop at a neighbour's address. Home Assistant's points over those minutes
  read 1 m/s on 11 of 19 reports, at 4–11 m accuracy; at home before and
  after they read 0 on all but one sharp report. `planDay` now skips the
  5-minute stop rule for a cluster when at least 40% of its outdoor-sharp
  reports (accuracy 20 m or better, at least four) read 0.95 m/s or more
  (`walkingSlowly`). Not in a zone or at a known place, where standing
  about is a stop anyway. Indoor fixes are fuzzier than 20 m, so wandering
  a big store still counts as a stop.

## 2026-11 — A tracked walk wins over Home Assistant's stops (v0.815.1, app 0.588.0)

- Seen: a slow walk with the dog, tracked from Workouts. Home Assistant's
  points stayed within 120 m long enough that "home" ran 13 minutes into the
  walk and a neighbour's address showed as an 8-minute stop. A tracked
  workout already replaced the trips in its time; now `withWorkouts` also
  trims any stop it overlaps to the time outside it, splits one it sits
  inside, and drops one that was all inside. Stops the family added stay.
- Each trip in the timeline shows its start and end under the line, in the
  stops' style.
- App: a planned workout on a day still to come (Arms, Core, …) opens
  read-only like a single movement's preview (v0.527): planned sets and
  weights, "Preview · <day>" under the title, no Skip/Timer/Log bar, no Add
  set or how-did-it-feel, and Back saves nothing.

## 2026-11 — The Timer button sets up on the timer's face (v0.815.0, app 0.587.0)

- The Timer page was a form in a sheet, with its own look. It's now the
  shared timer face idle (`TimerFace`, new `top` slot above the clock): the
  six types as a 3×2 grid of icon tiles, the total on the clock with the
  rounds under it, the length steppers in a panel below, and Start along
  the bottom. Back, Sound and ⚙ are the timer's own, so a change of look
  shows here too. The explanatory lines are gone.
- Start opens the running timer already going (`autoStart` on
  `ConditioningTimer`), so there's one Start, not two. Back from it returns
  to the setup.
- The warm-up timer shows Get ready above Rest between steps before Start
  (`SecondChips`). It's the same setting as ⚙ Get ready; either place
  changes both.

## 2026-11 — Home's right column ends with the cards (v0.814.1)

- The family goal and schedule column was the window's height (sticky), so it
  ran past the person cards. It's now as tall as the cards' rows: the column's
  content sits absolutely inside the grid cell, so it never makes the row
  taller, and the schedule scrolls inside. At least 24rem when there's only
  one row of cards. Phones are unchanged.

## 2026-11 — The Cardio page's activity picker (v0.814.0, app 0.586.0)

- Activities show as icon-over-name segments, ordered by the last time each
  was done. Up to five done in the chart's twelve weeks are all buttons; past
  that, or with any not done in those weeks, four buttons and More. More
  opens a menu over the page (it never pushes the page down) with "Last 12
  weeks" and "Older". With More picked, its button shows the activity.
- An activity stays on the page forever (its history keeps it); only where
  it sits changes. Ordering is client-side from each activity's `last.date`
  and the first week's start: no API change.
- Menus that pick from a list open over the page rather than expanding in
  place, from here on.

## 2026-11 — A stop at a zone without the zone (v0.813.2)

- Five stops at home on Nov 23 were unnamed spots 2–14 m from the house:
  their points carried no zone (Home Assistant hadn't reported Home yet, or
  only for part of the stop). A stop with no zone whose middle is within
  50 m (`ZONE_NEAR_M`) of a zone's learned centre now counts as that zone
  (`zoneNear` in `zones.ts`, used by `loadDay`), for History and visits
  alike. A stop added by hand keeps what it was given.

## 2026-11 — Family WOD always a button; no Something else (v0.813.1, app 0.585.2)

- The day's Family WOD tile shows every day (Today under it when the day has
  one) and opens the Family WOD page, where a parent sets one and anyone can
  suggest one: what Log another's Family WOD used to do.
- Something else is gone from Log another: it opened the log form with every
  category, all of which Strength, Cardio, Sport, Conditioning and Routines
  already reach.

## 2026-11 — One timer, the workout day's buttons, tracked workouts by name (v0.813.0, app 0.585.0)

- Every timer (Conditioning, warm-ups and routines, the each-side timer, the
  free Timer, the Family WOD) uses one face (`TimerFace` in
  `src/app/exercise/timer-kit.tsx`, the app's `TimerKit.kt`), one set of
  sounds and one ⚙ settings sheet. Looks: Ring and Full color, chosen
  separately for your workouts and the Family WOD (Full color by default).
  Under either: a bar of rounds or steps and the now/next list.
- The fixes that came with it: one Sound switch and one Get ready (was 10 s
  on Conditioning, 5 s on warm-ups, none on each-side); a get-ready and
  3-2-1 before each side; vibration only at changes; the same end tone; the
  screen kept awake on all of them (each-side wasn't on the web); one Start
  side and one Pause between sides (warm-ups now use it when a step switches
  sides). Into work is a high tone and into rest a low one everywhere.
- Settings live on the device: `kairos.timer2.*` (web, read from the old keys
  once) and `kairos_timer` `t_*` keys (app).
- The workout day: Train (Start a… on the phone, the day's Family WOD, Log
  another) and Tools (Timer, Routines, Calculator), the Workouts page's
  buttons. Log another is a page of five choices (Strength, Cardio, Sport,
  Conditioning, Something else); Start a… and Family WOD left it, and
  Mobility, Stretching and Isometrics moved to Routines (a warm-up starts now,
  the others are added to today). Setting a Family WOD from the day is gone:
  the Family WOD page does that. `additional-picker.tsx` is deleted.
- A tracked walk, run, ruck or hike is named by what it was and how far
  (`trackedItems` in `tracked-count.ts`): "Walk · 2.1 mi" on the home tile,
  a done card in the cardio color with distance and minutes in the day's
  workouts (`tracked` on the day API), and its own entry in Recent
  (`own` in `groupHistory`). It's left out of Additional.
- History map: tracked and slow walks draw their dashes 2.5 px to the right
  of the way they went (`KEEP_RIGHT`), so going out and back shows two lines.
  The legs list uses the activity's icon.
- All places: for those who confirm everyone's places, each unconfirmed spot
  lists who stopped there (`who`).

## 2026-11 — Menu swipe off the map (v0.812.2, app 0.584.0)

- `useMapEdge` reports the topmost map's band (`mapBand(top, bottom)`; a
  picker over the day's map wins) and clears it when the map goes; `useNoMap`
  says a page has none. The app opens the menu on a rightward swipe off the
  band, so History and All places swipe anywhere. Old apps get `mapBottom`.

## 2026-11 — Place centre and type list (v0.812.1)

- The pin stays in the middle of the place map and moving the map moves the
  place; confirm and update take `lat`/`lng` (up to 400 m from where it was).
  The zoom holds at 18 and only backs out when the circle wouldn't fit, so a
  bigger type looks bigger.
- Place type is a row that opens its own list page (feet right-aligned).
  Feet are a radius: "Feet from the pin to the edge of the circle."
- An unconfirmed spot starts as Shop or restaurant (200 ft). Before, the
  preview showed the 50 m spot match but confirming saved the old 120 m.
- Home is "Home or small shop" (130 ft): a shop in a strip center needs the
  same small circle.
- The overnight snapshot never asks Google, so a spot made before anyone
  opened that day in History stayed unnamed. An unnamed spot now takes the
  newest cached Google answer within 50 m when it's listed or visited again.

## 2026-11 — History filter, place types, who confirms (v0.812.0)

- One Filter button on History (who; Today, 7 days, 30 days, 1 year, All or
  two days picked on a calendar). Active filters show as chips with ✕. The
  dates apply to All places too: places with no visits in them drop out.
- A place's size comes from its type (`PLACE_TYPES`, feet shown, metres
  stored): Home 130 ft up to Stadium, mall or campus 1300 ft. Stored in
  `PlaceName.kind`; the old "business" still reads as Business and keeps its
  size. No migration.
- The place sheet draws the place's circle on a close-up map and redraws it as
  the type changes. An unnamed spot's street comes from the browser's Google
  geocoder; nothing is stored.
- Confirming a spot: parents, anyone listed in the `places.confirmAll` setting
  (Admin → Family map → People), or someone who stopped there. A setting, not a
  `PlacesPerson` column, because saving People recreates those rows. Others see
  only their own spots in All places.

## 2026-11 — Watch how on warm-ups; History (v0.811.0, app 0.583.0)

- Warm-up steps always show the ⓘ, and its dialog has Watch how (the same
  video search as movements), with or without a written cue. The app reuses
  `MovementInfoDialog`.
- The Family map's search page is titled History (its map button too).

## 2026-11 — Skipped sport stays on the list (v0.810.0, app 0.582.0)

- `workoutBlocksFor` returns skipped sports in `items` (`skipped: true`), not
  in done/total, and stays non-null while two or more are listed, so the tile
  keeps its list (it fell back to the old extras line with "7:15 PM"). The web
  tile shows the list ahead of "Complete for today!"; "N of M" needs two
  counted.
- Moving sets to another movement by hand: set `swappedFromId` to the planned
  movement, or that day's plan reads unlogged and turns overdue.

## 2026-11 — Farmer hold timed; In progress (v0.809.0, app 0.581.0)

- `isCarry` matched "farmer" in any name, so Farmer hold got a yards unit on
  its target. A name with "hold" isn't a carry.
- `WorkoutTile`: a started workout shows its name and italic "In progress"
  (with several, in place of its details) instead of the remaining parts; a
  finished one is green.

## 2026-11 — Didn't go; chip matches the tile (v0.808.0, app 0.580.0)

- `workoutBlocksFor` leaves out sports answered "didn't go" (they used to
  count as done), so the tile, `workoutBlocks` and `workoutCard` drop them.
- `workoutBar` (day-card.ts) swaps today's part of the Workout bar for the
  blocks' done / total, keeping overdue workout days; used by the dashboard
  API (app chips and ring) and the web greeting card. The chip said 0/1 (the
  plan's task) while the tile said 0 of 2 (plan + practice).
- The day page's "N workouts" leaves out a didn't-go event; it stays listed
  so the answer can be changed.

## 2026-11 — Clearer goal votes (v0.807.0)

- On /coop each idea's people: a vote is the avatar in full colour, the chip
  outlined and tinted in the person's colour with a check; no vote is a grey,
  faded avatar and muted name.

## 2026-11 — Smaller workout details (v0.806.0, app 0.579.0)

- The detail under a workout on the tile is 11px (12px at `lg`) on the web
  and 10sp in the app.

## 2026-11 — Workout details under their workout (v0.805.0, app 0.578.0)

- `workoutBlocksFor` marks plan items (`plan: true`); `workoutCard` puts the
  kinds line on the first of them as `detail`, so "Core · Cardio · Isometric"
  sits under Hanging core, not after the sport. `kinds` stays for old apps.
- Bullets are 4px (web, faint) / 3dp (app); the detail lines up with the name.

## 2026-11 — Vote badge, + placement, Back (v0.804.0)

- `FamilyGoalTile`'s badge is always "Vote" until a goal wins.
- `AddTaskFab` moved to `bottom-2 right-[4.5rem]`, left of the admin lock
  (`bottom-4 right-4`), centres level.
- `AreaHeader`'s button reads Back: Home means the shared screen.

## 2026-11 — Home right column, + button, Get ahead pop-up (v0.803.0, app 0.577.0)

- `/person/[id]`: the right column is the character (`Companion size="lg"`),
  `FamilyGoalTile`, and on a personal device `ScheduleCard` (its ‹ › move the
  schedule with `?day=`). Tiles grow at `lg` (min height, padding, text).
- `AddTaskFab` + `Popup` (fixed size, body scrolls, footer stays): who, due
  date, repeat (every N days/weeks/months/years, weekdays, ends never/on/
  after) and a reminder time, through the new `addTaskFull` action that uses
  `addTaskCore` / `createRecurringTask` like the device endpoint. On the home,
  the shared home and the Tasks page; the inline Add task form left those.
- School's Get ahead is `SchoolGetAheadButton` in the header: every subject's
  next lesson with its own Add to today, in the fixed-size pop-up.
- `/reading?person=` shows one person; the Reading tile links there.
- Workout tile lines: small bullets, green once done.

## 2026-11 — Goal tile and schedule card (v0.802.0)

- `FamilyGoalTile` is a single link to /coop. Its ring and line use this
  month's `childrenMeeting / childrenTotal` even before a goal is chosen
  (it showed nothing then), or the carried goal's own month. A Vote badge
  (Pick for a parent) shows until a goal wins; no buttons inside the tile.
- `ScheduleCard` replaces the dashboard's `DaySchedule`: name and date in the
  card's header with small ‹ › arrows (the name goes back to today on another
  day), no Today or Full calendar buttons; the header stays, the list scrolls.
  The fixed top-right date is hidden on `/`, where it sat over the goal tile.
- The "N overdue" line above the cards is gone so the cards align with the
  goal tile.

## 2026-11 — Shared home: uniform cards, goal over the schedule (v0.801.0)

- `PersonCard` is a fixed `h-[21rem]`; the categories and prompts scroll
  inside it. The middle is its own link (the stretched link can't receive a
  scroll), the prompts stay clickable above it.
- `/` is two columns at `lg`: cards (three across at `xl`) and a sticky
  right column, `FamilyGoalTile` (gold outline, glow, a ring around the trophy
  that fills with the children finished) over `DaySchedule fill`, whose list
  scrolls on its own. The full-width banner stays on the person page.

## 2026-11 — Area pages instead of pop-ups (v0.800.0, app 0.575.0)

- `/person/[id]/{school,chores,bible,tasks,workouts}`: real pages, so the side
  menu stays. `AreaPage` lays them out: Late on the left (oldest first, red
  edge, scrolling inside its card), Today, Progress and Extra on the right;
  one column on a phone with Today first; no late column when nothing is late.
  Workouts is the same `DayLog` day page as before, as a page.
- Rows come from `lib/queries/person-rows.ts` (`personRows`, `splitRows`), now
  shared with the home page. Home tiles link to these pages; `SchoolCard`,
  `ChoresCard` and `WorkoutLauncher` pop-ups are gone (`SchoolTile`,
  `ChoresTile`, `WorkoutTile`; `SchoolProgressList` for the page). Deleted:
  `src/app/person/[id]/workout-launcher.tsx`.
- The home page no longer loads the whole workouts board: it syncs core days
  and reads the person's swaps itself.
- Bible and Tasks tiles: lines check off; the tile's name opens the page
  (a whole-tile tap can't sit around a link).

## 2026-11 — Web home as tiles (v0.799.0)

- `/person/[id]` (the home on a personal device, and a person's page on the
  shared screen) now matches the app's home: `GreetingCard` (date, greeting
  by household time, a chip per area, the ring; the web keeps the avatar to
  the profile and level/streak as chips), a tile grid (`HomeTile`), the family
  goal, then the companion on shared screens. Schedule and Add a task sit in
  a right column at `lg`. The category bars, header row and long lists are
  gone; the admin button there too (the layout's lock covers it).
- Tiles: Bible and Tasks are `ListTile` (one item and the tile checks it off;
  several and each line does), Chores and School are their existing cards
  with a tile in place of the summary row (the pop-up is unchanged), Workouts
  is `WorkoutLauncher asTile` using the same `workoutCard` as the app
  (`src/lib/workouts/day-card.ts`, now shared with the dashboard API), and
  Reading links to /reading.
- `FamilyGoalBanner` restyled to the app's card (trophy, gold outline with a
  soft inner glow, a gold Pick/Vote pill); the shared dashboard gets it too.
- The pop-ups' own layout (late on the left, today on the right) is mocked
  up separately and waits for a yes.

## 2026-11 — Dashboard workoutCard (v0.798.0, app 0.574.0)

- `workoutBlocksFor` also returns `items` (each workout: a program block,
  the planned workout with `name: null`, each sport event by its kind name,
  each tracked walk/run), with done states. The dashboard API turns that into
  `workoutCard { items[{name, done}], kinds[] }`: the planned workout is named
  from the day's title after the first " · " ("Core · Hanging core" →
  "Hanging core"), and kinds are the part before " · " of the title and each
  extra ("Isometric · Rack pulls and holds" → "Isometric"). Event times are
  left out; they're in Today's schedule. `workoutBlocks` is unchanged.

## 2026-11 — All places first (v0.797.1)

- On the Places page the All places tile (where spots get confirmed) moved
  above the search box; the "finished days are added overnight" line is gone.

## 2026-11 — Admin tabs; one map-settings button (v0.797.0)

- `components/admin-tabs.tsx`: `AdminTabs` + `pickTab`. The tab is `?tab=`
  (the first tab has no param), read on the server, so only that tab's
  sections render and Back, the lock and a refresh return to it. Used on
  Workouts (Exercises / Workouts / Equipment / People), Chores (Assign /
  Assigned / Master list / Effort), Family map (Status / People / Places /
  Setup) and Bible reading (Plans / Progress / New plan). Shorter admin
  pages stay one page. Sub-pages go back to their tab.
- Exercise pool: one type at a time (chips with counts), muscle groups
  folded with the lb/kg toggle on the row, a search box that searches every
  type, and the add form behind "+ Add".
- Family map: full screen, everyone, traffic and map style moved into one
  layers button that rolls a pill down (like Tracks rolls out); a tap on the
  map folds it. Search stays its own button. Web only; the app shows it.
- Visits: `snapshotTick` catches per day. A failed day is skipped until the
  server restarts (it used to fail the whole run, so the same day was
  retried every 5 minutes and nothing after it was written); the newest
  error shows in Admin → Family map → Status. Note the timer's first run is
  5 minutes after start, so Places is empty right after a fresh deploy.
- `ISO_LIBRARY` gains "Knees, hamstrings and shoulders" from the v0.796
  holds; doses taken from published guidance (see the code comment).
  `switchesSides` now includes knee to wall and arm lift-off holds.
- Removed the duplicate lock button in the Family map admin header and the
  duplicate "Workouts" back link on a person's workouts page.

## 2026-11 — Fingers-only maps; admin navigation tidy (v0.796.0)

- All three Google maps set `zoomControl: false` and `cameraControl: false`
  (the arrow pad). Pinch and drag only; a mouse wheel still zooms on the web.
- `src/lib/admin-sections.ts` is the one table, both ways: `ADMIN_FOR_PAGE`
  (the lock on each main page) and `pageForAdmin` ("Close admin" and "Lock
  admin" used two copies of the same list, missing tasks, school, hockey and
  places). Added: /games, /hockey, /places, /coop → chores; /characters,
  /summary, /scoring → Scoring & rewards (/admin/season).
- Admin hub: Game time added (/admin/games had no tile and was unreachable
  from the menu); Characters removed (it linked out to the main page);
  About gets an info icon instead of the lock; stale blurbs fixed.
- `AdminBack` takes a `parent`: pages inside a section go back to it (Settings
  → Device/Appearance/Email/Scoring; Calendar → Addresses/Event names; School,
  Bible, Workouts, Money sub-pages), with "Admin Menu" beside it.
- Library: four isometric holds added (hamstring press, arm lift-off, knee to
  wall, reverse Nordic); Copenhagen is already there as "Copenhagen plank".
  They reach the pool from Admin → Workouts → Movement library. The Isometric
  day's own rotation (`ISO_LIBRARY`) is unchanged.

## 2026-11 — Places page: visits kept for good (v0.795.0, app 0.573.0)

- Plan: project doc `claude/places-visits-plan.md`. Confirmed places stay in
  `PlaceName` (it already held the family's names, with `kind` added) rather
  than a new Place table, so naming, notify rules and history labels keep
  working unchanged. New: `PlaceSpot` (a spot nobody has confirmed),
  `PlaceVisit` (a person's stop on a day → PlaceName, a zone, or a spot),
  `PlaceSnapshot` (days written). Migration `183_place_visits`.
- Matching (`pickPlace`): the nearest PlaceName (everyone's or this person's)
  whose radius covers the stop; a second one within 25 m of the same distance
  makes it "Which one?" (`altPlaceNameId`). Zones win, as in history labels.
  Otherwise the nearest spot within 50 m, or a new spot.
- Google content: a spot's `label`/`address` come from `PlaceLookup` (≤30 days)
  with `labelAt` = the lookup time; `tidy()` clears them after 30 days and the
  place id stays. A name the family typed on an added stop has `labelAt` null
  and is kept. Confirming makes a PlaceName (the family's choice, kept).
  No OpenStreetMap for now.
- Snapshots: the 5-minute timer writes up to 6 unwritten finished days per run,
  oldest first per person, from that person's first point; so all history
  fills in. `loadDay(…, { names: false, snap: false })` — no Google calls at
  all. A day correction (`removeStop`/`undoStopEdit`/`addStop`) rewrites that
  day; naming a place (`saveFamilyName`, `confirmSpot`, `updatePlace` size)
  re-matches visits around it (`rematchAround`). Visits moved by hand
  (`pinned`) are left alone. Today isn't written until it's over.
- The Places page (`/places/search`, `/places/embed/search`) reads and writes
  through the API on the web too (`requirePlacesViewer` takes the parent's
  web session), one code path for both. Confirming follows naming (anyone);
  "Which one?", moving a visit and editing a place are parents only.
  Confirm and "Not right?" reuse `PlaceFix` (new props: title, kind/size,
  everyone-only, no "Just add the stop").
- Search button: first in the map's right-hand column (hidden in full screen).
  One map-style button cycles map → satellite → terrain on both maps.
  History opens with `?stop=<arrival ISO>` selected (within 15 min).
- Admin → Family map → Status adds "N visits at M places · size".

## 2026-11 — History focus, fixed strip, stop actions (v0.794.0)

- Maps in the app (`/places/embed`) use `gestureHandling: "greedy"`: the page
  there doesn't scroll (0.793), so one finger can only mean the map. On the web
  a phone still needs two fingers, since the page scrolls.
- Tapping a stop selects it and frames the trip that leaves it — every leg up
  to the next stop, plus both stops (an out-and-back with no stop is one leg,
  shown whole). The day's other trips fade to 22% (`fadeLine`, which keeps
  each line's drawn opacity in a WeakMap); lines map to items in draw order
  (every non-stop item with ≥2 path points). Tapping the same stop, or its pin,
  again clears it and refits the day. The last stop has nothing leaving it, so
  it pans to the stop. `fitPoints` holds the 400 m / zoom-17 rule for both.
- The facts strip uses tabular numbers and the day picker a fixed 8.75rem with
  the label truncated, so the row doesn't move between days.
- Edit and remove are icon buttons on the right of a selected stop. Remove
  opens a confirm ("This deletes the stop but keeps the route"). It was
  already route-safe: a removal is a `PlacesStopEdit` overlay; `applyEdits`
  joins the legs on either side into one route through the spot and no
  location points are deleted.

## 2026-11 — History top, locked maps, rtask guard (v0.793.0, app 0.572.0)

- History (chosen from "Kairos: History page top", round 2, #2): back, avatar
  and name in a chip on the map's top-left; under the map one row with a strip
  of miles · top mph · stops (rectangular, rounded 10px) and the day picker.
  Driving minutes left the top. In the app (`/places/embed`) `main` is
  `h-[100dvh]` and only the timeline scrolls; on the web the map and row stick.
- The Family map in the app does the same: map `h-[52dvh]`, the people list
  scrolls under it.
- `useMapEdge` (embed-context) reports the map's bottom (CSS px) to the app's
  `KairosPlaces.mapBottom` bridge on mount/resize, so the app opens its menu
  on a rightward swipe below the map. On the web there is no bridge.
- History zoom: bounds under 400 m centre at zoom 15 (fitBounds on a
  near-point went to max zoom, and a following setZoom was overridden);
  otherwise fitBounds, capped at 17 on the first idle.
- Migration `182_generated_once_rtask` dedupes `rtask:` rows and widens
  `Task_generated_once` to them. `editTask` turns the unique violation
  (moving a generated task onto a day that has it) into "That day already has
  this task."

## 2026-11 — Generated tasks once per day; area colors (v0.792.0, app 0.571.0)

- Bible and workout tasks are generated on page loads and API calls, each
  run reading what exists and creating what's missing. Two runs at the same
  moment both created the day's rows (pairs 10 ms apart at 00:02 on 11-12 and
  11-23, for every person). Migration `181_generated_once` deletes the extra
  copies (keeps a done one, then the oldest) and adds a partial unique index
  `Task_generated_once` on (userId, generatedFrom, dueDate) for `plan:%` and
  `workout:%` rows. The generators already use
  `createMany({ skipDuplicates: true })`, which becomes `ON CONFLICT DO
  NOTHING`, so a racing run now skips instead of duplicating. Chores already
  had their own unique key.
- Area colors: no two alike and none the late red. Workouts `#9f1239`,
  Game time `#a21caf` (was nearly School's indigo), Ice time `#1e3a8a` (was
  nearly Reading's cyan), Chores `#ea580c` (was close to Summary's gold).
  Category `WORK` was Bible's violet; now stone `#57534e`.

## 2026-11 — Plates on every bar lift; Log with missed sets (v0.791.0, app 0.569.0)

- `GET /workouts/sets` adds `bar` ("barbell" / "ez" / null) from the pool
  movement's equipment keys (`barOf` in `queries/workout-log.ts`: `ez_bar`
  wins over `barbell`). A WEIGHT movement on a bar shows the plate calculator
  on each set in place of remove, like a program's fixed sets (5/3/1); the
  program's `strict` (no moving weights) is unchanged.
- Removing a set is replaced by leaving it undone: Log with sets not done asks
  "Log with missed sets?" and Log saves only the done sets and finishes the
  movement (the app's Core/multi-movement screen asks the same for the
  workout). A movement with nothing done at all still isn't marked finished.
- Correction to 0.790's note: the 15-minute gaps weren't Home Assistant going
  quiet while driving. Android throttles a background app's location to every
  30 minutes; HA's 15-minute sensor check was the only thing getting a fix.
  Setting HA as each phone's digital assistant app keeps it foreground and
  gives a point a minute (household fix, not code).

## 2026-11 — Quiet drives on Family map (v0.790.0)

- Some phones sent a location only every ~15 minutes, so a 3.9-mile drive
  arrived as two points 32 minutes apart (corrected after 0.790: it wasn't
  driving — Android throttled HA's background location on those phones; see
  0.791): under the 8 mph average a
  drive needs, and "top 0 mph" (the phone's 0 counted as a speed). Now a trip
  with a gap of 5 minutes or more between reports, 1.5 km or longer, averaging
  1.9 m/s (≈ 4.3 mph, past a fast walk) is a drive; the gap includes the wait
  before leaving, so the real pace was higher. Its top speed is unknown unless
  the phone reported one. Two stops 1.5 km or more apart with no reports
  between get a trip from leaving one to reaching the other.
- Still unknown: when they really left. The trip starts at the last report at
  home; a phone set to report more often while moving (the HA Companion's
  high-accuracy or location-update settings) is the real fix.
- The tracks row is one icon that opens the people (an animated width);
  closing it clears every track. Everyone within 400 m opens at zoom 15.
  History's map type is the live map's icons; an empty day centres on the last
  point before it at zoom 13.

## 2026-11 — Summary gold (v0.789.0)

- Summary's side-menu color is gold (#ca8a04, was #b45309, which Bible's
  tracker, holidays and the deadlift color also use). The family goal card
  is outlined in it at about half strength. Book reading's icon uses
  Reading's color. Calendar sub-lines (time, names) are 0.6 rem.

## 2026-11 — Work and backpacking behind the day (v0.788.0)

- Mockup "Kairos: Work in the background". `background` on a grid event: the
  WORK kind, a feed marked work, or the Backpacking type. Those are laid out
  on their own (`assignLanes` on just them, so overlapping shifts get one lane
  each) under the day; everything else is laid out as if they weren't there,
  set in 10 px where it covers one so the edge shows.
- Web: a 16% tint of the event's color, a 3 px edge, title then time · who.
  App: diagonal stripes in the event's color — grey when others are grey, so
  it never reads as a grey event; your own stay in color.
- A work feed's shifts take the subscription's display name as the title;
  the feed's title is `feedTitle`, shown in the details. Hand-made work events
  keep their own names.
- Web events show whose they are after the time; the app shows names on
  others' events only.

## 2026-11 — Trips start on the calendar; the trip tile (v0.787.0)

- Mockup "Kairos: Trips and home tiles". The colored band stays for things
  that should stand out; of "Tile everywhere" only the trip tile is built.
- A trip is deliberate, so it's planned, not started: Start a… (was Go for
  a…) → Backpacking trip opens the calendar's New event on the Backpacking
  type (`backpacking` on the calendar's event types). The app's "Back on"
  screen is gone; `start` stays in the API for older apps.
- The trip tile has no End: the trip ends with its event. Finished on the last
  day turns the phone's GPS off; `{ finish: true }` cuts a longer single trip
  event to end today (a repeating one is left alone). Trip opens the event
  (`eventId`, `title` on today's trip). No Rest day button: "Hiking today?" No
  is the zero day.
- Family WOD's button shows only on a day with one; parents set one from the
  day's + Additional, as before.

## 2026-11 — Workouts in two tabs; the tile's buttons in one row (v0.786.0)

- Mockup "Kairos: Workouts page": Progress | Train tabs (Progress first). Train
  holds the plan card, then the buttons in three groups built like it, under a
  tinted band (`ActionGroup`): Train (Log workout, Go for a… on the phone,
  Family WOD), Find & build (Browse, Routines, HIIT / CrossFit), Tools
  (Calculator, Recent, Pause).
- The plan card's five actions are one row, the icon over the label (option
  B). Its week strip starts on Sunday like the charts (`buildStrip`), and its
  labels are sized like Workout days' so long names wrap instead of truncating.
- Every workout button has the accent outline; Saved plans' rows are on white.
- The app keeps the page's loaded data in a ViewModel, so coming back from a
  button's page lands where you were instead of at the top.

## 2026-11 — Replaced occurrences outside the calendar (v0.785.0)

- Editing or cancelling one occurrence of a repeating event makes a child
  event (`recurrenceId`, `recurrenceDate`). Only the calendar view skipped the
  replaced day; sport attendance prompts, sport days, class check-ins, trip
  days and phone reminders still expanded the series onto it. Now they all
  use `replacedOccurrences` (`calendar/overrides.ts`) and ignore cancelled
  rows; a moved class meeting asks on its new day. Reminders also key the
  skipped day by the event's local day, not the UTC date.

## 2026-11 — Program tile (v0.784.0)

- Mockup "Kairos: program tile", option B: the plan card opens with a header
  band in the accent colour (PROGRAM or PLAN, the name, the week or end date
  on the right), and its actions are white outlined buttons, two to a row
  (`TileHeader`, `TileButtons` in program-card.tsx; the same in the app's
  WorkoutsScreen). Programs beside the first keep their own rows inside.

## 2026-11 — 5/3/1's 7th-week protocol; the lift page line (v0.783.0)

- 5/3/1 (only; Boring But Big keeps its 4-week cycle, 5/3/1 for Beginners
  its 3-week cycles with no deload) runs 3-week cycles. Every other cycle
  ends with a 7th week, as in 5/3/1 Forever: a deload (40/50/60% × 5, as the
  old week 4) or a training-max test (70/80/90% × 5, then 100% × 3+).
- `PersonProgram.seventhWeek` (migration 180): null for a cycle without one,
  "ask" until picked, then "deload" or "test". Continue alternates it (a
  fresh 5/3/1 starts without, so two cycles come before the first 7th week).
  `withSeventh` turns the program into that cycle as it runs (a week longer,
  the 7th week its last), so weeks, labels, targets, the wait for What's next
  and the cycle check all work unchanged on `ActiveProgram.program`.
- The day page asks Deload / TM test when the 7th week is under way and not
  picked (until then it's the deload's sets). It can change until the cycle
  ends. After a test, What's next checks the test's top set: under 3 reps is
  a miss (the max drops 10%), otherwise the usual raise.
- Moving over: a running 5/3/1 keeps its 4-week cycle, its 4th week now the
  7th week ("deload" when it's already under way, "ask" before).
- The lift page shows the program line ("5/3/1 · 7th week · deload · Cycle
  2") and the green raise, without "Today <sets>"; a lift with no program
  line (an extra lift) still shows its sets.

## 2026-11 — US spelling in the UI (v0.782.0)

- Owner: "color", not "colour", in anything people see (labels, What's new).
  Code comments may vary; migration names stay as they are.


## 2026-11 — Web Saved plans on the plan card (v0.781.0)

- As in app 0.557: Saved plans is a "Saved" link on the plan card (and
  "Saved plans" on the invite and No plan cards). The web has no Go for a…
  (it needs the phone's GPS), so its eight buttons are four to a row (two on
  a phone).


## 2026-11 — Elevation for tracked outings (v0.780.0)

- `saveTrackedWorkout` makes one Elevation call per saved walk, run, ruck or
  hike (the route, ≤ 512 points) and keeps gain/loss on `WorkoutTrack` and as
  the session's notes ("↑ … ft ↓ … ft", `elevationNote`). `cardioDay`
  appends that line to the entry's summary, so the web and the app show it
  with no app change. Calls: one per outing, one per backpacking day; Kairos
  stops at 40 a day.


## 2026-11 — Trip GPS, trip summary, zone colours (v0.779.0)

- Backpacking uses the phone's GPS after all (owner): the app's trip points
  go to `POST /api/v1/places/phone-points` and into `LocationPoint` with
  `source: "phone"`, so Family map, History and the trip's miles all use
  them. `preferPhone` drops Home Assistant points within 5 min of a phone
  point. Without the app, the trip still goes by Home Assistant.
- Each logged trip day keeps distance, time and elevation on `BackpackDay`.
  Elevation: one Google Elevation call per day (≤ 512 points of the day's
  hiking, `elevationOf`; usage kind "elevation", 40/day; the Elevation API
  must be on for the lookup key), gain/loss ignoring changes under 3 m; also
  written to the session's notes. When a trip's last day is logged (or
  answered no) a "Backpacking trip done" summary goes out once
  (`summarySent`); `GET workouts/backpacking` adds `lastTrip` (finished in
  the last 14 days).
- Zones: `PlacesZone` (name → HA icon, colour). The HA automation sends
  `zone_icon`; Admin → Family map → Zone colours picks a colour per zone
  (default: Home green, others from a palette by name). Live people carry
  `look` (`color`, `icon` as an MDI SVG path from `@mdi/js`, `zone`); cards
  are tinted with it, coral when in no zone; stale stays amber.


## 2026-11 — Backpacking trips; terrain; a daily map cap (v0.778.0)

- Owner's call: no phone GPS for multi-day trips (he has a backpacking app
  for terrain). A trip is a calendar event of the new Backpacking type
  (`EventType.backpacking`; migration 177 adds the type, or flags an existing
  one named Backpacking). Trip days: every day a single event covers (all-day
  end exclusive), or each occurrence of a repeating one; the owner and the
  event's people (`tripDays`, pure).
- A trip day's hiking = the `move` legs (≥ 100 m) of `planDay` over that
  day's Family map points; drives (to the trailhead) don't count. On History
  those legs are workout lines ("Backpacking") and stops of 2 h+ outside any
  zone are "Camp" (no Google lookup).
- `backpackingTick` (5-min timer): the first time someone on a trip day has
  walked 400 m+, a "Hiking today?" notification (`/exercise` → Workouts,
  where the trip card answers it); `BackpackDay` keeps the answer. Days that
  are over (21 days back) are logged as a "Backpacking" cardio session
  unless the answer was no — answered or not, per the owner. Each logged day
  is a workout of its own (`trackedCount`).
- From the app, "Backpacking trip" only makes the event (today → the chosen
  day) and marks today hiking; `GET/POST /api/v1/workouts/backpacking`.
- Live map: `backpacking` on people on a trip today (a backpack on the card).
- Terrain map type button beside Satellite (same map load).
- Map loads: counted before the map opens (`takeMapLoad`); past 300 a day
  the map isn't opened ("Map paused for today"), the cards still work. Google
  doesn't allow caching its map; panning and zooming aren't extra loads.


## 2026-11 — Tracked walks, runs, rucks and hikes; quiet drives end (v0.777.0)

- `POST /api/v1/workouts/track` saves one outing tracked with the phone's GPS
  (app 0.557): `logCardio` makes the session (walk/run/ruck/hike, distance in
  the household's unit, moving seconds, pack weight for a ruck) and a
  `WorkoutTrack` row keeps the route, times and the phone's `clientId` (a
  resend returns the first save). Removing the cardio entry removes the route
  (cascade).
- It is a workout of its own: `workoutBlocksFor` counts each tracked outing as
  a done block, so a morning run plus the planned workout reads "1 of 2". As
  with any extra, it finishes the day's workout task only when nothing is
  planned (`settleWorkoutTask` fallback).
- Family map History: the tracked route replaces the trips Home Assistant
  recorded in that time (`withWorkouts`), labelled with the activity and drawn
  in thin short dashes (walks HA recorded stay dotted).
- A trailing trip with nothing heard for 10 min (`QUIET_END_MS`) ends in a
  "last seen" stop at its last report (`planDay(..., now)`), so it settles,
  is drawn on roads and its place is named. A phone that stops reporting
  once parked left the drive "under way" (raw straight lines) for good.
- Drives settle 1 min after the stop that ends them (was 3); the day's last
  drive, still under way, is drawn at 40% opacity (`live`).


## 2026-11 — History layout; smarter places (v0.776.0)

- History: totals are one line under the name (no tiles). Wide screens: map
  and timeline fill the window side by side, only the timeline scrolls.
  Phones: the map sticks to the top (42vh) while the page scrolls the
  timeline.
- Quick stops: a cluster of ≥ 2 reports spanning ≥ 1 min, none faster than
  3.5 m/s, counts as a stop when most reports are in one HA zone or its centre
  is inside a saved address (150 m) or a named spot (its radius) —
  `planDay(..., known)`. A drop-off at the rink was being skipped (stops need
  5 min otherwise).
- Naming: Nearby Search asks for 10 results with types; places people park
  beside (EV chargers, ATMs, parking, bus/transit stops, post boxes, …,
  `MINOR_TYPES`) are named only when nothing else is near.
- Live: a person last reported moving more than 10 min ago is shown as last
  seen there (not moving, no mph), "since" that report — a slow or silent
  phone no longer reads "51 mph" forever.

## 2026-11 — Add-stop icon, design B4 (v0.775.0)

- Owner picked B4 from mockups: a small + (10 px) and pin (14 px) on the
  dashed line between stops, the person's colour at half strength (full on
  hover, focus or tap), no border; the page colour sits behind just the icon
  so the dots carry on above and below.

## 2026-11 — One reminder model (v0.774.0, app 0.556.0)

- **An event's reminders are a suggestion to everyone on it** — owner, people
  it's shared with, everyone for a family event — passed through each
  person's switches (my events / family / others'). **Each person can set
  their own on any event** (`SubscribedReminder`, now for every event: their
  minutes; empty = muted); their own always count. `lib/calendar/my-reminders.ts`.
- The bell list (`reminderUserIds`) is no longer read; the bell toggles are
  gone from the web form and "Remind me" from the app form. Migration 175
  writes the old outcome down for existing events with reminders: people on
  an event who weren't belled get a muted row; belled people who aren't on
  it keep the event's minutes as their own. So nothing changes for existing
  events; new events follow the new rule.
- Found and fixed: reminders set on calendar-subscription events were stored
  but never sent to phones (the upcoming feed didn't read them). The feed now
  includes any event the person set their own reminders on.
- The calendar payload's `reminders` is the viewer's; `eventReminders` is the
  event's own (for editing); `myReminders` says they set their own.
- Default reminders per kind live in each person's choices
  (`reminderDefaults`), kept by the app; the web form has no defaults yet.

## 2026-11 — More optional news; add-stop button on the line (v0.773.0, app 0.555.0)

- `notify-news.ts`: money entries logged (PENDING) → parents with
  `approvals` (not the parent who logged it); family workout suggestions →
  parents with `approvals`; a family workout set → its members with
  `familyWorkout` (not the parent who set it); each morning from 8 AM
  household time (the timer, once a day via `notify.choreTurnDay`) → people
  with `choreTurn` get the shared chores where they're furthest behind (the
  home card's "your turn"). All held by quiet hours; all best-effort.
- History: "+ pin" is a pill on the dashed line between stops, in the
  person's colour.

## 2026-11 — Sync pings, three calendar switches, per-stretch roads (v0.772.0, app 0.554.0)

- **Sync ping**: the Prisma extension (alongside the Activity log hook) calls
  `syncSoon()` after any write to Event, EventParticipant, Task,
  SubscribedReminder or RecurringTask; one `{k: "sync"}` FCM message to every
  registered phone 20 s after the burst, normal priority (nothing shown).
- **Calendar choices**: mine / family / others. A reminder still only comes
  when the event's reminders name the person; these decide which of those
  pass. Saved choices from 0.771 take family = others.
- **Assigned**: "<name> gave you a task" (one-off and recurring, from the app
  or the web), for people who turn it on; held by quiet hours.
- **Roads**: Routes answers are checked per stretch (one Routes call's worth
  of reports): a bad stretch is drawn as recorded without losing the rest.
  The check allows for fuzzy fixes (tolerance up to 1.5× the report's
  accuracy, 400 m cap) and up to 15% of reports missing, but none over 600 m.
  Migration 174 clears raw-drawn cached tracks to redo them.

## 2026-11 — Notifications per person; add stop by search or pin (v0.771.0, app 0.553.0)

- **Each person's own choices** (`NotifyPrefs`, JSON, `notify-prefs-shape.ts`
  checks it): set on the phone, kept on the server for the next phone. Admin
  → Family map → Notifications now only points there (plus Send test).
  Until a person's phone saves, admin rules that told them are their
  starting Family map choices; calendar and tasks start from the phone's own
  switches (sent by app 0.553), so nobody gains or loses alerts.
- **Calendar**: "mine" (events the person owns) and "others" (family events
  and events someone else made that name them). The upcoming feed drops what
  they turned off; with no saved choices it behaves as before. This is the
  owner's worry addressed: suggested reminders from others are their own
  switch.
- **Safety alerts** (`places/safety.ts`), parents (ADMIN or PARENT) about
  children (CHILD): speed per child (once per drive; a drive ends after 10
  min not moving), battery below N (again only after +5%), no update for N h
  (background timer; again after a new report). `SafetyAlertState` remembers.
  Not held for quiet hours.
- **Quiet hours**: `PushMessage.deliverAfter`; Family map news is held until
  the quiet window ends (household time), no ping meanwhile; the inbox skips
  held rows; the timer pings when they come due.
- **Background timer** (`src/instrumentation.ts` → `lib/timers.ts`, every 5
  min): the first one in Kairos; no-update checks and held-notification pings.
- **Add a stop**: "+ pin" (accent) between stops opens a page: Search (Text
  Search biased to the trip's middle, radius half the trip + 300 m, 500 m–5 km)
  or Drop a pin (a map with a fixed centre pin, starting at the trip's middle;
  move the map, "Use this spot", then name it). Replaces tap-on-the-History-map.

## 2026-11 — One visit, one stop; smoother raw paths (v0.770.0)

- A stop is reports within 120 m of its first one, so GPS drift inside a big
  store split one visit in two. `mergeNearbyStops` (in `planDay`) joins
  back-to-back stops within 160 m and 12 min of each other, and stop–trip–stop
  when the trip is a slow wander (not a drive, ≤ 12 min, never > 300 m from the
  first stop). History also joins neighbouring stops that end up with the same
  name (≤ 20 min, ≤ 0.5 mi between). Removals still match the visit's start.
- Paths drawn from raw reports (parking lots, off-road, walks) get two passes
  of a light 1-2-1 smoothing for drawing; replay and distances use the raw
  reports.

## 2026-11 — Directions; fixing a day in History (v0.769.0)

- Person card: History (clock) and Directions (arrow) only; no renaming from
  the live map. Directions = `geo:lat,lng?q=lat,lng(Name)` inside the app (the
  WebView hands a tapped non-web link to Android, so whichever maps app the
  person uses opens; no app update needed) and Google Maps directions in a
  new tab on the web. The full-screen bubble's place line is the same link.
- **History is where a day is fixed, by parents** (role ADMIN or kind
  PARENT; children can't hide their own stops). "Not right?" is now **Edit**
  on a stop (the search-and-save page). **Remove** writes a `PlacesStopEdit`
  "remove" matched to the stop's start (±90 s); the trips either side join
  (drive if either was). **Add a stop**: the pin on a trip, tap the map, then
  pick or type what it was (or "Just add the stop"); stored as "add" at the
  time the trip passed nearest the tapped spot, splitting that trip. Removed
  stops list under the timeline with **Put back**. `applyEdits`
  (`day-edits.ts`) is pure and runs over `planDay`; recorded points never
  change.
- App: `/api/v1/places/view/stops` (Places cookie + `x-kairos-embed`, parents
  only). Web: server actions, which check the signed-in parent.

## 2026-11 — "Not right?" is search-and-save (v0.768.0)

- Owner: replacing a wrong business with a bare address wasn't a fix. Now a
  full page: nearby businesses Google already returned, a search box (Places
  API (New) Text Search, location-biased 5 km around the spot, 6 results by
  distance, its own usage kind "search", 40 a day), and "Call it “…”" to save
  what's typed. Saved as `PlaceName` with the picked place's address and
  Google place id; the spot's radius is set from how far the place's pin is
  (100–250 m) instead of a size control nobody could read.
- "Just the address" is gone; migration 171 deletes the nameless spots it
  made (they only hid business names) and adds `PlaceName.address` /
  `googlePlaceId`.
- Works in the app too: `/api/v1/places/view/{choices,search,name}` behind the
  Places cookie plus an `x-kairos-embed: 1` header (another site can't add it
  without a CORS preflight, so the cookie can't be used cross-site).
- Person cards: the card selects; History (clock) and Not right? (pencil)
  are icon buttons on the card, always there.
- Admin → Named places: name, address, who, a Google Maps link, Remove; the
  size selector (in metres) is gone.

## 2026-11 — Family map naming fixes from real data (v0.767.0)

- **A zone beats "just the address".** v0.760 let a nameless family spot win
  over the HA zone; one tap of "Just the address" on a home stop then hid
  "Home" for everyone there (and a stale cached neighbour's address showed instead). A
  nameless spot now only stops business names.
- **Learned zones.** A report with no zone within 60 m of a zone's learned
  centre (`zones.ts`) is named as that zone — older points from before the
  automation sent zones, and phones whose update missed it.
- **Saved addresses by address.** A saved venue's geocoded pin can sit far
  from where people are (a rink's address matched Google's reverse geocode
  exactly, but its pin was beyond 120 m). When Google's street
  address (number + street, suite and spelling normalised —
  `address-match.ts`) equals a saved address's, the saved name is used.
  Saved radius 120 → 150 m.
- **Nearby Search radius** was 30–80 m from the accuracy; with a good fix
  (10 m) that was 30 m, too small to reach any business centre from inside
  a big store, so it fell to a street address. Now 60–150 m (2× accuracy),
  still nearest first. Migration 170 forgets cached address-only answers so
  those spots are asked again.

## 2026-11 — Places → Family map (v0.766.0)

- Owner's choice. Only what people see changes (sidebar, page and Admin
  titles, messages, the app's menu, screen title and notification channel).
  URLs (`/places`, `/places/embed`, `/admin/places`), API paths, models,
  settings keys and code names stay "places", so nothing breaks or migrates.

## 2026-11 — Places map controls (v0.765.0)

- Map controls are one column of round icon buttons inside the map, top
  right (full screen / close, everyone, traffic, satellite), the same in and
  out of full screen and on phone and web; the tracks bar (route glyph, not
  the word) takes the rest of the top edge and scrolls sideways. Google's
  Map/Satellite control is off (it sat under the tracks bar); Satellite is
  our toggle (`hybrid` ↔ `roadmap`).
- The person bubble on the map shows only in full screen, where the cards
  are hidden; otherwise it repeated the card.
- "Not right?" hides "Just the address" when the spot is already shown as an
  address (it changed nothing and looked broken).

## 2026-11 — Fan-out lines straight (v0.764.0)

- The curved fan-out connectors (quadratic, 16 segments, 2.5 px at 70%
  opacity) read as wavy over the base map. Now straight, full colour 3 px on a
  6 px white casing, like Google's own route lines.
- Docs: a sign-in portal in front of Kairos must bypass `/places/embed`,
  `/_next/static` and `/api/avatars` as well as `/api/v1` for the app's
  Places screen (Authelia example in the Places doc, Part 6).

## 2026-11 — Relative redirect for the Places hand-off (v0.763.0)

- Behind a reverse proxy, `req.nextUrl` in a route handler carries the
  container's bind address (`0.0.0.0:3000`), so the hand-off's redirect sent
  the app's WebView off its own origin and the app opened it in the browser.
  `/places/embed/start` now answers 303 with a relative `Location`. Don't
  build absolute redirect URLs from `req.nextUrl` in route handlers.
- Queued for the next app release: an off-origin redirect inside the Places
  WebView is dropped, not handed to the browser.

## 2026-11 — Places in the phone app (v0.762.0, app 0.550.0)

- **The app shows the web pages** (`/places/embed`, `/places/embed/<person>`)
  in a WebView: one map implementation, no Maps SDK in the app.
- **Hand-off, not the device token in the page.** `POST /places/web` (device
  auth) → a random single-use ticket, 60 s, in memory (single server
  process; a restart only means the app asks again). `/places/embed/start`
  swaps it for `fd_places` = `p1.userId.deviceId.expires.hmac` (appSecret),
  12 h, httpOnly, lax. Checked on every request: signature, expiry, device not
  revoked/expired, person active.
- **The cookie is read-only by construction.** Server action ids aren't tied
  to the page that posts them, so proxy.ts lets the Places cookie through
  only for GET/HEAD on embed paths with no `Next-Action` header. The embed
  pages read via `/api/v1/places/view/*` (`requirePlacesViewer`: device
  token, Places cookie or parent session; added to the API auth check's
  guards). "Not right?" is hidden in the app. Without a session an embed page
  answers 401 (not the login page) so the app can renew.
- The root layout renders embed paths with no chrome and no web sign-in
  check; proxy.ts has already decided.
- Pages share `src/app/places/render.tsx`; `EmbedProvider` / `useEmbed`
  switch links and data sources in the client views.

## 2026-11 — Places: Routes for sparse drives, zone centres (v0.761.0)

- **Two ways to put a drive on the roads.** Any gap over 400 m between reports
  → Routes API (`computeRoutes`) through the reports as pass-through
  waypoints, thinned to ≥1 km apart (wider on long drives, ≤4 calls),
  ≤10 intermediates per call and traffic-unaware so each call stays in the
  Essentials tier (10,000 free). Otherwise Roads snapping as before. Snapping
  sparse points was what drew corner-cutting tracks.
- **Every Google answer is checked against the recorded points.** Routes:
  each report within 150 m of the route (or its own accuracy, up to 250 m),
  average under 40 m/s for the time taken, and no more than 2.5× the
  straight-line path + 2 km. Fails → raw points, cached, so off-road drives
  (a Jeep trail) are drawn as recorded. A sparse drive never falls back to
  Roads. Walks never go to Google.
- Kairos stops at 280 route calls a day (owner caps Google at 300). Road
  track cache cleared once (migration 169) so old straight drives redraw.
- **Zone centres.** The median position of reports in each HA zone over 60
  days (≥5 reports with accuracy ≤100 m), recomputed hourly. Someone settled
  in a zone is drawn there, and History stops in a zone are pinned there, so
  people at home stack into one group. Notifications and stored points are
  untouched.

## 2026-11 — Places: Home Assistant zones, tighter address reuse (v0.760.0)

- **HA zones feed Kairos when present** (owner: don't reinvent Home/Work). The
  automation sends the person's state as `zone` ("home" → Home; not_home /
  unknown → none); stored on `LocationPoint.zone`. Order for a place name:
  the family's own `PlaceName` → HA zone → saved address → cached Google →
  Google. A nameless family spot ("just the address") still beats the zone.
- In a zone and slower than 3 m/s, a person counts as there whatever the GPS
  wobble says; "since" runs back through the same zone. History stops take
  the zone most of their reports were in.
- Notification rules can name a zone (`PlacesNotifyRule.zone`): arrive/leave
  follow HA's own zone changes (its boundaries and home-network detection),
  no distance check. Zones offered are those seen in the last 60 days.
  Kairos's own places keep working with no HA.
- **Reuse radius ≠ search area.** A cached Google answer is reused within 30 m
  for a business (was 60 — neighbouring shops) and 25 m for a street address
  (the house across the street was being reused for the whole home). Reverse
  geocoding asks for `street_address|premise` first, then anything.
- **Fan-out** is an arc above the spot (up to 150°, spacing chosen so avatars
  never overlap, radius ≥ 68 px) with curved lines (quadratic, bowed outward)
  meeting at a dot on the real spot, instead of evenly spaced straight spokes.

## 2026-11 — Places: icons, grouped markers, notifications (v0.759.0)

- **Notifications are Kairos's own**, not Home Assistant's (owner's choice:
  Kairos should not depend on HA). Geofences are Kairos places — named places
  (now with a size: 50–500 m) and saved addresses (120 m) — not HA zones.
  `checkPlaces` runs after each ingest on each person's newest point (skipped
  if older than 30 min), only for places some rule mentions. `fenceStep`:
  first fix records silently; arrive inside the radius; leave 50 m beyond it;
  fixes worse than 150 m ignored; 10-minute cooldown per person and place;
  nobody is told about themselves. A person's own named place only applies to
  them.
- **Delivery: content-free Firebase ping → Kairos inbox.** A server can't reach
  a phone directly; every Android push rides a connection the phone keeps open.
  Firebase Cloud Messaging uses the one Play services already holds, so no
  battery cost or always-on notification. Kairos sends only `{k: "inbox"}`;
  the app fetches the text from `/api/v1/push/inbox`. Rejected: ntfy (another
  app on every phone, owner refused), an HA relay (owner refused), Kairos's own
  persistent connection as the main path (battery + always-on notification —
  kept as the fallback idea for phones without Play services).
- **No Firebase config in the APK.** The app starts Firebase at runtime
  (`FirebaseApp.initializeApp(context, FirebaseOptions)`) with values from
  `/api/v1/push/config`, so one APK and one image work for any household; a
  server without Firebase returns null and the app falls back. The service
  account key (FCM HTTP v1, JWT signed with node:crypto, no SDK) stays on the
  server; its project must match the app values. Tokens Google rejects are
  cleared.
- `PushMessage` is a general inbox (kind places / test now) for later app
  notifications; delivered rows go after a week. Until the app release,
  messages queue (Admin shows how many are waiting).
- **Movement as icons**: car with mph, walking person, motion lines with mph
  for the in-between band. Live: `motionOf` — median reported speed over the
  last 3 minutes, else distance over ~2 minutes; drive ≥10 mph, walk <5.
  History legs: drive, or walk/move by average speed.
- **Grouped markers**: people whose markers would overlap at the current zoom
  (46 px, Web-Mercator metres per pixel) merge into one stacked marker with a
  count; tapping fans them out in a circle with lines in each person's colour
  to the real spot; tapping the map or zooming folds them. Fanned-out markers
  are pinned so the 30 s glide doesn't pull them back.
- Selected History stop and selected live card are tinted with the person's
  colour instead of the page background.

## 2026-11 — Places: speed, Follow, tracks, History, place names (v0.758.0)

- **Speed** from Home Assistant is metres per second (confirmed against a
  highway drive: stored 30–33 while position-derived speed was 70–73 mph);
  `mph = speed × 2.23694`, whole-number m/s means ~2 mph steps. Cards and the
  marker chip show it while moving ("Driving" from 10 mph); `mph` is in the
  live payload.
- **Follow** keeps the map on a selected person through refreshes; dragging
  the map stops it.
- **One day plan** (`planDay`, pure, src/lib/places/day.ts) feeds both today's
  tracks and History: a stop is ≥5 min within 120 m (the newest place counts
  even if short); a trip is a drive when it averages ≥3.5 m/s or reports ≥6 m/s,
  otherwise "moving" (walks, runs, trails). Points worse than 250 m are left
  out. The last point before midnight starts the day at that place.
- **Road-following tracks:** finished drives (followed by a stop and settled
  3 min) are snapped once with Roads API snapToRoads (interpolate, ≤100
  points per call, chunked) and cached in `SnappedPath` 30 days. If the
  snapped spots of the original points sit too far away (median > 35 m or
  >30% beyond 60 m — off-road, car parks), the raw points are drawn. A drive
  still under way is raw. Kairos limit 140 calls/day (Pro, 5,000 free a
  month). Note: reports ~27 s apart at highway speed are ~800 m apart, more
  than Roads prefers; the believability check falls back to raw if Google
  can't follow it.
- **Tracks on the map** are per person (avatar chips; the choice is kept per
  browser in localStorage) and refresh with the 30 s poll. Drives solid
  (thicker when snapped), other trips dotted.
- **History** (`/places/<person>?date=`, under `/places` so the map policy
  applies and Link navigation keeps the one map): totals, numbered stops,
  timeline, replay (a dot along the day's trips at 30×/120×/480×, each stop a
  short pause). Stepping days only redraws.
- **Family names win:** `PlaceName` (where the person stood — Kairos's own
  data, no expiry) is checked before saved addresses and Google: the person's
  own names first, then everyone's. A nameless one means "just the street
  address here". "Not right?" offers Google's other nearby results — stored as
  `PlaceLookup.candidates` when Nearby Search first runs, so choosing costs no
  extra call — plus "Just the address" and "Name this place…" (a full page:
  name, everyone / just this person). Admin → Places → Named places removes
  them. Names are memoised per person and the memo is cleared on any change.

## 2026-11 — Places page (v0.757.0)

- **One map per visit.** Google bills per map load, so the Places page creates
  its map once and never rebuilds it: the 30-second refresh (a server action,
  paused while the tab is hidden) only glides markers to new spots
  (requestAnimationFrame, 0.9 s ease-out). The view is fitted to everyone once;
  after that it stays where you panned ("Everyone" re-fits). Full screen is the
  same map grown to the window (Esc closes), not a second map. Each load is
  counted (`notePlacesMapLoad`) for Admin.
- **Markers are the real avatars**: `AdvancedMarkerElement` (needs the Map ID)
  with the shared `Avatar` rendered into it, faded after 12 h without a report,
  "Moving" under it while travelling. Tapping a marker or a card opens a bubble
  (name, place, since, updated) and a ring for GPS accuracy. Bubble text is set
  with `textContent`, never HTML.
- **Gestures:** a mouse, or full screen, moves the map directly; on a touch
  screen inline, one finger scrolls the page and two move the map.
- **Moving vs here** (`presenceOf`, src/lib/places/geo.ts): moving when the two
  newest reports are over 120 m apart within 15 minutes, or raw speed ≥ 3 (true
  for m/s, km/h or mph while speed's unit is unconfirmed). Otherwise "since" is
  the oldest consecutive report within 120 m of the newest. A still phone
  reports rarely, so "stale" waits 12 hours.
- **Place names, cheapest first** (`resolvePlace`): a saved address within
  120 m → a Google answer already cached within 60 m → Nearby Search (Places
  API New, Pro; field mask id/displayName/formattedAddress/location/types,
  nearest non-area result within the GPS accuracy, 30–80 m) → reverse
  geocoding (the street address). Nobody moving is looked up; a fix worse than
  150 m skips Nearby Search. Answers are memoised 10 minutes in-process, and
  concurrent requests for one spot share a single Google call.
- **Google's caching rules:** lat/lng may be kept 30 days and place ids
  indefinitely, so `PlaceLookup` rows (and saved-address coordinates,
  `geocodedAt`) are deleted/refreshed after 30 days; names are treated the same
  way. Saved addresses are geocoded lazily (three per request at most); one
  Google can't find is retried after 7 days; editing an address clears them.
- **Kairos's own daily limits:** 140 Nearby Search and 280 geocoding calls per
  household day (`PlacesApiUsage`), under the daily caps set in Google's console
  (150 / 300) and inside the free monthly allowance (Pro 5,000; Essentials
  10,000). Past a limit, the place shows as unknown until tomorrow.
- **Admin → Places → Google usage** shows Kairos's own counts (today, month,
  free allowance, Kairos limit). Google's real usage needs a Google sign-in, so
  Admin links to Google's usage, quotas and billing pages rather than storing
  Google credentials.
- **Content policy:** only `/places` pages get the wider CSP from Google's guide
  (Google image/font/data hosts, `worker-src blob:`, `'unsafe-eval'` and
  `blob:` scripts) via `isMapPath`. A policy belongs to the document, so the
  sidebar opens Places with a plain `<a>` (full load) instead of `Link`.
- Places shows in the nav (web and the phone's `/api/v1/nav` hidden list) once
  a map key, Map ID and a tracked person exist. `GET /api/v1/places/live` is in
  place for the app's Places screen (release 3).
- `@googlemaps/js-api-loader` 2.x (`setOptions` + `importLibrary`) loads the
  API; `@types/google.maps` types it.
- The Home Assistant guide now links **person** entities, reads speed/course/
  altitude from the person's `source` tracker and battery from its Companion
  battery sensor, and gives every optional payload value `| default(none)`.

## 2026-11 — Places setup and Map ID (v0.756.0)

- Admin → Places stores a Google **Map ID** (`places.mapId`, not a secret): the
  coming map draws people as HTML avatar markers, which Google only allows on a
  map with a Map ID.
- The Home Assistant REST command takes its values as `tracker`, `lat`, `lon`,
  `accuracy`, `speed`, `course`, `altitude`, `battery`, `updated` instead of
  passing `entity_id` in the action's data, which Home Assistant can treat as a
  target. The posted JSON keeps the documented field names.
- The setup doc recommends the LAN URL when Home Assistant and Kairos share a
  network, so pushes never meet a CDN bot filter or SSO gateway.
- Deleting history stays admin-only: `/admin` is gated in its layout and
  `deletePlacesHistoryAction` calls `requireAdmin`; there is no API route for it.

## 2026-11 — Places, release 1: collection (v0.755.0)

- Family locations come from the Home Assistant Companion app already on the
  phones. HA posts each position to `POST /api/v1/places/ingest`; Kairos
  stores and shows. Rejected: Kairos reading HA's websocket (would need an HA
  token in Kairos), Traccar, and our own Android tracker (background location
  is the expensive part).
- The ingest token is made in Admin, shown once and stored only as its SHA-256
  (`places.ingestTokenHash`), compared in constant time. Not an env var like
  `GAMETIME_INGEST_TOKEN`: a database dump never reveals it, it isn't in the
  container template in plain text, and replacing it is one button.
- `PlacesPerson` links a person to one HA entity (unique). Blank = not
  tracked; their history stays until deleted. Saving clears and rewrites the
  rows so two people can swap entities.
- `LocationPoint` keeps raw values, unique per person + reported time (HA's
  `last_updated`), so retries upsert. `speed` is stored as sent; its unit is
  confirmed from a live payload before any page converts it. 0,0 (no fix) is
  refused; a missing or future time becomes now.
- A point from an entity linked to nobody is skipped and the last one is
  remembered (`places.unlinked`) so Admin can show its exact id.
- Day boundaries for deleting by date (and the coming day view) use the
  household timezone: `src/lib/places/day-bounds.ts` finds local midnight,
  23 or 25 hours apart across DST.
- History is kept until deleted (owner's choice: a long time, with delete
  tools). Admin shows points and table size; delete by person and/or dates.
- Two Google keys: the browser map key (public by design, restricted by
  referrer in Google's console) and a server-only lookup key for place names.
  Saved now, used from release 2 and 3.
- Admin → Places uses the new `MapIcon` so it doesn't share Addresses' pin.

## 2026-11 — Endurance days, finishers, 5/3/1 misses (v0.754.0)

- Endurance (Open #11) is an Other days add. Its window: Long steady (a
  cardio and minutes), Intervals (rounds, work, rest) or Circuit. Long steady
  and Intervals are a cardio plan entry whose name says it all ("Long steady
  · Row 40 min"); Row, Run and Ruck plan as their category, Bike, Walk, Hike
  and Jump rope as any cardio. `enduranceCardioRow` tells them from the
  Cardio step's rows by name. Picks ride on the kind: `endurance@steady.ROW.40`,
  `endurance@int.BIKE.8.60.60`, or circuit ids.
- Circuits and carries are rotation kinds (`endurance`, `carry`) beside
  Core, Arms and Isometric: a library each (`ENDURANCE_LIBRARY`,
  `CARRY_LIBRARY`) plus your own, a weights entry with no muscle group,
  titled by its name, no monthly test (`hasRotationTest`).
- What counts toward the endurance heart: cardio as before, and a circuit or
  carry finisher's minutes once anything in it is logged that day (marker
  `endurance` in `workoutSuggestionAnswer`, "<minutes>|<name>", set by
  `logMovementSets`). High reps count only inside such a workout, never a set
  or two on a lift day. The heart's week adds a Circuits row.
- Finishers after the lifts (the last of release 2): the Finishers step has
  a row per lift day, None / Core / Holds / Carries, each with its window.
  `finishers` on start; an unchanged one keeps its rotation, any other is
  made fresh and is the program's own. `currentSetup.finishers` fills the
  step; a rotation on a program day no longer reads as added lifts. Odd
  squad keeps its own C finishers.
- 5/3/1's What's next: the + set short of its asked-for reps drops the
  training max 10% (to the lift's step); that day's "Too hard" on the lift
  holds it. The v0.748 note that feedback "isn't tied to a lift" was wrong:
  it's filed per movement.

## 2026-11 — Rest days on the charts; Other days windows (v0.753.0)

- Rest look: a pale slate square with a small moon (`RestSquare`), no legend.
  Workout days: `heat.restDays` (Rest / skip with nothing else logged, or
  paused, over a year) on the rows the grid already draws, so a planned rest
  weekday still has no row. This week: a finished day with nothing done and
  nothing due, in a week the plan or a log covers, is `rest` (as Rest / skip
  and paused already were). Missed stays a dashed amber outline; the bars
  don't change.
- Open #15: an Other days add opens its window: Core / Arms / Isometric
  workouts to rotate (and the monthly test), a Mobility or Stretching
  routine, or a muscle group and its movements. The choice rides on the
  kind: `arms@id,id|notest`, `mobility@routineId`, `strength:LEGS@id,id`
  (`splitOther` / `joinOther`, other-days.ts). A kind with picks always
  makes the day fresh; picks that don't check out fall back to the library's
  first.

## 2026-11 — Plateau card (v0.752.0)

- Release 4 of the plan-builder proposal. `plateau.ts` (pure): main groups
  are Chest, Back, Legs, Shoulders, Deadlift. A group has stalled when it
  was trained on 3+ days in the last 4 weeks, has sets from before to beat,
  and no set in the window is a new best (`isNewBest` against that
  movement's earlier sets). Two or more → the card.
- Only for your own plan (weekly or rolling) and programs without training
  maxes; a program with maxes has What's next at each cycle's end. Not
  while a program is 4 weeks old or less.
- `plateauFor` rides on the programs payload (`plateau`). Own plan: Try
  5/3/1 (preview, starts its setup), Light week, Swap the movements (opens
  Your plan). A program that runs on: New plan, Light week. Keep going.
- Light week writes the day answer `deload` for 7 days (60%, `lightFactor`),
  leaving days already adjusted alone. Light, swap and keep hide the card
  for 4 weeks (setting `workouts.plateau.<id>`, after the light week for
  light); starting a program hides it by itself. `POST /workouts/plateau`.

## 2026-11 — Day page: always the list, plainer states (v0.751.0)

- The day opens on its workouts whenever it has any, one included (was: the
  only open workout opened straight away, so a future core day with a sport
  went to the sport). No workouts (rest, nothing planned) → the day page.
- "Logging late" only for a day in the strip's `overdue` (a past workout task
  still pending). It used "planned and nothing logged", and the list header
  never passed "logged", so finished days read late.
- Card words: Complete (a workout of many parts), Logged · N min (a sport,
  like one movement), Didn't go and Skipped (neutral). A day to come shows no
  progress; "Did you go?" shows only once the event has `ended`.
- The time chip left the day page and its cards (it wrapped the date and
  meant nothing on old days). Usual workout time lives on the profile page
  (web) and in Settings (app). `POST /workouts/time` stays for older apps; no
  client calls it.

## 2026-11 — Two programs at once, part 2 (v0.750.0)

- Release 3b of the plan-builder proposal. `dayProgramBlocks` (workout-log)
  splits a day two programs share into one block per program: its planned
  entries (by `programId`; untagged entries and the plan-wide steps go to the
  first), parts, done and skipped. Fewer than two programs on the day → `[]`,
  and every screen works as before.
- Day page: one card per program in Today's workouts (`prog:<id>`); opening
  one narrows the day to that program's entries. Skip (and Unskip) marks
  every movement of that program's entries skipped for the day
  (`setProgramDaySkipped`), so it counts as done like any skip.
- Home card x of y counts each program as its own workout.
- `GET /workouts` adds `programBlocks`; `POST /workouts/program-skip`.

## 2026-11 — Two programs at once, part 1 (v0.749.0)

- Release 3a of the plan-builder proposal. `PlannedWorkout.programId`
  (migration 163) marks a program's own entries; the migration gives today's
  running program the entries holding its program lifts.
- Several `PersonProgram` rows can be ACTIVE. The first started
  (`loadActivePrograms` / `loadActiveProgram`, oldest first) owns the
  plan-wide steps (other days, warm-up, cardio, conditioning).
- `startProgram`: `add` runs a program beside the first; `programId` names
  the one changed or replaced. Beside the first (`alongside`), only that
  program's own entries are replaced and the plan-wide steps are skipped (the
  setups hide those steps). Changing the first never deletes another
  program's entries. New program rows are tagged with their program.
- `endProgram(…, programId)`: with two running, ending one marks it ended
  and deletes only its entries; with one, as before (kept entries lose
  their tag). `nextBlock(…, programId)`, `alsoPrograms` (each with its
  setup), `ProgramInfo.id`.
- A lift's targets come from the program that owns its entry; a program's
  setup reads only its own entries (and the plan's own).
- Plan card: each extra program's name, week, What's next and End; Add
  program (a third asks first). Your plan: a Program section per program.
- Next (3b): each program as its own workout on the day page and in the
  home card's x of y, skipped on its own.

## 2026-11 — Other days, What's next, success marks (v0.748.0)

- Release 2 of the plan-builder proposal (project doc
  `claude/plan-builder-proposal.md`).
- Setup steps, every program: Days, Other days, Lifts (Odd squad: Blocks,
  Movements), Warm-up, Cardio, Finishers, Maxes, Review. Odd squad's Days
  step only places its days now; Core and Rest moved to Other days.
- Other days (`src/lib/workouts/other-days.ts`): each weekday the program
  doesn't use is rest, skip, core, arms, iso, mobility, stretching, cardio,
  conditioning, strength:<GROUP>, or custom ("As it is", a hand-built day).
  `startProgram({ other })` keeps a day's rows when its choice matches what
  it holds now (`otherKindOf`), rotation state and all, and makes a changed
  day fresh (`makeOtherDay`: library rotation, routine, or an empty muscle
  group day). Warm-up goes on every workout day, other days with work too.
- The setup starts the other days from `otherDays` (what each weekday holds
  now): the same program (editing, Change movements) keeps them; a new
  program keeps only the rest days. So Rest carries over, and Arms or Core
  end with the program they came with unless picked again. Without `other`
  (older apps) starting a program behaves as before.
- What's next (`WhatsNext`, replacing Cycle done): per main lift a
  suggestion (`cycleCheck`): wave lifts by the heaviest set of the last
  heavy week (2+ reps raises, 1 or none holds), ladders by every ladder
  done (`ladderStepAfter` reaching 3), others by their step; tap to switch
  between +step and Same. Continue (`nextBlock` with those raises) or New
  plan. Repeat and "with changes" are gone (Change movements covers it).
  A harder program (`HARDER`) shows with a preview when 70% of the cycle's
  answers were Easy (5 or more).
- Until a choice, the program's days show the plan card instead of the
  workout (web: `programWait` on the day; app: `program.blockDone`); other
  workouts and sports carry on.
- Success marks: `PersonProgram.cycle` and `lastRaises` (migration 162),
  set by `nextBlock` and the next cycle with changes. The plan card says
  "Cycle 2" and "↑ Cycle 1 done · 3 of 4 lifts went up"; a main lift's title
  adds "Cycle 2" and `target.up` ("↑ 5 from cycle 1").
- Not done here: the setup's Add opens no per-kind window (a rotation starts
  from the library's first; change it on Your plan); core or holds on lift
  days; a "too hard" week holding a lift (feedback isn't tied to a lift).

## 2026-11 — Plan card, one Edit, one setup style (v0.747.0)

- Release 1 of the plan-builder proposal (project doc
  `claude/plan-builder-proposal.md`, mockup "Kairos: building and editing a
  plan").
- The program card is the plan card for every plan: the program (name, week,
  "With Arms and Core") or "My plan" (its end date), a week strip
  (`planSummary` / `buildStrip`, Monday first, each day's main work and
  kind), and Edit / Change / End. Own plans end with "End today" (the plan's
  end date, nothing deleted). No plan: New plan.
- Edit opens Your plan (the plan editor) with a Program section on top:
  training maxes and Change movements, which opens the program's setup on
  the plan as it is and saves in place (same week) for every program, not
  only Odd squad. Odd squad's own Edit link and the card's maxes moved there.
- The Edit plan button is gone; Saved plans (My plans, Household, save /
  share / export / import) takes its place. The plan editor no longer has
  the save / share button at its foot.
- One setup style (`setup-parts.tsx`): bars with "2 of 5 · Lifts", the same
  Back / Next bar, and the Warm-up / Cardio / Conditioning step for Odd squad
  too (it used to keep the current ones silently). Warm-up None and no
  cardio or conditioning days leave them out.
- The chooser is "New plan" with Build my own (the plan page, no program).
  The every-few-days plan is called Rolling plan ("cycle" is 5/3/1's word).
- No data changes: plans and programs carry on as they are.

## 2026-11 — Sport names on Cardio (v0.746.0)

- A subscribed feed drops events once they age out, so an old sport
  session's event is gone and its own name is the matchup ("Team A @ Team
  B"), which read as "Sport". `sportNamer`: the event's sport, else the
  session's name if it names one, else the person's sport when every sport
  type and sport calendar of theirs picks the same one, else "Sport".
- The Cardio sport line lists the sports done, with commas ("Hockey,
  Soccer"); this week's line names only this week's. One colour.

## 2026-11 — Cardio colours, picking the sport, x of y (v0.745.0)

- Cardio kinds: row, run and ruck by category; hike, walk, bike (Cycling)
  and jump rope by the name a CARDIO session is logged under
  (`cardioKeyOf`). Hike and Walk are new in Add cardio (distance and time);
  Ruck keeps load. No enum change.
- The Cardio card stacks each week by kind (`weeks[].parts`) with white
  lines between; this week's lines and the Cardio page bars use the kind's
  colour (`CARDIO_KIND_COLOR`). Weekly training keeps one Cardio colour, and
  sport is always green.
- Sport is picked on an event type or a subscribed calendar (`sport`,
  migration 161). `eventSport`: the type's pick, the calendar's, else the
  names, else "Sport" — no more Hockey by default. Existing sport types and
  calendars whose names name no other sport were set to Hockey by the
  migration, so nothing changed for them. A logged session goes by its
  event's sport (`sportsOfEvents`), else its own name. A sport other than
  Hockey warms up with Quick 5 minutes instead of Hockey legs.
- Home card: with two or more workouts on the day (the planned one and each
  sport event), "1 of 2 workouts" (`workoutBlocks`); done or skipped counts,
  and all of them done or skipped is Complete for today!. A planned rest day
  keeps Rest day.
- Weekly training's Planned line (`plannedParts`) is planned parts, counted
  like the bars, plus the week's sport events from the calendar. Each day's
  parts are saved (`WorkoutSuggestionAnswer` key `plannedParts`) by the task
  generator and by Weekly training, written only when they change, so a
  later plan change doesn't rewrite past weeks. This week fills the days to
  come from the plan; weeks before any were saved have no line. `planned`
  (days) stays for the week's "x of y planned days".
- Mockup: artifact "Kairos: cardio colours, sports, x of y".

## 2026-11 — Workouts as blocks (v0.744.0)

- A day holds workouts, each its own block: the planned workout (its own
  warm-up, cardio, lifts, core, mobility) and each sport event marked "counts
  as a sport". Blocks never share parts: the planned Warm-up is no longer
  handed to the sport (`sportDay.forSport` is always false), and a sport's
  session leaves the planned page's logged list.
- Order by time: sports from the calendar, the planned workout from a usual
  time per weekday (`AppSetting workoutTimes:<userId>`), changed for one day
  in `WorkoutSuggestionAnswer` key `workoutTime`. Untimed blocks go last.
- With two or more blocks the day opens on Today's workouts while two or
  more are still open; with one open it opens that one; back returns to the
  list. One block: straight in, as before.
- A sport completes the day only when nothing else was planned (unchanged
  since v0.649; SCORING.md corrected). Its minutes count toward Cardio (a
  SPORT activity, named by its sport) as well as Endurance.
- Weekly training counts workouts and parts by type per week instead of
  days: lifting, core, holds, conditioning, cardio and mobility once a day
  each, every sport event; warm-ups never. A set's movement decides lifting,
  core or holds. Day labels list every kind in the bars' order (the old label
  kept the first two words, which were usually the warm-up and the row).
- Kept: the dashed line stays planned days, and the home card's Workouts
  row is unchanged (both changed in v0.745).
- Mockup: artifact "Kairos: workouts as blocks" (overview and step by step).

## 2026-11 — ⓘ on every movement list (v0.743.0)

- Conditioning workouts (today's card and the picker), Family WOD lines and
  the core / arms / holds workout lists showed movements as plain text, with
  no how-to. Each line now has the ⓘ. Those lists only carry names, so
  `MovementInfo` without `about` looks the how-to up by name the first time
  it opens (`movementAboutAction`); Family WOD sends `moveNames` beside its
  lines.

## 2026-11 — White controls, no white footer box (v0.742.0)

- Outlined buttons, choice chips (unselected) and fields drew no background,
  so on the grey page (the Workouts full pages above all) they took the page
  colour instead of white. Every bordered `border-hairline` button, link,
  label or field without a background now has `bg-surface` (87 files, the
  shared `CHIP` included). On a white card nothing changes.
- The sticky Next / Start bar on the program setup and block builder pages
  had a white fill and a top rule from when they were pop-ups; it now uses
  the page background with no rule.
- Rule (ARCHITECTURE.md): a bordered control always sets `bg-surface`.

## 2026-11 — Reuse date formatters (v0.741.0)

- The real cause of the slow Summary: `todayISO` and `fromDateColumn` built a
  new `Intl.DateTimeFormat` on every call, and the grid called them for every
  task on every day of the range (a month: hundreds of thousands of
  formatters). A synthetic month of 6,750 tasks took 29 s in the sandbox.
- `dates.ts` now builds each formatter once (`fmt`), and `fromDateColumn` is
  `toISOString().slice(0, 10)` (same result: stored dates are UTC midnight).
  The grid works out each task's days once and tallies by day in one pass
  (`tallyByDay`). The same synthetic month: 16 ms. Every caller of these
  helpers (scoring, streaks, the calendar) gets the same saving.

## 2026-11 — Faster Summary weeks (v0.740.0)

- Every week change rebuilt the family goal, which runs `loadProgression`
  (everyone's scoring from every task) before the grid could load. The API
  now skips it with `goal=0`; the web page loads the grid and the goal side by
  side instead of one after the other.

## 2026-11 — A side menu that never scrolls (v0.739.0)

- 14 sections (15 with weather) at 48px each plus the logo and the old
  three-row bottom came to ~860–910px, so a 650px laptop window and most
  phones scrolled. The page list is now fixed, so the rows share the height
  left: each `li` is `flex-1 basis-0` between `min-h-8` and `max-h-12` (a
  28–44px row inside 2px padding). Tall screens look as before; it scrolls
  only below about 600px.
- Logo bar 80 → 56px. The bottom is one row when open: avatar, name with the
  version under it, switch, collapse (`UserBadge` gains `version` and
  `trailing`). Collapsed: the avatar, then a 32px expand arrow.
- Mockup: artifact "Kairos side menu: fit the screen".

## 2026-11 — Repeat wording, again (v0.738.0)

- "Already completed today" wasn't always true: the later card drops the
  movement even when the first card isn't done yet. Now: "Hollow hold was
  removed because it is in another workout today."

## 2026-11 — Repeat wording (v0.737.0)

- The later card's line "Hollow hold in Core · Bodyweight core" read as
  nonsense. It now says "Hollow hold was removed because it was already
  completed today.", on its own line under the card's count (web and app).
- Checked the likely overlap before building a per-session swap: only Core +
  Isometric collides in practice (Hollow hold, Side plank; 7 of 48 pairings).
  Swapping isn't planned.

## 2026-11 — One movement, one card a day (v0.736.0)

- A day's sets, skips and "how did it feel" are kept per movement, not per
  card. So Hollow hold in Core and again in an Isometric workout showed the
  Core sets and feeling on the Isometric card, and that card finished itself.
- Now the first card in the day's order keeps the movement; every later card
  drops it for the day (`repeatsByPlan`, `src/lib/workouts/day-repeats.ts`,
  shared by the server and the web day page). The server sends it as
  `repeatOf` with `skipped: true`, so completion is right even on an older
  app. Nothing is stored and no logged data changes.
- Swapping the dropped movement for a different one for that session isn't
  built: sets would have to belong to a card rather than a movement first.

## 2026-11 — One open list; docs match the code (v0.735.0)

- ROADMAP.md was rewritten: **Open** (the only list of agreed, unbuilt work),
  **Not doing** (decided against, so it doesn't resurface), **Versions**, then
  **Built** by area. The old per-run "Shipped" sections, status narratives and
  scattered unchecked lines are gone; release history stays in `CHANGES`
  (version.ts), the app's CHANGELOG.md and this file. Rule recorded in
  ARCHITECTURE.md: a release that ships an Open item removes it there.
- Dropped: workout progress into Strength (Strength counts workouts done),
  memory verses, and an upload picker for event backgrounds (standard
  images, now including game vs practice, stay open).
- Found while checking: importing a personal Bible plan by pasting already
  works (v0.723, `scope: "mine"`); listed in Open only until confirmed.
- README: status and features current (Summary, work feeds, appearance,
  Admin activity and export); the weather variables were removed (nothing reads
  them until weather is built) and the variables the code does read
  (`GAMETIME_INGEST_TOKEN`, `PUBLIC_URL`, `SMTP_*`, `COOKIE_SECURE`) added.
  docs/API.md: status, the v0.699 sign-in note, push and sync marked not
  built, what stays web-only, and the inventory at 200 routes.

## 2026-11 — Ladders repeat, bodyweight charts, work calendars (v0.734.0)

- **Ladders** (`ladderStepAfter`): each earlier program week of the block
  moves the lift's ladders on only when its logged reps reached that step's
  total (`ladderTotal`, deadlift capped); a short week, or a week with no
  session, repeats. Week 5's test is unchanged. The label follows the step.
- **Bodyweight charts** (`queries/bodyweight.ts`): movements whose pool
  metric is REPS (not Core), logged with no weight, join the lift charts as
  `fixed` series in reps (best set a day; total and density from
  `dayNumbers`), on the web and the phone. A movement also logged with weight
  stays in the weight series only.
- **Garage length** from a parent's phone: the builder's finisher card on the
  app has a picker (`POST /workouts/garage`).
- **Work calendars**: `ExternalCalendar.isWork` (migration 160). Its events
  sync as `WORK` instead of `EXTERNAL` (still external and read-only), so
  they get the Work label, the person's Work colour and Work reminders, and
  the app draws them solid like a work shift. Turning it on or off re-kinds
  the feed's events at once.
- Roadmap tidy: the Family events toggle is done; smooth chore-card
  animation dropped; Wisdom from personal Bible reading was already done
  (Strength from workout progress is the open half).

## 2026-11 — Summary page, completion grid, Activity log, export (v0.733.0)

- **Summary** (`/summary`, last in the sidebar) is new: the family goal and
  the completion grid. **Characters** moved to `/characters`, unchanged but
  without the family goal. A parent (or the shared screen) sees everyone; a
  child on a personal device sees only themselves (`completionPeople`).
- **A day's share** (`queries/completion.ts`): due that day and done by its
  deadline (the due date, or an anytime chore's last day), plus anything
  finished that day that was late from an earlier day. Late work counts on the
  day it was finished; its due day shows it missed. Skipped and open
  (unclaimed) work isn't counted. No history of household pauses is applied.
  The week or month figure is done ÷ due over the days so far, not an average
  of percents.
- **Day log**: `dayLogFor` (shared by Characters' popup, the grid, and the
  app) adds `doneOn` (due here, finished later) and `from` (late from an
  earlier day, finished here). `DayLogDialog` is now reusable and opens on any
  day.
- **Activity** (`AdminActivity`, migration 159): the Prisma client is
  extended (`prisma.ts`) so a write to a followed model
  (`activity-model.ts`: what parents set up or decide, never generated tasks,
  reading days, synced plans, sessions or groceries) made by a parent is
  logged after it succeeds, with only the fields that changed and secrets
  masked. Who: a device request is marked in `requireDevice` (keyed on Next's
  per-request headers object) and only non-GET requests from a parent count;
  on the web only server actions (`next-action` header) by the signed-in
  parent count, so page loads that tidy data don't. Tasks: only hand-made
  ones for someone else; bulk changes record a count. Rows past 12 months are
  cleared when a new one is written, once a day (there's no scheduler). About
  half a kilobyte a row.
- **Export** (`/admin/export`, admin only, a card on About): every table as
  JSON, minus password/PIN/token hashes, secret settings, private calendar
  links and the weather cache. Photos aren't included.

## 2026-11 — Odd squad, progress charts, the Core test across programs (v0.732.0)

- **Odd squad** is a code template (`ODD_SQUAD` in programs.ts) with
  `builder: true`: five days named by muscle group, each with A (main lift,
  `ladder`; deadlift `ladder:3`), B1/B2 (density pair, `density:15`) and C
  (finisher). Slots carry `offer`, a short list by name, each with its own
  sets when they differ (shuttle carry `carry`, holds `hold:`, clubs `clubs`).
  Library movements were added for the lists (sandbag floor press, sandbag
  row, sandbag to shoulder, shuttle carry, bear-hug hold, double kettlebell
  floor press, kettlebell reverse lunge, club front swing).
- The **block builder** replaces the usual setup for a builder program: Days
  (a group, Core or Rest per weekday; every group once), Blocks (B and C can
  come off), Movements (pair chips pick two; pull-ups Bodyweight / Weighted
  pick the Pull-up or Weighted pull-up movement), Review (the weight for 5
  reps, stored as the training max). Edit on the running program reopens it
  and keeps the week; a builder program saves no "your version", so picking it
  again after it ends starts over. No naming or week-count choices.
- Targets: ladders 1-2-3 × 3, × 4, then 1-2-3-4 × 3, × 4 at the 5-rep weight;
  week 5 two easy triples at 80% and a test set one step up (5 reps, deadlift
  3; bodyweight: one more rep than the best). Density: sets of 5, one more
  than last time; 20% more reps than the block's first session at that weight
  (or Easy) steps the weight up; week 5 ⅔ the sets. Shuttle carry in lengths
  of the garage (Admin → Workouts → Equipment, default 20 ft): 3 × 6, 4 × 6,
  3 × 9, 4 × 9; week 5 2 × 6 with the next bag. Clubs two hands 3 × 10, 3 × 12,
  one hand 3 × 8, 3 × 10 a side. `testMainOnly`: only main lifts test in week
  5. Not done: "miss a rep and repeat the week" for ladders.
- Sandbag and club weights step to the sizes on hand (`bellSizesFor`).
- **Core test:** `startProgram` and `endProgram` (restore) no longer delete
  Core / Arms / Isometric rows; snapshot rows standing for one are skipped.
  `syncCoreDays` also reads this month's test from what was logged before
  today (`testedThisMonth`, by the test's shape), so a Core day made again or
  moved to another weekday doesn't test twice.
- **Charts:** each day's point carries `est` (Epley over every set ≤ 12 reps),
  `volume`, `total`, `seconds` and `density` (reps a minute from the first to
  last set's times, only when that's 3+ minutes) via `dayNumbers`. Lift page:
  Est. max (with top weight and the training max dashed) / Top weight /
  Volume; sandbags and clubs (`fixed`) Reps / Density / Time. The trend
  follows est. max for a lift in a program, reps for a fixed weight, else top
  weight; "Flat" became "Holding · N weeks in a row" while it's still done
  (logged in the last two weeks), else "Last done N weeks ago". A 12-week
  consistency row (done / light / missed). Bodyweight movements still aren't
  charted.

## 2026-11 — Preview a future day's movements (v0.731.0)

- A day still to come stays faded and can't be logged, but its movement cards
  now open the movement page read-only: the planned sets and target weights
  (the same `loadMovementLog` the day uses), labelled "Preview", with no Swap,
  Skip, calculator or Log, and leaving saves nothing. Web: the day's container
  blocks pointer events for everything (`[&_*]:pointer-events-none`) except the
  movement buttons (`!pointer-events-auto`); `MovementLogger` takes `preview`.
  Core days and other cards stay closed.

## 2026-11 — Start over is a last resort (v0.730.0)

- It came off the Bible reading pages. Family: a "Start over" section at the
  bottom of Admin → Bible (keep the plan only; family plans are built on the
  web, and the app has no family Start over). Personal: the last link in the
  plan's options on the web, and the bottom of Edit plan in the app, with
  both choices. The confirmation's box is "Note", bulleted.

## 2026-11 — Bible round 3: one plan, two ways to add, start over choices (v0.729.0)

- Carry on made a second plan, so the first one finished as far as the tracker
  could tell. Admin → Bible now offers "Combine with <plan>" on a plan that
  starts after another ends: its days move into the earlier plan, it's
  deleted, the earlier one's "finished" record goes, and the family's reads
  are re-keyed to the combined plan (raw SQL; `substring(... from n::int)` —
  without the cast Postgres treats the parameter as a regex). The generator's
  Carry on defaults to "Add to <plan>", which extends that plan instead.
- Add readings has two ways, replacing push back / add to days / some of
  each: Additional readings (extras on the same days, never counted toward
  the plan, end date unchanged) and Insert into the plan (plan readings that
  count; later readings move back; the new end date is shown). Both are
  offered whatever the plan's `endKind`; the API maps the old "mix" to insert.
  Three steps: what (pick a testament, section, book, then chapters — or
  type), how, review.
- An All books page (/bible/books, ?mine=1) replaces the pop-ups: a card per
  section, small tiles. The cards and sections link to it. "Progress since
  <date>" sits under the cards.
- Start over asks: keep the plan (bars to 0%) or — personal only — end it and
  start a new one (the plan is deleted, not counted as finished, and the plan
  builder shows). Family import / export stay on the web.

## 2026-11 — Extras don't start a finished book again (v0.728.0)

- The app can't read intent from chapters, so it goes by where a read came
  from: plan days and manual marks are deliberate and start a finished book
  (and its section and testament) again; extras — added readings, a plan's
  Christmas / Easter days, "+" lines in a typed or imported plan — are
  one-offs and leave its bar full. Extras still count toward ×counts and
  milestones. Typed extras can be verse-specific ("+ Luke 2:1-20"); the web
  import example now shows a "+" line.

## 2026-11 — Tracker: books on tap, milestones roll up (v0.727.0)

- The 66-book grid is no longer always open. Tapping the Whole Bible card
  opens all books in a window, a testament card its books, a section row its
  books (web: a modal; app: a dialog).
- Milestones are folded on the server (`rollUp` in tracker.ts) so web and app
  match: a finished book shows only until its section finishes, a section
  until its testament, a testament until the whole Bible. Finished plans stay;
  only the latest manual reading and start over; at most five, newest first.
  Bests and plans completed sit on one line in the header. The filters are
  gone.

## 2026-11 — Tracker: a book started again, and Start over (v0.726.0)

- A level finished in this time through the Bible stays full, unless one of
  its chapters is read again: then its bar shows its new time through (its
  section and testament follow, since they've been started again too).
- "Start over" (`TrackerReset`, migration 158; family: a parent, personal:
  anyone for themselves) sets every bar back to 0%: bars, "since" dates and the
  checklist's covered shading count only reads after the latest one. ×counts,
  completions and their timing still count every read; it's logged as a
  milestone ("Started over"). Web: a button above the sections; app: the plan
  ⋮ menu.

## 2026-11 — Tracker bars measure this time through the Bible (v0.725.0)

- 0.724 drew each level's bar toward its own next time, so finishing the NT
  dropped it to 0% (×1) while the rest of the Bible was still going. Now every
  book, section and testament counts chapters read beyond the whole Bible's
  count: the NT stays at 100% until the Bible is finished, then everything
  starts over together. The ×count is unchanged. The Whole Bible card still
  says "toward ×N"; the others say "this time through". The app reads the
  same `progress`, so it needs no change.

## 2026-11 — Bible tracker replaces reading eras (v0.724.0)

- Every chapter read is a row in `BibleRead` (migration 157; scope "family" or
  a user id). A level (book, section, testament, whole Bible) has been read as
  many times as its least-read chapter; its n-th time through finishes with the
  last of its chapters' n-th reads and started with the first read after the
  time before. Pure in `src/lib/bible/tracker.ts`; ledger, manual runs and the
  payload in `tracker-core.ts`. So "NT twice, OT once" shows NT ×2, OT ×1,
  Whole Bible ×1 with no special case.
- Sources: the family's published plan days become rows as they pass (synced
  on load; later-starting plan wins a shared day; only the last month is
  re-checked once rows exist); a person's ticked plan days ("planId|date");
  extras (source "extra", count on the tracker only); manual checklist marks
  (source "manual", in a `ManualReadingRun`). Re-reads are new rows, so
  Wisdom XP now counts each read.
- Manual: the checklist shows the open run's marks. Reset ends the run (kept
  as a milestone with its chapters and span); marks stay counted; the next
  mark opens a new, timed run.
- Already logged: each person's `UserChapterRead` rows were copied by the
  migration into an open, untimed manual run (×1, no time). The family's hand
  marks are copied on first load into an untimed run, skipping chapters the
  published plan already covered. `UserChapterRead` and `ChapterCompletion`
  are no longer written; they stay as the record they were.
- Milestones are worked out from the ledger each time, plus finished plans
  (`ReadingPlanDone`, kept so a replaced personal plan's finish isn't lost; a
  family plan finishes when its last plan day passes, a person's when every
  plan day is ticked) and ended manual runs. Bests: fastest timed whole Bible,
  NT, OT. Plan type is from what it covers: all 66 books, a full testament or
  section, or less.
- Plans record how they end (`endKind`): "N chapters a day" plans end when
  their readings are done, so added readings always push them back; finish-date
  plans and imports end on a date and offer all three choices.
- Added readings are extras: a reading on its own day is an extra day
  (`isExtra`), one on top of a day goes in the day's new `extra` field. Extras
  never count toward a plan's coverage, days left or completion. Export/import
  write them after a "+" ("2026-12-23, Revelation 16-17 + Luke 2"; "+ Isaiah 9"
  for an extra day). Readings added with 0.723 were saved as plan reading and
  can't be told apart.
- Eras (0.723) are gone: `ReadingEra` dropped, the eras route removed. The app
  0.521's eras calls fail quietly and it falls back to the old cards.
- Marking a personal day takes its date (`iso`); an older app's passage-only
  mark finds the plan day with that passage nearest today.

## 2026-11 — Bible: reading eras, adding readings, import / export (v0.723.0)

- `ReadingEra` (migration 156): one pass at the Bible, family (no owner) or
  one person's. The open era's start is the floor every coverage figure
  counts from: plan days on or after its date and hand marks / personal reads
  stamped after it. Starting a new era closes the open one with a snapshot
  (one character per chapter in canon order) and opens a new one at 0%. With
  no era yet, everything so far is kept as "Before eras". Full passes count
  the closed eras whose snapshot covers all 1,189 chapters, plus the open one.
- No rows are deleted to start an era (personal reads feed Wisdom). Marking a
  chapter again restamps it into the current era; unmarking, and the
  checklist editor, only touch this era's rows.
- The section chart compares this era (thick bar) with any earlier era (thin,
  faded), OT and NT in their own colours. Personal plans get eras too, with
  the same view. A parent starts the family's; anyone starts their own.
- `src/lib/bible/plan-edit.ts` (pure, previewed in the browser and saved on
  the server): `addReadings` — push back, add to days, or some of each (the
  first N readings get their own days). Reading days follow the plan's own
  weekdays when the plan spans two weeks or more. Picked chapters join up
  ("Luke 2-3"); a long press or shift-click puts a chapter on the last
  reading's day.
- Import reads dated lines (YYYY-MM-DD or M/D/YYYY, comma or tab) or passages
  alone laid out from a start date on chosen weekdays; a "#" line names the
  plan; same-date lines join. Export writes the same dated format, so a plan
  round-trips. Family: a new draft, or into an existing plan (replacing from
  the first date). Personal: replaces the person's plan from the first date.
  The old CSV importer and its action are gone.
- Not done from the mockup: "a plan with no end date always pushes back" — a
  plan doesn't record its pace, so all three choices are always offered.

## 2026-11 — Bible plans: even out by verses, never a chapter twice (v0.722.0)

- `src/lib/bible/verses.ts`: verses per chapter for all 66 books (ESV
  versification, 31,103 verses; from the MIT-licensed
  bible-passage-reference-parser data, extracted once and checked against
  books.ts chapter counts).
- `buildPlan({ balance: "verses" })`: a day aims at a share of verses instead
  of a chapter count. Weekly pace: N chapters a day becomes N average chapters'
  worth of verses for the selection; finish-by-date: the verses left over the
  days left. Chapters are added while that brings the day closer to its share,
  never split, so Psalm 119 reads alone and short psalms group. Keep books
  whole still holds (a book's last stretch is swept up within 1.35× a day).
- Admin → Bible → Generate: "Even out by verses", on by default. Personal
  plans: a finish-date plan evens out by verses; "N chapters a day" keeps its
  count, since that's what was asked for.
- `expandSegments` drops a chapter already chosen (overlapping ranges, a book
  listed twice); `repeats` counts them and the preview says so.
- Import / export, reading eras and adding readings followed in v0.723.

## 2026-11 — Rotator cuff before any upper-body work in a warm-up (v0.721.0)

- `withShoulderPrep` used to add Shoulder prep at the end. Now the prep goes
  in as one block ahead of the routine's first arm or upper-body step
  (push-ups, pull-ups, curls, rows, dips, arm or wrist circles, presses and
  the like; `UPPER` in warmup-library.ts), or at the end when nothing works
  the arms. A routine with its own cuff steps (rotator / external or internal
  rotation) gets them moved ahead of its first upper-body step (`cuffFirst`),
  on every day, not only weight days. Everything else keeps its order.
- Applies to the day's warm-up wherever it's resolved (plan choice, match,
  rotation, a one-day switch), so the phone gets it from the server with no
  app change. The routine library itself is unchanged.

## 2026-11 — A sport's warm-up goes with the game; who voted (v0.720.0 / app 0.520.0)

- Reverses part of 0.716: the warm-up for a game on the calendar (the card
  beside the planned Warm-up) no longer holds the day's workout open or lists
  under Remaining, so a finished workout gets its credit in the day's percent
  before the game. Choosing it as the day's Warm-up (the Hockey tab) still
  makes it that plan entry, which counts like any warm-up.
- Today is re-judged once more (`workout.settledV4`), both ways this time, so
  a workout held open only by the game's warm-up completes.
- `GET /api/v1/coop` proposals add `voterNames` (parents only, else empty);
  the app's family goal shows "Voted: …" under each idea for parents. The web
  already shows every face on each idea, highlighted when they voted.

## 2026-11 — Invitation QR with the server address; "Remaining" (v0.719.0 / app 0.519.0)

- The invite box (Admin → household account row) shows a QR again, drawn as
  SVG squares from `qrcode-generator` (`components/qr-code.tsx`, no images or
  innerHTML; dark on white with a quiet zone for either theme).
- It holds `kairos://join?token=…&server=<address>` (`appJoinQr`): the
  address is the configured public URL, else the address the admin page was
  opened on. Built at runtime and shown only to an admin; nothing in the repo.
  The emailed and pasted links stay token-only. Owner's call to include the
  server, reversing v0.179's "token only" so a new phone sets up in one scan.
- The phone's in-app Scan code (app 0.519) reads it with CameraX + ZXing core;
  a code typed or pasted still works the same way.
- The workout card's started-not-finished list is labelled "Remaining".

## 2026-11 — Re-judge today once under the new completion rule (v0.718.0)

- 0.716 only re-judged a day when something on it was saved, so a day closed
  earlier under the old rule (warm-ups and a sport's warm-up didn't count)
  kept reading "Complete for today!". `resettleTodayOnce` runs once from the
  task generator (every dashboard load) and lowers today's COMPLETE workout
  tasks the new rule says aren't done. Today only: past days keep their
  verdict, so the stricter rule never makes them overdue after the fact.
- Verified against a local database: a movement saved with `open` holds the
  day open and lists in `remaining`; saving it finished completes the day.
- Sets saved before 0.716 carry no marker and still read as finished; ticking
  or unticking any set on that movement (or pressing Log) sets it right.

## 2026-11 — Day page "Logged" follows the open marker (v0.717.0 / app 0.517.0)

- `DayMovementState` gains `open` (and the phone's exercises already carry
  it from `PlannedMovement.open`). The web day page's Logged chip, the Core
  card's count and "Logged", and the movement's done state treat a movement
  with sets left and Log not pressed as not done.
- Sets saved before 0.716 have no marker, so they read as finished; the next
  tick or Log on that movement sets it right.

## 2026-11 — "Complete for today!" means everything; the card shows what's left (v0.716.0 / app 0.516.0)

- A movement used to count as done as soon as one set was saved, and
  warm-ups and cardio never held the day open, so the home card said
  "Complete for today!" with sets, a warm-up or a sport's warm-up still to do.
- Now a movement is done when all its sets are ticked or Log is pressed (or
  it's skipped). Both set loggers send `open: true` with a save while sets are
  left and Log hasn't been pressed; the server keeps a day marker
  (`WorkoutSuggestionAnswer` key `moveOpen`, slot `<plan>|<slot>`) and
  `planDone` treats that movement as not done. No `open` = finished, so older
  clients and past days behave as before. No migration.
- `loadDayPlanProgress` counts Warm-up / Cardio plans (done or skipped) and a
  sport's warm-up beside the plan (its card's done / skip), and returns
  `remaining`: open movements by name, or the plan's name when none of it is
  done, then the rest ("EZ bar skull crusher · Warm-up · Hockey warm-up").
  Changing the sport warm-up's state or which warm-up the day uses re-settles
  the day.
- Home card (web and app): before anything is logged, today's workout names
  as before; once started and not finished, "Left" and that list; then
  "Complete for today!". `GET /dashboard` adds `workoutRemaining`.

## 2026-11 — Workout chart pages on cards (v0.715.0)

- The full-screen chart pages (a lift, a core move, Core, Cardio,
  Conditioning and one conditioning workout) put each block on a card
  (`bg-surface`, hairline border): the chart with its rep filters, the stat
  tiles (were `bg-ground/40`, which vanished on the page background), best
  weight per rep count and recent sessions. Small pop-ups are unchanged.

## 2026-11 — No more class approvals (v0.714.0 / app 0.514.0)

- Class approvals are removed: a child adding a class in the app could
  propose a new subject or semester, which waited in a "Needs approval" queue
  (web admin panel, app Settings › Parents › Class approvals, a badge on the
  menu). Now only an admin adds subjects and semesters, in Admin → School; a
  non-admin picks from the lists (typing a new subject is refused with "Pick a
  subject from the list.", a new semester is ignored). Nothing was pending, so
  migration 155 just drops `Subject.pending/proposedById` and
  `Term.pending/proposedById`. `GET/POST /api/v1/school/approvals` and the
  approve/merge actions are gone.
- A class never needed a semester on the server; the forms did. The calendar
  class form (web) and Add class (app) get "No semester" and lose "Add a new
  semester", so summer or winter-break work can be set up with its own dates.

## 2026-11 — One day of grace for superseded chores (v0.713.0 / app 0.512.0)

- Chores still expire by succession, but a day later: an unfinished instance
  stays actionable through the day the same chore next comes due (for anyone)
  and expires the day after. Example: dog clean-up missed by one child
  yesterday stays on his list today, overdue, while the other child has
  today's; both can check theirs off. The successor is untouched.
- `loadStaleContext` now finds each chore's newest instance due *before*
  today (`latestBefore`) instead of on or before today; `isStale` is otherwise
  the same. Still read-time only: no migration, no backfill. The rule applies
  everywhere `isStale` is used (lists, scores, missed counts), so a miss is
  recorded one day later than before. Workout prompts keep their own window.
- In grace a chore is simply overdue, so it gets the overdue tint already on
  the web's task row; the app's chore list rows get the same light red tint
  as behind school work.

## 2026-11 — A day's switched warm-up keeps Shoulder prep and yields to Hockey (v0.712.0)

- 0.711's one-day switch replaced the entry's routine outright, so it lost
  the rotator-cuff Shoulder prep added on weights days, and it beat the
  sport-day choice: the window's Hockey tab still showed the switched routine.
- `daySwaps` now takes the entries with their categories. A switched Warm-up
  goes through `withShoulderPrep` like the plan's own choice, and is ignored
  while the day's Warm-up is for its sport (Hockey shows Hockey legs; back on
  Workout, the switched one returns). Mobility and Stretching are unchanged.
- The Hockey tab chooses what the day's Warm-up is. On Workout, the sport's
  warm-up stays a separate optional card on the log.

## 2026-11 — Switching a day's warm-up is for that day only (v0.711.0 / app 0.510.0)

- **Switch in the day's warm-up window no longer edits the plan.** It used to
  write the weekday's plan entry, which changed every following week and
  replaced a rotation. Now the choice is stored for that date and plan entry
  only (`WorkoutSuggestionAnswer`, key `warmupSwap`, slot = plan entry id;
  "-" is a plain check), so no migration. Changing a warm-up for good stays in
  the plan builder.
- **The swap wins over match / rotation / shoulder prep for that entry,**
  since it is an explicit choice for the day. The sport-day choice is
  separate and unchanged. Routines added to one day were already day-only.
- `POST /api/v1/workouts/day-warmup { date, plannedWorkoutId, warmup }` for
  the app; `plan/warmup` keeps its meaning (the plan).

## 2026-11 — Backgrounds, Graphite and a tidier Appearance picker (v0.710.0 / app 0.509.0)

- **Backgrounds are a second choice beside the color theme,** independent of
  it: Classic (the original cool grey / navy, and the default, so nothing
  changes until someone picks), Stone, Mist, Linen, Sage, Lavender, Blush and
  Two-tone (linen page, sage cards). Each sets the neutrals only (page, card,
  border, shaded band, muted text, ink) and has a matching dark set that
  Mode switches to. Mocked up and agreed on the design canvas first.
- **Graphite,** a warm dark grey, is a ninth color; its dark-mode accent is a
  light warm grey (#c9c4bc) with dark text on it.
- **Web: `appearance.mode`** (system / light / dark) and
  `appearance.background` settings. The old on/off `appearance.dark` is read
  when no mode is saved, so a dark household stays dark, and is kept in step.
  "System" sets the `dark` class in the browser before paint with a tiny
  script that carries the request's CSP nonce, and follows the device live.
  Background CSS is `html[data-bg]`; light rules carry `:not(.dark)` so they
  never outrank the dark ones.
- **The picker** (web Admin → Appearance; app Settings → Appearance): a live
  preview, Mode as one segmented control, Color as one row of dots with the
  name on the right (the app's one-row-per-color list is gone), Background as
  eight tiles that show the current mode's colors. Everything else on those
  pages is unchanged. The web stays one choice for the household; the app is
  per phone, as before.
- **Not changed:** the home-screen widget keeps the Classic neutrals (it
  follows the color and mode as before).
- **ROADMAP corrections:** the household order is set by dragging the person
  cards in Admin → Chores (not the setup page), and first-run setup is one
  /setup page with sections, not a step-by-step wizard.

## 2026-11 — Roadmap tidied against the code (v0.709.0)

- **One backlog list** at the top of ROADMAP.md now holds every open item;
  each was checked against the code on 13 Nov.
- **Dropped:** "act as me" on the shared tablet; Kairos-side TOTP (the API
  that skips Authelia has device tokens and password + code enrollment);
  shift entry and hours totals under Work; recurring grocery staples;
  bonus-size tuning; a lighter collect mechanic; the interface items (nav-bar
  motion, icon badges, touch tiles, phone layouts: the web is a shared screen
  and phones use the app).
- **Closed as done:** the School card (overdue, today, progress, extra work;
  "Edit completion" covers bulk-marking); per-person dashboard ordering (the
  household order drives it); the first-run setup (the /setup first-run
  flow).
- **Added:** mark a subscribed calendar as Work, the one Work item wanted.
- **Checked, still open:** the Family filter. The Family badge selects
  everyone; family events and holidays always show; it isn't its own toggle.

## 2026-11 — Bodyweight work-up hints start from last time (v0.708.0 / app 0.508.0)

- **The problem:** a program's target filled every set's hint, so 5 × 10
  pull-ups showed "10" in each box even for someone at 3 a set, and ticking an
  empty box logged 10.
- **The rule:** for a movement logged as reps or time with no weight (a
  bodyweight move working up to its target), a target set's hint is last
  time's value for that set. Ticking an empty box logs that. The target stays
  in the scheme line ("Today 5 × 10").
- **Unchanged:** the first time (no last time for that set), warm-up sets,
  and any weighted movement or set with a weight (5/3/1, programs with a
  training max) keep the target as the hint. A set beyond last time's count
  takes the target.
- **Where:** `workUpHint` in `src/app/exercise/day-log.tsx` (web) and in the
  app's `MovementSetsViewModel`; no server change.
- **Also:** ROADMAP wording for PC play time (maybe a small program on the PC;
  the ROG Ally is covered) and for ice-time (it reads the rink's schedules
  today; the open item is picking up each season's new links on its own).

## 2026-11 — Monthly tests compare with the last test (v0.707.0 / app 0.507.0)

- **The problem:** a test's "Last time" (and the greyed hints inside it) was
  the last day the move was done. The plank isn't in any Core rotation, so
  that was usually last month's test; but Isometric's wall sit, dead hang and
  push-up hold are also in its regular workouts, so their "last time" was a
  3 × 30s day, not last month's max.
- **What counts as a test day** (`src/lib/workouts/test-history.ts`): tests
  aren't tagged when logged, so it's recognised by shape: the most recent
  earlier day on which every hold in the test was logged with exactly one
  set. The test is one max hold each; the regular workouts do 2–3 sets. It
  works on existing history with no migration. A day where the holds were
  done one set each outside a test would count too; that's rare.
- **Where it shows:** the test card (the plank's "Last time …"; Isometric's
  "Last time 1:35 · 1:02 · 0:48" until one is logged) and the hints in the
  test's logger (`loadMovementLog(..., test)`, `workouts/sets?test=1`). The
  same holds opened from a regular workout still show the last workout. A
  swap shows the swapped movement's history, as before.
- **App 0.507** shows the same; the plank card needed nothing (the day
  payload's `last` is the last test for test movements).

## 2026-11 — Full Content-Security-Policy; Vitest 5 (v0.706.0 / app 0.506.0)

Both were optional follow-ups from the threat review; done now so the header
and the audit are both complete.

- **The policy** (`src/lib/csp.ts`, set by `proxy.ts` on every request it
  sees, redirects included):
  `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic';
  style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;
  font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self';
  form-action 'self'; frame-ancestors <FRAME_ANCESTORS or 'self'>`.
- **Scripts:** a fresh random nonce per request goes on the request's policy
  (and `x-nonce`); Next reads it and stamps every script it renders.
  'strict-dynamic' lets the chunks those scripts load run. Every HTML page
  was already rendered per request, so nothing loses static rendering.
  Kairos has no inline or third-party scripts of its own.
- **Styles stay 'unsafe-inline':** the UI sets colours through `style`
  attributes everywhere, which a nonce can't cover. Inline styles can't run
  code, so the script rule is where the protection is.
- **No `upgrade-insecure-requests`:** Kairos is also reached over plain HTTP
  on the LAN, where that directive would break every asset.
- **Dev only:** `'unsafe-eval'` (React's dev error stacks) and `ws:`/`wss:`
  for hot reload.
- **`FRAME_ANCESTORS`** still widens framing exactly as before;
  `X-Frame-Options: SAMEORIGIN` is still sent when it isn't set.
- **Vitest 5.1 with Vite 8** (exact). Test-only, never in the image; the
  config needed no change. `npm audit` (dev included) is now clean.
- **App 0.506:** the Game time screen shows the ROG logo for `"ally"`, from
  one ordered list like the web, so an unknown source draws nothing.

## 2026-11 — ROG Ally as a third game-time source (v0.705.0)

Collector 5.0.0 adds a third source, `"ally"`: per-app usage on a handheld
Windows PC from Microsoft Family Safety. Its minutes are already merged into
the credited total on the collector's side. The payload shape is unchanged:
`"ally"` can now appear in a friend's `platforms` list and in a game row's
`platform`.

- **No ingest, schema or minutes change.** The ingest route stores
  `platforms` as given (comma-joined) and each title's `platform` as given; it
  never branched on the value.
- **The icon:** `PlatformIcons` (`src/components/game-cards.tsx`, the /games
  household cards and the per-kid detail) now draws from one ordered list
  (Xbox, Steam, ROG Ally), each its brand mark in its brand colour. The
  Ally has no logo of its own (it's sold under ASUS's Republic of Gamers
  brand), so it shows the ROG mark from Simple Icons (`republicofgamers`,
  #FF0029), the same source as the Steam glyph, labelled "ROG Ally". 0.704
  first shipped a generic handheld outline; it was replaced before deploy.
- **Unknown values draw nothing.** A source not in the list is skipped (no
  icon, no crash), and the hover title names only the known ones, so a future
  source needs only a new list entry.
- **Branching checked:** nothing else in the web reads `platforms` or a
  title's `platform` by value. Top games merge by title only, so a game played
  on two sources still shows once.
- **App:** the Game time screen gets the same icon in a follow-up release; it
  reads the same `platforms` list from `/api/v1/game-time`.

## 2026-11 — Late classes in Catch up; paused classes in the app (v0.703.0 / app 0.505.0)

- **Catch up lists every late class.** A class with nothing overdue that's
  still set to finish after its deadline (a whole-year Geography ending in
  June, say) wasn't listed, because there was nothing to restart. It's now
  shown locked beside the behind ones, without an overdue count, so every
  class that runs past the year is in one place. It still isn't moved.
- **"Falling behind" after a re-baseline:** the tag means an undone lesson
  dated before today. A re-baseline leaves none, so the tag clears until a
  lesson is missed again; a locked class keeps it. Now covered by a test.
- **API:** school progress rows (`/api/v1/school` and the dashboard) carry
  `paused`, `done` and `total`; the app shows "paused" and done/total for a
  paused class instead of a finish date.

## 2026-11 — Pausing a class for one student (v0.702.0, migration 154)

For a class a student should work through at their own pace, with no
schedule to fall behind on.

- **One switch per plan** (a plan is one student's class): Pause / Resume on
  each published plan in Curriculum plans, with a "paused" badge.
- **Paused means one open item.** Only the next undone unit (plan order) has
  work; later units lose their pending work and dates, so nothing is
  scheduled ahead. On pause, that item is due on the class's next meeting day
  (today if it meets today), even if it was dated later or is overdue.
- **Never late.** Once a day, before the school views read anything,
  `rollPausedPlans` moves a paused class's open item that's now in the past to
  the next class day. Rolling (rather than `lateAfter`) keeps every overdue
  count, the app and past days' stats right without teaching each of them a
  new rule: past days never hold a paused item.
- **One a day, more if they want.** Finishing the open item (any path:
  `syncPlanUnitDone` is the one hook) creates the next, due on the class day
  after today. It shows under "Do some extra work", so the student can pull it
  into today and keep going. Reopening an earlier item makes it the open one
  again.
- **Progress shows what's done:** a paused row reads "paused" and done/total,
  with no pace tag or finish date. Catch up, compress, the term compile and
  the year calendar's overflow all leave paused plans out.
- **Resume** lays out every remaining unit from the next school day at the
  plan's own pace (re-fit if it's fit to term), even past the deadline.
  Unpublishing a plan clears the pause; republishing schedules it normally.
- **App:** shown as "paused" with done/total from app 0.505 (server 0.703).

## 2026-11 — Re-baselining school work that's behind (v0.701.0)

Some students had fallen well behind on curriculum plans that would still
finish before the end of the year. Being behind never reshuffles a schedule
(`reschedulePlanForward` only moves future work), so the overdue lessons piled up as late work.
Now an admin can restart it.

- **Where:** a Catch up section at the top of Curriculum & schedule, shown
  only when someone has overdue plan work. One button per student and a
  Re-baseline all; each asks for a confirm that names the restart day.
- **What moves:** every undone unit of a behind class (overdue, today's and
  future), oldest first by plan order, from the **next school day after
  today**. Today's work moves too, or yesterday's lessons would land after
  today's. It's meant to run after school is done for the day, so work not
  yet logged isn't moved by accident. Excused (skipped) items stay put;
  completed ones are never touched.
- **When a class is skipped:** the deadline is the end of the class's own
  window (the last term's end for a whole-year plan, its term's end for a
  one-term plan, so a term class re-baselines against its term). A plan at
  its own lessons per day that would finish after that is left alone, and
  shown locked: some students' work deliberately runs past the semester for
  them to self-manage. A **fit-to-term** plan re-fits to its deadline instead
  (extra items on the first days, as when it was published) and is never
  skipped.
- **What updates:** the task's due date, the school work's start date (null
  for tests, as everywhere) and the plan unit's scheduled date. Every admin
  screen reads those (Student work, plan view, the year calendar, the School
  card), so they're all current at once. The first planned date is kept in
  `originalDueDate`, so a lesson still reads "moved from …". A unit whose task
  was completed but whose `done` flag never caught up is fixed on the way.
- **Worked out twice:** the preview and the apply each work it out from the
  database, so a stale page can't move the wrong things; a second run on the
  same day moves nothing (nothing is overdue).
- **Known effect:** past days stop counting the moved lessons as missed,
  because they're no longer due on those days. That's the point of a
  re-baseline, but it does make earlier days' completion look better.
- Curriculum plans now show "fit to term" on plans that use it.

## 2026-11 — Next.js 16 (v0.700.0)

Its own release because it's a major version. Reason: the last production
audit warning was Next 15's bundled PostCSS (build-time only, not exploitable
here), and only Next 16 drops it. `npm audit --omit=dev` is now clean. React
stays at 19.2.8 (Next 16 needs 19.2 or later); `@types/react` 19.2.18 and
`@types/react-dom` 19.2.7.

- **`src/middleware.ts` is now `src/proxy.ts`**, exporting `proxy`. Same gate,
  same matcher, same headers. Proxy is always the Node runtime and refuses a
  `runtime` option, so that line went (0.699 had set it to Node anyway).
- **Builds use Turbopack** (Next 16's default). There's no custom webpack
  config, so nothing to port. The companion-sprite route builds file paths at
  runtime, which made Turbopack trace the whole project (source, docs, tests)
  into the server output; `turbopackIgnore` comments on those two calls keep
  it out. `public/` is copied into the image separately, as before.
- **`next lint` was removed by Next 16.** No ESLint config or package was ever
  installed, so the `lint` script was dropped rather than replaced. The type
  check (`scripts/preflight.sh`, and `next build` itself) is the check.
- **`tsconfig.json`**: Next 16 rewrote `jsx` to `react-jsx` and added
  `.next/dev/types` (dev and build now write to separate folders). Committed
  so builds don't modify a tracked file.
- **Checked and not affected:** no sync `cookies()` / `headers()` / `params` /
  `searchParams` access (the type check passes), no `revalidateTag`, no
  parallel-route slots, no `scroll-behavior` override, no AMP or runtime
  config, `next/image` unused and image optimization already off. Node 22 in
  the Docker image meets the 20.9 minimum.
- **Not changed:** the dev-only test tools (Vitest 3 and its Vite) still show
  audit advisories. They never reach the image; moving to Vitest 5 is a
  separate job.

## 2026-11 — Sign-in required everywhere on the web, parents only; threat-review fixes (v0.699.0 / app 0.504.0)

From the code-level threat review (13 Nov):

- **The web always requires a parent's sign-in.**
  - Before, web actions checked nobody unless `REQUIRE_LOGIN` and
    `SESSION_SECRET` were set as container variables, because the edge
    middleware couldn't read the database.
  - Now middleware runs on the **Node runtime** and checks every request
    through `web-gate.ts` against the database (the DB-stored secret, the
    user, credentialVersion and role). That one implementation is shared with
    `currentUser` / `isAdmin`.
  - `REQUIRE_LOGIN` and the Device page's "Require sign-in" switch
    (`setRequireLoginAction`) are gone.
- **Web sign-in is for admins only.** A shared screen is signed in by a parent
  and keeps acting for the household, which the guards already allow for an
  admin. A child's account is refused at sign-in ("use the app"), and a
  child's existing web cookie stops verifying. Children use the phone app
  (device tokens, untouched).
- **First run** (no active admin with a password) stays open so setup can
  happen. Once closed, it stays closed for the life of the process.
- **The PIN is a nuisance guard, not security:**
  - 3 tries per 15 minutes, keyed per device, so one person can't lock a
    parent out elsewhere;
  - 4–8 digits still;
  - the unlock cookie is signed with a key that includes the PIN hash, so
    changing or clearing the PIN ends every other device's unlock;
  - with no PIN, a signed-in parent is admin.
- **Headers.**
  - `X-Content-Type-Options: nosniff` and `Referrer-Policy: same-origin` on
    every response (`next.config.ts`).
  - Middleware sends CSP `frame-ancestors` (default `'self'`, plus
    `X-Frame-Options: SAMEORIGIN`). The `FRAME_ANCESTORS` variable can widen
    it for a dashboard that embeds Kairos.
- **Sign-in `next` redirect:** `/\evil.com` was accepted and the browser
  read it as `//evil.com`. `safeNext` (`src/lib/safe-next.ts`) now refuses
  backslashes, control characters and `//`.
- **Calendar-feed address filter:** `dns.lookup` returns IPv4-mapped IPv6 as
  `::ffff:7f00:1`, which the old string check let through. `isBlockedIp` now
  parses IPv6 to bytes and catches mapped, compatible, NAT64 (64:ff9b::/96)
  and 6to4 (2002::/16) forms, plus bracketed literals and zone ids. It also
  blocks 192.0.0.0/24 and 198.18.0.0/15.
- **One minimum password (8)** everywhere (`MIN_PASSWORD` in auth.ts). The
  phone join/reset flow had allowed 6; app 0.504 matches.
- **Co-op propose and vote** web actions now `requireCanActFor` the person.
- **Unguarded helpers moved out of `"use server"` files**, since every export
  there is a callable action. The build manifest registered all 376; IDs are
  random per build and these weren't shipped to browsers, so this was defence
  in depth. The moves:
  - the school approve/merge cores, `persistClass`, `meetingEventData` and
    `WEEKDAY_TOKENS` → `school/structure-core.ts`;
  - `addSchoolWorkToTodayCore` and `reschedulePlanForward` →
    `school/plan-core.ts`;
  - `setSubscribedRemindersCore` → `calendar/subscribed-reminders-core.ts`;
  - `loadPauses` → `queries/pause-list.ts`.
- **Smaller fixes:** the game-time ingest token is compared in constant time;
  the stale `auth/enroll` entry is off the public-route list; `loginUser`
  rate-limits by the same client address as the API (`clientIpFromHeaders`,
  honouring `REAL_IP_HEADER`).
- **Checked:**
  - unit tests (safeNext, isBlockedIp); DB tests (`web-gate.test.ts`: first
    run, admin-only, expiry, tamper, credential version, PIN-bound unlock);
  - a production build and the standalone server driven by Playwright:
    signed out → /login; `/api/v1` → 401 JSON; headers present; a child
    refused; a parent signs in and `/\evil.com` stays on site; PIN screen,
    a 4th wrong PIN refused, another device unlocking; first run open.
- **Reviewed and sound:**
  - password hashing, signed cookies, device tokens, invite codes, and
    forgot-password not revealing who has an account;
  - all 186 guarded API routes, ownership on every by-ID change, and
    parent-only role checks;
  - uploads, the sprite route, and the absence of risky HTML or links;
  - no committed secrets.

## 2026-11 — Security updates: Next.js, Prisma, Nodemailer; image endpoint off (v0.698.0)

- **Next.js 15.5.21 → 15.5.29.** This fixes two critical unauthenticated
  remote-code-execution advisories in the image optimizer (crafted AVIF / SVG),
  a server-action denial of service, and SSG/ISR cache poisoning. It's a patch
  within 15.5; no code changes were needed.
- **`images: { unoptimized: true }`.** Nothing uses `next/image`, so
  `/_next/image` is switched off and now 404s. middleware.ts skips that path,
  so before this it was reachable without sign-in. Turning it off removes the
  surface whatever the advisories say next. Re-enable it only together with a
  current Next.
- **Prisma 7.9.0 → 7.10.1** (client, adapter-pg, CLI; pinned exactly, because
  `latest` points at an 8.0 release candidate). The flagged parts were the
  CLI's dev tooling, not the running app.
- **Nodemailer 9 → 10.5.0** (a process-global DNS cache reused the TLS
  servername across transports). The only breaking change is "Node 20+", and
  the image runs node:22. It ships its own types, so `@types/nodemailer` is
  removed. `send.ts` is unchanged.
- `npm audit fix` also updated indirect packages (sharp, nanoid,
  source-map-js) without breaking changes.
- **Remaining:** Next's own bundled PostCSS 8.4.31. It's build-time only (it
  processes Kairos's own CSS, never user input), and the fix is Next 16, so it
  waits for a planned 16 upgrade.
- **Checked:**
  - preflight (full type check);
  - a production `next build`;
  - the standalone server: pages 200, `/_next/image` 404, `/api/v1/me` 401
    JSON;
  - Nodemailer 10 loads via both `require` and `import`, and sends through a
    JSON transport;
  - vitest.
  Real SMTP delivery wasn't tested here; Admin → Settings → Email → Send test
  is the check after deploying.
- The code-level threat review is next. Its findings will be reported before
  any fixes.

## 2026-11 — Three decisions recorded (docs only, 13 Nov)

- **Hockey trusts the rink's own numbers.** "Full" comes from the rink's
  `RemainingSpots`, passed through unchanged by ice-time, even when it
  disagrees with enrolled / max. A rink can show "2/3, Remaining spots: 0"
  while it holds a dropped spot (seen 13 Nov, on the rink's own page too).
  Kairos follows the rink: it never offers a spot the rink won't sell, and the
  count flips to open on the next read after the rink frees it. This is not a
  bug, so there's no "held" state and no max − enrolled override.
- **Minecraft Java stays partly tracked.** No server will be hosted, so exact
  play times (server log / RCON) are not pursued. The collector's `ally`
  source covers app-open time on a managed Family Safety PC; a shared or
  unmanaged PC stays untracked.
- **Growth lost to switches before 0.697 is not restored.** Switches aren't
  logged, so it couldn't be rebuilt exactly, and it won't be patched by hand.

## 2026-11 — Switching characters keeps growth with the one that earned it (v0.697.0, migration 153)

A child reported losing a newly hatched character's progress after switching
it out and back. Run against a real database, three things turned up:

- **Bug: `growthBanked` was an INTEGER** (migration 121, from when growth was
  whole squares). Since 0.603 a day can be worth part of a square, so banking
  2.33 stored 2, and under half a square stored 0. Every switch lost (or
  gained) up to half a square.
  - Migration 153 makes it DOUBLE PRECISION.
  - Fractions already rounded away can't be recovered, because switches
    aren't logged.
- **Rule changed: a day was credited to whoever held it at its end.** That
  was the 0.603 rule. A character hatched and switched out the same evening
  lost its hatch day to the next one, which is the reported case.
  - Now the outgoing character banks everything, today so far included.
  - The incoming one stores `tenureCreditOffset` (the day's credit at the
    switch) and counts only what's earned after it, capped so it never goes
    negative. The day is split at the switch.
  - A first companion gets the whole day. Perfect weeks still go to whoever
    holds the week when it ends.
- **Rule changed: switching away mid-deepen reset the deepen.** Now its
  progress is banked (`deepenBanked`), and on return deepening restarts from
  the banked amount.
- `test/companion-switch.test.ts` runs `activateCompanionCore` and
  `loadProgression` against a database, with the clock set to specific days.
  It covers:
  - away and back the same day;
  - parts of a square;
  - the hatch-day case;
  - a day split at the switch;
  - a list that grows after a switch;
  - deepening resuming.
  It skips without `DATABASE_URL`. It loads the database modules lazily, so
  it needs no generated client to skip.
- The earlier "random switch histories sum exactly" test was a pure model. It
  could never have caught a column type, so this one runs the real code.

## 2026-11 — Growth pace and egg rarity checked against real data: no change (docs only, 13 Nov)

- From a scoring snapshot, the target was an egg about every three weeks, with
  rares feeling about right as they are.
- The children's usual completion (about 60–75% of each day's list) gives
  4.3–5.2 growth a week, so an egg every 2.3–2.8 weeks: on target. Full
  completion with perfect weeks is about 1.3 weeks.
- Egg luck there is 0.3–0.5, so rare or legendary comes up on about 16–22% of
  hatches. A family-goal target of 15 days means finishing about half the
  list.
- Nothing changes: 12 to adult, 6 to deepen, a +2 perfect week, the rarity
  weights in `rarityWeights`, and a target of 15.
- The snapshot is at Admin → Settings → Scoring & rewards (`/admin/season`;
  older docs called it the Season planner). It holds household names, so it
  stays out of the repo.

## 2026-11 — Admin auto-lock, full-body moves, one heat range, web Remaining sets gone (v0.696.0 / app 0.503.0)

- **Admin auto-lock after idle time.** `adminIdleMinutes` (5, 15, 30, 60 or
  240; default 240) in Admin → Settings → Device, shown only when a PIN is set.
  - The unlock cookie keeps its `expires.signature` format, so the edge check
    in middleware.ts is unchanged; only its length moved from a fixed 4 hours
    to the setting.
  - `AdminIdleLock` (admin layout, client) calls `touchAdminAction` on every
    admin page and on taps or typing (at most once a minute).
    `touchAdminSession` re-issues a still-valid cookie with a fresh expiry and
    never starts an unlock. When the time runs out the page goes to `/unlock`.
  - The layout guard alone only covers hard loads, which is why activity is
    tracked on the client.
- **Full-body moves split** (involvement.ts).
  - Lifts get the muscle that drives them: cleans, snatches, thrusters and
    the sandbag over shoulder → Legs; clean and press / jerk → Shoulders;
    Turkish get-up → Core; mid-thigh pull → Back. They now count for that
    muscle's progress like any of its own lifts.
  - Conditioning moves (burpee, bear crawl, jump rope, slams, wall ball,
    throws) carry `endurance` and no muscle. Logged as sets outside a
    conditioning workout, they add minutes to the heart: their time, or one
    minute a set (`heartMinutes`), as a conditioning entry. Inside a
    conditioning workout the workout's minutes already count, so nothing is
    added twice.
  - A move filed under a real muscle (rotational slam under Core) keeps that
    muscle and adds no heart minutes. Mobility moves stay out.
- **One heat range.** `buildHeat` builds only "12w", the one both clients
  read (`HeatGroupSummary`). `ranges` stays an array so the contract and old
  phones are unaffected. The web's unused saved range preference
  (`kairos.heat.range`) is gone.
- **Web Remaining sets removed** (`day-log.tsx`), matching app 0.502. Hints
  are last time's or the program's weights.
- **Web all-day form** uses the app's rule (`timeInvalid`): an all-day event
  can't end before it starts, and a timed one must end after it starts.
  - The end goes red (`TimeSelect invalid`, the end date's border) and Save
    stays off until it's fixed.
  - A repeating series is never invalid, because its end is a time only.
- **App pop-ups:** all 43 stock `AlertDialog`s (22 files) are now
  `AnimatedDialog`. `AnimatedDialog`'s content sits in
  `Column(Modifier.weight(1f, fill = false))`, so long content shrinks before
  the buttons leave the screen, as Material's dialog does.
- **Decisions recorded, no code:**
  - Push stays local; self-hosted UnifiedPush (ntfy) is the noted path if
    instant server pushes are ever wanted, never FCM.
  - The web keeps Personal mode as an unadvertised admin option.
  - Built-in event-kind colours and the web personal-view tweaks (#2, #4)
    are dropped.
  - The collector's `_post` default timeout goes from 20 to 5 the next time
    the collector is changed.
- **XP calibration is still open.** 0.603 replaced incubation XP with growth
  (12 to adult, then an egg) and tilted rarity by the last 14 days'
  completion, but neither has been checked against real data since. It needs
  a fresh scoring snapshot and a target pace.

## 2026-11 — Loose ends: shared web, PIN stays, one-offs never pause, dead heat code (docs; app 0.502.0)

- **The web is a shared device.** It gets no personal settings: no sidebar
  settings icon, no personal defaults. Personal settings live in the phone
  app. Admin keeps its PIN on the web, because it is nearly always the shared
  screen. The ROADMAP items for a web settings area, personal defaults and
  "a parent's login grants admin" are dropped.
- **Hand-added one-off tasks never pause.** A household or personal pause
  silences only what Kairos schedules (`PAUSABLE_CATEGORIES`: chores and
  workout prompts). The "auto-suppress one-offs on paused days" item is
  dropped.
- **Remaining sets removed from the app** (0.502.0). The −5 / 0 / +5 row on
  the log-a-movement screen moved the grey hint weights of sets not entered
  yet. The row, `RoundStep`, `shiftBy`, `step` and the `shift` state are gone,
  so hints are last time's (or the program's) weights. The web logger's own
  "Remaining sets" (`day-log.tsx`) is untouched; whether it goes too is open.
- **Dead heat-map code removed from the app** (0.502.0): `HEAT_RANGES`,
  `HeatRangeChips`, `heatFills`, `heatAvailable`, `heatShade`, `HeatKey`,
  `HeatDetailDialog`, `HeatStat`. The server's `ranges` stay: both clients
  read the "12w" range for `HeatGroupSummary`. API.md had called them "for
  older phones"; corrected.
- **ROADMAP cleaned against the code.**
  - Ticked as done: device modes, per-resource ownership, personal views, the
    dashboard follow-up prompts, recurring tasks, per-device revocation, the
    Authelia bypass, the Room page cache, app offline support, the API
    surface, calendar phases and cycle-based workouts.
  - Removed as superseded: the FCM notifications epic (local notifications
    instead), the retired game-time allowance, PWA and a native wrapper (the
    native app), expanding subscribed repeat rules, the one-time Class pop-up
    (the app goes straight to the class form), web gestures, the old
    companion-eras idea line (built; essence lives on in the collect
    mechanic), and the duplicate personal Bible plan lines.

## 2026-11 — Every migration registered; docs brought current (v0.695.0, web only)

- `MIGRATIONS` in `src/lib/version.ts` had stopped at `127_marine_corps_birthday`
  while `prisma/migrations` reached `152_person_pause`. Deploys were unaffected,
  because Prisma applies the folder. But `/about` compares the database against
  this list, so a partial upload missing any of 128–152 would have read as "all
  applied". All 25 are now appended in order. The rule stands: a release that
  adds a migration appends it at the END of `MIGRATIONS` in the same change.
  Check it with `ls prisma/migrations` against the list's last entry.
- The docs were audited against the code and the `CHANGES` history.
  - ROADMAP's "Current status" had sat at 14 Oct (0.581 / app 0.389). It was
    rewritten from 0.582–0.695 and app 0.390–0.501.
  - Finished items were ticked: the school catch-up note (fixed in app 0.288),
    subscribed-event reminders and class-form parity in the app, carries on
    the map, and midnight rollover.
  - README now covers the workouts rework and the Hockey page, and says
    Shopping instead of Groceries.
  - ARCHITECTURE gained rows for `training-heat.ts`, companion-lift stepping
    with bell sizes, `chart-tip.tsx`, the full-page rule, `SECTION_CARD` and
    `DayRollover`, and now describes preflight's real Prisma client.
  - API.md's inventory lists the newer workout routes and notes 0.694's
    unchanged shape.
- Minecraft Java is documented from the collector's code, not the old note. It
  is partly tracked through the `ally` source on a managed Family Safety PC
  when `GAME_APPS` lists the launcher, and untracked on a shared or unmanaged
  PC. Exact play times still need a decision (host the server for RCON).

## 2026-11 — Companion lifts step only after Easy; bells step by sizes owned (v0.694.0, web only)

- v0.665 stepped a companion set up when that set reached the top of its
  reps OR the movement felt Easy, so on a fixed scheme (5 × 12) finishing
  every rep bumped every set however it felt — a Solid reverse fly got +10.
  Now it steps only when last time felt Easy AND that set reached its reps;
  Solid, Hard, Too hard or no answer holds. A range still climbs a rep per
  set to the top, then holds there until Easy. A program's own main lift
  (`progress`) and 5/3/1 waves are unchanged.
- The step's size came from the plan slot (`role.lower`): a fly placed in
  the 5/3/1 Hinge slot (good mornings, 5 × 12) stepped 10 lb. It now comes
  from the movement done (LEGS or DEADLIFT → lower), a swap included.
- Dumbbells and kettlebells (`bellOf`) step to the next size in the
  household's equipment list (`bellSizesFor`, Admin's sizes, same unit):
  10 → 20 with 5, 10, 20; at the heaviest bell it holds (a range stays at the
  top of its reps). Light-week 80%, estimates and main-lift steps land on a
  bell owned (`bellAtOrUnder`, `nextBell`). No sizes listed: steps as before.
- The "Try … for your top set?" suggestion (no program target) needs Easy
  too (was Easy or Solid) and names the next bell owned, or nothing at the top.

## 2026-11 — Endurance chart pop-ups; roadmap tidy (v0.693.0, web only)

- `useChartTip` now on the Cardio page's pace chart (transparent r=10
  targets drawn last, over the best ring), its weekly bars, Conditioning's
  weekly bars and a workout's attempt dots (`Dots tips`). Bars take the
  whole column as the target so an empty week can be pointed at; the
  Workouts cards keep plain bars, since each card is one button.
- The pop-up flips below only near the top of the SCREEN (was: of the
  chart), so a tall bar's pop-up stays above it.
- Conditioning's attempt dots were still the old amber; now
  `CONDITIONING_COLOR`, lighter for other attempts.
- Roadmap: the Android "rest of the native client" line ticked — Room and
  WorkManager shipped, the phone camera scans the `kairos://join` QR, FCM
  was replaced by local notifications.

## 2026-11 — Chart hover pop-up (v0.692.0, web only)

- `components/chart-tip.tsx`: `useChartTip()` + `<ChartTip>` replace SVG
  `<title>` tooltips (slow, plain, never on touch). A mark spreads
  `markProps(title, detail)` and carries `data-tip`; a mouse shows it on
  hover, a tap keeps it until the next tap anywhere (a document
  listener while it's open). It sits above the
  point, or below when within ~50 px of the chart's top, clamped to the
  chart's width. Marks keep an `aria-label` with the full text.
- Used by LineChart (replacing its tap-for-a-line-under-the-chart), Compare's
  bars and the plank-test chart.
- Dropped from the roadmap: the household progress overview in Admin
  (covered by the Workouts cards, Compare and Admin → Exercise per person)
  and the shared-element card animation.

## 2026-11 — Edit plan and HIIT builder restyled (v0.691.0, web only)

- `SECTION_CARD`, `SECTION_LABEL` and `CHIP` in `exercise/buttons.ts` are the
  full pages' shared section card, its uppercase label and the filled choice
  chip (as on Family WOD and Pause).
- Edit plan: the intro paragraph and "leave blank" hints are gone (no
  explanatory text in the UI); Schedule card holds Starts / Ends (blank reads
  "Now" / "No end"), Pause / Resume and Order of the day; day rows are white
  cards, today ringed in the accent.
- HIIT / CrossFit: Workout (pick, or name and type), Movements (chips) and
  Result (result and notes) cards, then the filled Log workout button. No
  behaviour changes.

## 2026-11 — Carries on the map; endurance rises and eases (v0.690.0 / app 0.500.0)

- Carries were FULL_BODY, which has no place on the map, and their assisting
  credit stopped counting once assisting work fell to ¼ (v0.689). Now farmer
  carries and holds are Arms (grip) with back, core and legs assisting;
  suitcase / one-arm / offset carries are Core; overhead carries Shoulders.
  A movement filed under Full body that the table knows takes the table's
  primary; any other filing still wins.
- Endurance used the old streak rule (red at 200 weighted min for five
  weeks, and stayed). Now: 60 weighted minutes is an active week, 4 of 6
  active is pale yellow, a 4-week average of 120 yellow, and progress on the
  6-week average against 12 / 26 weeks back gives orange (+10%), dark orange
  (+20%) and red (200+ a week, +15% and +25%). Same 2-week rise, 3-week ease.
- Roadmap: ticked cardio graphs, sport/stretching/isometric, HIIT/CrossFit
  and its pool, multiple sets — all shipped earlier.

## 2026-11 — Heat map earned by progress, not streaks (v0.689.0 / app 0.499.0)

- The old rule warmed a group a step per trained week and capped at red with
  any new best in six weeks, so steady training filled the map red in about
  six weeks and kept it there. Arms read red from bench, rows, press and
  pull-ups counting half a set each.
- Now: trained regularly (4 of the last 6 weeks) is pale yellow; colour above
  that comes from progress — each main movement's best of the last 3 weeks
  against 12 and 26 weeks back, averaged. 3% / 6% over 12 weeks for yellow /
  orange; dark orange adds 12% over 6 months; red is 8% over 12 weeks and 18%
  over 6 months (around month 6–7 of steady progress, or a strong block).
- It rises at most a step every 2 trained weeks and eases a step every 3 when
  progress stops (a step a week when down 5%), never below pale yellow while
  trained regularly. Missed weeks and blue work as before.
- Assisting work counts ¼ and can't make a week alone; ½ and can when the
  group had no direct work in 12 weeks (bodyweight-only routines).
- Holds never count for progress or loss. A program start moves the 12-week
  comparison window to its first weeks; the 26-week one isn't moved.
- Long-term progress is a pop-up line ("+31% since you started"), not a map
  toggle or stars — the user found both too busy. Endurance is unchanged.

## 2026-11 — Heat map from real data; one-person pauses in Admin (v0.688.0 / app 0.498.0)

- Checked against a household export: Legs read grey ("back squats max down
  12% for 2 weeks") and Back "bent over row max down 30%". Two causes, not the
  holds: (1) a 5/3/1 program started 2026-11-02 and its sets come from a
  training max below the old heavy singles, so each week looked like a loss;
  (2) the older logs kept only the day's top set, so those weeks scored under
  the two-set bar and didn't count as trained.
- Fixes in `buildTrainingHeat`: `fresh` (each `PersonProgram.startedOn`)
  limits the decline lookback to weeks since the latest program start, so a
  program is judged against itself; a day with exactly one logged set of a
  main movement counts its week as trained. On the export, Legs goes to the
  top step ("trained 6 of the last 6 weeks · back squats max up 10%") and Back
  likewise; Arms stays where it was.
- One-person pauses: `Pause.userId` (migration 152; null = the household).
  Admin → Calendar → Vacations & pauses gets Who (Everyone or a person). A
  person's pause skips their chores (chores/generate) and workout prompts
  (workouts/generate, as `ownPaused`), clears their pending ones on those days
  (`clearPausedTasks`), marks their own calendar instead of the family's, and
  shows on their Pause page as "set by a parent" (`WorkoutPauseInfo.kind`
  "admin", no End). Household banners and the board's pause stay household-
  only. Each person's own sick / injured / vacation pause stays on their
  Workouts menu.

## 2026-11 — Holds not judged for decline; reason line; midnight rollover (v0.687.0 / app 0.497.0)

- Training heat: time-only sets (holds) can still set a new best but are left
  out of the decline ratios. Isometric and core days prescribe a time (20 s,
  45 s, 1:00), so a shorter hold isn't a loss; with holds in the week's
  movements the median ratio (lower middle for an even count) read as a
  decline every week, cooling Legs to grey despite steady squats.
- The map pop-ups (web and app) show the group's line ("trained 6 of the last
  6 weeks", "… max down 8% for 2 weeks", "Sore …") under the headline even when
  the week has rows, so the colour is explained.
- Midnight: web `DayRollover` (in the root layout) refreshes the page when the
  local day changes (checked each minute and on becoming visible); the app
  bumps `dataRevision` and Home's refresh when `LocalDate.now()` changes
  (checked each minute). Client-held state that started from the old day (an
  open day log's chosen date) keeps it until reopened.

## 2026-11 — Web Additional flow, training-kind colours, plan end date, sore holds (v0.686.0 / app 0.496.0)

- Web day: one "+ Additional" at the bottom (the app's flow). Its pop-up opens
  full pages: Conditioning (`ConditioningPage`, a Pick · Generator switch;
  Create new is the HiitBuilder), Family WOD, Strength / Sport / Something
  else (`CustomWorkoutForm` with `initialCategory`, via DayLog's `extra(d,
  kind, done)`), Cardio (`AddCardioPage`, the same page as the Cardio card's
  Add), Mobility / Stretching / Isometrics. The Conditioning section shows
  only with a pick to make or a one-off result; "Log an additional workout"
  under the day is gone.
- Weekly training and the cardio / conditioning charts: Cardio #0ea5e9,
  Conditioning #c026d3, Sport #65a30d (were Chest's red, Core's amber and
  Upper back's green). Muscle-group colours are unchanged.
- Weekly plan end date: setting `weeklyEnd:<userId>` (web Ends on, app Ends
  on, API `POST workouts/plan/start {end}`; `GET workouts/plan` returns
  `weeklyEnd`). Task generation skips days after it, like the start date.
  Programs still end on their own.
- Sore spots hold the heat map: each spot holds the groups its area's
  loading movements belong to (`soreHeatGroups`, from the Hurt-day table,
  plus Lower back), from the day it was marked until Better. Held weeks that
  weren't trained don't cool the group; the line reads "Sore · not cooling
  while it heals".

## 2026-11 — One Family WOD button; training maxes locked (v0.685.0 / app 0.495.0)

- The Family WOD page shows one button: New family WOD for a parent,
  Suggest one for anyone else (a parent's suggestion was the same thing with
  an extra step).
- Training maxes on the running program are shown, not edited (web program
  card, app Programs). They hold for the program and change at a cycle's end
  (Next cycle / with changes) or by restarting it. `setProgramMax` and the
  route stay for the setup and cycle-end flows.
- ROADMAP tidy: sport events → workouts is done (the "did you do it?"
  prompt); overdue Phase 2 superseded by the overdue window and Skip overdue;
  the per-person pause is done for workouts, open for chores.

## 2026-11 — Range calendar, nine buttons, wider Workout days, full-screen overlays (v0.684.0 / app 0.494.0)

- Pause workouts drops the 3 days / 1 week / 2 weeks chips and the date
  inputs for a month calendar: first tap the first day, second the last
  (capped at 180 days), a third starts again; the range is tinted, the ends
  filled, today ringed, past days off. Web `RangeCalendar`, app
  `PauseRangeCalendar`.
- The Workouts menu is nine icon buttons, three to a row, on both: Edit
  plan, Log workout, Routines; Browse workouts, HIIT / CrossFit, Calculator;
  Family WOD, Pause, Recent. Family WOD and Pause show what's on under the
  label (the next WOD's day or suggestions waiting; "Until Nov 14" / "From
  Nov 20"). Web `ActionButton` moved to `action-button.tsx`; web HIIT /
  CrossFit opens the existing HiitBuilder as a step. New icons: People/Users,
  Pause, Clock.
- Web Workout days: 18px squares (were 14) and as many weeks as the card's
  width fits, 16 up to 52, measured with a ResizeObserver.
- The other web content overlays (chores and school cards, money and admin
  money forms, game detail, add school work, a person's workout launcher,
  admin chore move, movement library, book progress, addresses, tasks, the
  calendar's add-event windows) open full screen: the page background with
  the content on one surface in a column (up to 3xl; 4xl for events; 6xl for
  the workout launcher), edge to edge on a phone. Small pop-ups stay small:
  PIN and admin unlock, sign out, colour and avatar pickers, effort picker,
  catch-up, a day's log, shared tally, grocery quick edit, event popovers.

## 2026-11 — Full-screen web overlays; pie slices for any count (v0.683.0 / app 0.493.0)

- Web, Workouts: the person panel (opened from the grid) is full screen,
  content in a column up to 6xl so Workout days and Weekly training fit side
  by side without a scrollbar. The shared `Modal` (plan-file-panel; the
  conditioning picker's private copy removed) is now a full page — top bar
  with Back, page background, a 3xl column, Escape goes back — like the app's
  `FullPage`. `small` keeps a centred pop-up for short choices, confirmations
  and info (16 uses: the Additional menu, ⓘ and help, Finish early?, End
  program?, map and tap-a-day breakdowns). Add cardio, the plan builder and
  the weight calculator overlays went full screen too. Other sections keep
  their own overlays for now.
- Workout days: three or more groups are pie slices, no gaps, however many
  (supersedes v0.682's tiles). Past six the colours blur on purpose; tapping
  the day lists them.

## 2026-11 — Pages, not sheets; one Add flow (v0.682.0 / app 0.492.0)

- App rule: anything you search, fill in or step through is a full page
  (`ui/common/FullPage`: top bar, back arrow, the page background, white
  cards); small centred pop-ups only for short choices, confirmations, ⓘ,
  date pickers and the tap-a-day breakdown. No bottom sheets: Pick one /
  Build one, Add cardio, the plan file sheets, the routine picker and both
  swap-a-movement lists became pages; the warm-up, core and endurance
  helpers now draw through `FullPage`. The web keeps its Modal for now.
- One Add button on the day ("+ Additional"), replacing it in the
  Conditioning section and "Log an additional workout": Conditioning,
  Family WOD, Strength, Cardio, Sport, Mobility, Stretching, Isometrics,
  Something else. Cardio uses the Cardio card's Add page, so cardio is added
  one way; Strength, Sport and Something else open the log flow as a page.
- Conditioning is one page with a Pick · Generator switch ("Build one"
  renamed so it's clear the app makes it). "Write your own" became "Create
  new" and goes to the existing HIIT/CrossFit create page: this page picks,
  it doesn't write.
- Workout days: three or more groups draw as tiles (two across up to four,
  three across up to nine, a short last row sharing its width) instead of
  wedges or stripes.

## 2026-11 — Tap a day; Family WOD tidy (v0.681.0 / app 0.491.0)

- Workout days: a day with work opens a small pop-up listing each colour's
  group and the movements done in it that day. The cell drawing is unchanged
  (no cap on pieces); the pop-up is how a busy day is read.
- Family WOD's `people` comes back with the viewer first, then the
  household's order, so the person on the device leads the chips.
- The set/suggest page puts the day and workout on one card and who's in (or
  the note) on another.

## 2026-11 — Full pages for Family WOD and pauses; planned pauses (v0.680.0 / app 0.490.0)

- Family WOD and Pause workouts are full pages (web: person-panel steps
  `familywod` and `pause`; app: routes `FamilyWod`, `FamilyWodEdit`,
  `WorkoutPause`), each with a summary card on the Workouts menu. A day's
  "+ Additional → Family WOD" opens the set/suggest page in place of the day.
- A family WOD is for one date. A new one starts with nobody in: people are
  tapped in, "Everyone" last. Choices carry `movements` and `about` for an ⓘ
  pop-up, and names wrap instead of truncating.
- Personal pauses take a first day (today up to a year ahead) and a last day
  (at most 180 days long), so they can be planned; reason VACATION joins
  SICK, HURT and OTHER (stored as text, no migration). Several can exist; a
  new one makes room among the person's own (`fitPause`: inside ones go,
  overlapping ones are trimmed, one covering both ends is split). One not
  started yet is removed rather than ended.

## 2026-11 — Family WOD (v0.679.0 / app 0.489.0)

- Now and then, not on set weekdays: one `FamilyWod` per date (migration
  151) with a shared workout (`hiitWorkoutId`) and `FamilyWodMember` rows,
  `how` ASSIGNED (a parent put them in) or JOINED (they joined). A parent
  sets it from the Workouts page's Family WOD section or from a day's
  "+ Additional → Family WOD"; changing the people keeps anyone who joined.
- Anyone sees the day's family WOD at the top of the day, rest and paused
  days included. Members get the normal conditioning card (id
  `fwod_<id>`, so feedback has its own slot) with no Skip: it's an extra,
  done any time that day, never a missed day and never a workout task. Not
  a member: Join. Someone who joined can leave until they log; someone put
  in stays in. If the person's own plan has the same workout that day, the
  plan's card is the one.
- No results table: the board is the HIIT sessions logged under the
  workout's name that day (as every conditioning result is), ranked Rx
  before Scaled, best first, one row a person, "Best yet" when it beats
  every earlier result of theirs on it in that version.
- Suggestions (`FamilyWodSuggestion`): anyone, for a day from today up to
  60 days on, with an optional note. A parent approves (the set sheet opens
  with it, approving on save) or declines; the person can take it back
  while it waits. Parents are an unlocked admin or a signed-in ADMIN or
  PARENT; on the app, `role ADMIN` or `kind PARENT`.
- Choices are the shared, approved workouts only.

## 2026-11 — Workout pauses (v0.678.0 / app 0.488.0)

- Household pauses (Admin → Pauses) already kept workout prompts off their
  days; now they also stop the heat map cooling, drop out of "Is the plan too
  big?", silence day suggestions, read as rest on the strip and in Weekly
  training ("Paused"), and creating or removing one re-runs workout task
  generation.
- A person's own pause (`WorkoutPause`, migration 150): reason SICK / HURT /
  OTHER, today through a chosen day (3 days, 1 week, 2 weeks or a date, up
  to 90 days). Started and ended from that person's Workouts menu only; the
  person or a parent (`requireCanActFor`). One at a time: a new one replaces
  the person's own running or ahead. Ending it makes today a normal day.
  Its days behave like a household pause's, for that person only.
- `pause-run.ts` (`workoutPausesFor`, `pauseOn`) is the one place the two
  kinds meet; the strip sets `restPlanned` on paused days as well as
  `paused`, so older apps show them as rest. Logging still works on a
  paused day.
- "Keep N sets" and a rotating weekly lift order are dropped for now.

## 2026-11 — Weighted holds (v0.677.1 / app 0.487.1)

- Farmer hold, overhead kettlebell hold and plate pinch hold stay timed (so
  the isometric days and the hold timer work as before) and take a weight
  beside each time (`MovementLog.holdUnit`, `isWeightedHold` in library.ts);
  the weight is saved on the set like any other. The mid-thigh pull hold stays
  time only: the bar is pinned, so there's no weight to log. Their charts
  still follow the time.

## 2026-11 — Swapped days; sore spots only from the band-aid (v0.677.0 / app 0.487.0)

- A swap trades two weekdays' plans for one Monday-start week
  (`day-swap.ts`, setting `workouts.swap.<userId>`, kept four weeks back so
  history days read the plan they followed). One resolver, `planWeekday`
  (server `planDow`, `dayPlanWhereFor`), now stands behind every weekday
  plan lookup: the day page and logger, plan progress and task settling,
  workout task generation (prompts and strays move with the swap), the
  Workouts board and person cards (`PersonWorkout.swaps`), the dashboard and
  person page workout titles, programs, conditioning, Concept2 rows, lift
  next targets and the suggestions. Core rotation advancement and program
  rotations still count by the real weekday.
- The game card adds "Swap with <day>" when a later day this week lifts
  without leg work, has no game that day or the next, and neither day is
  already swapped. The day shows "Swapped with Friday this week · Undo"
  (`swappedWith`); Undo is the suggestion answer `swap`/`undo`.
- Sore spots: the "+ Sore spot" button is gone; spots come from a workout's
  "Something hurt?" (the band-aid). The strip under the map shows the
  band-aid icon, the area and Better, only while something is marked.

## 2026-11 — Ball moves log weight (v0.676.1)

- The eight medicine ball and slam ball moves in the movement library log
  weight and reps ("W"), and the core rotations ask for them that way. A
  test keeps every ball move weighted. `coreMetric` also asks for weight
  when an own workout lists a weighted library move as reps only.
- Migration 149 moves the existing movements and plan entries for those
  eight from REPS to WEIGHT. Sets already logged as reps stay as they were.

## 2026-11 — Smarter suggestions: hockey, balance, plan too big (v0.676.0 / app 0.486.0)

- Games vs practices (`sportKindOf`): the event type's new Game / Practice /
  Other setting (Admin → Calendar; migration 148, `EventType.sportKind`), else
  the title (" @ " / " vs " a game; Practice, Stick & Puck, Skate a practice).
  A tournament is 3+ games within 4 days (`tournamentDays`).
- Day cards, in order after back-from-a-break and a sore spot: tournament
  (Lighter week: the next four days are lighter days, unless already
  adjusted), game today or tomorrow with leg work (Lighter legs: a new Adjust
  mode `legs` — leg lifts at 70%, the rest as planned, not a light day for
  records; Swap legs: Hurt on a LEGS area with `why: "game"`, stand-ins from
  recent lifts), plan too big, push/pull balance, then hard days.
- Plan too big: a third or more of planned days (non-optional entries, from
  when they existed) with nothing logged over 3 weeks, at least 6 planned.
  Names the two weekdays missed most. Any answer — Pick days to drop (opens
  the plan editor), Smaller program (opens programs), Not now — asks again
  in 3 weeks (`workouts.toobig.<userId>`). Nothing is changed for them.
- Balance: pattern from the movement (or guessed by name). No pulling for 2
  weeks with 6+ pressing sets, or over 3 weeks 12+ pressing sets and at least
  twice the pulling. Only on a lifting day with no pull planned. "Add it"
  puts the pull done most in 8 weeks (else a row from the movement list) on
  today's first strength entry, for today only, logged into that entry, and
  never holding the day open (`PlannedMovement.added`).
- Swapping a leg day with another day of the same week is left for its own
  release: every place that finds a day's plan by weekday (the day page, the
  strip, workout tasks, the dashboard) would have to honour the swap.

## 2026-11 — Sore spots, hurt days rebuilt (v0.675.0 / app 0.485.0)

- One set of areas everywhere: "Something hurt?", sore spots and Adjust
  today's Hurt all use NECK, SHOULDER, ELBOW, WRIST, UPPER_BACK, LOWER_BACK,
  HIP, KNEE, ANKLE (Other only for "Something hurt?"). Hurt answers stored
  with the v0.658 keys read as their nearest (back → lower back, knee and
  legs → knee).
- Sore spots (`sore.ts`, `sore-run.ts`, setting `workouts.sore.<userId>`):
  one per area with the day it was marked and what marked it. Never cleared
  on their own — only Better. A "Something hurt?" answer marks the area
  (it doesn't clear it when the answer is removed). No migration.
- The body map hatches the area in red on both views (`SORE_PATHS`, path
  indices shared with the app); strips under the map show each spot with
  Better, and "+ Sore spot" marks one.
- The day card "Your knee is marked sore — Today has squat and lunge" (Work
  around it / Not today) replaces the old "your X hurt on Tuesday, go
  lighter?" card; the per-movement "Swap X today?" card goes by sore spots
  too. Work around it makes today a Hurt day on that area, with stand-ins.
  Adjust today's Hurt opens on the first sore area.
- Stand-ins (`pickStandIns`): each movement Hurt takes out gets one of the
  person's lifts from the last eight weeks that doesn't load the area and
  isn't already in today's plan — same muscle group first, then the same
  half of the body, then the one done most. Stored on the day's adjustment
  (`swaps`) and shown as that slot's swap (`loggedAs`) until something is
  logged, so the loggers, completion and history need nothing new; Undo
  swap goes back. "Add a replacement for each move left out" turns them off.
- A pause for an injury (the heat map not cooling) stays a separate item.

## 2026-11 — Chart pages line up (v0.674.1 / app 0.484.1)

- Every chart page runs: filter chips (where there are any), the main
  chart, tiles, the detail, then recent sessions last — the lift page's
  order. Looks differ by workout; order and content line up.
- Cardio's tiles add Since best, Sessions (since the first) and Last (its
  pace, or minutes), to match a lift's six. Conditioning's page ends with
  its last five sessions; the Core page ends with its last five core days
  and the moves done (`CoreSummary.recentDays`).

## 2026-11 — Cardio and conditioning charts (v0.674.0 / app 0.484.0)

- Both follow Core's pattern: a card on Workouts after the muscle groups,
  opening a page whose order matches a lift's (chart, tiles, detail). The
  Endurance pop-up's Cardio and Conditioning rows open them too. Colours are
  the weekly-training kinds (cardio red, conditioning amber).
- Cardio (`buildCardioCharts`, pure, `heat.cardioCharts`) is per activity:
  rowing in meters with the split per 500 m, running and rucking in miles
  or km (whichever most sessions used; the other is converted) with pace
  per unit, other cardio in minutes with no pace. Pace dots are shaded by
  how the session felt; the best counts only 1,000 m+ rows or a mile+ on
  foot, so a hard 500 m doesn't stand as the best split. The 30-day change
  is the median pace of the last 30 days against the 30 before.
- Conditioning (`buildConditioningCharts`, `heat.conditioningCharts`): the
  same name and version (Rx or Scaled) is the same workout. Timed types are
  better lower, the rest higher. "New best" is the last attempt beating
  every earlier one. Workouts with one scored attempt are "Done once".
- Both come from the session query the endurance gauge already ran
  (`cardioEntries` now returns the sessions too); no new route.

## 2026-11 — Core page order (v0.673.1 / app 0.483.1)

- The Core page follows a lift's page: chart first, then tiles, then the
  detail (the grouped moves). The move pop-up already did.

## 2026-11 — Core in one card, Core page, this week in the map pop-ups (v0.673.0 / app 0.483.0)

- Core no longer lists a row per movement (it grows with every new move).
  One card: core progress, its weekly line, plank test, core days this week,
  moves improving. It opens the Core page; a move opens its pop-up on top.
- Core progress (`core-progress.ts`, pure, served as `heat.coreSummary`):
  core moves are measured differently (seconds, reps, weighted reps), so
  each is compared with its first session as a percent — its best in the
  four weeks up to its last session against that first one (weighted reps
  by Epley estimated max). The core's number is the median of the moves,
  so no one move counts more. Up is +3% or more, down −5% or worse. A move
  with one session is "New". The weekly line is that median as of each
  week's end; plank tests are drawn the same way against the first test.
- Moves are grouped by what they work, by name: Front (planks, fallouts,
  rollouts, dead bugs), Sides and twist (side planks, carries, Pallof),
  Leg raises and crunches; else Other. Moves not done in eight weeks go
  under "Not done lately".
- The move pop-up's tiles are Best, First and Change (against the first).
- Map pop-ups (muscles and the Endurance heart) lead with this week, exact:
  "N sets this week" (sets where the group is primary) with a row per
  movement and its top set; "N min this week" (raw minutes, not the
  effort-weighted minutes the warmth uses) with a row for sport, cardio and
  conditioning. With nothing this week, the warmth line explains the colour.
  The 12-week bests list left the pop-up.
- Sport sessions are named by `sportDayLabel`, never the calendar event's
  title (it can hold team names).

## 2026-11 — Warm-up cues, steady body map, Core card, Lower back, past rotation days (v0.672.0 / app 0.482.0)

- Every warm-up library move (and the shoulder-prep sets) has a cue behind
  its ⓘ (`WARMUP_CUES`, taken by name by the step helpers); a test keeps it so.
- Heat map: the body map keeps its size in both views; the Endurance heart is
  laid over the top centre, between the heads, instead of beside the map.
- Core is one card: a Plank test row (best with PFT points, last; opens the
  plank benchmark) and the six core movements done most recently, each with
  best, last and the trend in words — no sparkline, since a rotation has
  many movements. "All core movements (N)" opens the rest in a pop-up. Each
  row opens its page (chart, then tiles), the same order as a lift's.
- Lower back: good mornings and back extensions (and kin) light the same
  place as a deadlift (map primary stays DEADLIFT) but are listed as
  "LOWER_BACK" (`Involvement.shownAs`, `shownGroup`) — their own heading
  beside the deadlifts, their own lighter brown on the map when shown alone,
  and "Lower back" on Workout days and in a week's day words. Swings stay
  with the deadlifts. "Good morning" is the exercise's name; singular is right.
- A past day's rotation entry (core, arms, isometric) shows the workout that
  day logged when the rotation has moved on (`asLoggedRotation` in
  loadTodayPlannedWorkouts, `DayLogState.asLogged` for the web): its name and
  the movements logged under it, without the month's test. The day stops
  reading as undone/overdue and its sets stop landing under Additional.
- Additional (logged outside the plan) cards show the name and a count;
  tapping opens what was in them (a pop-up), on web and phone.
- Phone week strip: snaps days to the left edge (`SnapPosition.Start`); the
  default centre snap left half a day at each end with eight days in view.
- Weekly training: date labels under the bars; kinds named like the workout
  categories (Strength, Conditioning, Cardio, Sport, Mobility) in fixed
  colours that never follow the theme's accent.
- Lift rows: no sparkline or trend means no reserved space, so a name like
  "Weighted back extension" stays on one line.

## 2026-11 — Weekly training chart, Core rows, the hinge family, sport warm-up (v0.671.0 / app 0.481.0)

- Weekly training is the agreed mockup now (0.670 kept the old bars by
  mistake): each week's bar split by days of each kind — lifting,
  conditioning, cardio, sport, other (warm-up/mobility/stretching alone) — a
  day with two kinds counting in each; a dashed mark at `planned` (the week's
  workout tasks); tap a week for its seven days (kinds, a few words — muscle
  groups for lifting, Row/Run, Hockey — and done / planned / missed / rest).
  Beside Workout days on the web, after it on the phone.
- Core is shown by what it's done for (`heat.coreMoves`, core-moves.ts): per
  movement, the day's longest hold or most reps, weight only as context
  ("12 × 25 lb"); a hold counts as time when it has more timed days than rep
  days. Rows and a page like a lift's (best, 30 days, sessions, last, changed
  days marked), replacing Core's lift rows and its hard-sets summary.
- The hinge family — deadlifts, RDLs/stiff-legs, good mornings, back
  extensions (and their kin), kettlebell swings — is always the Deadlift group
  (`Involvement.forcePrimary`; `shownGroup` for grouping), whatever it's filed
  under: a back extension filed under Back sits with the deadlifts. Legs are
  the lightly shaded assist for all; Back (upper) only where a bar hangs from
  the hands (deadlift, RDL). Core and Arms dropped from the deadlift's
  secondaries: bracing and grip are real, but lighting them made the map read
  as everything. The training heat map follows these groups.
- Long names wrap to two lines on day cards, lift and core rows and warm-up
  cards instead of one line with an ellipsis.
- Sport warm-up: the label is "Hockey" unless the event's title, event type
  or calendar names another sport (a subscribed feed's titles are matchups,
  so the title is never the label). Which events count is still the sport
  flag on the event type or the calendar. The card is white like the
  Warm-up's, with Skip and a done check (`WorkoutSuggestionAnswer`
  key `sportWarmup`); never part of the plan.

## 2026-11 — Lift rows and a page per lift (v0.670.0 / app 0.480.0)

- The six tiles per movement, "Additional charts" and the Lift progress card
  are gone from the Workouts page. Each muscle group's lifts are one card of
  rows: best and last set, a sparkline of the top set per session (last 12),
  and the 30-day change ("+10 lb") or weeks since the best ("Flat · 6 weeks").
  Agreed against a mockup; the lift's page is enough for the detail.
- A row opens the lift's page (web: a pop-up; app: a full screen): the rep
  range chips and the dot chart, now with light weeks shaded (sessions with
  intent LIGHT, by their Monday week), days changed by Adjust today or
  Lighter today marked (`HeatMap.marks`, labels Sick / Hurt / Low energy /
  Short / Lighter), the record circled, and the next planned top set drawn
  dashed ahead (`liftNext`: the next planned day within two weeks with
  nothing logged, its logger target's top set; `GET workouts/lift-next`).
  Then tiles — record, est. max, 30 days, since best, sessions, last — best
  weight for each rep count, and the last five sessions.
- Estimated max is a tile, not a chart line (asked for): Epley from the best
  set of 12 reps or fewer, rounded down to 5 lb / 2.5 kg
  (`lift-stats.ts estimatedMax`; the app mirrors it).
- Workout days and Weekly training sit side by side on the web (stacked under
  640 px; the day squares shrank to 14 px so 16 weeks fit half the window).
  On the phone Weekly training moved up to follow the Progress card, which
  ends with Workout days.
- The Routines button's "Warm-up · Mobility · Stretch" line is gone: in a
  third of the row it wrapped past the card's fixed height and showed as
  clipped lines on the phone.

## 2026-11 — A repeating task's next occurrence is always on the list (v0.669.0)

The generator only makes occurrences inside its 30-day window, and the task
list shows a series by its occurrences, so a series with nothing due in the
next 30 days (every 90 days, yearly, a first due date months out) vanished
from the list. Before 0.668 the start was always today, which hid this. Now a
series with nothing in the window keeps its next occurrence (looked for up to
1100 days past the window). The reconcile reads occurrences from the window
on with no end, so that row is seen on later runs and not made again, and is
dropped as an orphan once the window has an occurrence of its own.

## 2026-11 — Repeating tasks: first due date, presets and Custom (v0.668.0 / app 0.478.0)

- Bugs fixed: the server capped `interval` at 52 for every unit (meant for
  weeks), so "every 90 days" saved as 52; and turning Repeat on hid the due
  date and the app sent today as the start, so the date picked was lost.
- A repeating task's due date is its **first due date** (`startDate`), and
  repeats count from it. The "no due dates for recurrent tasks" notice is gone.
- Repeats: Daily, Weekly on <its weekday>, Monthly on the <day>, Yearly on
  <date> — each "every one" from the first due date — or Custom: repeats every
  N days / weeks / months / years (ascending), weekdays for weeks, and Ends.
  The "Every X" field left the main form; Ends stays on the main form too so a
  weekly task with an end date needs no Custom.
- New YEARLY; `interval` 1–999. WEEKLY with no weekdays lands on the start's
  weekday (the old "pick at least one weekday" error is gone). Monthly on a
  day a month lacks lands on the last day (it used to skip the month); yearly
  on Feb 29 lands on Feb 28. Hours and minutes are left out until there's a
  use: tasks are once a day with a reminder time.
- The rule and its label live in `src/lib/tasks/recur-rule.ts` (pure,
  tested); the three copies of the repeat label (tasks page, tasks API, admin)
  now share `recurLabel`. The occurrence walk's guard went from 4000 to
  40000 days so a counted yearly series reaches its end.
- Existing series keep their saved interval; one saved as 52 needs editing.

## 2026-11 — "+ Additional": day extras (v0.667.0 / app 0.477.0)

- "+ Conditioning" is now "+ Additional": Conditioning (Pick one, Build one,
  Write your own, as before) or Mobility, Stretching or Isometrics — a
  routine or an isometric workout added to that day only.
- Stored as `DayExtra` (userId, date, kind, ref; migration 147_day_extras).
  At most 6 a day; the same one twice is one. On the day each shows like a
  plan entry under the id "extra_<id>" (`isExtraId`): a routine card in its
  Mobility / Stretching section, or an Isometric card that opens the Core
  logger.
- Weekly plan rows were not used: 40-odd queries read PlannedWorkout as the
  weekly plan, and each would need to learn to skip a one-day row. Instead
  the few places that act on a plan entry by id resolve an extra id
  (`extraPlanFor`): `setMovementSkipped`, `logPlannedWorkout`,
  `logMovementSets`, `setWarmupDone`, `setPlanWarmup` (Switch changes the
  extra's routine) and `plannedSlotFor` (an isometric move's sets come from
  its workout, so the logger has targets).
- Optional: extras never count toward the day being done. The day's progress
  bar, the title, the task, the overdue list and the strip all read the plan
  without them; `loadTodayPlannedWorkouts({ withExtras })` adds them only for
  the day's cards (the phone's day read and `loadDayLogState`), and an
  Adjust today trim leaves them alone.
- An extra's card has ✕ (take it off) instead of Skip. Anything logged for
  it stays; once off, its session shows under Additional like any one-off.
- Logging an isometric extra whose movements match a planned Isometric
  rotation's current workout can move that rotation on, as any log of those
  movements would.

## 2026-11 — Your version of a program (v0.666.0 / app 0.476.0)

- Ending a program, or switching to a different one, keeps its setup as the
  person's version (`ProgramVersion`, one per person per program, migration
  146_program_versions; a newer one replaces the older). It's read with the
  same `currentSetup` "Make changes" uses (refactored to take an already
  loaded program, so it runs before the row is marked ENDED), plus
  `currentExtras` and the training maxes.
- Saved only when `setupDiffers` from the default: days, a slot's movement, a
  removed slot, companion sets or added lifts. Maxes alone never count (they
  always differ), nor do extras (they start from whatever plan the person
  had, so there's no fixed default to compare with). Carrying on into the
  next cycle (`next`) saves nothing. `snapshotVersion` never throws.
- Picking a program that has a version asks first: Your version (with its
  date) or Default, plus "Forget my version". Your version opens the normal
  setup seeded from it (`initial`, extras as `current`, its maxes as
  training maxes; a main lift without one gets 90% of the best logged).
- `cleanVersion` makes a saved version fit to start today: a movement gone
  from the pool goes back to the slot's default, a gone added lift is
  dropped, and a program whose number of days changed has no version.
- A table, not a column on PersonProgram: history rows pile up, and Forget
  needs one clear record.
- Programs ended before this release have nothing saved.

## 2026-11 — Late days stay until done; companion progression; Back keeps drafts (v0.665.0 / app 0.475.0)

- Overdue: a past day's scheduled workout stays in the late list until
  `planDone` (every tracked movement logged or skipped). Before, logging any
  one movement dropped the whole workout, so a half-done leg day vanished.
- Companion lifts (not a program's own main lift; RANGE or SAME schemes, last
  time the same kind of work): targets go set by set from last time — each
  set keeps its weight and steps up (10 lb lower / 5 upper, half in kg) only
  when that set reached the top of its reps, or last time's feedback was
  Easy. A range aims one rep higher per set up to the top, then restarts at
  the bottom, heavier. After different work (heavy triples before a 5 × 10)
  the old estimate still applies. Main lifts and 5/3/1 waves are unchanged.
- Back never logs: typed-but-unticked values are kept as a draft per day and
  movement (in memory while the page/app runs) and restored, unticked. Log
  (and "Finish for now") still logs what's typed and complete.
- Warm-up ticks persist per plan entry, routine and day (web: localStorage;
  app: in memory while it runs).
- Involvement rules for good mornings (Deadlift, with Legs, Core, Back),
  back extensions/hyperextensions/reverse hypers/supermans/Jefferson curls
  (Core, with Legs) and kettlebell swings: the lower back shades as Core.

## 2026-11 — Training heat map replaces the volume heat map (v0.664.0 / app 0.474.0)

The range-averaged volume shades (three accent tints, 1 week to All) didn't
separate well and moved a lot between ranges. `training-heat.ts` replaces
them with one cumulative state per muscle group, stepped week by week
(Monday weeks) from its first week of real work:

- Warmth −3..5, 0 neutral. A trained week (≥2 counted sets, heat.ts credit;
  assisting muscles half) is +1, or +2 while below its earlier peak (fast
  return). 5 needs a new best on one of its movements in the last 6 weeks,
  else it tops out at 4.
- A missed week is −1 down to 0; blue only from the 4th consecutive missed
  week, one step at a time, deeper every 2 weeks, to −3 (strength largely
  holds ~3 weeks untrained). Training again melts blue straight to 0.
- Strength: each main movement's weekly best (Epley e1RM, longest hold or
  most reps) against its best of the previous 12 weeks; the week's median
  under 95% counts as a decline, two in a row cools −1 a week (can go blue);
  a plateau stops it. Not judged: LIGHT/TEST sessions, adjusted or lighter
  days, and a movement's first session after 21+ days off. Program-agnostic:
  any logged movement, any program or none.
- Pauses: a week with 4+ days in a pause changes nothing (`pausesFor`
  returns none until pauses exist).
- Endurance (the heart): sport, cardio, rowing, running, rucking and
  conditioning minutes × effort (Easy ½, Solid/none 1, Hard 1½, Too hard 1¾).
  ≥120 a week warms, <40 counts as missed, between holds; ≥200 allows the
  top step. Hockey and the rest feed endurance only, not muscle warmth.
- Colours fixed across themes: pale yellow → red (no maroon, so the top
  stays bright in dark mode), three blues, the figure's grey for neutral.
  Tapping a muscle shows its one-line reason and its bests.

## 2026-11 — Stretching routines; program title only on program days (v0.663.0 / app 0.473.0)

- Stretching is a routine kind ("stretching", library `STRETCH_LIBRARY`,
  keys `str-*`), done with a tap like Mobility; no tracking. Range comes from
  regular timed holds over weeks. Research behind the holds (ACSM FITT-VP):
  static holds 10–30 s for most adults, 30–60 s for older adults, about 60 s
  per joint in all, 2–3+ days a week with daily best, to mild tension, never
  pain. Every library hold is 30 s or more (most 45–60 s, each side).
  Routines: Full body, Goalie hips (90/90, butterfly fold, frog, pigeon, hip
  internal rotation, kneeling hip flexor, deep squat), Front splits, Middle
  splits, Hamstrings and low back, Shoulders/chest/neck, After skating.
- `STRETCHING` becomes a simple category (isSimpleCategory): new entries
  hold a routine, no movements. An older Stretching entry with movements is
  left as it was and logs them (the routine paths filter
  `exercises: { none: {} }` / `_count.exercises === 0`).
- Day title: `program` (and its "Week n of m" line) shows only on a weekday
  the active program put work on (`dayHasProgramWork`: an entry with a
  `programRole`). Otherwise, with a program running, the title is the
  day's own plan name from `loadWorkoutPlanNames`.
- App: the movement screen's title shrinks to fit (down to 15 sp) before it
  cuts off, and Swap is an outlined icon, so the bar keeps its height.

## 2026-11 — Warm-up on a sport day (v0.662.0 / app 0.472.0)

- A sport day is one with a sport-flagged calendar event the person is in
  (`sportOn`, same people as the "Did you play?" prompts), whether or not it
  has happened yet.
- The planned workout's warm-up comes first: nothing changes unless chosen.
  Inside the Warm-up window a switch picks Workout or the sport ("Hockey" for
  anything on the ice, else the event's title); the sport's routine is the
  library's Hockey legs, for that day only (WorkoutSuggestionAnswer key
  `warmupFor`). "None" is the card's existing Skip, which doesn't count
  against the day.
- Whenever the day's Warm-up isn't for the sport — no Warm-up planned, or a
  morning lift and an evening game — the Warm-up section shows an optional
  "Hockey warm-up" row that opens the routine with timers. It's never part
  of the plan and isn't logged.

## 2026-11 — Isometric days (v0.661.0 / app 0.471.0)

- A third rotation kind, `iso`, on the Core machinery: `ISO_LIBRARY` (six
  workouts, every move a TIME hold with a range to work up through),
  `CoreWorkout.kind` / `CoreDay.kind` "iso", own workouts in `CoreWorkout`
  with kind "iso". Logged, targeted and moved on weekly exactly like Core.
- The entry is category `ISOMETRIC` with no muscle group (no muscle group
  fits holds, and a new one would touch every muscle-group list); its own day
  section, "Isometric". `coreEntries` takes WEIGHTS + CORE/ARMS or any
  ISOMETRIC entry whose `core` parses.
- Monthly test (`ISO_TEST`): max wall sit (legs), dead hang (grip,
  shoulders) and push-up hold (chest, arms), first, on the month's first
  isometric day. No plank: Core days test it and both can share a day. One
  "Monthly test" card on the day; `coreTests` / `coreTestName` carry it,
  while `coreTest` stays Core's plank only so an older phone doesn't call
  the holds a plank test. No score table (unlike the PFT plank); the
  movements' own history shows the trend.
- Twelve new library holds (category ISOMETRIC): split squat hold, lateral
  lunge hold, horse stance, glute bridge hold, single-leg glute bridge hold,
  Copenhagen plank, push-up hold, chin-up hold, mid-thigh pull hold, farmer
  hold, overhead kettlebell hold, plate pinch hold. One-sided ones switch
  sides set by set (`switchesSides`).
- On a test day a workout move that's also a test hold (a wall sit) is done
  once, as the test.
- Short on time drops an Isometric entry (it isn't a pick); Low energy and
  Sick keep it.

## 2026-11 — Warm-up card back to name + routine (v0.660.0 / app 0.470.0)

0.658 listed every step on the day's warm-up card; the ask was to see
Shoulder prep among the moves inside the routine, which it already is. The
card shows the entry and routine names again. App: the day header's date no
longer wraps — a weighted Spacer took half the row from it.

## 2026-11 — Mobility (v0.659.0 / app 0.469.0)

- A new category, `MOBILITY` (migration 145), built on the Warm-up pieces: a
  plan entry with no movements, its routine in `PlannedWorkout.warmup` (one
  id or `rot:<ids>`, a step each week, no "Match the day"), done with a tap
  through the same `setWarmupDone`. Unlike a Warm-up it isn't optional: a
  planned Mobility holds the day open like any workout.
- Routines share `WarmupRoutine`, with a `kind` column ("warmup" |
  "mobility"); the library is `MOBILITY_LIBRARY` (keys `mob-*`), seven
  routines: Hips, hang and squat (rotational hinge, deep squat rock, dead
  hang, external rotation on the incline bench, band internal rotation PNF,
  long-lunge hip flexor, horse stance), Hip opener, Spine and upper back,
  Shoulders and overhead, Ankles and knees, Skater hips, and Joint circles
  (CARs).
- Steps gain `cue` (how to do it), shown behind an ⓘ and editable as
  "How (optional)". Every library mobility step has one.
- Its own day section, `MOBILITY`, after Conditioning by default.
- Short on time drops Mobility (it isn't a pick); Low energy and Sick keep it.
- `plan/add-pool` now takes a rotation (or "match") for a Warm-up as it's
  added, not only one routine.
- Next (ROADMAP): the day's "+ Conditioning" becomes "+ Additional" with a
  picker — conditioning, mobility, stretching, isometrics.

## 2026-11 — Adjust today replaces Go light (v0.658.0 / app 0.468.0)

- Four paths, each its own short flow; stored as the day answer
  `"adj:" + JSON` (src/lib/workouts/adjust.ts) and applied where the plan is
  read, like Go light was. Old `go:` answers read as their nearest path.
- **Low energy**: same movements and sets at 65%. **Sick**: a lighter version
  (main lifts at 50%, no BBB/FSL sets, no conditioning) or an easy day
  (warm-up and cardio, no lifting). No above/below-the-neck question: too
  sick to train is Rest / skip. **Hurt**: movements whose name (or entry
  muscle group) loads the area come out, the rest at normal weight; a named
  conditioning workout goes if any of its movements loads it.
- **Short on time**: 15/30/45, no "Any". A quick warm-up always first (4 min,
  6 with Shoulder prep on a lifting day). Weights keep the first main lift's
  warm-up and work sets (never cut), then other main lifts, then BBB/FSL
  sets, then extras, as they fit. Minutes per set come from the median gap
  between the person's own logged weight sets (last 90 days, 20 s–8 min,
  at least 15 gaps), else 2.5 per work set and 1 per warm-up set.
  Conditioning uses its workout's minutes (or cap); cardio is 10/15/20 as
  picked. The server works out what's kept on apply and stores it, so the
  day doesn't shift as sets are logged. When the picks can't fit it offers
  dropping a pick or the next longer time.
- Low energy, Sick and Short on time log as LIGHT (nothing moves on); Hurt
  counts normally.
- What's dropped is reported as `adjusted.dropped` (plan ids and movement
  ids). The web day page filters its plan by it (Go light never trimmed the
  web page); the phone's `GET /workouts` already leaves dropped entries out of
  `workouts`, `simple`, `conditioning` and `picks`.
- Not built yet: Hurt's "a day for the healthy parts" when nothing is left
  to lift; for now it offers Rest / skip (ROADMAP).
- Shoulder prep has three sets of moves that take turns by day
  (SHOULDER_PREPS); the warm-up card lists each step, prep included.

## 2026-11 — Game "How hard?": the check mark finishes it (v0.657.0 / app 0.467.0)

0.656 removed the "How hard?" question after Yes; the ask was only to drop
the extra Done step. The question is back after Yes, and choosing an effort
(the check mark) saves it and clears the card. Skip still closes it without
an answer. The Additional card's edit stays for changing it later.

## 2026-11 — Snap, one-tap game confirm, flexible minutes (v0.656.0 / app 0.466.0)

- Week strip snaps to whole days (CSS scroll-snap on the web, a snap fling
  on the phone).
- "Did you do <game>?" Yes now saves and clears in one tap; the "How hard?"
  card and its Done step are gone from Home. How hard (and anything that
  hurt) is set from the session's card on the day page, whose section is
  now "Additional" (was "Logged").
- A confirmed session's minutes count toward weekly activity, and a stick
  and puck or drop-in often isn't stayed for its full slot. Event types get
  `sportFlexTime` ("Time varies", admin, only for sport types); the
  Additional card's edit shows a minutes field only for those, and the server
  only changes minutes for them — games and practices keep their length.
  `POST /workouts/sport-session`, `editSportSessionCore`.
- Go light's time adds Any (0): every main lift stays.
- Warm-up chooser: Match the day lists its routines with ⓘ; Rotation uses the
  Core rotation's layout (numbered squares, "In the rotation, in order",
  steps · Yours, edit and ⓘ).

## 2026-11 — Warm-ups by the day; Shoulder prep (v0.655.0 / app 0.465.0)

- Seven library routines, no weights, 6–8 min, each tagged with a focus:
  Squat and legs (lower), Deadlift and back (hinge), Upper push, Upper pull,
  Core day, Arms day, Hockey legs (hockey + lower). The person's own
  "Regular warm-up" stays their full-body routine.
- A Warm-up entry's `warmup` string now carries a mode with no migration:
  an id (one routine), `"match"`, or `"rot:<ids>"`. Match maps the day's
  first strength entry's muscle group to a focus (LEGS→lower, DEADLIFT→hinge,
  BACK→pull, CHEST/SHOULDERS→push, ARMS, CORE, else full) and steps through
  the matching routines one per week; a rotation also steps once a week
  (`weekIndex`, Monday-based) — by the calendar, not by completion, since a
  warm-up is done on nearly every workout day and a stateless rule can't
  drift.
- **Shoulder prep** (90/90 external rotation 2–5 lb, band external rotation
  with the elbow at the side, band pull-aparts, scap push-ups) is appended on
  any day with a strength entry — Core and Arms days included — unless the
  routine already has rotator cuff / external rotation work. The 90/90
  position loads the cuff against gravity; at the side it needs a band
  (a dumbbell there mostly works the biceps and front shoulder).
- Resolved server-side in `dayWarmupRoutines` (cardio-run's simple plans and
  `warmupsForDay`), so both apps show the right steps unchanged; the plan
  editors' chooser gains a three-way switch.

## 2026-11 — Go light (v0.654.0 / app 0.464.0)

- A "Go light" button beside Rest / skip, today only. Up to three answers
  (why: low energy / sore / short on time / sick — sick asks above or below
  the neck; minutes 10/20/30; anything hurt) pick one suggestion and two
  alternatives (`goLightOptions`, pure, go-light.ts):
  - **Same lifts, lighter** — each strength entry's first movement (its main
    lift) at 60%; extras and Core/Arms rotation days dropped. Low energy.
  - **Short and sharp** — 1/2/3 main lifts for 10/20/30 min at 80%. Busy.
  - **Mobility and an easy row** — no strength at all. Sore, hurt or sick.
  - Sick below the neck adds "Rest might be best today" with Rest / skip.
- The choice is the day's suggestion answer (`go:<key>:<minutes>`, the row
  the "make it lighter" suggestion already used), so `lightFactor` scales
  every target, `dayIntentFor` marks the day LIGHT (sessions drawn hollow on
  charts, as a program's light week), and `loadTodayPlannedWorkouts` trims
  the plan with `goKeep`. Because progress reads that same plan, finishing
  what's left completes the day and keeps the streak; Undo deletes the answer
  and the plan comes back whole. Light sets aren't excluded from records —
  at 60–80% they don't beat them.
- One route, `POST /api/v1/workouts/go-light` (options / apply / undo).

## 2026-11 — Week strip scrolls freely; reset in the corner (v0.653.0 / app 0.463.0)

Paging a whole 8 days per swipe felt stiff, and the Today link repeated the
"Today" on the date line. The strip is now one scrolling row of every day it
reaches (~2 months back, ~1 ahead), eight in view, no snapping; ‹ › jump 7
days; dates show at once and dots fill in as their 8-day pages load (the same
`page` API, fetched for whatever is in view, once per day load). A reset
icon in the top right (only when the strip or the day is away from today)
scrolls back and selects today.

## 2026-11 — Week strip holds still (v0.652.0 / app 0.462.0)

The Today link took its own line only when off today, so the card grew and
the page jumped as you paged. On the phone it now sits at the end of the
date line (same height either way); on the web its line is always there,
invisible on today. On the phone, opening a coming day also blanked the
strip and looked frozen: each day load cleared the fetched pages and the
page in view was never asked for again. Pages now stay until a fresh copy
replaces them, the page in view refetches after every load, and the pager
opens on the page holding the shown day. A coming day shows no progress
bar. Network pauses Android makes while the app is in the background
(blocked/unblocked around each widget refresh) are no longer logged to
diagnostics; changes while the app is in use, and real losses, still are.

## 2026-11 — Week strip pages; Arms days (v0.651.0 / app 0.461.0)

- **Looking ahead.** The day page's strip pages 8 days at a time (‹ › or a
  swipe inside the strip only — on the phone a HorizontalPager like the Bible
  page's cards, so the rest of the page and the side menu behave as
  everywhere else). Back 8 pages, ahead 4. A "Today" button appears off
  today; no hint text. Days ahead come from `loadWeekStrip(…, end)` with a
  new `planned` flag; `stripState` reads a future day as rest / planned /
  none (planned = dashed ring). Opening a future day shows its plan faded and
  untappable, marked planned, with no Rest / skip, suggestion or benchmark.
  New route `GET /api/v1/workouts/strip`.
- **Arms days** reuse Core's rotation rather than a second system: CoreDay
  JSON gains `kind: "arms"`, own workouts gain a `kind` column (migration
  143_rotation_kind), `ARMS_LIBRARY` holds 7 workouts (ids `lib:arms-*`) for
  the home gym including the dip bar/belt and the bench's preacher pad, and
  five arms movements joined the library (Dumbbell preacher curl,
  Concentration curl, Weighted dip, Kettlebell curl, Kettlebell overhead
  extension). An Arms entry is muscle group ARMS with `core` set, so the day
  page's one-card/one-screen logger, the rotation sync (moves on at the next
  arms day) and the plan line all work unchanged. No plank test on Arms.
- "Rest day!" → "Rest day".

## 2026-11 — Rest days look like rest days (v0.650.0 / app 0.460.0)

- The home Workouts card reads "Rest day!" on a rest day: the plan's Rest
  ("planned") or Rest / skip pressed ("skipped"), from `workoutRestFor`. A
  skipped day where something else was logged (a game, another workout) reads
  "Complete for today!" — skipping the plan and playing a game is a workout
  day. A planned rest day stays "Rest day!" whatever is logged. The card now
  shows on a rest day even with no workout task.
- Week strip: a rest day is a grey filled dot with its date (the app drew a
  moon). Rested + something logged = done. Planned rest days (new
  `restPlanned` on strip days) read as rest unless something was logged.
- A skipped day's plan stays on the day page but faded (40%), on web as on
  the app, so nothing looks open; a planned rest day still shows only what
  was logged.

## 2026-11 — On a planned day, the plan decides "complete" (v0.649.0)

Three paths completed the day's workout task outright: confirming a game
from the calendar (`confirmSportCore`), `logWorkoutSession` and
`logCustomEntry`; and `workoutTaskTarget` counted any unplanned session as
finishing the day. So one game read "Complete for today!" with the planned
lifts still open. Now all of them go through `settleWorkoutTask` with
`fallbackComplete`: on a day with a plan, only the plan's movements (logged or
skipped) complete it; on a day with nothing planned, a game or extra still
completes it as before. The one override kept is the plain "I worked out"
button — a bare session with no name, category or event. `workout.settledV2`
re-runs the one-time repair over the overdue window, reopening days an extra
had closed (it only ever lowers COMPLETE).

## 2026-11 — Dumbbell weight is one bell's (v0.648.0)

The question "two dumbbells — what do I enter?" had no written answer. The
code already behaved one way throughout: equipment sizes are single bells,
the finisher picks a single bell's size, records and e1RM compare a movement
only with itself, and nothing converts between barbell and dumbbell weights.
So the rule is one bell, the number on it — for a pair (fly, press, farmer
carry) or one held in both hands (goblet squat) — and nothing is doubled or
halved. `aboutWithBellNote` (bells.ts) adds that line to the movement's ⓘ
whenever it uses dumbbells or kettlebells (by equipment, or "dumbbell",
"kettlebell", "DB", "KB" in the name), so both apps show it with no change.

## 2026-11 — Hockey renamed Ice time (v0.647.0 / app 0.457.0)

The page lists public skate as well as hockey, so the menu, page titles and
admin card read "Ice time" and the icon is an ice skate. Only what people see
changed: the route (/hockey), API paths, settings keys and code names
(`HockeyIcon`, `KairosIcons.Hockey`, hockey-view.ts) stay as they were.

## 2026-11 — A planned rest day is a rest day (v0.646.0 / app 0.456.0)

A weekday the plan marks Rest (and plans nothing else) used to look like an
empty day: Rest / skip, + Conditioning, suggestions. Now `restPlanned` makes
it read "Rest day" with none of that, the same as a day marked rested. Log an
additional workout stays, and anything logged (a game, a row, conditioning)
lists under Logged — on such a day `loggedOtherFor` includes cardio and HIIT
sessions, which normally show in their own sections. It stays a rest day.

## 2026-11 — Workout plan: "Saved" after each change, Done at the bottom (v0.645.0 / app 0.454.0)

The plan editor saves every change the moment it's made, but nothing said so,
which left leaving the page feeling unsafe. Rather than a draft with Save and
a discard warning (every edit is its own server write, and undoing them could
strand a slot already logged today), each change now confirms with a short
"Saved", and a Done button at the bottom leaves. Web: PlanBuilder watches the
plan, start date and pause state coming back changed (and the section order's
save) and shows a toast. No exit warning: there is never anything unsaved.

## 2026-11 — Core rotation moves on at the next core day; plank test card (v0.644.0 / app 0.453.0)

- `stepCoreDay` used to move the rotation the day after a log. The plan entry
  then held the next workout's movements, so the day just logged matched none
  of them: it read as not logged ("logging late", an overdue nag) though it
  was done. Now a log moves the rotation on when its weekday comes round again
  (log + 7 days), and `since` becomes that day. Until then the logged day
  keeps the workout that was done.
- Entries stored before this (no `v: 2`) get a one-time repair in
  `syncCoreDays`: if the rotation moved on the old way and that weekday hasn't
  come round again, it steps back to the workout that was logged (and puts the
  plank test back if that early move marked it done).
- The monthly plank test stays the entry's first planned movement (so logging,
  adherence and the heat map need nothing new) but the day page shows it as
  its own "Plank test" card, opening just the plank; the core card leaves it
  out. Served as `coreTest` on the day's workouts.
- Plan editors show a Core day like a warm-up: "Core", then the workout's
  name as an accent link that opens the rotation. The movement list and
  "N in the rotation" line are gone from the row (the rotation shows them).

## 2026-11 — Plank test shows with Core's charts (v0.643.1 / app 0.452.1)

0.643.0 only drew the plank card when Core had no weighted charts. With a
suitcase carry or weighted back extension logged, Core is a charted group, so
the card never appeared. It now leads Core's section either way, and with no
plank logged it says so instead of vanishing.

## 2026-11 — Plank test as core's benchmark (v0.643.0 / app 0.452.0)

- Below the body map, Core opens with the plank test instead of only the
  hard-sets summary: best and last (with Marine Corps PFT points and dates),
  the change since the test before, time still to 3:45 (100 points), days
  since the best, and the number of tests — then a chart of every test with
  dashed lines at 1:10 (pass) and 3:45 (full marks). The hard-sets summary
  stays underneath.
- A "test" is a day's longest plank, whether from the monthly plank test or a
  plank in a workout: any single long hold is the same benchmark, and it means
  a log from before the monthly test existed still counts. Side planks don't.
- `isPlank` now also matches "Planks" and "Plank test", so pool items named
  either way count. Served as `heat.plank`, worked out in `plankTests`.

## 2026-11 — Times in m:ss, sets in pairs, the side-switch timer (v0.642.0 / app 0.449.0)

- Timed sets show and take minutes and seconds. Typing works like a
  microwave — digits fill from the right (1, 2, 6 → 1:26) — so a number pad
  is enough; stored as seconds (`clock-entry.ts`). Set boxes are sized to
  their contents (m:ss, two-digit reps, a weight) instead of filling the row.
- Movements done a side at a time (`switchesSides`: side plank, suitcase /
  overhead / single-arm carries, Copenhagen) are a set per side, so their sets
  come in pairs: the core library plans 4, and an odd count in your own core
  workout rounds up. Library text says "one side per set, switching each set".
  `MovementLog.sides` tells the clients.
- On the Core day screen, Timer works on the next movement with open timed
  sets, and only that one. A side-at-a-time movement opens `SidesTimer`:
  Start on Left/Right, a 1/2/3 s pause, a stopwatch with Switch — each Switch
  keeps that side's time, pauses, and times the next — until every open set
  has a time, which fill its sets in order (ticked by you). Done stops early
  with what's been timed.


## 2026-11 — Public skate on the Hockey page (v0.641.0 / app 0.448.0)

ice-time 0.1.3 adds a Public skate section and marks every section's `kind`
("hockey" or "skating"). `sectionKind` reads it (or, from an older ice-time,
guesses from the name: about skating and not hockey). `withEventTypes` gives
each section its event type for "Add": the hockey type for hockey, a type
named for skating (or none) for skating — never Hockey practice for a public
skate. The page and `/api/v1/hockey` attach it per section; the phone uses a
section's own type when the server sends `kind`. A public skate counts
"Everyone" in ice-time: that's the counts having no skater/goalie split, not
who may come.


## 2026-11 — Core day screen, like 5/3/1; carries log distance (v0.640.0 / app 0.447.0)

- The Core day screen drops the per-movement cards and controls: each
  movement is a heading (name, today's target, ⓘ) over its set cards, like
  5/3/1's Warm-up / Main sets. Skip (the whole workout), Timer and Log sit
  once at the bottom; the timer's time goes into the next open timed set
  down the page (filled, ticked by you). One "how did it feel" at the end,
  saved against every movement (the heat map reads effort per movement). No
  "Same as last time" there: the greyed hints already are last time (or the
  target), and ticking a blank set logs its hint. Web: `SectionHandle`
  (save, skip, takeSeconds, feel) registered by each embedded
  `MovementLogger`.
- Carries (`isCarry`: "carry"/"farmer" in the name) log weight × distance:
  the reps field is yards (metres with kg), `MovementLog.repsUnit`, the
  target reads "3 × 40 yd", and best-at-reps chips are off. Library carries
  say "Log the weight and the distance"; core workouts plan 3 × 40 yd.


## 2026-11 — Core day on one screen; Weights → Strength (v0.639.0 / app 0.446.0)

- A Core day shows as one card on the day page (name, "6 movements · 2
  logged"). It opens `CoreLogger` (day-log.tsx): each movement's
  `MovementLogger` in its own section (`embedded`: no back, no Log of its
  own; Skip and Timer as small buttons), and one Log that saves every
  section's typed sets and goes back. Sets still save as they're ticked, and
  each movement keeps its own record, effort and skip. The day payload marks
  Core days (`TodayPlanned.core`) for the phone.
- The WEIGHTS category reads "Strength" everywhere it's shown (catalog,
  options, day sections); the stored value is unchanged.


## 2026-11 — Progress focus, warm-up chooser, home card lines (v0.638.0 / app 0.445.0)

- The body map and charts open on today's muscle groups, else the next
  planned day's (`focusGroups`, focus.ts) — never the last one trained,
  which showed yesterday on a day whose group had no weight charts. A group
  with no weight charts (Core of holds and reps) still gets its region when
  planned or trained, and a summary block from the heat data: hard sets a
  week over 12 weeks and its bests then → now (`HeatGroupSummary`).
- Add workout → Warm-up shows the routines (`WarmupChooser`) in the Core
  rotation's layout — a row each, ⓘ steps, pencil on your own, New warm-up —
  and the entry is created with its routine (`add-pool` takes `warmup`). The
  plan line's Warm-up window uses the same chooser.
- Home card lines (`cardLines`, day-title.ts): the title is the program's
  main lifts, else the strength work (a Core day counts), else
  conditioning, else cardio; the line under it is everything else once,
  never the warm-up and never what the title says. Off a program too. The
  day page's title uses the same.
- Core stays a Weights muscle group for now (offered: rename Weights to
  Strength).


## 2026-11 — Core days (v0.637.0 / app 0.444.0)

A Core day is a Weights · Core plan entry with a rotation (`PlannedWorkout.core`,
JSON; migration 142). Add it from Add workout → Weights → Core → Core
rotation (Pick movements still works as before); change it from the entry's
Rotation button.
- Core workouts: eight in code (`CORE_LIBRARY`, `core-library.ts`) and a
  person's own (`CoreWorkout` table, made from the rotation list). Each
  movement says how it's logged — reps, a timed hold, or weight × reps
  (carries count lengths) — matching the movement library. The library ones
  cover the core's jobs: resist arching (fallouts, hollow holds), resist
  twisting (Pallof press, one-sided carries), resist side-bending (side
  plank, suitcase carry), bend forward under load (leg raises, crunches) and
  rotate with power (med-ball throws, slams) — Escamilla 2010 (rollouts
  beat crunches), McGill's Big 3, Behm 2010 (heavy lifts already train the
  core), Szymanski 2007 (med-ball rotational power).
- The entry's movements are rewritten to the workout now due by
  `syncCoreDays` (core-run.ts), run before the plan or a day is read: the
  rotation moves on once the current workout was logged on an earlier day
  that counts for that weekday (a missed week repeats it; logging never
  swaps today's plan). Pure step in `stepCoreDay`, tested.
- The monthly test goes first on the month's first core day — a max plank,
  `hold:1x70-225` (1:10 PFT pass to 3:45 full marks) — then the week's
  workout as usual, so the test day is the hardest core day, not the
  easiest. Plank is kept out of the library workouts so the test never
  collides with it (a plan entry holds a movement once).
- New set scheme `hold:SxMIN-MAX` for timed holds: targets five seconds
  past last time's shortest hold, within the range; target sets carry
  `seconds`, and the loggers use them as the hint.
- Library adds crunch, reverse crunch, bicycle crunch, V-up and flutter kick.


## 2026-11 — Core days, timed holds, two-row legend (v0.636.0 / app 0.443.0)

- Workout days marks a day for a group trained without weights (a core day of
  planks and leg raises) from `heat.days` (`unweightedDays` in heat.ts): the
  main group of every bodyweight or timed set, except sets in a conditioning
  (HIIT) workout and warm-up/cardio sessions. Core is a group like Arms: it
  shows only when core was the main work, never from squats or the warm-up.
- Timed holds count on the heat map against the longest hold: two-thirds or
  more counts 1, 40% ½. A plank counts in full at 1:10, the Marine Corps PFT
  minimum (one table for every age and sex; 1:10 = 40 points, 3:45 = 100,
  even steps between — the in-between table wasn't confirmed). The plank's
  best shows its PFT points (`pftPlankPoints`).
- The Workout days legend is four to a row in lined-up columns, so a seventh
  group starts a tidy second row (the user's pick over a side legend or a Key
  pop-up).
- Library: McGill curl-up, TRX Pallof press, back extension hold, overhead
  carry, toward premade core blocks (proposed, not built).


## 2026-11 — Body-map heat view (v0.635.0 / app 0.442.0)

A flame toggle on the body map swaps the primary/secondary view for hard sets
a week per muscle, over 1 week, 4 weeks, 12 weeks (default), 6 months or all
time; the toggle and range are kept per device. The server counts
(`src/lib/workouts/heat.ts`, pure, tested; `heat-run.ts` loads), so both
clients show the same numbers; it rides on the web board (`PersonWorkout.heat`)
and `/api/v1/workouts/progress` (`heat`).

What counts, from the research on hypertrophy and strength:
- A set's credit is by proximity to failure, estimated from the person's own
  best (Epley from sets of 12 or fewer, as of that day): within 5 reps of the
  limit counts 1, 6–9 short ½, further off 0. Sets under half the day's top
  weight for the movement (warm-ups) count 0. Bodyweight sets are judged
  against the most reps logged.
- How it felt overrides the estimate: Hard / Too hard → 1, Easy → at most ½.
- The main muscle gets the credit; muscles it only assists get ½.
- Heavy sets (6 reps or fewer at 80%+ of the estimated max) are counted on
  their own, main muscle only — load matters for strength.
- Shading: one hue, under 4 / 4–9 / 10+ a week; tapping a muscle opens a
  pop-up with sets a week, heavy sets a week and the best weight at the most
  common rep count for up to three movements, then → now.
Warm-up and cardio sessions are left out. Deadlift shades the lower back and
glutes, as the normal map does.


## 2026-11 — Progress is history, not the plan (v0.634.0 / app 0.441.0)

The server already sent every movement with logged weights (v0.6xx), but
both clients narrowed what they drew to the movements the current plan
tracks whenever there was a plan: the web's `trackedSeries`, the phone's
`universe` in WorkoutChart. Changing programs (Arms no longer programmed)
made Arms vanish from the body map (not selectable), the records and the
Workout days grid. Both now draw every movement with logged weights; the plan
still decides what the map opens on (today's groups) and the "today" slice.


## 2026-11 — Companion weights a step lighter (v0.633.0)

From real use: 105 for 5 × 10 (after a 165 × 3) was a little heavy and 100
was right. `weightForReps` now takes 5% off per set (at most 30%) instead of
4% (at most 25%): from 165 × 3, 100 for 5 × 10, 115 for 3 × 10, 115 for 5 × 5.
Web only; the phone shows the server's targets.


## 2026-11 — Companion weights by sets; neon timer numbers (v0.632.0 / app 0.440.0)

**Companion weights:** the estimate from a heavier, lower-rep set picked a
weight for one set of the target reps with about three to spare (165 × 3 →
125 for 10), whatever the number of sets, so 5 × 10 asked for too much.
`weightForReps(last, reps, unit, setCount)` now takes the most that set's
strength allows once for these reps (Epley max ÷ (1 + reps / 30)) and takes
4% off per set, to at most 25%, rounded down: from 165 × 3, 105 for 5 × 10
(about 60% of the max), 115 for 3 × 10, 120 for 5 × 5. A weight already done
for the reps still holds until changed.

**Timer numbers:** the profile's choices show "1:30" in each font and colour
on a dark tile; the colours are neon (green, blue, pink, yellow, orange, red,
plus Plain and Theme colour).


## 2026-11 — Leaving a lift early keeps the rest (v0.631.0 / app 0.439.0)

A lift with sets logged today opened with only those sets: the program's
remaining target sets were gone, so an accidental Log after the first warm-up
set left nothing to finish. The set logger (`rowsFrom`) now lists today's
logged sets, then the targets still to do (blank, with their hints). Log with
sets not yet done asks first ("Finish early?": Keep going / Finish for now);
finishing saves what's logged and the rest stays for later. Only saved sets
are ever sent, as before.


## 2026-11 — Timer numbers: font and colour (v0.630.0 / app 0.438.0)

The workout timers (conditioning and warm-up) take a number font (Standard,
Condensed, Monospace, Serif) and colour (Plain, Theme colour, Amber, Green,
Red, Blue), kept on the device like the timer's look (`TIMER_FONT_KEY`,
`TIMER_COLOR_KEY`, `useDigits` in conditioning-timer.tsx), set in the
profile's Workout timer card. Get-ready and rest keep their own colours so
they still stand out. The phone has the same under Settings → Appearance.

Checked: 5/3/1's warm-up sets are 40% × 5, 50% × 5, 60% × 3 of the training
max (Wendler; not in the deload week), as built.


## 2026-11 — Bodyweight movements log reps; warm-up check; first side (v0.629.0 / app 0.437.0)

**Reps only for bodyweight:** a program's lifts were planned with metric
WEIGHT whatever the movement, so push-ups (and pull-ups kept under HIIT)
asked for a weight. Starting a program now plans a movement whose pool
"Logs as" is REPS, or one from outside Weights, as REPS. The library's
bodyweight movements set REPS on a matching pool movement with no "Logs as"
when tagged. Migration 141 does both for existing data (by library key) and
fixes plan entries. A weighted version (weighted pull-ups) is its own
movement.

**Warm-up card:** the Mark done button is a hollow accent check that fills in
when done; the card opens the routine (Mark done stays in the window).

**First side:** the warm-up timer asks Left or Right (kept on the device)
when its run has an each-side step; `warmupIntervals(…, first)`.


## 2026-11 — Thinner outlines; the home workout card's second line (v0.628.0 / app 0.436.0)

**Outlines:** the secondary button outline is 1 px (it was 2 px from 0.627,
which read as heavy). The accent colour is what makes it read as a button.

**Home workout card:** the dashboard's workout task now has a `subtitle`
(`loadWorkoutDayExtras` + the day's sport events): on a program day, the
plan's other entries that aren't the program's lifts or the warm-up
(conditioning by its workout's name, cardio, a workout of one's own), then any
game on the calendar for the person that day (`sportLabels`: its event type or
subscribed calendar, with its start time). Off a program the title already
names every workout, so only games are added. The phone shows it under the
title as Chores shows its second line, and the card is at least as tall as a
two-line card.


## 2026-11 — Recent workouts by day; programs across changes; weights that hold (v0.627.0 / app 0.435.0)

**One button style:** the workout pages had four slightly different "quiet"
buttons (a hairline outline, read as disabled). They now share
`src/app/exercise/buttons.ts`: `PRIMARY_BTN` (filled accent) and
`SECONDARY_BTN` (2 px accent outline, accent text, on the surface colour) in
three sizes, plus `DANGER_BTN`. Sizes are separate constants because a height
class added at the call site fights the one inside. The phone's plain
OutlinedButtons in the workout screens became `AccentOutlinedButton`, and its
pills (Add set, Swap) match; timer screens (their own palette), Delete and
Stop rotation keep theirs.

**Companion weights hold:** a fixed or rep-range scheme no longer steps up by
itself. The weight is the one already done for the target reps; it changes
when the person changes it, or when a heavier, lower-rep set elsewhere in the
last session allows more (estimate ÷ (1 + (reps + 3) / 30), about three reps in
reserve, so a guess starts on the light side). A program's own main lift on a
rep scheme (Sets of ten, Full body) still steps up as its program says
(`progress`). Sets are straight sets at one weight, as Wendler's assistance
and BBB work are; ramp-up sets are for the main lifts only.

**"Logging late"** only on a past day that had something planned.

**Recent workouts by day:** one entry per day (`groupHistory`): the main work
and conditioning ("Legs", "Hockey game · Back · Cindy"), else cardio, else the
warm-up; prefixed with the program the day was part of when weights were done
("5/3/1 · Legs"), from every program the person has run (`loadProgramSpans`:
startedOn up to endedOn). Deleting an entry deletes the day's sessions
(`ids`). The day page's Logged list and title leave a warm-up out the same way
(`loggedTitle`).

**Programs across a change:** `programInfoFor` uses the program running on the
day (`loadProgramOn`: the active one from its start, else an ended one that
covered it), so the day before a change still shows its program and week, and
its title is the program and what was logged when the plan has changed since.
Setting up the running program again (Change program → the same one) now
carries it on like "Next cycle, with changes" without moving the block: same
start and week, entries outside the setup kept, a blank training max kept.


## 2026-11 — Program-day titles; companion weights; ⓘ everywhere; next cycle with changes (v0.626.0 / app 0.434.0)

**Titles:** a program day's title is the home card's label, the program and the
day's main lift ("5/3/1 · Bench press", `programDayTitle` over
`loadWorkoutPlanNames`). A game auto-logged from a subscribed calendar has no
event type, so `LoggedOther.label` falls back to the calendar's name, then
"Sport".

**Companion weights:** a fixed or rep-range scheme took last session's heaviest
weight whatever its reps, so a 5 × 10 row after a pyramid to 165 × 3 asked for
165 × 10 five times. The weight is now the heaviest already done for at least
the target reps (stepped up once every set got every rep, as before), or, when
that's lower, what the best recent set allows for the target reps with about
two in reserve (`weightForReps`: Epley estimate ÷ (1 + (reps + 2) / 30),
rounded down to a loadable weight; 165 × 3 → 125 for 10s). Wendler gives no
percentage for assistance work (rows, chins, dips): enough reps, done well, short
of failure; BBB's supplemental sets stay at 50% of the training max. This
applies wherever targets are computed (programs and hand-built plans).

**ⓘ:** program setup (main and companion picks, from each option's `about`,
the pool's own or the library's), the plan editor's movement rows (web and
phone) and the Log an additional workout exercise picker.

**Next cycle, with changes:** the end-of-cycle window adds it beside Next
cycle / Repeat / Switch. It opens the program setup on the plan as it is
(`currentSetup`: days, each slot's movement, removed slots, companion sets,
other lifts on program days as added ones; the Maxes step edits the raised
training maxes directly). Starting it (`next: true`) keeps the program row
(start date, history) and moves to the next block, rebuilds the program days,
and puts back every plan entry the setup doesn't cover: workouts on other days,
stretching, sport, rest days, a warm-up on a non-program day. Next cycle and
Repeat never touched the plan, so edits made during a cycle (a warm-up routine,
added workouts) carry on as they are; only Change program rebuilds from scratch
(after saving the old plan to My plans).

**Save, share or export** is accent-outlined (2 px) on web and phone.


## 2026-11 — Visible buttons; Conditioning in its place; day titles; warm-up countdown (v0.625.0 / app 0.433.0)

**Buttons that read as buttons:** secondary actions on the day page (Rest /
skip day, + Conditioning, and on the phone Log an additional workout) have a
2 px accent outline and accent text on the surface colour. The grey hairline
outline read as disabled.

**+ Conditioning in its place:** the day always has a Conditioning section
(`withSection`, the same rule as the cardio stub), placed where the person's
section order puts Conditioning; the one-off conditioning list and
+ Conditioning render inside it rather than after every section.

**Day titles:** on a program day the title is the program's name and the
line above it is just the week ("Week 1 of 4"), matching the home card.
Otherwise the title is the kinds of work (`dayHeadline`: Weights, Cardio,
Conditioning…; a Warm-up only when it's all there is), not the muscle groups.
A past day titled from what was logged uses `LoggedOther.label`: a session
auto-logged from a calendar event goes by the event's type ("Hockey game"),
not its title; the Logged card keeps the title with "Hockey game · Done"
under it. `programInfoFor` returns null before the program's `startedOn`, so
earlier days no longer show the program's week.

**Warm-up countdown:** a timed step's Timer opens a full-screen countdown in
the timer's colours (`usePalette`, now exported). It runs that step and the
timed steps straight after it (an each-side step as two intervals, "· left"
and "· right"), a get-ready before the first and a pause chosen before it
starts between the rest (`WARMUP_GAPS`, kept on the device), "Next: …", 3-2-1
beeps, a tone and a buzz at each change, Pause and Skip. The steps it ran are
ticked. The schedule is pure (`warmupSchedule` / `warmupAt`) and measured
from the clock, so a slow tab doesn't drift. It replaces the count-up timer.

**Companion choices by name:** a pool movement with no pattern tag and no
library match was invisible to companion slots (a household's "Sandbag
lunge"). `guessPattern` types it from its name (lunge/squat/step-up → Squat;
deadlift/RDL/good morning/hip thrust/bridge/swing/back extension/leg curl →
Hinge; plank/sit-up/crunch/leg raise/ab/rollout/hollow → Core; row/pull/chin
→ Pull; press/push-up/dip/bench → Push). A weights movement that still has
no type fits by muscle group (the slot's `groups`, else its own group).

**"· new" (unchanged):** marks a library movement that isn't in the
household's pool. Starting a program with one adds it to the pool, after
which it shows without the mark.

**Concept2 (unchanged, noted):** the check runs only when a day page opens
or reloads (or Check now), never in the background, and the server throttles
it to once every 5 minutes.


## 2026-11 — Companion exercises by kind; Warm-ups home; plan tools tidied (v0.624.0 / app 0.432.0)

**Companion exercises:** a companion slot names a kind of movement (`patterns`,
optionally `groups`, on the role — Push, Pull, Hinge, Core, Legs, Hamstrings,
Single leg or core) and offers movements of that pattern (the pool row's own
`pattern` tag, else the library movement of that name), never one of the
program's main lifts (by the main roles' names; Romanian deadlift is no
longer a main-lift fallback). It also offers library movements the household
has the equipment for but not in its pool yet ("lib:<key>", shown "· new");
starting the program adds them (`applyLibrary`) and uses their ids. A slot
with nothing named falls back to the first fit, so it isn't blank. A pick is
planned under its own muscle group (a good morning under Legs), the slot's
when it has none (pull-ups → Back). The Lifts step lists days in weekday
order; "Companion exercises", "+ Add exercise". The Maxes step's training max
reads "Training max 120" with an ⓘ that explains it.

**Warm-ups' home:** the Workouts page's third button is Warm-ups (Create /
edit): yours and the ready-made ones, each opening to its steps, Edit (a copy
for a ready-made one) and New. Rest / skip moved to the day page ("Rest /
skip day", shown until something is logged). "HIIT / CrossFit" is the label
with "Create / edit" under it, the same as Warm-ups.

**Plan tools:** the plan editor's four grey chips became one button at the foot
of the plan, "Save, share or export", opening Save to My plans, Share with the
household, Export a file, Import a file. Opening a saved or household plan is
with the programs (Start / Change program), so it's not repeated here. A
parent's (role ADMIN) shared plan is approved at once; anyone else's still
goes to a parent (`plan/share` answers "shared" or "pending").

**Rotation:** a rotation is another way to plan, so it's chosen with the
programs (a Rotation card under Programs in the chooser) instead of a tab /
button in the weekly plan editor.

## 2026-11 — Grouped sets; past days show what was logged (v0.623.0 / app 0.431.0)

**Grouped sets:** a lift with warm-up or supplemental sets shows them under
their own headings — Warm-up, Main sets, then "5 × 10" or "5 × 5" — each
numbered from 1. Target sets carry `supplemental` (BBB, FSL) as they carry
`warmup`.

**Past days:** the day page laid a past day out from today's plan, so after a
program (or an import) rewrote the plan, last week's Chest day showed today's
Deadlift card, unlogged, and nothing of what was actually done. Now:
- `planIds`: the plan entries in effect that day (made before the day ended,
  the same rule tasks and the phone already used); the web shows only those
  for a past day.
- `loggedOther`: everything logged that day outside those entries, by
  session name, each movement's sets in a few words, under "Logged". Cardio
  and conditioning are left out (their own cards show them).
- `loggedAny`: "logging late" only shows on a past day with nothing logged;
  the title names what was logged when nothing was planned.
`GET /api/v1/workouts` adds `loggedOther` and `loggedAny`.

## 2026-11 — Warm-up routines; timer light or dark (v0.622.0 / app 0.430.0)

**Warm-up routines.** A Warm-up plan entry is still done with one check, but
can now show a routine: `PlannedWorkout.warmup` holds "lib:<key>" (a
ready-made routine in `src/lib/workouts/warmup-library.ts`) or the id of the
person's own `WarmupRoutine` (migration 140; steps as JSON); null is a plain
check. A step is REPS (an amount as text — "10–15", "5 × 3" — nothing logged)
or TIME (seconds; on the day a plain count-up timer: Start, Stop, Reset), and
either can be "each side". Nothing in a routine is logged: the routine is a
guide, the check is the record. The 5/3/1 warm-up sets stay with the lift
(v0.621), so dropping the warm-up never drops them.
- Ready-made: Jumps and throws (5/3/1: jump rope, then 10–15 fast jumps and
  throws, per Wendler), Hips and shoulders, Quick 5 minutes, Lower body.
- The day: tapping the Warm-up card opens the routine in a window (steps with
  a tick each and timers on timed ones), with Switch (changes that day's plan
  entry) and Mark done; the card's own check completes it without opening.
- The plan editor: a Warm-up entry shows its routine; tapping it opens the
  chooser (Just a check, ready-made, your own, + New warm-up). Editing a
  ready-made one saves your own copy. Deleting your routine turns entries that
  used it back into a plain check.
- Starting a program: the Extras step's Warm-up is None / Just a check / a
  routine, starting from the plan's own. The workouts file and My plans keep
  the routine id (dropped on import if it isn't there).

**Timer look.** Dark stays the default (a high-contrast screen readable across
a room). Light uses the app's surfaces and accent with amber for get-ready and
red for rest; "Match the app" follows the app's light or dark mode. Kept per
device: web Profile → Workout timer (localStorage), phone Settings →
Appearance → Workout timer.

## 2026-11 — 5/3/1 warm-up sets; setup labels and maxes; rowing in metres (v0.621.0 / app 0.429.0)

**Warm-up sets** belong to the lift, not the Warm-up card, so leaving the
warm-up out never drops them: `Program.warmupSets` (5/3/1, BBB, Beginners,
Wave loading) puts 40/50/60% × 5/5/3 of the training max before the main sets,
flagged `warmup` on the target set; none in a light week. The logger labels
them "W" and numbers the working sets from 1. They log like any set (light, so
they never set a record).

**Setup:** companion slots are named by type — Push, Pull, Hinge, Core, Legs,
Hamstrings — not by a specific exercise the household may not have (Good
mornings listed every Legs movement). The hinge slot files under Deadlift so
Romanian deadlifts are offered. A slot's options carry `timed`; a timed choice
shows Time instead of a set scheme (the server already writes it by time). The
last step is Maxes: the field is your best (pre-filled from what's logged,
editable), with the training max (90%, rounded to 5) under it; the client sends
the training max.

**Rowing in metres:** the weekly readout under the chart summed rowing into
miles. Rowing now reads in metres (what Concept2 reports); other distance uses
the household's unit (Admin → Units, mi or km), a run logged in metres
converted to it. Runs can still be logged in metres.

**Workouts page order:** today's groups first, in the plan's order (a program
writes the main lift's group first), then the rest A–Z, on web and phone. The
phone's progress blocks now name each movement.

## 2026-11 — Wendler programs; step-by-step setup; My plans; end of cycle (v0.620.0 / app 0.428.0)

**Programs** (`src/lib/workouts/programs.ts`), matched to Wendler's own
templates as closely as the app's shapes allow:
- **5/3/1** (`wendler-531`): 4 days (Press, Deadlift, Bench, Squat), the
  5/3/1 weeks at 65/75/85, 70/80/90, 75/85/95% of the training max, the last
  set of weeks 1–3 a "+" set, week 4 the deload (40/50/60%). Assistance is the
  Triumvirate from the original book: dips 5 × 15 and chin-ups 5 × 10; good
  mornings 5 × 12 and hanging leg raises 5 × 15; dumbbell bench 5 × 15 and
  dumbbell rows 5 × 10; leg press 5 × 15 and leg curls 5 × 10. Each slot falls
  back through similar names (no leg press → a split squat or lunge).
- **Boring But Big** (`wendler-bbb`): the same weeks plus 5 × 10 at 50% of the
  training max after the main sets (not in the deload), then one assistance
  lift (chin-ups, hanging leg raises, dumbbell rows, leg curls).
- **5/3/1 for Beginners** (`wendler-beginners`): 3 days — squat + bench,
  deadlift + press, bench + squat — each with + sets and First Set Last 5 × 5
  at the first set's %; 3-week cycles, no deload; push, pull and single-leg or
  core at 5 × 10–20 (50–100 reps).
- **Wave loading** (`wave-loading`): two waves of 3, 2, 1 in one session, the
  second 2.5% heavier, each week 2.5% heavier again (75 → 80% base), week 4
  light; the old Strength waves companions (no rowing).
- Supplemental sets are part of the main lift's targets (`Program.supplemental`
  FSL / BBB), so they log on the same movement with their % shown. `WaveSet.plus`
  marks a + set; the logger's reps hint reads "5+". Strength waves is gone;
  `strength-waves` reads as `wendler-531` (`RENAMED`), so a running one keeps
  its plan and gains + sets. A hand-built wave stays without + sets.
- Rowing stays only where it belongs: In-season full body (conditioning for a
  sport) and Just get moving (an easy row). 5/3/1 templates plan none; cardio is
  the person's own, kept by the Extras step.

**Setup, one flow in windows** (web `program-card.tsx`, phone
`ProgramsScreen.kt`): Choose (Programs / My plans / Household) → Days (a
weekday per program day; two program days may share one) → Lifts (main lifts
tagged 5/3/1 or Waves; companion lifts with their own sets, swap, remove, + Add
a lift) → Extras (warm-up on by default, cardio days starting from the plan's
own plus the program's rowing days, conditioning days starting from the plan's)
→ Training maxes (90% of the heaviest logged, rounded to 5, editable; blank
finds them the first week) → Start, which opens the plan editor. On the
server, a day the old plan had cardio or conditioning on keeps that entry
(Kalsu stays Kalsu); a new day gets "Cardio" or "Conditioning" (pick on the
day); the warm-up copies the old plan's (with its movements) or adds an empty
one. A program's rowing on a cardio day is "Rowing · <program>" — the Cardio
card's title says it's the program's, and the person's own row isn't doubled.
Older clients (no extras) get the program's rowing as before.

**My plans** are SharedPlan rows with status PRIVATE (no new table): only the
owner lists or opens them (through `plan/shared/use`, which already allowed an
owner), and household lists and Admin filter to PENDING/APPROVED. Starting a
program saves the plan it replaces as "<date> · before <program>", skipped
when the plan is empty or the same as the last saved. The old snapshot on the
program (Go back to my old plan) stays as it was.

**End of cycle:** a window that opens on its own when a cycle is done (and
from "Cycle done · what's next?" on the card): each lift's raise to the
training max, starting at its `step` (10 lb lower body, 5 upper, half in kg),
0 holds it; Next cycle, Repeat (all 0), or Switch program (the chooser,
including My plans). `programs/block` takes `raises`.

**Logger headers (#18):** only a main lift's target title names the program
and week; a companion lift shows its sets, with the week only when light or a
test.

## 2026-11 — Deadlift group; program fixes; 5/3/1 logger; + Conditioning (v0.619.0 / app 0.427.0)

**Deadlift is a muscle group** (`DEADLIFT`, colour #9c6b3c). Migration 138
adds the enum value; 139 uses it (a new value can't be used in the
transaction that adds it). 139 moves every pool movement in Weights whose name
contains "deadlift" (Romanian and trap bar too) into it, turns a plan entry
that held only deadlifts into a Deadlift entry (renamed when it was called
Core, Legs, Back or Full body), and splits a mixed entry: the deadlifts go to a
new "Deadlift" entry on the same day. Both are safe to run twice. On the body
map the posterior-hip region is labelled Deadlift and shades from the Deadlift
fill.

**Program setup:** a slot offers every active movement in its group, or whose
name matches the slot, in any category (pull-ups are filed under HIIT). Top
weights are pre-filled with the highest weight ever logged; the training max
stays 90% of it. Starting a program keeps a timed movement's metric (planks log
by time, no scheme); 139 fixes plans already written.

**Strict sets:** a set with a `pct` is a 5/3/1 set. The set number shows the
percentage instead of "Top", the × becomes a plates button that opens the
calculator loaded for that weight (switching the bar reloads the plates), and
the "Remaining sets −5 / +5" row is hidden. Elsewhere it stays.

**Timed movements:** the Calculator tile becomes Timer, which opens the
conditioning timer (for time); its result fills the next set's seconds.

**+ Conditioning on any day:** a button under the sections opens Pick one /
Build one / Write your own in a window; what's logged lists as an extra. A
conditioning session no longer counts as an unplanned workout, so a finisher
doesn't complete a lifting day.

**Lighter day:** asks only when the same muscle group was answered Too hard
twice in a row (one answer per group per day), or three training days in a row
each had a Too hard; Hard alone never asks; never in the 14 days after a
program starts or the plan changes.

**Workout days chart:** rows are the plan's days plus every weekday with a
logged day in the last 16 weeks. **Home card:** on a program a day reads
"<program> · <main lift>".

## 2026-10 — "How did it feel?" slider; one Cardio card (v0.618.1 / app 0.426.1)

Every "How did it feel?" (a movement's sets, cardio, conditioning, sport) is
one control, `EffortPicker` (web) / `EffortChooser` (phone): a four-step
slider with the thumb in the theme colour (grey until answered, starting at
Solid) and a check beside it that saves the answer; the check fills once
saved, and moving the slider again asks for it again. "Something hurt?" is a
small bandage icon by the question that opens the areas in a dialog (web
window / phone AlertDialog), with "Nothing hurt" to clear it; the chosen area
shows in red by the icon.

Cardio is a single card: its title (the entry's name when there's one, else
the plan's), then ⟳ Concept2 (check now) and + (add more) on the card, or
Skip and Add cardio when nothing is logged. The Add cardio button under the
card and the "Check Concept2 now" link below it are gone. A Concept2 row has
no delete (it comes from the rower; Undo still restores a hand entry it
replaced); a hand entry keeps its trash icon.

## 2026-10 — Export and import for everyone; household plans (v0.618.0 / app 0.426.0)

**The workouts file** (`src/lib/workouts/plan-file.ts`, pure): kind
`kairos-workouts`, format 1. It holds the weekly plan (each entry's weekday,
name, category, muscle group, rest, its named workout by name, and its
movements by name and category with how they're logged, tracked and the set
structure — a wave as just "wave"), the day page's section order, the
person's own named workouts plus any shared ones the plan uses (so the file
stands alone), and, if asked, everything logged. No ids anywhere, so a file
works in another household. Reading a file keeps what it recognises and drops
the rest; a file newer than the server is refused.

**Import**: Replace swaps the whole weekly plan (ending a running program,
which wrote the old one; its "go back" plan isn't kept) and takes the order;
Add puts each entry on its day unless one with that name is already there,
and a workout added to a rest day makes it a training day. Movements match by
name within their category, shared ones first; missing ones are added to the
person's own pool. Named workouts match by name among approved and own ones;
missing ones are added as the person's own (unapproved, shareable as
before). A wave restarts on the day it's imported. Program roles aren't
carried. History is never imported (no duplicates, no rewriting the past).
Rotations aren't in the file.

**Household plans** (`SharedPlan`, migration 137): Share this plan stores the
plan as a workouts file under a name, PENDING until a parent approves it in
Admin → Workouts (or dismisses it). Approved plans list for everyone under
Household plans with who shared it and the plan in a line; starting from one
is the same Replace / Add as an import. The sharer can withdraw a plan still
waiting; Admin can take an approved one down, and plans people started from
stay theirs. Sharing a single named workout keeps the existing request flow.

**Where**: the plan builder on the web (four buttons, each opening a window;
Export downloads, Import reads a chosen file) and the plan screen on the
phone (four buttons, sheets; Export and Import use the system file picker).

## 2026-10 — Conditioning, part 2: Pick one, Build one, Rx/Scaled, the monthly benchmark (v0.617.0 / app 0.425.0)

**The workouts library** (`src/lib/workouts/wod-library.ts`, pure): 19 daily
workouts across AMRAP, EMOM, Tabata, for time and timed stations, 6
benchmarks (Cindy, Helen, Annie, a home Fran, a kettlebell Grace, Karen) and
2 heroes (Murph, Kalsu), all from the movement library's names and the
household's kit (plus "Run"). Each has a how-to, about how long it takes, and
a Scaled version stored per movement (`HiitWorkout.scaled`, JSON; a field
left out is the same as Rx). Admin adds them like the movement library: all,
or picked in a window; matched by `libraryKey`, or by name among shared
workouts, so nobody's workout is overwritten; a missing movement is added to
the pool under HIIT. Heroes are flagged `heroWod` and are listed last, never
suggested.

**Pick on the day**: a HIIT plan with no workout and no movements (the plan
builder's "Pick on the day", named Conditioning). Any conditioning logged
that day completes it (`loadDayPlanProgress`, `hiitLogged` on the day
state), and while one is planned a conditioning session doesn't count as
"unplanned" (so it can't finish a lifting day on its own). Its card offers
Pick one (approved and your own workouts; filters for length, format and
"Equipment we have"; not done lately first), Build one, and Write your own
(the existing workout builder: the web's form in a window, the phone's
personal workout screen).

**Build one** (`src/lib/workouts/finisher.ts`, pure, seeded): 8/12/15/20
minutes; AMRAP, EMOM, Tabata, rounds for time or a chipper; focus Any,
Kettlebell, Clubs, Slam/med ball or Bodyweight. It picks 2–5 movements, one
per piece of kit, with weights from the sizes on hand (nearest to a target);
Scaled is lighter and trims the hard reps by a third. Nothing is stored
until it's logged (a session under its name) or saved ("Save to our
workouts": the person's own, unapproved, kind BUILT, shareable as before).
The phone asks the server to build (`workouts/conditioning/build`) so there
is one generator.

**Rx / Scaled**: a toggle wherever a workout has a Scaled version; the
result records it (`WorkoutSession.version`) and shows "· Scaled". The
household best counts Rx results only. People under 16 (from their birthday)
start on Scaled and can switch.

**The monthly benchmark**: offered once a person's first conditioning result
is 30+ days old (Yes / Later = 30 days / No thanks), kept in settings
`workouts.benchmark.<userId>`. When on, days 1–7 of each month show that
month's benchmark (the benchmarks in turn) until it's logged or "Not this
month" (`workouts.benchmark.skip.<userId>`).

Logging moved into `writeConditioning` (wod-run.ts) so the web, the phone's
new `workouts/conditioning/log` and planned workouts share one path; the
phone's planned workouts now log there too (by hiitWorkoutId, with the
version). Migration 136 adds the columns; all optional.

## 2026-10 — Ask before replacing a result; Add cardio in a window (v0.616.1 / app 0.424.1)

A conditioning result logged from the timer replaces that day's earlier one,
so "Start again" asks first, and the timer's Log step says what it replaces.
Typing a result (Edit result) shows the old one and isn't asked about. Add
cardio opens a dialog (web) / a sheet (phone) instead of growing the card.
On the phone, the plan screen's pickers (category, muscle group, log as, sets,
copy from) open the full-screen radio list the calendar uses for Type and
Calendar (`OptionPickerOverlay`), not a small drop-down menu.

## 2026-10 — Conditioning timer, part 1 (v0.616.0 / app 0.424.0)

The conditioning release is split. This part: the timer, EMOM, and the
planned workout's card. Pick one (filters, the named-workouts library with
how-tos and Rx/Scaled versions, younger users on Scaled), Build one (the
finisher builder from household equipment), Write your own on the day, and the
monthly benchmark offered after a month come next.

**One set of timer rules** (`src/lib/workouts/timer.ts`, mirrored in the
phone's Timer.kt): AMRAP counts the cap down (12 min default) with "+1 round";
EMOM is a segment per minute (capSec is the length, 10 min default), cycling
the movements; Tabata is 20 s on / 10 s off × 8 for each movement; timed
stations a segment per station; everything else a stopwatch stopped with Done.
Cues per second reached: ticks on the last 3 seconds of the clock or an
interval, a tone at each interval change, a halfway cue on a countdown of 2+
minutes, a long tone at the end. Get ready is 0 / 5 / 10 / 15 s (10 default)
with ticks on 3-2-1. Time is measured from the clock (performance.now /
elapsedRealtime), never counted by the interval, so a slow tab or a busy phone
doesn't drift. Web: Web Audio unlocked by the Start tap, Wake Lock while it
runs, vibration where the browser has it. Phone: ToneGenerator on the alarm
stream (audible over music), vibration, the screen kept on. Sound and the
get-ready length are kept per device (localStorage / SharedPreferences).

**The card** (`conditioningFor`): the workout, its movements, today's result,
your last before today and the household best (lower time wins, more rounds or
reps win), Start, Log a result, Skip, and "How did it feel?" once logged (slot
`hiit:<plannedWorkoutId>`, so it feeds the lighter-day suggestion). One result
per workout per day: the web's logHiitWorkout now replaces today's earlier one
(`replace`), and the phone logs through the plan with replace. Results are
matched by the workout's name (first 40 characters), since the web logged under
the workout's name and the phone under the plan's.

## 2026-10 — Warm-up and Cardio never make a day late (v0.615.1 / app 0.423.1)

Warm-up and Cardio plans (and an older Rowing / Running / Rucking one) are
optional (`OPTIONAL_CATEGORIES` in blocks.ts): the task generator gives a day
with only those no prompt, `loadDayPlanProgress` leaves them out of whether the
day is done, and a cardio or warm-up session no longer counts as "something
else logged" that finishes a lifting day. They still show on the day page and
in its progress, and picking an earlier date still logs them there. A
warm-up alone never completes a day. With nothing logged yet, Cardio is one
card (name, Check Concept2 now, Skip, Add cardio), like the Warm-up.

## 2026-10 — Cardio, Warm-up, day order and set structure (v0.615.0 / app 0.423.0)

**Cardio is one plan category.** Rowing, Running and Rucking leave the plan
picker (they stay in the one-off logger, and existing plans keep working). A
Cardio plan has nothing in it: it's done by any cardio session that day (row,
run, ruck, or "other cardio" logged as CARDIO: jump rope, bike, other), a
Concept2 row included; an older Rowing / Running / Rucking plan is now done the
same way. The day page shows one Cardio card listing the day's cardio, each
with "How did it feel?", plus Add cardio (activity, then meters / distance /
time / load as it applies) and "Check Concept2 now". Cardio done on a day with
none planned still gets a Cardio section, where the person's order puts it.
The Concept2 "Extra" section is gone.

**Warm-up is a plan category with no content**: Mark done (its session, named
after the plan) or Skip. **Stretching is its own section** now (it used to be
the Warm-up section).

**Day order.** Sections are Warm-up, Cardio, Strength (each muscle group, in
plan order), Conditioning, Stretching, Sport; "Other" always last. One order
for every day (`workouts.order.<userId>`) and optionally a weekday's own
(`workouts.order.<userId>.<0-6>`); `cleanOrder` keeps known kinds once and puts
any missing one right after the last kind the default puts before it. The plan
page lists each day's workouts in that order, with "Order of the day" at the
top and "Order" per day.

**Set structure in a hand-built plan.** Each weights movement can take Any
sets, 3 × 5, 5 × 5, 3 × 8–12, 3 × 10–15 or a 5/3/1 wave (`SCHEME_CHOICES`),
when adding it or later on the plan page. A wave chosen by hand is stored as
`wave:<start>` and runs Strength waves' four weeks from that day (week 4
light, `HAND_WAVE`), with a training max of 90% of the best weight lifted for 3
or more reps; with no such set yet, last time's weights fill the hints.
Programs still store plain `wave` and use their own maxes.

**How it felt, beyond lifts.** Cardio entries (`cardio:<sessionId>`) and sport
events after "Did you do it? Yes" (`sport:<eventId>`) store effort and hurt in
`WorkoutFeedback` like a movement does, so a hard game or row now counts
toward the lighter-day suggestion.

## 2026-10 — Recent workouts show cardio numbers (v0.614.1)

The history line (`historyResult`) only knew weight and reps, so a row, a run
or a hold read "Logged". It now shows metres, time and pace for a row
(`rowSummary`, the same words as the day page), distance and time for a run,
the load for a ruck, and the time for a hold. Both clients print the server's
line, so the phone needed nothing.

## 2026-10 — Concept2 Logbook (v0.614.0 / app 0.422.0)

Each person connects their own Logbook with the long-lived token Concept2
offers under Edit Profile → Applications (no OAuth app to register). The token
is checked against `/api/users/me`, kept in the setting `concept2.token.<id>`
and never sent to a client; results are only read.

Sync is pull, never in the background on the server: the day page asks when it
opens (the server goes to Concept2 at most every 5 minutes), every 15 minutes
while it stays open, and on "Check Concept2 now". It asks for rower results
updated since a day before the last good check (14 days back the first time,
never more than 90). SkiErg and bike results are skipped: no category for them
yet.

`Concept2Result` (migration 133) is the ledger: one row per result, so nothing
is imported twice, including after Undo. A result becomes a Rowing session on
its day, named after that day's planned rowing so the Cardio block counts done
(otherwise "Rowing", shown under Extra), with the pace and stroke rate in the
notes. When the day already had rowing entered by hand and no Concept2 row yet,
the first Concept2 row replaces it and keeps a copy; Undo restores the hand
entry, removes the Concept2 row and keeps that result out. Later rows the same
day are added alongside. Deleting a Concept2 row from history removes it from
the day too.

## 2026-10 — Movement library, equipment and how-to (v0.613.0 / app 0.421.0)

The starting library is data in code (`LIBRARY` in `src/lib/workouts/library.ts`,
reviewed in the library doc): about 140 movements, each with how it logs, a
type (squat, hinge, push, pull, carry, core, conditioning, mobility), the
equipment it needs, an optional bodyweight ladder and step, and a one- or
two-line how-to. Strength and core go under Weights by muscle group;
conditioning moves under HIIT; mobility under Stretching. Run, row and ruck
stay their own categories and aren't in the library.

Nothing is added on its own. Admin → Exercise shows "N new · M to tag" with Add
all or Pick. Merging matches shared movements by name in any category (case,
plurals and hyphens ignored), tags them in place and fills a missing how-to;
it never renames, never overwrites a how-to someone wrote, never touches
personal movements, and remembers the library key so a rename doesn't bring a
duplicate back. Running it again does nothing.

Household equipment and the weights or sizes on hand live in the setting
`workouts.equipment` (starts from `DEFAULT_EQUIPMENT`; edit, add or remove in
Admin). Nothing reads it yet: the conditioning builder will, so it moved to
the conditioning release with the timers, EMOM and the workouts library.

Questions about what a movement is are answered where it's picked: ⓘ beside
the name in the set logger, Swap lists, and the plan builder opens the how-to
and a "Watch how" video search (no links stored, nothing to go stale). Admins
can write or edit any movement's how-to.

## 2026-10 — Suggestions (v0.612.0 / app 0.420.0)

Rules are pure and explainable (`suggest.ts`, thresholds in `RULES`), one card
per surface, each saying why, never applied until the person picks. Day card,
first match: back after 14+ days off (ease in at 90%), an area that hurt in the
last 7 days (lighter at 80%), two of the last three efforts Hard or Too hard
within 10 days (lighter at 80%). None inside a program's light or test week:
the program already decided. Movement card, first match: a recent hurt area
that works this muscle group (swap), the next weight (same top set the last two
times and it felt Easy or Solid: +5 upper / +10 lower; never when a program
target or a lighter day sets the weights), a lift with no new best in 6 weeks
over 4+ sessions (try a variation, or see programs).

Answers live in `WorkoutSuggestionAnswer` (migration 131) and hide that card
for the day. "light" / "ease" also write the day's lightness; the server then
returns each movement's target (or last time's sets) at that share, so both
clients just show the hints, and the session records `intent` LIGHT (drawn
hollow). A set more than 10% over the heaviest of the last two weeks gets a
note on the set: flagged, never blocked. The program invite now also shows on
the home page (web person page, phone home).

Not yet: hockey-aware rules (game tomorrow, tournament weeks) and balance by
movement type need game detection and the movement tags that come with the
library (release 6).

## 2026-10 — Home page workouts open the day page (v0.611.1)

The person page's workout prompt (`WorkoutLauncher`) still opened the old
"Scheduled" log step, so every-set logging was only reachable from Exercise.
It now renders the same `DayLog` (with `initialDate` = the prompt's own day, so
a carried-over workout opens on its day) and the "Log an additional workout"
form under it. The old step stays only as a fallback when no workout card data
is passed.

## 2026-10 — Programs (v0.611.0 / app 0.419.0)

A program is a template in the repo (`programs.ts`): weeks, days, slots, set
schemes. Starting one asks which weekdays, a pool movement for each slot (the
best name match to start with, or left out) and a recent top weight for main
lifts (training max = 90%, rounded to 5 lb / 2.5 kg). It then writes an
ordinary weekly plan: one planned workout per muscle group per day (plus
Rowing where the day has it), each movement carrying its scheme in
`PlannedExercise.scheme` and its slot in `programRole`. The plan it replaced
(and an active rotation, switched off rather than deleted) is kept in
`PersonProgram.previousPlan`; ending offers "Go back to my old plan" or "Keep
this plan". Changing program keeps the very first plan as the one to go back
to.

Targets (`targetsFor`) fill the logger's hints in place of last time: waves use
the week's percentages of the training max (without one, last time's weights);
rep ranges add a step once every set reached the top, else aim one rep higher;
same-weight adds a step once every rep was done. Light weeks drop a set at 80%;
test weeks work up to a heavy 3 at the best weight lifted for 3+. Nothing is an
estimate: every number comes from what the person gave or lifted.

Weeks run Sunday–Saturday from `blockStartedOn`. Targets keep cycling after a
block; the Workouts page shows "Block done" until the person picks Raise my
maxes (+10 lb lower body, +5 upper; half in kg) or Repeat — the app suggests,
people decide. A day logged in a light or test week records
`WorkoutSession.intent`, and charts draw it hollow.

The invite shows on the Workouts page (web person card, phone Workouts) for
someone with no plan, rotation or program and nothing logged in 30 days. Not
now snoozes 30 days; Don't ask again is permanent (`workouts.invite.<userId>`).
The home page placement waits for the suggestions release.

## 2026-10 — More kinds of progress (v0.610.0 / app 0.418.0)

Records are by exact rep count, from real sets only (`repRecords`). A set is a
"new best" when nothing earlier was as heavy for as many reps or more
(`isNewBest`); with no history at all nothing is, so a first session doesn't
light up every set. The logger shows up to four record chips, the usual counts
(1, 2, 3, 5, 8, 10) first, and a chip turns green with today's weight once
beaten. Records come with the movement's sets (`workouts/sets` `records`,
before the day) and each client applies the rules, so a typed set can show as
a best before it reaches the server.

Effort (Easy / Solid / Hard / Too hard) and "something hurt" are per planned
movement per day (`WorkoutFeedback`, migration 129), asked once a set is saved.
Hurt picks a joint or region from a list rather than the body map: the map is
muscle groups, and it's the knee that hurts, not "legs". Release 5's suggestions
read both.

Charts can show one rep range at a time (1–3, 4–6, 7–12: `bandPoints`), so a
set of 5 is compared with other sets of 4–6. Tapping a point names it with its
reps on both clients.

Weekly training: days, sets and minutes for 12 weeks, and weeks trained in a
row (`weeksInARow`): a week counts when every workout due was done or excused
and something was due or logged. The current week adds once it qualifies and
never breaks the run. Light weeks, skips and rest days never break it.

Session intent (light days drawn hollow) moved to release 4: programs plan the
light weeks, so that's where it's set.

## 2026-10 — How a movement is logged lives on the movement (v0.609.0)

A pool movement had no idea how it was logged; only the plan entry did, and
new entries took the category default, so a plank on a weights day asked for
weight. `PoolExercise.metric` (nullable, migration 128) is the movement's own
"Logs as". New plan entries without a chosen metric take it (`poolMetrics`),
and the web and phone pickers preselect it; a plan entry's own metric still
wins. The migration times holds (the `isHoldName` words, also used when a
movement is added to the pool) and moves their WEIGHT/unset plan entries to
time, except where that person has logged a real weight for the movement (a
weighted plank stays weighted). Logged history is not rewritten. Admin →
Exercise sets "Logs as" per movement; plan entries that were on the old
setting follow, ones set differently keep theirs. The starting library (plan
release 5) tags every movement the same way.

## 2026-10 — Every-set logging on the phone (v0.608.0 / app 0.414.0)

`/api/v1/workouts/sets` (GET one movement's sets + last time's, POST every saved
set) is a thin wrapper over the web's `loadMovementLog` / `logMovementSets`, so
both clients save through one function. The POST is a replace, which makes an
offline-queued copy safe to replay. `GET /api/v1/workouts` adds `title`,
`strip` (the last 8 days, `loadWeekStrip`), each block's `category`, and per
movement `setCount` / `summary` / `last`; the phone applies the same split rule
as `daySections` to decide which plans open the set logger. All new fields are
appended with defaults, so older phones decode as before.

The web's day page regained a back-date picker ("Another day", up to 90 days
back, the old range): 0.607.0's week strip only reached 8 days.

## 2026-10 — Build fix (v0.607.1)

0.607.0 didn't compile: `logMovementSets` cast the plan's category to
`string | null` and passed it back into a Prisma `where`, which only takes the
`WorkoutCategory` enum. It's now typed with Prisma's own enum.

The sandbox's preflight couldn't see it because the Prisma client can't be
generated there (the engine download is blocked), so every Prisma-typed value
reads as `any`. The client *can* be generated: point Prisma at a dummy schema
engine (`PRISMA_SCHEMA_ENGINE_BINARY` set to a script that exits 0, plus
`PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1`). Generation doesn't run the
engine. `scripts/preflight.sh` now does this itself: it generates the client
when it's missing, type-checks the whole project with it (must be 0 errors),
and deletes `src/generated/` again, since it isn't ignored by git. It falls
back to the old changed-file report only if generation fails. Checked by putting
the bug back: the new preflight flags both lines.

## 2026-10 — The day page and every-set logging, web (v0.607.0)

Release 2 of the workouts rework (ROADMAP → Workouts rework). "Log workout"
on the Exercise page is now the day page: a week strip, a card for each missed
day still open, then the day's workouts laid out in sections. A movement opens
its own page to log every set.

**No schema change.**
- **Sections:** derived from each planned workout's category by
  `daySections` (blocks.ts): STRETCHING → Warm-up; ROWING/RUNNING/RUCKING →
  Cardio; WEIGHTS/ISOMETRIC → its muscle group; HIIT → Conditioning; SPORT →
  Sport. The `block` and `scheme` columns the plan sketched wait for the plan
  builder release, where they're first edited.
- **Same-group plans:** two plans for one muscle group on a day (two "Arms")
  share a section. Display only.

**Only strength movements change.**
- **Split into movements:** a strength workout is split into one row per
  movement only when every movement it tracks is logged in weight, reps or
  time. Anything else (a tracked distance, nothing tracked) stays one card.
- **Unchanged cards:** warm-up, cardio and HIIT keep the card they had
  (`PlanRow`), so they log exactly as before until their own releases.

**Sets.**
- **Save:** `logMovementSets` (mark.ts) replaces a planned movement's sets
  for the day with the list it's given, so add, edit, remove and repeat are one
  idempotent call.
- **The logger sends the movement's saved sets:**
  - on every ✓
  - on every removal of a saved set (asked first)
  - on Log or Back (which also save anything typed but not ticked)
- **Page refresh:** only the leaving save refreshes the page, so ticking
  sets doesn't re-render the Exercise page between sets.
- **Emptying a movement:** removing every set deletes the plan's session once
  it's empty, so the day reads as not logged.
- **Swaps:** stored as always (the done movement, `swappedFromId` = the
  planned one).
- **Late logging:** same as the old Overdue list. `date` = the day it counts
  for, `completedOn` = today.

**Hints.**
- **Source:** last time's sets for the movement being done: its most recent
  earlier day, in set order. Set N's hint is last time's set N.
- **Display only:** hints are placeholders, never values, so nothing is
  typed over.
- **Adding a set** copies the set above.
- **"Remaining sets ±5"** (±2.5 kg) moves only the placeholders of sets not
  entered; what's typed or saved never moves.
- **The calculator** opens loaded to the next unticked set's weight
  (`platesFor`) and "Use for set N" fills that box (lb only, as the calculator
  is).

**One top set for older readers.** Before this a movement had one set a day,
and several readers took "the" set by whichever came last. They now all use
`topSet` (heaviest, more reps on a tie):
- the phone's plan value (`loadTodayPlannedWorkouts`)
- the web's prefill map (`loadLoggedWeights`)
- "last time" in movement stats
- the day list and history summaries, which now read "5 sets · top 185 × 1"
  for one movement with several sets

**The phone can't silently undo sets.** The app still logs one value per
movement, and re-sends a plan's movements on Log. `logPlannedWorkout` now
leaves a multi-set movement alone when the value sent equals its top set.
A changed value is still an edit and replaces the sets, as before. The phone
gets the set logger in its own release.

**Week strip.** The last 8 days (`loadWeekStrip`): the day's workout task
status, rest days, and whether anything was logged. `stripState` reads them as:

| State | Rule |
|---|---|
| done | task complete, or something logged on a day with nothing planned |
| partly done | task pending, something logged |
| rest | a rest day taken |
| not logged yet | inside the overdue window |
| missed | outside it |
| today | today's day |

Missed days are grey, never red.

Tested: the pure helpers (`test/workout-day.test.ts`), the save/read path
against an in-memory database, and the page in a browser with sample data. Not
run against the real database or built here (no Prisma client in the
sandbox).

## 2026-10 — Workout export (v0.606.0)

The start of the workouts rework (ROADMAP → Workouts rework). Before
changing how workouts are logged or suggesting programs, the plan is built
from what people actually do, so Admin → Workouts gets a download of the
whole area as JSON (`exportWorkouts` in `src/lib/actions/workout-export.ts`).
It's a server action handing the client a string that becomes a Blob
download, like the scoring snapshot, rather than a route, so there's no new
API surface and it sits behind `requireAdmin` the same way.

- **People:** role, child or parent, and **age in years**, never the
  birthday.
- **"Hide names"** replaces names with "Person 1, 2…" in the household's own
  order and leaves out the free-text session and HIIT notes, since those can
  name people too. Session names, task titles and movement names stay. They
  come from plans and the pool, but a custom one could still hold a name.
- **Ids become names** (movements, HIIT workouts) so the file reads on its
  own. Pool ids are kept on the pool list for joining.
- **Every set** is included, plus swaps, skipped movements and the workout
  tasks' due/done status, which is the only record of how consistently
  someone trained, since a skipped day has no session.

Reads only.

## 2026-10 — Paper plates picture redrawn (v0.605.1 / app 0.413.1)

`kairos:paper-plates` was one of the pictures sliced with the grid cell
instead of the object, so the stack ran off the bottom (and both sides) of
its canvas; the missing pixels were never in the file, so it was redrawn
rather than repaired: a stack of five white plates with a blue leaf rim, drawn
at 4x and scaled down to the old 160x134 so list rows don't shift. A
hard-opaque-edge scan of all pictures flagged 35 others; looked at side by
side, every one is a whole object whose flat side touches its box (cans,
trays, bottle caps), not a cut. `air-freshener` and the legacy `ic:sorbet`
square are still the ones to regenerate.

## 2026-10 — Change your own password (v0.605.0 / app 0.413.0)

`changeOwnPassword` in `src/lib/accounts.ts` is the one rule for the web
profile page (shown only on your own profile, when you sign in with a password)
and the phone (`POST /api/v1/auth/password`). It needs the current password,
at least `MIN_PASSWORD` (8) characters and a different one, and is rate-limited
per person (8 tries / 15 min) so the current-password check can't be guessed
at. It bumps `credentialVersion`: every other browser session and phone is
asked for the new password; the one that made the change stays signed in (web
re-issues its session cookie at the new version; the phone's device row is
moved to it). The phone endpoint lives under `/auth/` deliberately — the app
never queues `/auth/` requests for offline replay, so a password is never
written to its offline queue. New-account join still accepts 6 characters; only
a change asks for 8.

## 2026-10 — The phone's drawer hides sections by the web's rule (v0.604.0 / app 0.412.0)

`hiddenNavFor(visibleIds)` in `src/lib/personal-scope.ts` is now the one rule
for both the web sidebar and `GET /api/v1/nav` (`{ hidden: ["hockey","money"] }`):
Hockey until ice-time is connected; Money when the person (and, for a parent,
the children) have no entries. The phone is always personal, so it uses
`visibleIdsFor(person)`. The app caches the list (DataStore) and re-asks on
start, after a sync and on opening the drawer.

## 2026-10 — Scoring rework: partial days, one unit for growth and the month (v0.603.0 / app 0.411.0)

The full map is docs/SCORING.md. What changed and why, from a snapshot where
the kids carried 4–7× the parents' load yet had 0–3 perfect weeks (parents 9–10)
and characters that barely grew:

- **Day credit** = effort finished ÷ effort due (0..1). Growth, "This month",
  the family goal and egg luck all run on it. All-or-nothing perfect days made
  every reward except level favour short lists. Never lower than the old rule for
  any history (tested), so nothing shrank on update.
- **Today counts live** and is drawn lighter; it can fall the same day if a task
  is unchecked or added. Retiring a companion banks **settled** growth (to
  yesterday) so today moves with the one taking over — no double count (tested
  with several switches a day).
- **One thing at a time.** No egg while growing or deepening — unchanged, now
  documented and tested.
- **Luck** from the last 14 days' average credit, not the streak (one missed
  chore zeroed it).
- **Family goal** counts days of work (target unchanged, default 15). Season
  tiers are still computed for old apps but not shown; "This month: X / target
  days" replaces them so the month means one thing.
- **Life** gets 10 XP per confirmed team-sport event. Confirming already
  completes the day's workout task (Strength); this is the team, not the workout.
- **Bar colours** come from what earned the growth (`growthMix`), not the
  all-time XP mix, which recoloured squares without filling any.
- **Snapshot** reports the real rules and adds days of work, completion by
  skill, today's credit, growth, phase, luck and the last 14 days.
- **"How scoring works"** is one source (`scoring/guide.ts`) for web `/scoring`
  and the app's Settings, with the live numbers filled in.

## 2026-10 — Hockey layout: the shared tablet has its own (v0.602.2)

Reported: rearranging Hockey on the web tablet rearranged the phone too. A
shared device is still signed in as someone, and 0.601 keyed the layout by that
person, so tablet and phone shared one. The web now keys it by
`webHockeyPrefsOwner()`: the person on a personal device, `shared` on a shared
one (`hockey.prefs.shared`; person ids are cuids, so no clash). The phone is
always personal. Layouts saved on the tablet before this stay with the person
who was signed in; the tablet starts again collapsed.

## 2026-10 — The 0.602.0 back-fill was wrong; removed (v0.602.1)

Reported straight after 0.602.0: a companion hatched a few days earlier showed
as a full adult. The back-fill computed "everything earned since the first hatch
− what the shelf holds − the active companion" and gave the difference to the
active one. That only works if the shelf holds what each companion really
earned. Companions shelved before 0.576 hold `growthBanked = 0`, read as their
stage's floor (12 for an adult) — but they earned far more than that while they
sat as adults waiting for the next egg. That surplus isn't lost growth, yet the
back-fill counted it as missing and handed months of it to a fresh hatchling.

Removed. Kept: the attribution rule in `companions-growth.ts` (household day,
week credited to whoever holds it when it ends), so swaps no longer lose
anything from here on. Growth already lost to past swaps is not restored
automatically: swaps aren't recorded, so there is nothing reliable to rebuild
it from.

A companion that was retired to the gallery (a swap or a hatch) while 0.602.0
was deployed banked the inflated total; those rows need a hand fix.

## 2026-10 — Gallery swaps were dropping growth; it is credited back (v0.602.0)

Reported: switching characters in the gallery (and back, or any mix) and the
growth bar stops moving; some people's characters had fallen well behind.

Two leaks, both at the hand-over between the companion leaving and the one
arriving:

- **The tenure day was the UTC date.** `tenureStartedAt.toISOString()` made a
  swap after ~7 PM Central start "tomorrow". The leaving companion banks days
  before today, the arriving one counted from tomorrow, so the swap day went to
  neither. Someone who swaps most evenings lost most days.
- **A week counted only if it STARTED inside the tenure.** The leaving one banks
  finished weeks, the arriving one skipped the week already under way, so any
  mid-week swap lost that week's +2 for both.

Fix — one attribution rule, `src/lib/companions-growth.ts`, with no gap and no
overlap: a day belongs to the companion active at its end (tenure starts on the
household day it was activated, `todayISO(date)`), and a perfect week to the
companion active when the week ended (its last day on or after the tenure's
first day). Replayed over 200 random swap histories: banked + live always equals
everything earned.

**The growth already lost.** Swap history isn't stored, so it can't be put back
on the companion that missed it. Instead, at read time, `unclaimedGrowth` =
everything earned since the person's first hatch − what the shelf has banked
(floored as the gallery shows it) − the active companion's growth, never below
zero, and that is added to the active companion. It is banked with it like the
rest when it next goes to the gallery, after which it is zero again. Derived,
not stored: no migration, and it keeps self-correcting if anything ever drops
growth again. A household whose shelf was floored up by migration 124 can only
come out at zero here, never negative.

Checked by running the real `loadProgression` against a fake database for an
evening swap plus a mid-week swap: 17 growth where the old code gave 11.

## 2026-10 — Hockey: each person's own section order and open sections (v0.601.0)

Every section starts collapsed. Opening one, or reordering with **Arrange**,
is saved for the signed-in person and follows them between the web and their
phone. Stored as one JSON setting per person (`hockey.prefs.<userId>` in
`AppSetting`: `{ order, open }` by section name) rather than a new table — it's
a few names, read only by Hockey, and needed no migration. One rule,
`arrangeSections` in `src/lib/hockey-view.ts`: placed sections first in the
person's order, the rest after in the feed's order; names that no longer
exist are ignored. The web page and `GET /api/v1/hockey` both apply it; the
phone saves through `POST /api/v1/hockey/prefs` with the whole layout each
time, so a write queued offline replays safely. With no one signed in the
layout works but isn't saved. The explanatory footer was removed from the page.

## 2026-10 — Hockey page reads a separate ice-time container (v0.600.0)

Rink schedules come from **ice-time**, its own container and repo, which reads
the rink's registration pages and serves `GET /api/sessions`. Kairos stores
only ice-time's address and token (`hockey.feedUrl`, `hockey.feedToken` in
`AppSetting`, set under Admin → Hockey) and asks for the week each time the
page opens — no session data is stored, no rink is named anywhere in Kairos.
Blank address = Hockey hidden from the sidebar (`hiddenNavHrefs`, now applied
on every device, not just personal ones).

- **One shaping rule:** `buildHockeyView` (`src/lib/hockey-view.ts`, pure)
  turns the feed into days, columns and each session's Add button; the web
  page and `/api/v1/hockey` both use it, so the phone only draws it. The feed
  is untrusted: every field is checked, sign-up links must be https.
- **Add to calendar** opens the normal New event form pre-filled: name
  "Section: Rink", the session's start/end, the "Hockey practice" event type
  (else any type with "hockey" in the name), and the location from a saved
  address whose name matches the rink. Sessions with a goalie list are booked
  as the goalie session ("Add goalie session"); the rest say "Add to calendar".
  Owner: the signed-in person on their own device; the form asks on the shared
  tablet. The phone fills in its own person and can add participants.
- **Web shows all 7 days** ("Nothing scheduled" on empty days); the phone
  hides empty days.
- **Freshness** shown is the oldest enabled schedule's last good read on
  ice-time, not the time of the request.
- **Admin-entered address is fetched server-side.** Admin-only and needed by
  design; no redirects to other hosts are relied on.

## 2026-10 — Black-and-white characters checked against their original sheets (v0.599.2)

With the original sheets for Newsreel Nettie, Reel Rascal Ollie, Eugene,
Inkbelle, Curtain-Call Curly and Knox, each stage was re-cut (border-connected
flood; floor line removed except under the feet) and compared with the file
in use. Identical — so NOT clipped, despite the outline check flagging them:
Ollie, Eugene, Knox (all stages), Curly's hatchling, and Nettie and Inkbelle's
juvenile/adult once cut the same way. The outline check over-reports: some
hands are drawn with white touching the edge of the outline in the original.
Actually clipped and replaced: Curly's juvenile (83 px short — the whole
raised fist and part of the arm) and Inkbelle's hatchling (4 px of glove).
Colourful characters: no reliable automatic test (their outlines mix
shades); a visual pass found nothing certain, so they wait for their sheets
rather than being patched by guesswork.

## 2026-10 — Old-Reel Rufus re-cut from the original sheet (v0.599.1)

All three Rufus sprites had been cut a little narrow: the right edge went
through a hand (half the hatchling's mitten, the juvenile's right hand, the
edge of the adult's wave). A visual pass missed it — a straight cut through
pixel art reads as drawing — so the tell is now an outline check: on the
black-outlined characters, a light pixel ON the image edge means the outline
was cut away. Re-cut from the original sheet (background by border-connected
flood, floor line dropped, near-black/near-white snapped to flat colour).
The same check flags other black-and-white characters with clipped hands
(Newsreel Nettie, Reel Rascal Ollie, Eugene, Inkbelle, Curtain-Call Curly's
juvenile; possibly Knox) — those need their original sheets; not patched by
guessing at the missing pixels.

## 2026-10 — Character sprites: stray lines removed (v0.599.0)

Scanned all 163 companion PNGs for pieces separate from the character and
for a floor line under it, then looked at every hit. Fixed:
- **Neighbour bleed** (a sliver or a chunk of the next sprite on the sheet,
  touching the image edge): Curtain-Call Curly ×3 (the adult had part of a
  neighbour's hand), Turbo Tusk adult/juvenile; a stray speck on Pluck's
  hatchling.
- **Floor lines** under Inkbelle, Newsreel Nettie and Old-Reel Rufus (every
  stage) plus loose squares beside them. Only the bottom strip at least 95%
  as wide as the bottom row is taken, and in it only pixels outside the feet's
  lowest row — so flared feet and sloped shoes keep their shape and outline. (A
  first, looser rule clipped Nettie's and Rufus's feet; caught by comparing
  before/after.)
- **Chillwing**'s perch had every other pixel row transparent (read as stray
  lines); the 1–2-row gaps are filled from the row above, so it's a solid
  branch with the feet on it. Kept, not removed: the feet are part of it.
Left as drawn: Victory Vip's ground (intended) and Boombug's spread legs.
Web only — the app loads the sprites from the server.

## 2026-10 — Grocery icon batch 2: 16 icons, men's/women's deodorant (v0.598.0 / app 0.408.0)

The rest of the October request, cut the same way as batch 1 (detected rows,
caption matched by position, border-connected flood, every piece kept,
captions OCR-checked, each crop compared to its source and viewed on white
and on the dark-mode tile). White-bodied items (styrofoam cup, pore strip,
deodorant, buttermilk, wipes, bowl, gift card, clear jar, cup rims) use a
stricter flood so their white edges aren't eaten; their soft shadows are left,
since in dark mode every picture sits on the light tile (0.596).

Deodorant: the existing blue stick stays `kairos:deodorant` (so items already
using it don't change) and is now women's — "women's deodorant", "secret",
"degree" and plain "deodorant" map to it; the new black-and-white stick is
`kairos:mens-deodorant` ("men's deodorant", "old spice"). The suggestion list
says "Women's deodorant" / "Men's deodorant". Phrase care: "sandwich cookies",
"oreos", "joe-joe's" never take plain "cookies"; party/solo/plastic and
foam/styrofoam cups need their word, so "k-cups" and "paper cups" are
untouched; "pens" can't match "penne"; "toilet/flushable wipes" leave "baby
wipes"; "naan bread" beats bread; "chocolate syrup" beats syrup; "candy" now
has a picture ("ginger candy" keeps its own).

## 2026-10 — Repeating events "duplicated" across days: three bugs, self-repairing (v0.597.0)

Reported: a work event ending at midnight showed as duplicates spanning
several days. Reproduced with the real save and calendar code (an in-memory
database stand-in) rather than guessed. Today's create paths are clean for a
midnight end, on web and phone, across DST; three other faults remain:

**1. Old multi-day series.** Before v0.590 a series' "Ends" beside Starts could
be days after the start (an end of 12:00 AM read as before the start, so a
later date got picked). Each weekly occurrence was then drawn across several
days, every day labelled "4:00 PM – 12:00 AM" — a row of apparent duplicates.
0.590 stopped new ones but left the rows. Now `occurrenceSpanMs` gives every
stored repeating event its one-occurrence length when read (all-day: one day;
timed: start → the end's clock time, same day or next morning; a sane ≤ 24 h
span untouched), and `repairEventRows` rewrites such rows.

**2. Overnight pieces.** An occurrence running past midnight is drawn on two
days; the web editors and the phone's detail screen sent the TAPPED piece's
day as the occurrence. Editing "this event" from the after-midnight piece
saved an override for a date the series never had: the original stayed and an
edited copy appeared a day later. Deleting from it tombstoned nothing.
`occurrenceDayFor` / `occurrenceOfRow` resolve a day to the occurrence that
covers it (its own start wins; else the day before's, if it reaches past
midnight). Every path uses it: web and phone update, the delete core, the
calendar's override skip, and the repair (which moves an override filed on
the wrong day back to its occurrence, shifting an edited copy saved on that
day back with it; skipped if the right day already has an override). The web
editors now open an occurrence by `startDayISO`; old phone builds are covered
by the server. Daily overnight series can't be told apart after the fact
(every day is an occurrence) — the fix prevents new ones.

**3. Series edit from a later date.** The whole-series shift was measured from
the series' first start instead of the opened occurrence, so editing the
series from week 3 without touching the date moved its start to week 3 and
dropped weeks 1–2. Both paths now measure from the resolved opened
occurrence; a real weekday move still shifts every week.

Also: the sport-prompt and class-attendance "ended" checks use
`occurrenceSpanMs` (a multi-day span kept them from ever ending), and the
delete core reads the series' first day in the household zone (the UTC
date was a day late for evening starts). No migration: the repair needs the
household time zone, which lives in the environment.

## 2026-10 — Emoji grocery icons get the dark-mode tile too (v0.596.1 / app 0.407.1)

0.596.0 tiled only the pictures, so a dark list mixed tiled pictures with
bare emoji (apples, bread, anything typed in). Emoji now get the same tile.
Web: `GroceryGlyph` wraps the emoji in a box of the picture's size
(`.grocery-emoji-tile`), `display: contents` in light mode so light layout is
byte-for-byte what it was, an inline-flex tile in dark mode with the emoji
sized by container units (66cqh). App: the emoji branch draws the same tile
when dark, with the emoji's size derived from the tile through the density.

## 2026-10 — Grocery icons on a light tile in dark mode (v0.596.0 / app 0.407.0)

An audit of all 310 grocery pictures on a dark page found ~100 with a pale
edge or soft grey drop shadow left from their original white backgrounds —
invisible on white, obvious on dark. Rather than repair each one (and every
future batch), every grocery *picture* now sits on a soft light tile in dark
mode: the light page's ground colour (#e8edf3), 24% rounded corners, 2px
inset. Web: `.grocery-pic` on `GroceryGlyph`'s <img>, styled under
`html.dark` in globals.css. App: `GroceryGlyph` draws the same tile when
`KairosThemeState.dark`. Light mode and emoji icons are unchanged.

The 12 store icons lost their leftover white card and thin grey frame
(frame stripped from the outer 4px; the card flooded away on the four that
still had one; stray line pieces removed). `feminine-care` is gone: PNG,
matcher rule, picker entry, suggestion and app map entry. Still to
regenerate: `air-freshener` (part of its white can was erased with the
background) and the legacy `ic:sorbet` square.

## 2026-10 — Grocery icon batch: 49 baking, produce, meat and bakery icons (v0.595.0 / app 0.406.0)

Sliced from one generated sheet by detected rows (icon band, caption band)
rather than a fixed grid, each item matched to the caption under it. The
background is a border-connected flood of near-white only, so white inside
an object stays; every piece above the caption is kept (berries, beans,
candies); specks under 60px are dropped. For dark mode: the outer edge is
un-mixed from white, soft grey drop shadows near the outline are turned to
alpha (except on white-bodied items — sugar bag, coconut jar, poultry, the
clear salad tub), enclosed white holes are cleared where they are holes
(bagels), and the sugar pile used a stricter flood so it isn't eaten. Every
crop was checked on light and dark beside its source cell and OCR'd for
caption leaks.

Matcher changes beyond the new rules: `whole chicken` moved from the
rotisserie icon to `whole-chicken`; `black beans` moved from `canned-beans`
to `black-beans`; `cold cut turkey/chicken` and `deli turkey/chicken` go to
`cold-cuts`, `cold cut ham` to `deli-ham`. Bare "apple" keeps its emoji;
"ginger ale", "jelly beans", "english muffins", "pork chops" and "ground
turkey" keep theirs. Slug notes: the sheet prints `cacao-powder`; the token is
`kairos:cocoa-powder` (both "cocoa powder" and "cacao powder" match it). The
sheet's `espreso-powder` typo is `kairos:espresso-powder`.

## 2026-10 — Body map light-mode grey (v0.594.1 / app 0.405.1)

The near-black light-mode figure from 0.594.0 was too heavy. Light mode now
uses a mid grey (#b4c1cf) with white seams, pastel assisting muscles (fade
toward white) and a dark selection ring; dark mode keeps the light figure.

## 2026-10 — Dark-mode tints, body map figure, Shopping (v0.594.0 / app 0.405.0)

**Status tints.** Banners and error boxes use Tailwind's stock pale tints
(`bg-amber-50`, `bg-red-50`, `text-red-700`, …). In dark mode they stayed pale
cards holding the page's light text. Rather than add `dark:` variants to
~200 class lists, `globals.css` re-maps those classes once under `html.dark`:
tints become dark washes of the same hue, borders soften, deep text shades
lift to their light counterparts. Solid fills (white-text buttons) are left
alone. A new pale tint or deep text shade needs a line there.

**Body map.** The figure is set per mode (light mode revised in 0.594.1)
through `--color-figure`,
`--color-figure-fade` (what assisting muscles mix toward) and
`--color-figure-ring`, plain `:root` vars because no utility uses them. The
app's `figureColors(dark)` holds the same three values.

**Icons.** `paper-plates.png` had its white plate face cut out with the
icon sheet's white card, so the page showed through it; the face is filled
back in (inside the outline only). `ground-sausage.png` was fully
transparent; it is now the ground-meat tray recoloured. Store icons still
carry a white tile.

**Name.** The Groceries section is labelled Shopping (sidebar, admin card,
admin heading, app menu and title). Routes, models and APIs keep "groceries".

## 2026-10 — Web workout buttons match the phone; "Complete for today!" (v0.593.0)

**Log tiles.** The web's three action tiles now follow the phone's
`WorkoutActionTile`: Skip and Calculator are outlined with theme-color text
(Skip greys out when skipped); Log is filled until the movement is logged,
then eases over 0.7s to a soft grey tile with theme-color text. After a save
the label reads "logged" for 2.5s, then "edit <noun>"; a spinner replaces the
icon while that tile saves. A save made on the card is remembered on the card
(`savedHere`), because the server prefill was read before it. Only the saving
tile is disabled, as on the phone.

**Person page.** The workouts card's summary says "Complete for today!" on
the same rule as the phone's home row: every workout task for today is
complete and nothing is overdue.

## 2026-10 — Shopping trips last a day; Marine Corps Birthday (v0.592.0)

**Trips.** A trip stayed open until someone tapped Done, so a forgotten one
kept the shopper "shopping" for days on every screen. A trip now lasts the
household day it started: `endStaleTrips` finishes any trip started before
today's household midnight exactly as Done does (ticked lines drop off, the
rest go back to the saved list, the trip row is removed). No cron: it runs
before every trip read and write (`loadGroceries`, `loadCart`,
`loadDashboardTrips`, adding a line, starting a trip), so the first look on a
new day — web or phone — already sees the store back to "Shop". The phone
reads trips from the server, so it needed no change.

**Marine Corps Birthday**, Nov 10, Observance, on by default. Migration 127
appends it once to a saved `holidays.enabled` list (idempotent; a value that
isn't a JSON array is left alone — tested both). New `schoolDay` flag on a
holiday: while the no-school list was never saved it defaults to every enabled
holiday, and this one would otherwise have become a no-school day.

## 2026-10 — Anniversary event type; occasion names not suggested (v0.591.0 / app 0.403.0)

`EventKind.ANNIVERSARY` (migration 126, `ADD VALUE IF NOT EXISTS`, run twice
on Postgres 16) behaves exactly like BIRTHDAY: choosing it forces all-day +
yearly on both forms, it takes its own kind color under Custom colors and is
colored uniformly (not greyed as someone else's), only a parent can make or
delete one. `occasions.ts` holds the list (`isOccasion`) so the places that
treat birthdays specially now take both.

Event names: a title with "birthday", "b-day" or "anniversary" in it names one
person or couple, so `rememberEventName` no longer stores it and the picker
(web + `/api/v1/event-names`) leaves existing ones out. They stay in the admin
event-name list and the database. Profile birthdays are unchanged.

## 2026-10 — All-day events read in UTC; one end date for a repeating event (v0.590.0 / app 0.402.0)

Reported: a yearly birthday set to 11/3 showed across 11/2–11/3, and a
repeating event shows two "Ends" (beside Starts, and under Repeats).

**The extra day.** All-day events are stored at UTC midnight (`toDateColumn`)
— personal events, feeds, pauses alike — but were READ with `localParts` in
the household zone. West of UTC that puts the start at 6–7 PM the evening
before, so every one-day all-day event covered two days (reproduced with
HOUSEHOLD_TZ=America/Chicago: 2026-10-21 read as 10-20 → 10-21; with UTC it
reads correctly, which is why it hid in tests). `eventTz(allDay)` /
`eventParts` now read all-day instants in UTC; `occurrencesIn` takes its base
wall clock in the zone it's given (it used the household zone regardless), and
the calendar passes UTC for all-day series. Also switched: school days and the
school year (PAUSE events), event search, and the series-edit anchors on both
save paths. Storage is unchanged, so no migration. Not changed: reminder times
on all-day events (still minutes before UTC midnight). Known edge: a
single-occurrence edit made earlier on an all-day series recorded the day it
was then shown on (one early), so that one occurrence may show twice until
edited again.

**Two ends.** For a repeating series, the end beside Starts is how long each
occurrence lasts, not when the series stops; setting it to the stop date made
a yearly event one occurrence years long, overlapping all the others.
`fitRepeatingSpan` (all save paths, web and phone, create and series/future
edits): all-day → one day each time; timed → at most 24 hours (overnight is
fine), longer is refused with a pointer to Ends under Repeats. The forms
follow: while Repeats is set, the web hides the end date (all-day) or keeps
only the end time with "next day" when it runs past midnight; the app does the
same for new events. A single-occurrence edit is a one-off and keeps its own
end. Checked the neighbours: "repeat ends before it starts" was already
refused on the web; count/until are one-or-the-other; the phone can't set a
series end at all (Repeats only), so the clamp is its only guard. Events saved
before this keep their long span until their series is next edited.

**Birthday years.** A profile birthday's year isn't used anywhere — the
calendar shows month/day each year. Kept (it's the real date, and an age could
use it later). Feb 29 birthdays now fall on Feb 28 in other years; they
showed on no day at all before.

## 2026-10 — Typed birthdays; month and year quick picks in DateField (v0.589.0 / app 0.400.0)

Birth years were hard to get right: the profile's date picker could only page
month by month. `DateField` gains `typeable` — the field becomes a text box
shaped as mm/dd/yyyy while you type, saved once it is a whole real date in
range, put back on leaving if it isn't — used for the birthday. Every
DateField's header now has the month and the year as buttons: the year opens a
year grid (min/max bounded, scrolled to the shown year), then the months, then
the days. One rule for what a birthday may be, `checkBirthday` (real date, 1900
on, not in the future), serves the web action and the phone's new
`/api/v1/me/birthday`. Rendered and exercised in Chromium: typing 07041979
submits 1979-07-04; 02/30/1990 is flagged and not saved.

## 2026-10 — Widget: a multi-day all-day event is listed once (v0.588.1 / app 0.399.0)

A week-long all-day event (a visit) filled the widget with the same line on
every day. `loadWidgetPayload` now keeps only its first day in view — keyed on
event id + occurrence start, so a daily repeating all-day event still shows
each day — and the app adds "through Sat" (or "through Oct 31" past the week).
Only the widget does this; the Calendar still shows it on every day it covers.

## 2026-10 — Android home-screen widget feed (v0.588.0 / app 0.398.0)

`GET /api/v1/widget?scope=family|mine` (`loadWidgetPayload`): the next 7 days
that have something on them — events plus the person's own open tasks
(category OTHER) — and a count of their overdue tasks. Events go through the
same filter and recolor as the person's Calendar: the inline `keep`/`recolor`
in `loadCalendarPagePayload` became `personalEventRules`, and
`loadPersonalEvents(userId, days, people)` uses it, so the widget can't color an
event differently from the app. "family" passes every active person as the
people to load; other people's events then take the person's "others" color.
Tasks are only ever the person's own: the widget can tick them off. Tasks always
have a due date, so the widget's top line counts overdue tasks rather than
"no due date" ones (decided with the owner).

## 2026-10 — Reps on a one-off weights log (v0.587.0 / app 0.397.0)

"Log an additional workout" (also the only way to log for someone with no
plan) took a weight and nothing else, so a one-off lift lost its reps. Both
clients now show weight × reps for a WEIGHT log; reps are optional and the
weight stays the record, as on a planned log. `CustomLogInput.reps` /
`POST /api/v1/workouts/log-custom` `reps` (older apps omit it).

The web's `logCustomWorkout` was a second copy of `logCustomEntry` — the same
drift `completePlannedWorkout` had until v0.566. It now delegates, keeping only
the session gate and revalidation, so reps were added in one place.

## 2026-10 — Re-judge days completed under the old rule (v0.586.1)

Reported after 0.586: a day logged half-way earlier that day (curls, not
triceps) still read "Complete for today!" on the phone and 1/1 on the web
card. The task was set COMPLETE by the pre-0.586 rule, and 0.586 only
re-judges a day when something on it is logged or skipped — nothing did.

`resettleCompletedWorkoutsOnce` runs at the end of `generateWorkoutTasks`
(every dashboard load, web and phone): it re-judges each COMPLETE workout task
in the overdue window with the same target rule `settleWorkoutTask` uses
(`workoutTaskTarget`), lowers the ones that aren't done to PENDING (or SKIPPED
when everything was skipped), and records `workout.settledV1` in AppSetting so
it never runs again. It only ever lowers a COMPLETE, and skips revalidatePath
because it runs during render. A day that stays complete after this had
something logged outside the plan that day (a custom log, a sport, "I worked
out"), which completes a day by design.

## 2026-10 — A workout day is complete only when every movement is (v0.586.0 / app 0.396.0)

Reported: on a day with several planned movements, logging one made the day
read "Complete for today!"; reopening the log lost the reps just entered; the
phone's reps box said "rep".

**Completion.** `logPlannedWorkout` ended with `completeWorkoutTask`, so any
one movement completed the day. It now ends with `settleWorkoutTask`, which
reads the day's plans and applies one rule (`planDone`): every movement the
plan asks a number for is logged or skipped. Untracked movements never hold a
day up; a plan with nothing to enter is done once marked complete; a plan
logged as one number (a run, a HIIT result) once logged or skipped.
All done with something logged → COMPLETE; all skipped → SKIPPED (excused —
asked for: a skip counts toward the movement, but skipping everything is not a
workout); otherwise PENDING. Something logged outside the plan (custom log,
sport, "I worked out") still completes the day, as before, and a rest day is
never touched. A log never reopens a SKIPPED day (it may be a missed workout
closed on purpose); a skip change can, since it may be undoing its own close.
The HIIT writer settles too. The overdue list uses the same `planDone`.

**Skip is per movement and saved.** New table `WorkoutMovementSkip`
(userId, date, slot; migration 125) — slot is the planned pool-exercise id, or
`plan:<id>` for a one-result plan. The web's per-movement "Rest / skip" used
to rest the WHOLE day; the phone's skip was local only and vanished on reload.
Both now toggle that one movement through `setMovementSkipped`
(`POST /api/v1/workouts/skip`, `skipMovement` on the web), on overdue days too.
The whole-day Rest button on each overview is unchanged. Logging a movement
clears its skip. A swapped row skips under the planned movement's id.

**Reps.** The phone never received logged reps (`PlannedMovement` carried the
value only), so they could not refill; `reps` is now sent. On the web the plan
refilled from sets fetched when the dialog opened, so leaving the log step and
returning remounted it with pre-log data; both fetches now re-run on `step`.

**Found on the way.** A log with no entries (a Log tapped with a blank box)
reached `deleteMany({ sessionId })` and cleared every movement already logged
on the plan. An empty submission now deletes nothing, and both clients stop
before sending one. The custom-log unit for REPS said "rep" in two copies of
the unit table; both say "reps", like `metricUnit`.

**"Already logged — update?" per movement.** The phone's conflict check fired
whenever the plan had a session that day, so the second movement of a
three-movement day always asked to overwrite something not yet logged. It now
fires only when a movement being sent (or the one-result slot) already has a
set, and names that set.

## 2026-10 — A companion brought back keeps its stage (v0.585.0 / app 0.395.0)

Reported: a child's first pet, raised to adult, showed as a hatchling after it
was made active again; the phone's character page meanwhile showed a different
companion than the web and the gallery.

**The reset.** Hatching can't repeat a species — `pickHatch` draws only from
species not owned, and `Companion` is unique on (userId, species) — so the
"start over" came from bringing a companion back. A returning companion's
growth is `growthBanked + growth since tenureStartedAt`. Migration 121 (v0.576)
added `growthBanked` as 0 on every row and called that "right for existing
rows" — true of the one active then, not of companions already on the shelf.
The gallery showed those at their minted stage (`mintedStage ?? 2`, often
adult), but they banked nothing, so bringing one back restarted it at 0.

Fix, read-time first: `bankedGrowthFloor(mintedStage)` — banked growth is
never below the threshold of the stage the companion was minted at — applied
where progression computes the active companion. Activation now stamps
`mintedStage ?? 2` on the row it brings back (what the gallery displayed).
Migration 124 stamps `mintedStage = 2` on rows that have none: shelved ones,
and active ones brought back from such a shelf (tenure started > 1 day after
hatching). Rows active since before 0.576 (no tenure start) and fresh hatches
(tenure starts at hatch) are left alone. Tested on Postgres 16 with one row of
each kind, run twice.

**The phone showing the old one.** The character page's view model loads once
and outlives a trip to the gallery, so after "Make this my companion" it kept
showing the previous companion; it also keeps the cached copy silently if a
refresh fails. App 0.395 bumps `AppContainer.companionRevision` after a swap
and the character page reloads on it. If a phone still shows the wrong one
after a full restart, the refresh is failing — look at its log.

## 2026-10 — Shared chores: one list per chore, a separate reminder list, and counts you can open (v0.584.0 / app 0.394.0)

**"Available for" on every shared chore.** Each chore always had its own list,
but the admin card hid it on always-open chores — and nothing on the server
read it for them, so showing the picker alone would have been a control that
did nothing. Now `loadAlwaysOpenChores(day, viewerId)` drops chores the viewer
isn't on (web person card, personal dashboard, device dashboard), and
`completeAlwaysOpenChoreCore` refuses a completion from someone off the list.
The "none set = everyone" rule is read through one helper,
`src/lib/chores/pool-eligibility.ts`, rather than a fourth inline copy.

**Turn reminder, separate from availability** (migration 123,
`PoolReminderOptOut`). The owner wants parents able to do a chore any time but
never told it's their turn. A person on the opt-out list stays in the pool —
it's up for grabs for them, they can do it — but is never `furthestBehind`, and
their own last-done is left out of "who's furthest behind", or a parent who
never mows would hold everyone else's reminder back for good. Admin: a "Turn
reminder" row under "Available for" on scheduled shared chores, built from the
people on the chore's list. No rows = everyone eligible can be reminded, so
existing chores behave as before. Always-open chores have no turn, so no row.

**The app home card calls it out.** `furthestBehind` already reached the phone
and showed as a red "!" on the Chores detail; the home card buried it in a grey
line. Now a chore that's your turn gets the "!" and "Your turn: <chore>" in the
card itself; the grey line remains for the others.

**Web Shared chores counts open.** Each name is a button showing exactly the
completions its number counts (since the scoring start, always-open included),
newest first, dated by the household day it was done (`completedAt`, due date
for older rows). v0.584.1: it opens as a centered pop-up over a dimmed page
(the Add event overlay pattern), capped at 70% of the screen height with the
list scrolling inside. The first version dropped down from the chip and ran
off the bottom of the window, unreadable — a long list needs the middle of the
screen, not the space below a chip.

## 2026-10 — One family-goal vote a month; the home card stops asking (v0.583.0 / app 0.393.0)

The owner's rules: **one vote per person per month, and it can be changed**;
parents and admins **may** vote but don't need to; once you've voted the home
page stops asking.

What the code did before: `CoopVote` was unique per (proposal, person), and the
vote was a toggle, so one person could vote for every idea. On the web's
shared-screen face row anyone could also tap anyone's face. The home banner and
the app card said "vote for the one you want" to everyone until a goal was
picked, whether or not they had voted.

Now:

- `toggleCoopVoteCore` — tapping the idea you voted for takes the vote back;
  tapping another MOVES it (your other votes in that proposal's month are
  deleted in the same transaction). The one implementation, behind both the web
  face row and the app's button, so they can't differ. The face row stays (the
  shared screen needs it, per the owner) but now moves a person's vote rather
  than adding one. The app's button reads "Move my vote here" when your vote is
  elsewhere.
- Not a database constraint: a unique (user, month) would need the month copied
  onto the vote row. The transaction is the rule; migration 122 removed votes
  cast under the old one (most recent kept per person and month, ties to the
  larger id, idempotent — tested on Postgres 16 with planted doubles).
- `coopHomeNudge` (src/lib/coop-nudge.ts, dependency-free and unit-checked) is
  the one rule for the home card while no goal is chosen: "vote" for a child
  who hasn't (on the shared screen, until every child has), "pick" for a parent
  or admin — they don't need to vote, and choosing is their job — otherwise
  nothing. The web banner calls it directly; the device API sends it as
  `homeNudge` so the app doesn't keep a second copy.

Unchanged and confirmed: remove (and select / grant) need the admin PIN on the
web and a parent-or-admin account on the device API.

## 2026-10 — A companion can be the profile picture; a third avatar kind (v0.582.0 / app 0.392.0)

Agreed earlier and built now: any owned companion, at any stage you've reached,
as your profile picture. **Chosen only in the app** (the owner's call) — gallery
→ tap an owned creature → Use as profile picture → pick one of three stages.
The web shows it everywhere a picture appears but has no picker; picking a
photo or an icon on the web replaces it, as either replaces the other.

**Storage: a third kind in `User.avatarPath`**, `companion:<species>:<stage
name>`, beside a bare upload filename and `icon:<key>`. No migration. The
danger was every existing check: seven places decided "not an icon ⇒ an
uploaded file", so a companion value would have been served as a broken photo
and, on the next save, passed to `unlink()`. All now use one classifier in
`src/lib/avatars.ts` — `isUploaded` (only a real file), `isIcon`,
`companionAvatarOf` (null for an unknown species or stage, which then shows
initials). New code must not test `!isIcon(x)` to mean "a file".

**Which stages you may pick** comes from the same rule the gallery shows:
`loadOwnedCompanions` (src/lib/companions-owned.ts), extracted from the
collection route — the active companion at its live growth stage, a shelved one
at its `mintedStage`. The route re-checks ownership and stage, so the phone's
picker is a request, not an authority. A chosen stage is fixed; it doesn't grow
with the companion.

**Unreached stages aren't spoiled.** The gallery sends `stageImages` only for
stages reached; the picker shows an egg and "Not yet" for the rest.

**Rendering.** A sprite is transparent art, so it is fitted whole with some air
(web `object-contain p-[12%]`, app 76% of the circle) instead of cropped and
framed like a photo; `avatarPosition` is reset and ignored for it. The app
draws it through one composable, `CompanionAvatarArt`, used by the rail, content
avatars and the Profile preview. The person payload carries
`avatarCompanion { species, stage, image }`; an older app ignores it and shows
initials.

## 2026-10 — One calendar file, read in two places, held to one answer (v0.581.0 / app 0.389.0)

An `.ics` invite from an email now opens New event filled in: on the phone by
tapping (or sharing) the attachment, on the web with **Import .ics** on the Add
event form. It fills the form and nothing else — the save goes through the
existing create path, so there is no new endpoint and no new data.

**Where the file is read was the owner's call: on the phone.** It works with no
connection and needs no server change. The web cannot do the same in the
browser, because the times have to land on the household's clock and
`HOUSEHOLD_TZ` is not exposed to the browser (`dates.ts` would quietly fall back
to UTC there). So the web reads the file text in the browser and hands it to a
server action (`readIcsUpload`, gated like saving an event) that returns the
draft. Two readers, then — and that is exactly the situation that has bitten
this project before.

So the rule lives once in `src/lib/calendar/ics-import.ts`, with its rules
written at the top; `IcsImport.kt` mirrors it line for line; and
`scripts/ics-parity/check.sh` compiles the Kotlin with `kotlinc`, runs 43
hand-written files plus a seeded random batch (thousands of files, CRLF / LF / CR,
folding, BOMs, Windows and bogus TZIDs, DST edges, every RRULE shape the form
can and can't hold) through both in four household zones, and diffs the
drafts. On its first runs it found two real bugs that agreeing copies would
have hidden from any example test: a note clipped at 500 characters could end on
half an emoji (now `clip()` never splits a surrogate pair), and a start in the
year 1000 shifted across zones to year 999, which **crashed** the Kotlin
(`LocalDate.parse("999-12-31")`). Years outside 1900–2199 are now unreadable,
and `readIcsFile` never throws on either side — a file it can't use is "no
event".

The shape of the answer:

- **One event or nothing.** A file holding several events (counted by UID; a
  `RECURRENCE-ID` override belongs to its series) is a schedule, and a schedule
  belongs in a subscription — the form says how many it holds and points to
  Admin → Calendar. Adding feeds stays a parent job on the web; phones can only
  show or hide feeds that already exist. METHOD:CANCEL or an all-cancelled file
  says so instead of adding anything.
- **Times on the household clock.** A UTC time or a real TZID is converted; the
  Windows zone names Outlook writes ("Central Standard Time") are mapped; an
  unknown TZID or a floating time is read as already household time. The phone
  form defaults new events to the household zone, so the draft lands as is.
  Known edge, identical on both: a wall time that doesn't exist (02:30 on
  spring-forward day) resolves an hour early, as `zonedToUtc` does everywhere.
- **Repeats are carried or dropped, never approximated.** Plain daily / weekly /
  monthly / yearly from the start date carries over. An interval, an end, a
  second weekday, exceptions (EXDATE/RDATE) or changed occurrences drop the
  repeat and the form says so — "every other Tuesday until June" quietly saved
  as "every Tuesday forever" would be worse than asking.
- **Only alarm-free, event-level properties count.** A VALARM's DESCRIPTION is
  not the event's description; first value wins.
- **The description becomes the note**, under the same 500-character rule as
  typing one, and the type starts as Event so the note is kept.
- **Whose calendar**: the file can't know. The web leaves Whose on "Choose" (the
  save already refuses an unchosen owner); the phone defaults to the person
  holding it, like any new event there.
- **Not deduplicated.** Importing the same invite twice makes two events; the
  file's UID is not stored. Fine for one-off invites; revisit if it bites.

Android specifics: the activity declares VIEW and SEND filters for
`text/calendar`, `text/x-vcalendar`, `application/ics`, `application/x-ical`.
An app can't make itself the default — the first open shows the chooser, and
"Always" is the user's to pick. The file is read off the main thread (a mail
app may still be fetching it), capped at 1 MB, parked in
`AppContainer.pendingIcs`, and picked up by the Calendar screen once the
calendar has loaded (which also waits through sign-in). A recreated activity
doesn't import the same file again, and an imported form counts as unsaved so
closing it asks first.

## 2026-10 — A note on two kinds of event; the owner decided once (v0.580.0 / app 0.387–0.388)

**Notes.** Events (APPOINTMENT) and Medical / Dental (OTHER) take a short note —
flight numbers, a confirmation code, what to bring. A custom event type stores
as OTHER too but is deliberately excluded: a hockey game is its own category,
and nobody asked for a note there. The rule is `takesNotes` / `cleanNotes` in
`src/lib/calendar/event-notes.ts` (500 chars), read by the web form, both server
actions and the device API, and ported to the phone's `NoteField.kt`. The two
copies must agree exactly: a blank `eventTypeId` is "no type" on both, because
a TS/Kotlin pair that disagreed on `""` would have shown a field whose contents
the server then threw away. (The note cap is also checked by
`scripts/ics-parity/check.sh`, which compares the two `NOTES_MAX` constants.)
`cleanNotes` returns null for a kind that can't hold one, which also clears a
note left behind when the type changes.

On the web the box sits beside the All day switch so the add/edit windows keep
their size; on the phone the note opens on its own screen like the address
(0.388), and it displays only in the event detail, under the address — never on
grid chips.

**Owner.** A parent on the phone can now file an event under anyone in the
house (My calendar / Family calendar / each person), matching the web's Whose.
`ownerId` is resolved once in `create-event.ts` (`resolveOwner`) and re-checked:
a non-parent can only ever file under themselves, whatever the request says.

## 2026-10 — Every movement logs on its own (v0.579.0 / app 0.386.0)

Two movements added to one plan used to render differently from two plans that
share a muscle group: one Log button for the pair versus one each. How a
movement got onto the card was deciding how it was logged. Now every movement
on a weights card carries its own Rest / skip, Calculator and Log buttons under
a rule of its own, and the card-level buttons remain only for shapes with no
movement to hang them on (HIIT, a metric-only log, a plan with nothing to
enter).

It works because of v0.539's rule — the server clears only the movements a
submission covers — so `complete(only)` sends one movement and the bench press
saves while the incline press stays open. `useTransition`'s `pending` is one
flag per row, so a `savingKey` records which button was pressed; only that one
says "Logging…". The label is per movement too: Log weight / Log time, and Edit
for a movement already recorded that day.

## 2026-10 — History labels in one column, "Latest" on both (v0.570.0 / app 0.379.0)

The three history lines lined labels and values up by their own lengths, so each
pair drifted. Labels now start in one column and values end in another. "Most
recent" became "Latest" — the phone had shortened it to "Recent" to fit, so the
two clients named the same line differently. The phone made the same change in
app 0.379.0.

## 2026-10 — One row of squares, broken at the stages (v0.578.0)

The card had drifted to two bars again: the cell row for the skill blend, and a
separate segmented rail underneath for growth. Two bars is what started this
whole thread, and adding the second one back was me solving "show the stages" by
adding furniture rather than by making the existing bar mean something.

The cell row now fills with GROWTH and breaks where each stage ends. The domain
colours stay, because they were never the problem — they say what earned the
progress, while the count says how much. One object, two honest readings.

The break is extra margin on the cell before it, not an inserted element. An
element needs its own width in the row and knocks the squares out of their grid.

The break positions are derived from CLEAN_DAY_STAGES and sent to the phone
rather than hardcoded in both. A divider drawn somewhere other than the real
boundary would be worse than no divider.

The "growing" caption is gone: a bar that is filling already says it. Only two
captions remain, and both say something a bar cannot — "A new egg is ready!"
and "deepening".

Deepening keeps a separate short rail. It is the one thing on this card that is
NOT the growth the row measures, so sharing the row would misstate it.

## 2026-10 — Shiny is not finished (v0.577.0)

Second time in three releases the same mistake: treating a PHASE as if it
implied a stage. 0.575.0 fixed the sprite — a shiny hatchling was being drawn
as an adult — but left `eggReady: true` in the same branch, so it was still
being treated as a completed companion with an egg waiting.

The shiny branch now requires adulthood. A companion deepened under the old
rules keeps its glow and falls through to `growing`, which is exactly right: it
has not been raised, so it is still being raised. The side effect is that its
bar shows stage segments again, which is why they appeared to be missing — the
segments were only ever drawn while growing, and it was never classed as
growing.

Worth stating plainly because it keeps recurring: `stage` is earned, `phase` is
current activity, and NOTHING about a phase may be inferred from the other. Each
time these have been collapsed, legacy data has been credited with work nobody
did.

Deepening gets a shorter bar. Reusing the full-width growth rail made a smaller,
separate job look like the same journey starting over.

The caption no longer says "deepened". It described how the egg was earned, and
what to do next is the same either way.

## 2026-10 — Growth has to survive the shelf (v0.576.0)

Bringing a companion back out of the gallery breaks the assumption the growth
model was built on: that a companion has exactly one tenure, so measuring from
`acquiredAt` is the same as measuring its whole life.

Both obvious fixes are wrong. Measuring from `acquiredAt` credits a returning
companion with every clean day since it first hatched, including the months it
spent shelved — a hatchling put away in spring comes back a full adult.
Measuring from the day it returns throws away everything it earned.

So growth is banked on retirement and the current tenure is measured from when
it started; total growth is the sum. Simulated across a shelf trip: seven days
earned, thirty-three shelved, and it returns as the juvenile it was rather than
the adult the naive version would have handed over.

One helper owns taking a companion out of the slot, and both paths that do it —
hatching something new, and activating an old one — call it. That is the same
rule as `syncPlanUnitDone` and `logPlannedWorkout`: the second implementation is
the one that drifts.

A returning companion has `deepeningStartedAt` cleared. It is not mid-deepen; if
it was deepened before it is still shiny, and if it was not, it gets that choice
fresh when it reaches adult again.

The gallery dialog says what the swap costs before the tap rather than after it.
Activating retires whoever is in the slot, and that is not obvious from a button
labelled "make this my companion".

## 2026-10 — A phase is not a stage (v0.575.0)

`companionPhase` returned `stage: 2` for anything shiny or deepening, on the
reasoning that only an adult can reach those phases. True going forward, and
false for data already in the database: the old rules let a hatchling be
deepened, so a shiny hatchling exists — and 0.574.0 redrew it with the adult
sprite, crediting growth that was never done.

The stage now always comes from growth, in every branch. A phase describes what
a companion is DOING; the stage is what it has become, and only one of those is
allowed to pick the picture.

The XP bar is back. It was removed as part of "three progress ideas, one bar",
but it was the one deliberate thing of the three — the problem was never that
it existed, it was that nothing on the card showed growth. So: XP cells on top,
growth below, each saying what it is.

Growth is drawn as one segment per stage with a gap, rather than a tick on a
continuous rail. The tick read as a seam in the bar; the gap reads as a
division. 4px, because 2px read as a rendering artifact at this bar height.

## 2026-10 — Three progress ideas, one bar (v0.574.0)

The companion card showed one bar and the feature had three unrelated notions of
progress behind it:

  stage       clean days + perfect weeks×2 since that companion hatched
  egg         LIFETIME XP since the last hatch, against a cost that rose
  the bar     neither — it was the skill-blend XP bar, coloured by domain

Nobody could say what filled what, which is the whole complaint. XP accrues from
everything, so eggs filled while the creature in front of you had not grown at
all: hence "a new egg is ready" under a hatchling, and a shiny hatchling, since
deepening only ever checked for an egg and never for a stage.

Now there is one currency. Growth raises the companion; reaching fully grown IS
the egg. Deepening is a second growth phase on top, and the glow appearing is
both "deepening finished" and "there is an egg again" — one event, not two
things to correlate. `companionPhase()` returns the phase, the stage and the
percentage through the CURRENT phase, so the bar measures one thing at a time
and 100% always means something is waiting to be spent.

The per-season hatch cap is gone. Growth already paces hatching, and the second
limiter is what produced `eggCapped` — a state whose UI had to apologise for
itself in three places.

`shiny` is now derived from growth while a companion is active, and written to
the column when it retires. A shelved companion has no growth left to measure,
so the flag has to hold the answer there; deriving it while active avoids a
write-on-read to flip it the moment the phase completes.

Cost of the change: a hatchling can no longer be made shiny. Existing shiny
companions keep their glow — the flag is still honoured — but that combination
cannot be created again, which is the point.

The dead constants (`EGGS_PER_SEASON_CAP`, `eggCostFor`) were left in place and
marked, not deleted. This feature already collapsed under three overlapping
progress ideas; quietly removing the names is how the next one gets reinvented.

## 2026-10 — An index over a list that removes its own items (v0.573.0)

The extra-work picker kept an index and advanced it after each add. The list it
indexed is "strictly future, still pending", and adding a lesson to today moves
its due date to today — so the server drops that item on the next read and
everything below shifts up one. The index then stepped past the item that had
just moved into the vacated slot, so every single add skipped an assignment.

Two counters for one movement. The index is gone entirely: the soonest item is
always `items[0]`, because the list maintains that by construction.

Adding also returns to the subject list now, naming what went in. Staying on the
subject offered a second add nobody asked for, and was how the skipping got
noticed in the first place.

Separately, `originalDueDate` on Task. Pulling work forward overwrote `dueDate`,
the SchoolWork `startDate` and the plan unit's `scheduledDate` with today, so the
planned date simply ceased to exist and nothing could say whether you were early.
It is written once, the first time a task moves, and never again — the ORIGINAL,
not the previous, or a second move would quietly redefine it as "wherever it was
last". Null for every existing row and for anything that never moves, so there is
nothing to backfill.

Direction matters in the wording: "ahead of Oct 20" and "moved from Oct 8" are
different situations, and a bare second date says neither. Built once in each of
the two row builders, from the same two dates, so the phone and the web read the
same.

Behind work is tinted on the row rather than only grouped under a heading. The
heading leaves the screen as soon as the list scrolls, which is exactly when
being behind matters most. The tint clears when the row is completed — a
finished assignment is not behind anything.

## 2026-10 — The sandbox cannot see Prisma types, so a script has to (v0.572.0)

0.571.0 failed to build on `task.id`, where the `select` had only asked for
`userId`. It typechecked locally because this sandbox cannot generate the Prisma
client — every query result is `any` here, so any property access on one is
accepted. The Docker build generates the client and is therefore the first place
the mistake exists at all.

That is the second deploy lost to this blind spot (the first was a nullable
muscle group used as an index). The gap is structural, not carelessness, so the
answer is a check rather than more care: `scripts/check-prisma-select.py` reads
each `findUnique`/`findFirst` with a flat `select`, collects its keys, and flags
reads of anything else off that variable.

It is deliberately conservative — it skips selects containing a spread, stops at
any rebinding of the name including a loop variable, blanks comments so it
cannot flag its own prose, and ignores `prisma.task.update` when a variable
happens to be called `task`. Each of those was a false positive it produced
first. A clean run is therefore weak evidence; a hit is nearly always real.
Verified by reinstating the exact line that broke the build and watching it fail.

It is not in `npm run build`. The builder image is node:22-alpine and may not
have Python; a check that breaks the deploy it exists to protect is worse than
no check. It runs in `scripts/preflight.sh`, alongside the typecheck report and
the JSX-escape scan, before a zip goes out.

## 2026-10 — A stored flag with one writer out of four (v0.571.0)

`ClassPlanUnit.done` is stored, not derived from the task behind it. Four paths
complete a task — `toggleTask` (ticking it on a card), `claimAndCompleteTask`,
`api/day.ts` (the phone), and `setSchoolWorkComplete` (the admin school-work
screen) — and only the last one wrote the flag. So every lesson the children
actually finished stayed `done = false` and the plan review printed it as
overdue, indefinitely, while the task sat there COMPLETE.

The flag could have been dropped and the status derived from the task on read,
which would make this class of bug impossible. It was not, because a unit can be
marked done with no task behind it at all — work skipped at upload time, via
`setPlanUnitDone` — so the flag carries information the tasks do not.

Instead `syncPlanUnitDone` lives in `lib/school/plan-unit-sync.ts` and every
completion path calls it, including the one that already worked: its inline copy
was deleted in favour of the shared call. A no-op for any task that isn't
schoolwork, so callers invoke it unconditionally rather than testing first.

Migration 118 repairs the existing rows. Recoverable, unlike the lost reps in
0.566, because the Task rows still hold the answer. It sets `done` and never
clears it: a unit flagged complete with no task is the admin-marked case above,
and clearing those would re-open work that was finished off the books. Verified
against a scratch Postgres over all five shapes — already-true, card-completed,
pending, skipped, and admin-marked-without-task — and it is idempotent.

Separately: ten screens were printing `\u00b7` and `\u2014` as literal text. The
detector added after the first two of these only looked at lines containing a
`>`, and every one of these sat on a line starting with `{` or a bare word. It is
now `scripts/check-jsx-escapes.py`, which strips comments, template literals and
strings and inspects what is left.

## 2026-10 — Best weight and best reps are different questions (v0.569.0)

The first cut of this block showed "Best" as the record set, weight AND the reps
done at it, and then only showed a reps line when those reps existed. That
collapses two questions into one and answers neither well.

They are now three fixed lines:

  Best weight  the heaviest ever lifted, weight alone. Whatever reps happened to
               go with it are noise against the number being asked for.
  Best reps    the MOST reps ever done, with the weight they were done at. This
               is usually a LIGHTER bar than the record, which is the whole
               point of having the line — deriving it from the record set would
               make it the record over again.
  Most recent  the last session, even when below both records. A summary that
               only ever shows personal bests cannot tell you where you are now.

All three render always, with an em dash when empty. A line that disappears
shifts the two below it, so the block changed shape as a movement accumulated
history.

Placement is to the right of the movement's own entry fields, in the same row.
Under them was wrong: it pushed the action tiles down and read as a footnote to
the card rather than as information about that one movement.

`bestRepsOn` was added for the web's date column. The app omits dates and the
repeated unit entirely — it has a third of a phone's width to work in, and the
unit is already printed beside the weight box on the same row.

## 2026-10 — One record, two plan queries (v0.568.0)

The log card needed Best / Best reps / Last per movement. The two clients reach
the log card through *different* queries — the web renders the weekly plan from
`loadWorkoutsBoard`, the phone reads the day's plan from
`loadTodayPlannedWorkouts` — so the obvious move was to compute the summary in
each. That is how the web and the phone ended up disagreeing about reps, swaps
and sessions over the last two days.

So the computation went into `queries/movement-stats.ts` and both call it.
`workout-log.ts` already imports `workouts.ts`, so putting it in either would
have made them import each other; a third module costs nothing and ends the
question. `doneOn` moved there too, since the summary has to report the day a
workout was DONE, the same rule the charts use — and it was private to
`workout-log.ts`, which is how a second copy starts.

The API route needed no change at all: it passes `workouts` through wholesale,
so the new field reached the phone the moment the query produced it.

The summary attaches to the MOVEMENT, not the card. "Best bench" is meaningless
on a card holding three lifts. On a single-movement card — most of them — that
puts it exactly in the empty space above the action row, which is where it was
asked for.

The REPS tile was not broken. It means reps AT the record, and the record
predates reps being stored, so it honestly said "none logged yet" while LAST,
two tiles away, showed the same lift at ×2. Honest and still wrong to read, so
it now falls back to the best rep count logged at any weight and says which
weight that was.

Dates: the web was formatting with `toLocaleDateString`, which prints "Oct 7"
and, in another locale, could print 5/10 where the phone prints 10/5. Both now
build the string from the ISO parts.

## 2026-10 — Clearing the fields made a save look like a failure (v0.567.0)

`completePlannedWorkout` finished with `setValues({})`. The numbers vanished the
instant they were saved, and only came back on a full page refresh.

The clear was wrong on its own terms: what is in those boxes after a successful
save IS what the server holds, so emptying them reports the opposite of what
happened. And nothing was going to refill them, because the prefill runs in a
`useState` initialiser — that does not re-run when revalidation delivers new
props, only on remount, which is exactly why navigating away and back "fixed" it.

So the save no longer clears. No syncing effect was added to chase the
revalidated props: an effect that writes into the same state the user is typing
into can clobber an edit in progress, and it buys nothing here, since a remount
already re-reads from the server.

The overdue cards still get no `loggedByPool`, which is correct and worth not
"fixing" later: that map holds TODAY's logged sets, and a card about a missed
Monday would prefill Monday with today's numbers.

## 2026-10 — One logging function, not two (v0.566.0)

Reps typed on the web never reached the database. `completePlannedWorkout` built
its set with `switch (e.metric) { case "WEIGHT": set.weight = e.value; }` and
never read `e.reps` — a field its own input type declared. `mark.ts`, which the
phone goes through, had handled it correctly the whole time.

Hunting that turned up two more holes in the same function: it dropped
`swappedFrom` as well (also declared, also ignored), and it called
`workoutSession.create` unconditionally, so "Edit weight" appended a second
session for the day rather than editing the first.

Three bugs, one cause: two implementations of the same operation, one of which
quietly fell behind. Yesterday's `completedOn` work hit this exact seam from the
other direction — the web action had the feature and `mark.ts` did not. That
made it the second time in two days, which is the point at which patching the
symptom is the wrong move.

So `completePlannedWorkout` no longer implements anything. It does the two things
that are genuinely the web's business — `requireCanActFor` and `refresh()` —
and delegates to `logPlannedWorkout`. The entry shapes already matched field for
field, which is the tell that these were one function wearing two hats. About
sixty lines of parallel logic are gone, and there is now no copy left to drift.

Two behaviour changes fall out of it, both wanted. Re-logging edits the day's
existing session instead of adding another, which is what the button has said
since it was relabelled "Edit weight". And a web log now reuses a session the
phone created, and vice versa, because both finally agree on what a session for a
plan on a day is.

Reps logged on the web before this are gone. They were discarded server-side
rather than stored wrongly, so there is nothing to recover from — no backfill
is possible, unlike the `completedOn` repair where `createdAt` still held the
answer.

## 2026-10 — A goal outlives its month (v0.565.0)

September's family goal "ended" on October 1. Nothing expired it. `seasonKey` is a
plain string (`"2026-09-01"`) and `loadCoop()` filters on whichever key is current,
so on October 1 the query started asking for `"2026-10-01"` and found nothing. The
proposals and votes were never deleted — they became unreachable, which looked
identical to being gone.

A `SELECTED` proposal from an earlier window now loads alongside the current
window's, as `carried`, and stays live until a parent checks it off. `PROPOSED`
rows do not carry (a losing idea is just a past idea) and `GRANTED` ones do not
(they are finished). Only one carries, newest first, so an abandoned goal from
months back cannot outrank a more recent one.

The hard part was the gate, not the carry. "Everyone finished their month" was
computed as a single number for the current window, and a carried goal needs the
answer for ITS window — a question October's counter cannot answer. So
`monthlyCleanDays` is now derived from a new `cleanDaysBySeason` map: the same
one pass over day buckets, keyed by the window each day resolves into rather than
filtered to the current one. It uses `resolveSeasonWindow`, the same resolver the
live window uses, so it stays correct in "weeks" mode instead of assuming calendar
months.

This matters for fairness in a specific way. If the kids finished September and a
parent simply forgot to hand out the reward, re-testing the gate against October
would close a gate the family had already earned — moving the finish line after
the race. The gate for a past window is a settled fact, so it is read as one.

No migration. The carry is a different query against rows that were already there.

`grantCoopCore` now enforces the gate itself. It only checked status before; the
web UI hid the button when the gate wasn't met, which meant the rule held on the
web and nowhere else — the `/api/v1` route and the app call the same function
directly. A rule that lives in a disabled button is not enforced.

The home banner streams inside a Suspense boundary. It needs `loadProgression()`,
the heaviest read in the app, and the home page is the most-visited page; awaiting
it there would have made every visit pay for the goal card. `bump()` also
revalidates `/` now, or checking the goal off from the banner would leave the
banner stale — the one thing the person who just pressed the button is looking at.

## 2026-10 — Two log paths, not one (v0.564.0)

`completedOn` was wired through `completePlannedWorkout` (the web server action)
and that looked complete, because the app's charts and history read dates the
server already resolves — so no app change appeared necessary.

It was not complete. The app does not use that action. It posts to
`/api/v1/workouts/log`, which calls `logPlannedWorkout` in `lib/workouts/mark.ts`
— a separate implementation whose own doc comment says it "mirrors the web's
completePlannedWorkout". A mirror is not the same object, and only one of the two
had been changed.

Both now take the day actually logged on. The route reads it as an optional body
field so a phone on an older build omits it and is unaffected instead of failing
validation.

One asymmetry worth keeping: on the edit path `logPlannedWorkout` only ever SETS
`completedOn`, never clears it. That path also runs when an existing session is
re-logged, and a client sending no `completedOn` — an older app, or a same-day
edit from the web — must not erase the day a catch-up was recorded on.

## 2026-10 — A session has a due day and a done day (v0.563.0)

`WorkoutSession.date` is the day a workout *counts for*. Adherence is built on it:
`loadOverdueWorkoutDays` walks back through the plan and asks `loadTodayPlannedWorkouts(iso)`
whether that day's session exists, so moving `date` to the day someone caught up on would make a
missed Monday retroactively not missed. That is the one thing the column must never do.

But a chart that draws Tuesday's weights on Monday's square is lying about when the work happened,
and Recent workouts dating it 10/5 reads as a bug because it is one.

So: a second nullable column, `completedOn DATE`, written only when the two differ. `date` stays
the due day and keeps owning adherence; every DISPLAY read resolves `completedOn ?? date`. One
helper, `doneOn()` in `workout-log.ts`, so the fallback is written once rather than at each of the
four series sites.

`createdAt` was considered and rejected: it is when the row was inserted, which is right for a
catch-up and wrong for deliberate backdating — logging Saturday's lift on Sunday morning from the
date picker would move it to Sunday. The ISO date the UI was actually logging *for* is the only
honest source, so `completePlannedWorkout` takes `completedOnISO` and stores it only when it
differs from `dateISO`.

The overdue cards were left alone on purpose. `TodayPlan` and `PlanRow` thread the new prop
through and render nothing new from it — the request was for the data to be right, not for the
cards to grow a second date.

No app release. The app's attendance grid (`byDate.getOrPut(p.date)`) and its history list read
dates the server already resolved, so the field name is unchanged and only the value moves. Room
caches the payload verbatim and refreshes on next sync, so there is no schema change there either.

## 2026-10 — Two plans on one page, one of them unwired (v0.562.0)

`workouts-grid.tsx` renders `TodayPlan` twice: once for today on the main Log workout step, and
once for a chosen date on "plan for this day". Only the second was passed `loggedByPool`, so the
one people actually use had no prefill at all — while the home page's single copy worked, which is
exactly why it looked like a sync problem rather than a missing prop.

The main step gets its own `loggedToday`, loaded for `todayISO` and deliberately NOT shared with
the date picker's state: that follows whatever day is being browsed, and handing it to a card about
today would prefill the wrong day the moment someone looked at another one.

It is also gated on its own loading flag. The prefill is read once in a `useState` initialiser when
the rows mount, so a card that mounts before the fetch returns captures nothing and never recovers.
Toggling between the loading line and the plan unmounts and remounts it, which is what makes the
home page work and what this copy was missing.

### `\u2026` in JSX text

Two "Loading logged weights\u2026" strings rendered the escape literally. Inside a JSX text node
`\u2026` is six characters, not an ellipsis — only a JS string literal interprets it. `version.ts`
records a fix for this exact class before, so it has now regressed once; `&hellip;` is used instead.

### The attendance window advances

Confirmed by simulation across several dates on both clients: the window is derived from
`today` at render, so it rolls forward a week at a time and the oldest week falls off the left.
Checked 2026-10-07 through 2027-06-30 — the current week is in range on every date tested, and the
start advances exactly 7 days per week elapsed.

## 2026-10 — Logged rows keep their fields (v0.561.0 / app 0.373.0)

The compact "✓ bent over row — Logged" row goes away. It was a reasonable-looking idea and the
wrong one: the reason you reopen a day is to see WHAT you lifted, and collapsing the row to a tick
hid exactly that. A logged movement keeps its ordinary row with weight and reps prefilled and the
button reading "Edit weight", which is how the phone has always behaved.

Worth recording as a pattern, since this is the second time: "it is done, so show less" removed
information at the moment it became most useful. Done is a reason to show the numbers, not to
replace them with a word.

### Compare orders by date, not by weight

Sorting each person's bars lightest-to-heaviest made every lifter look like a neat staircase
whatever actually happened. Chronological order shows the progression — including a week that went
backwards, which is the part a tidy sort was quietly hiding.

## 2026-10 — Today was the one day excluded from its own prefill (v0.560.0 / app 0.372.0)

Adding `reps` to `loadLoggedWeights` in 0.559 changed nothing, because the fetch never ran for
today. Both call sites were guarded:

```ts
if (logDate !== todayISO) { loadLoggedWeights(...) } else { setLoggedByPool({}); }
```

The launcher's comment said it outright — "already-logged weights for a BACK-DATED day". Today was
deliberately excluded, so the one day you are most likely to be correcting was the only day whose
fields came up blank, under a button offering to log it afresh. Both now fetch for the date being
shown, today included.

Worth noting how this hid: 0.559's change was real and correct, and verifying it by reading the
query would have shown reps coming back. The thing that was broken sat one layer up, in a
condition that decided whether to ask at all. A fix to the right function is still no fix when
nothing calls it.

### Compare tops out at the heaviest lift

The plot ceiling was the ROUNDED top (`grid.yMax`), leaving headroom above the heaviest lift and
then drawing lines into it — a solid one first, and after that was suppressed, a dotted one. The
ceiling is now the tallest bar itself, and both tick lists are filtered to it. The top gets a
labelled line only when it is a load someone would recognise; an odd number leaves the bar standing
above the last line, which is honest.

### Three, four, five muscle groups

Three and four cut from the centre — thirds as wedges, four as true quadrants (`from 0deg`, so the
boundaries land on the axes). Every piece meets in the middle, which is what keeps them legible at
18px. Five or more would be slivers from a centre point, so those become equal vertical bands.
Verified by rendering all six cases at 18px before shipping.

## 2026-10 — The attendance grid never reached this week (v0.559.0 / app 0.371.0)

Both clients built the window as `today - 111 days`, then snapped that start back to Sunday, then
drew 16 weeks. Snapping moved the START earlier without moving the END, so the range finished at
`today - dayOfWeek`. On a Wednesday it stopped the previous Saturday and today could not appear at
all; only on a Sunday was it correct. Verified against 2026-10-07: the old window ran to Oct 3, the
new one to Oct 10.

Both now anchor to the current week and count back — `startOfWeek(today) - 15 weeks` — so the last
column is always the week in progress.

### Three or more muscle groups in a day

Two reads best as a diagonal split and that stays. Three cannot extend it, and wedges or quarters
in an 18px square turn to mud, so 3+ becomes equal vertical bands with hard stops. One rule that
degrades predictably, and the change of grammar is itself a signal that the day holds more than two.

### Prefilling a logged day

`loadLoggedWeights` selected `poolExerciseId` and `weight` only. Reopening a logged day therefore
filled in what was lifted but not how many times, under a button still offering to "Log weight" —
for something plainly already in the boxes. It returns `{ weight, reps }` now, both prefill, and the
button reads "Edit" when every movement in the workout is already recorded. The phone has behaved
this way for a while; this is the web catching up.

### Compare's top gridline

Adding the rounded ceiling unconditionally put a 190 label on top of a 185 one when the tallest bar
was itself a common load. It is only added when something actually rises above the highest labelled
line.

## 2026-10 — Completion is identity, not a label (v0.557.0, shipped in v0.558.0)

Two planned workouts on one day both filed under Back are both *named* "Back", because a planned
workout's name is its muscle-group label. `TodayPlan` decided whether a row was logged with
`done.has(w.name.trim().toLowerCase())` against `doneLabels`, which is a list of session LABELS.
So logging one Back workout ticked both, the second could not be recorded through its own row, and
the only way to get it in was "Log a different workout".

Identity had been available the whole time: `loggedByPool` is keyed by pool-exercise id and was
already being used two functions away to prefill the weight fields. A planned workout is now done
when every one of its exercises has a logged weight for that date. A workout with no pool exercises
(HIIT, metric-only) still has nothing but its label to match on, so that path is unchanged and
keeps the same weakness.

The general shape: a label is a rendering of a thing, not the thing. Any time two rows can carry
the same label, matching on it is a coin flip that happens to be right while the data is sparse.

The same mistake, one line further on: the logged row rendered `workout.name` — the muscle-group
label again — so a Back card holding two logged plans read "Back / Back / Back". It names the
movements now, falling back to the plan name only for HIIT and metric-only workouts, which have no
movements to name.

### Recent workouts excluded today

`where: { userId, date: { lt: today } }`. Not a sync problem and not a caching problem: the web's
history query asked for everything BEFORE today, so a session logged this morning could not appear
in it however many times the page reloaded. The phone reads `loadWorkoutProgress`, a different
query without that bound, which is exactly why the two disagreed — the phone was right. Now `lte`.

### The overlay kept its scroll between steps

The person card is one `overflow-y-auto` container with the steps swapped inside it. Scrolling down
the menu to reach "Recent workouts" and opening it left the new screen at the old offset, which
reads as the list opening at its bottom. A ref on the pane and a `scrollTo({ top: 0 })` on every
step change.

Not fixed because it is already fixed: the phone showing "Log weight" on an already-logged movement
is 0.351.0 behaviour. Current code reads `block.logged -> "edit weight"`. That device needs the
update, not a patch.

## 2026-10 — Gridlines, the rep floor, and the reset icon (v0.556.0 / app 0.370.0)

**The minor gridlines were invisible, not subtle.** They were `--color-hairline` — already a
near-white #dce3ea — dashed at 0.5 opacity, which on white is almost nothing. They are now a mid
grey at 0.28. Dashes read lighter than a solid line of the same colour, so this lands just under
the solid major lines rather than above them, keeping the hierarchy intact.

Compare draws them too. Without minor lines a bar that tops out above the highest common load (175
against a 155 label) floats over blank space with nothing to measure it by. `weightGrid` already
returned `minor`; Compare was only using `major`.

**A logged set is at least one rep.** `r.reps ?? 0` produced "175 lb × 0" for rows that predate
rep logging. Zero reps says the lift was not completed, which is the opposite of what a row in
`SessionSet` means — the set exists because it was done. The floor is 1.

**The reset button is a reset icon.** It was a calendar on both clients, which suggests opening a
date. The button undoes a selection and returns to today's plan, so `RefreshIcon` / `KairosIcons.Refresh`.

## 2026-10 — One axis, one chart per group (v0.555.0 / app 0.369.0)

**The axis is the dot chart's axis.** Compare was dividing its maximum into quarters and rounding,
which produced 0 / 44 / 88 / 131 / 175 — numbers nobody loads onto a bar. `weightGrid` in
`line-chart.tsx` already solved this for the dot plots: plate-step gridlines labelled at the common
loads. It is now exported and shared. Compare passes `lo = 0` so the bars keep a zero baseline — a
bar chart with a floating baseline lies about proportion — while the labels stay numbers a person
actually lifts.

**Charts belong to the group, not the movement.** Arms with a close-grip bench and an EZ bar curl
drew two "Additional charts" links and two near-identical plots with the same axis. The group is
what is being looked at, so one disclosure sits at the foot of it holding one plot with a line per
movement. Rep-max bars stay per movement inside it, since a rep-max table is about one lift.

**Width.** Bars went 16 to 26 with wider group gaps, and the SVG is centred and allowed to scale to
1.7x its natural width. Capped rather than unbounded: `width: 100%` on a wide screen scales the
labels along with the bars, and a chart whose text grows to 25px because the window is wide is not
better, only bigger.

## 2026-10 — Compare: a bar per weight, fixed width (v0.554.0)

One bar per person threw away the thing worth seeing. Someone who has worked up through 155, 175
and 185 has a progression; flattening it to a single "best" hides it, and the heaviest-weight /
most-reps toggle was two half-answers to a question better answered by showing the sets.

A bar is now one WEIGHT, carrying the best reps achieved at it. Not one bar per set: 175x2 and
175x3 are the same bar drawn twice, and for a given weight the honest number is the best you did.
`CompareSeries.bars` is therefore distinct weights, each with its best reps and the last date it
was lifted, sent newest-first so a cap on the client keeps what is current.

**Fixed width, never stretched.** A chart whose bars thicken as people are removed is a chart where
thickness means something it does not; the eye reads it anyway. Bars are 16px, gaps are constant,
and the SVG grows horizontally with scroll rather than redistributing.

**The budget is shared, not first-come.** `MAX_BARS / people` per person, so one prolific lifter
cannot crowd the others out. Within a person the slice is newest-first, then sorted lightest to
heaviest for display: a person's bars should climb rather than jump about in log order.

The axis starts at zero and the top rounds to something a person would have chosen (5/10/25/50),
because a bar chart with a floating baseline lies about proportion. Hover gives the exact weight,
reps and date, which the axis only approximates.

## 2026-10 — Compare as bars; colour follows the muscle (v0.553.0 / app 0.367.0)

**Compare is a bar per person.** It was a dot plot of everyone's sessions over time, which answered
a question nobody asks here: between people, the interesting thing is their best, not the shape of
their history. One bar each on one scale reads at a glance, and a toggle switches the scale between
heaviest weight and most reps.

Each bar carries the OTHER number above it — the reps at that weight, or the weight at those reps.
A bar alone is one number, and one number cannot tell you whether 175 for 2 beats 155 for 8.
`CompareSeries` therefore gained `bestWeight` and `bestReps` as whole sets rather than bare maxima,
so neither figure arrives without its context.

**Colour follows the muscle, not the theme.** Chart dots and rep-max bars now take the muscle
group's colour on both clients. That palette is a shared constant, identical on web and Android and
independent of the theme accent, so the chart reads as the same thing the body map just highlighted
and the two platforms agree regardless of which theme a device is set to.

Worth recording, because it looked like a bug and is not: the app's accent differs from the web's
because `ThemeScheme` is a LOCAL device setting in `SettingsStore`, not synced from the server. A
phone on OLIVE and a browser on TEAL are both behaving correctly.

Also: the rep-max pills under the app's chart said the same thing as the card directly above them,
detached from any chart and from each other. Removed. And "Best weight at each rep count" is now
"Best reps per weight" on both — note the rows are still keyed by rep count, so if the new name
means the data should pivot to one row per weight, that is a further change.

## 2026-10 — Both figures always; one disclosure, per movement (v0.552.0 / app 0.366.0)

**Both bodies stay.** `view` used to remove a figure — a deadlift showed only the back. Taking a
figure away made the layout jump and removed context the reader was looking at. Both are drawn
now, and `view` instead decides WHICH figure a movement paints: fills are computed per figure, so a
deadlift lights the back and leaves the front grey, a squat lights both, a bench press lights only
the front. The squat/deadlift distinction survives; the disappearing figure does not.

**One disclosure, and it is per movement.** The web had every section — rep maxes, lift progress,
workout days — behind a single "Show details" that got lost on the page; the app had already split
them. Both now agree:

- Under each movement's six tiles: **"Additional charts"**, holding that movement's dot plot (and
  its rep-max bars when it has any; the empty-state card is gone, because an empty card inside a
  disclosure called "Additional charts" is a chart that isn't one).
- Below everything, always visible: **"Lift progress"** (renamed from "Which lifts are moving")
  and **"Workout days"**.

**The whole-plan cards get the whole plan.** Both were being handed the body map's filtered
selection, so they shrank to whichever muscle was tapped. They describe the plan, so they take
every tracked movement. The web's dot chart also moved from per-group to per-movement, which is
where the app already had it.

## 2026-10 — The involvement table stays on the server (v0.551.0 / app 0.365.0)

Porting the body map to the app raised the obvious question: reimplement `involvement.ts` in
Kotlin, or send its answers? Send them. That table encodes what a deadlift works and which figure
it shows on — contested, researched, and already revised twice this month. Two copies would mean
two things to correct every time, and they would diverge silently, because nothing compares them.

`ProgressSeries` therefore carries `navRegion`, `shadePrimary`, `shadeSecondary` and `view`,
resolved once in `bodyMapFor()`. The clients render what they are told. The geometry is shared the
same way: one Python pass traces the artwork and emits both `body-map-paths.ts` and
`BodyMapPaths.kt`, so the two clients cannot show different bodies either.

What stays per-client is only what is genuinely per-platform: SVG paths and CSS variables on the
web, `PathParser` and `android.graphics.Region` on Android.

## 2026-10 — The body map needs the whole plan, not today (v0.550.1)

Tapping Legs on a Shoulders day did nothing. Not a click handler bug: `loadWorkouts` narrowed
`weightSeries` twice — to tracked movements, and then **to today's movements only** — so the page
was never sent a leg movement at all. Every region but today's was inert because it had nothing
behind it.

That narrowing was correct when the thing below the card was "today's chart". A body map is
navigation: its whole purpose is reaching a muscle group you are not training today. The payload
now carries `trackedSeries` (everything tracked, whatever day it belongs to) alongside the existing
`weightSeries` (today's slice, left intact for the places that really do mean today). The body map
and the whole-plan cards read `trackedSeries`; as a side effect the Workout days grid now spans the
whole plan instead of one muscle group.

The general shape of the mistake is worth naming: a UI that filters needs the unfiltered set.
Filtering upstream *and* downstream looks like defence in depth and is actually a dead end, because
the downstream filter can only ever narrow what it was given.

### typecheck-report.mjs: strict at the lines you edited, not across the file

"Any error in a touched file is fatal" resurfaced five pre-existing cascade errors in a 1200-line
query file where ten lines moved. The rule now uses `git diff -U0` hunk ranges (padded three lines
either side): noise is excused away from the hunks and still fatal inside them. Verified by
reintroducing a break at an edited line and confirming it is reported.

## 2026-10 — Body map: today first, one colour per group (v0.550.0)

**The bug.** 0.549.0 shipped two solid black figures. The component asked for `var(--accent)`,
`var(--hairline)`, `var(--surface)` and `var(--fg)`; the app defines `--color-accent`,
`--color-hairline`, `--color-surface` and `--color-ink`. An invalid `fill` is not ignored — SVG
falls back to black — so every region painted black and the whole map looked like a silhouette.
The lesson is narrow and worth keeping: a CSS variable name is an API, and this one was assumed
rather than read. The stray rectangle across the thigh in the same screenshot was the browser's
default focus ring on a focused `<path>`, which is drawn around its BOUNDING BOX; `outline: none`
is now set inline, and keyboard focus is shown as a dashed version of the selection ring instead.

**Today is the default, not a single group.** A day that trains Core and Legs is a Core-and-Legs
day, so the map opens with both lit and both sets of charts shown. Picking a region narrows to it;
a calendar button returns to today. With nothing planned — a rotation, or no plan — it falls back
to the most recently trained region, which is the same answer the server gives for `defaultGroup`.

**One fixed colour per muscle group** (`MG_COLOR`), used by the body, the heading above each chart,
and the Workout days legend. `GRID_COLORS` was positional: a group's colour depended on which
other groups happened to be present, which is tolerable for an ad-hoc legend and useless once the
colour has to mean something. Ungrouped movements still fall back to the positional list, having no
fixed colour of their own. The hues echo the source artwork's key, so the map reads like the
reference illustration rather than a recolour of it.

Shading resolves primary over secondary: a muscle one shown movement trains is not dimmed because
another shown movement merely assists with it.

**Said once.** The muscle group was named three times on screen — today's chips, a label under the
map, and the heading above the charts. The heading stays; the other two are gone. The highlight
says which group is meant, and the heading names it.

## 2026-10 — The body map: selection and shading are different fields (v0.549.0)

The progress page showed every muscle group at once, which was too much. A body you tap is the
replacement, and building it forced the question the deadlift had been asking all along.

**Selection is not shading.** Each traced region carries two attributes:
- `nav` — which tap target a click resolves to. One per region.
- `group` — which muscle group it lights up when a movement works it.

They diverge exactly where it matters. The lower back and glutes are one obvious place to press,
but the pixels under it belong to two groups: the obliques and lumbar erectors are CORE, the glutes
are LEGS. `navRegionFor()` answers "what did they click"; `groupsFor()` answers "what does it work".
Forcing one field to do both jobs is what made the deadlift unfileable for three releases.

**The lower back is part of the core.** Core is the whole trunk — rectus abdominis and obliques in
front, erector spinae and multifidus behind — not just the abs. Treating "core" as "abs" had led to
the conclusion that Core could not be shown on the posterior figure at all. It can: it is the
erectors. A plank now correctly lights the lower back on the back view.

**The artwork did the anatomy.** The source PNG has white separator strokes between individual
muscles, so flood-filling inside them yields real regions — traps, lats, erectors, glutes — rather
than one green mass to slice with an arbitrary horizontal line. Traced with cv2.findContours +
approxPolyDP into `body-map-paths.ts` (~16 KB, 81 paths). Nothing is hand-drawn.

**Selection rings trace the union, not each path.** Stroking every path in a target drew a ring
around all thirteen leg muscles and read as scribble. Each target therefore ships a separate
outline path, traced from the union of its regions after a binary closing to bridge the white seams.

**What the body cannot reach keeps its own block.** A movement with no muscle group, or a FULL_BODY
lift, has no region to be selected from, so those render below the map instead of becoming
unreachable. `navRegionFor` returns null for both.

Keyboard: one tab stop per TARGET, not per path — thirteen focusable leg regions per figure would
put seventy tab stops between the keyboard and the rest of the page.

## 2026-10 — Typechecking: excuse the noise, not the unknown (v0.548.1)

`prisma generate` cannot run in the sandbox — binaries.prisma.sh is unreachable — so
`src/generated/prisma` is absent and `tsc` reports ~460 cascade errors where Prisma row types
collapsed to `any`/`unknown`. The habit had been to grep the report for the error codes that look
build-breaking.

That is an **allowlist**, and it fails silently in the only way that matters: the first error code
nobody thought to list goes straight through. It let two real breaks reach a Docker build —
`TS2538: Type 'null' cannot be used as an index type` (from widening `muscle` to `MuscleGroup | null`
without guarding `MUSCLE_GROUP_LABEL[muscle]`), and two `TS2551`s where client code used the
server's field name `poolExerciseId` on `GraphSeries`, whose field is `exerciseId`.

`scripts/typecheck-report.mjs` inverts it. An error is excused only when it can be ATTRIBUTED to the
missing client: a known cascade code whose message actually names `unknown` or `{}`. Everything else
is fatal, including codes never seen before. And **any** error in a file the working tree has
touched is fatal regardless of code, because those are the files under test.

The distinction that matters: `TS2538` naming `'{}'` is a collapsed Prisma row and is excused;
`TS2538` naming `'null'` is a real bug and is not. Attribution is by message, not code alone.

The script is checked in and verified by reintroducing the 0.548.0 break and confirming it exits 1.
Run `node scripts/typecheck-report.mjs --changed` before packaging any web release.

## 2026-10 — A one-day swap is remembered on the set, not inferred (v0.538.0, shipped in v0.538.1)

The app can swap a planned movement for a variation for one day (app 0.353). The set lands under the
variation's id, so the planned slot came back blank on the next load: the log was right, the screen
looked wrong. Inferring "this unplanned set must have replaced that planned one" is guesswork, so the
link is now **stored**: `SessionSet.swappedFromId` (migration `116_set_swapped_from`) holds the
planned movement's id, written only when it differs from what was logged.

`loadTodayPlannedWorkouts` keys the day's sets by `swappedFromId ?? poolExerciseId`, so a swapped set
fills the slot it replaced, and the movement reports `loggedAs: { poolExerciseId, name }` — what was
actually done. Clients show the slot with the variation's name and its value instead of a blank row.

## 2026-10 — A movement can belong to no muscle group (v0.548.0)

Seven muscle groups cannot file a deadlift. The EMG literature is no help: the 2020 PLOS ONE
systematic review found erector spinae and quadriceps *more* activated than glutes and hamstrings,
with glute-vs-hamstring results contradicting each other between studies. The biomechanical reading
cuts the other way — the erectors are near-isometric, holding the spine while the hip and knee do
the moving. Both are true; they measure different things. There is no filing that is simply correct.

So the model stopped requiring one. `muscleGroup` was already nullable; now the UI can actually set
it to null, and **a movement with no group charts as its own block, titled with its own name**,
sorted alphabetically among the groups rather than swept into an "Other" bucket. It is a peer, not
a leftover.

This matters beyond tidiness. Filing a deadlift under CORE puts a 300 lb hinge in the same progress
block as a 45-second plank and the chart stops meaning anything; filing it under BACK sits it with
rows and pull-ups, which share no joint action with it, and would have a rotation put a Back day
next to a Leg day while both tax the same glutes and erectors. Its own block avoids choosing.

Selection and highlighting are now deliberately separate concerns:
- **Highlighting** is `involvement.ts`: a deadlift shades glutes, lower back, legs and core, on the
  posterior figure only. Many regions, derived from the movement.
- **Selection** is one nav region per movement — for the deadlift, lower back/glutes. One region,
  chosen for navigation, not anatomy.
  Forcing these to be the same field is what made the deadlift awkward in the first place.

Rotation slots keep requiring a muscle group. A slot is a *day* and a day has a theme; `defaultGroup`
reads `slot.muscleGroup` to decide what opens. A day having a theme and a movement having an
identity are different questions.

Also: front squat's SHOULDERS secondary dropped. The delts are loaded isometrically in the rack
position, which is not shoulder training.

## 2026-10 — Three kinds of person, one progress view (v0.547.0)

A rotation and a weekly plan are not variants of one thing. `loadTodayPlannedWorkouts` queries
`plannedWorkout` by `dayOfWeek` and never consults the rotation, and **`RotationSlot` has no
exercises relation at all** — a slot is a name, a category, a muscle group and a rest flag. So a
person on a rotation has no planned movements in the database, and a person with no plan has
nothing either. Driving progress off the plan gave both of them an empty view while their logged
history sat in `SessionSet`.

Progress is now built from **logged sets**, with `tracked` kept as a flag per series rather than as
the filter. Clients prefer tracked movements when any exist, so a weekly plan still leads with its
own lifts; everyone else now has something instead of nothing. This deliberately softens the
earlier "only tracked movements should appear" rule, which was correct for the person who set it
and wrong for the two cases that have no tracked movements to show.

Three decisions the server now makes once, so the clients cannot drift:
- **Grid rows**: the plan's weekdays, else the rotation's non-rest weekdays, else the weekdays that
  carry a logged session, else empty and the card hides. A rotation is still a plan — what it
  lacks is a weekly shape, not meaning.
- **Opening group**: today's plan, else today's rotation slot, else the most recently trained
  group. Someone with no plan still has a last workout, and that is the one they want.
- **Muscle group per movement**: the plan's filing where there is one, the movement's own otherwise.

## 2026-10 — Movement involvement, and why a deadlift is a leg exercise (v0.546.0, shipped in v0.546.1)

`src/lib/workouts/involvement.ts` maps a movement name to the groups it works beyond the one it is
filed under. Three rules keep it honest:

**The group a person filed a movement under always wins for primary.** The table only adds
secondaries, so it can never re-file someone's pool behind their back. Where the filing disagrees
with the anatomy — a deadlift kept under Core — the suggested primary demotes to a secondary
rather than vanishing, because otherwise that deadlift would shade no legs at all.

**Matched on name, not id.** The pool is user-created, so there are no fixed ids to key on. That
means no migration and it applies to existing data immediately; the cost is no per-exercise
override until a column earns its place.

**The deadlift is primarily LEGS.** Hip extension makes the gluteus maximus the prime mover; the
lumbar erectors and lats hold an isometric contraction. EMG work finds erector activity in
deadlifts comparable to hip thrusts and other lower-body lifts, so it is not uniquely a back
exercise however it feels afterwards.

That left squats and deadlifts both on LEGS with no way to tell them apart. The fix is not another
muscle group — it is the artwork: the body map has a front and a back, so each rule carries a
`view`. Hip-dominant pulls light the posterior legs, knee-dominant squats light both, leg
extensions the front. Seven groups stay seven groups and the body still distinguishes them.

Two bugs the table caught only because it was run against the real movement names rather than
invented ones: the deadlift demotion above, and `/\bplank\b/` failing on "planks" — the trailing
word boundary broke every plural. Test fixtures should be the user's own data.

## 2026-10 — A weights plan may hold something that is not a weight (v0.546.0, shipped in v0.546.1)

`metricChoicesFor("WEIGHTS")` returned `["WEIGHT"]`, so every movement in a weights plan had to be
logged as a load. A plank in a Core session therefore asked for pounds. It now offers DURATION and
REPS as well, and the involvement table suggests which: holds are time, counted core work is reps.
Category sets the default, never the ceiling.

## 2026-10 — Shipped is not the same as reachable (v0.542.0)

The detail cards went into `PersonalTop`, which renders only when `personal` is true, the person's
overlay is open, and the overlay is on its menu step. The exercise page renders the per-person
cards with `personal` defaulting to **false**, so the work was live and invisible, and it was
reported as missing because it effectively was.

The check that would have caught it is tracing the component up to a route before claiming it is
done, not grepping that the symbol exists. A typecheck proves a component compiles; it says nothing
about whether anything renders it.

The headline is now its own `LiftHeadline` component used at both sites rather than markup living
inside one of them. Charts draw points with no connecting stroke (`dots` on `LineChart`), including
the Compare card. Compare keeps the chart only: its series are **people** on one movement, so the
per-lift cards ("which lifts are moving") would be meaningless there.

## 2026-10 — The lift detail: three cards, no new queries (v0.541.0)

Behind the headline numbers, "Show details" opens three cards, each answering one question:
**what you can lift** (best real weight at each rep count, bars per movement), **which lifts are
moving** (percent change over 90 days across every tracked lift), and **did you show up** (a
16-week grid of days with a logged set).

All three come from data already on the wire. The 90-day change is computed from the series
points, which carry full history rather than a window. The consistency grid is the union of dates
that carry a logged set — which is why it is labelled "sessions logged" and not "sessions": a
rested or untracked day leaves no mark on it, and the label has to say so rather than imply the
person did nothing.

Percent is used for the cross-lift card because it is the one honest way to put a deadlift and an
overhead press on a shared axis, and the real weights stay in the row so a 5 lb gain on a 95 lb
press cannot pass for a big one. Still no estimated 1RM anywhere.

Two fixes found while reading that code. A rep-max chip printed `\u00b7` as JSX **text**, where it
is not an escape, so it rendered as those six characters — the same bug already fixed once for
`\u00d7`. In JSX, an escape only works inside a string or template literal, never as element text.
And the web logging page grew the phone's three labelled tiles: `ActionButton` in `workouts-grid`
has the right shape but cannot be imported here, because that module already imports this one, so
the tile is defined locally rather than creating a cycle.

## 2026-10 — A name belongs in exactly one place on a card (v0.540.0, shipped in v0.540.1)

The card had grown three places that print a name: the plan name under the muscle group, a
summary line listing every movement in the plan, and — added with the swap control — a name
above each movement's own fields. Together they read "Core / deadlift / deadlift". Reported as
a regression, which it was not; it was a new row landing on top of two that were already there.
Worth remembering before adding any label: check what the surrounding component already prints.

The layout now is one muscle group at the top, one rule, then each movement named once directly
above its fields with its swap control on the same line, and one rule between movements. The
plan name is hidden inside a group card entirely, since the group heads the card and every
movement names itself.

The same duplicate reached the board's workouts strip from a different direction: that row lists
the day's plan names, and two plans for one muscle group are two rows upstream, so it printed
"Core \u00b7 Core \u00b7 Legs". It now collapses repeats before truncating to three, since a duplicate
otherwise also costs one of the three slots.

The doubled rules came from the same kind of overlap: the group wrapper drew a divider between
plans and `PlanRow` drew its own above the fields, so the two sat together. Only one owner of a
rule per seam.

## 2026-10 — The swap list is grouped, and a log clears only what it sent (v0.539.0)

Two fixes that belong together.

**The picker.** Both clients sorted the pool with the current movement's muscle group floated to
the top and everything else alphabetical. That is not grouping: below the first few rows, chest,
calves and shoulders ran together in one list. Both now render a heading per muscle group — the
movement's own group first, then the rest alphabetically, unassigned last under "Other". The
lesson is that "sorted so the relevant ones are near the top" is not what people mean by grouped;
they mean they can see where one group ends.

**The log.** `logPlannedWorkout` did `deleteMany({ sessionId })` before rewriting, which is correct
only while every one of a plan's movements is always submitted together. It now clears just the
movements the submission covers, matched on **both** `poolExerciseId` and `swappedFromId` so a
swapped set does not survive alongside its replacement as a double. This is what makes a plan
splittable across several cards without one card wiping another's work.

Note the two clients still differ here: the web action creates a fresh session per planned log
while the phone reuses the day's session for that plan. The scoped delete fixes the phone's path;
the web's duplicate-session behaviour is untouched and is the thing to settle before cards are
split by movement.

## 2026-10 — The sandbox can typecheck after all; use it (v0.538.1)

0.538.0 failed its Docker build on a one-word mistake: `PlanRow` gained a `bare` prop in its type
and at every call site, but not in the destructuring, so `bare` was an undeclared name (`TS2304`).
Brace-balance and symbol greps — the verification relied on until now — cannot see that, and it
cost a build.

`npm ci` **does** work in the sandbox (~45s, 247 packages), so `npx tsc --noEmit` runs. What still
does not work is `prisma generate`: the schema engine comes from `binaries.prisma.sh`, which the
sandbox proxy refuses with 403 (`PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1` and `--no-engine` do not
get around it). Without the generated client every Prisma result is `any` or `{}`, so the repo
reports ~459 errors that are pure cascade. The usable check is therefore a **filtered** one: run
`tsc --noEmit` and discard `TS7006`/`TS7031`, `TS2307` on `@/generated`, and the `unknown`/`{}`
errors downstream of them. Whatever survives the filter is real — and crucially the errors that
break builds (`TS2304` undeclared name, `TS2322` bad prop type, `TS2554` wrong arity) do survive it,
because none of them depend on Prisma types.

Run it before packaging any web release. Inspection is the fallback, not the method.

## 2026-10 — Same-muscle plans share a card (v0.538.0, shipped in v0.538.1)

Two chest plans on a Monday used to be two separate cards with nothing saying they were the same
session's work. They now group: one card, the muscle group named once at the top, each workout with
its own fields and buttons below a divider. Grouping is by `PlannedWorkout.muscleGroup` only —
grouping by name would merge two unrelated plans both called "Workout" — and a plan without a muscle
group keeps its own card. `muscleGroup` now rides along on the planned-day payload so the phone can
group identically.

## 2026-10 — The lift view answers "where am I now" first (v0.538.0, shipped in v0.538.1)

A line over all history answers a question people rarely ask. Each tracked lift now leads with its
**record** (heaviest set and the reps it was done for), then **change over 30 days**, **how long
since that best** (a stall is information), **session count**, the **last five sessions** as
weight×reps chips, and the **rep-max row**. The chart stays underneath for the long view.

Three rules behind it: every number is a real logged set (no estimated 1RM, anywhere); nothing is
compared across lifts, because a deadlift and a shoulder press share no scale; and the 30-day delta
is **null**, not zero, when there is nothing that old to compare against — a first session is not a
gain.

The web's graphable universe is now **tracked planned movements**, matching the phone, which has
always filtered that way. Before this the web also charted anything ever logged, so the same person
saw different lifts on the two clients.

## 2026-10 — Reps ride along with the weight; the record stays the weight (v0.537.0)

Progress was `Math.max(weight)` per movement per day with reps discarded, so 185x5 and 185x12 logged
identically and every week of rep progress between weight jumps was invisible. `SessionSet` has
always had `reps` and `setNumber` — the gap was in what the log UI collected, not the schema, so this
needed no migration.

The design decision, and it is the owner's: **the record is the weight.** Reps are context carried
beside it, not a number that redefines the record. Estimated 1RM is explicitly rejected as a stat —
its only acceptable use is as a "you could try this" hint when choosing a load, never stored and
never charted.

What that unlocks, all from real logged sets:

- **Day points carry their reps.** On a tie in weight the set with more reps wins the day, because it
  is the better set.
- **The record per movement**: the heaviest set ever, shown with the reps it was done for.
- **A rep-max table**: best weight actually lifted at each rep count that has been logged. No
  interpolation, no estimates, only rep counts that exist.

Deliberately NOT done: per-set logging. The schema supports it, but five sets x two fields per
session is friction that stops people logging at all. One top set with an optional rep count is two
taps and captures most of the signal. An optional "add set" can come later if it is ever wanted.

Both progress paths were updated — the web's `weightSeries` in `queries/workouts.ts` and the device
payload's `ProgressSeries` in `queries/workout-log.ts`. They are separate queries doing the same
thing; a change to one needs the other.

## 2026-10 — A missed workout must be clearable from where it is shown (v0.536.0)

The Overdue list on the exercise pop-out rendered each missed day's plan so it could be *logged*, but
offered no way to say "I'm not doing that". The only route was to switch the date picker to that day
and use the Rest day button there — which nothing on the Overdue list pointed at. The quick **Rest**
on the card header has always meant today (`restDay(user, todayISO)`), correctly, but that made it
look as if skipping were already available and broken.

Each overdue entry now carries **Skip this day**, calling `restDay(user, thatDate)` and bumping a
tick that re-reads `overdueWorkoutDates`, so the row disappears as soon as it is cleared.

This was the web half of the same mistake the app made (app 0.349.0): an action that can apply to
more than one day has to carry the day, and the UI that *shows* a day's problem has to offer that
day's resolution. Surfacing overdue work without a way to dismiss it just moves the nag.

## 2026-10 — The display name is a parent's call, not self-service (v0.535.0)

`updateProfile` is reachable by `requireAdminOrSelf`, which is right for a picture, a colour and a
birthday — those are yours. The name shown on every board, card and task in the house is not: anyone
could rename themselves to anything and it propagated everywhere (`displayName ?? name` is used
throughout). It is now admin-only.

The gate is in the **action**, not just the form: a non-admin's save writes back `user.displayName`
unchanged no matter what the field contains, so a hand-posted `displayName` does nothing. The form
shows the current name as read-only text with "Ask a parent to change this" for non-admins, and
renders the input only for an admin — who can still set it for anyone from the same page, so nothing
moved for parents.

Note the dependency on `isAdmin()` semantics: with no admin PIN set and sign-in not required, it
returns true, so a household running the open-tablet configuration is unchanged by design. Locking
the name down in that configuration means setting an admin PIN.

## 2026-10 — Deepen costs the egg, not a monthly hatch (v0.534.0)

"Deepen" consumed a ready egg **and** one of `EGGS_PER_SEASON_CAP` (3) hatches, in exchange for
`shiny = true` — which renders as a single ✦ beside the companion's name and nothing else. Nobody
would rationally trade a new creature for that, so the button was a trap sitting next to the one
people actually want.

A deepen now consumes the egg (base XP reset, `eggsHatched + 1`) but leaves `eggsThisSeason`
untouched, and is therefore offered in the **capped** state as well — all three hatched this month,
XP for the next egg already earned, nothing else to spend it on. That is where it earns its keep.
Writing `eggsThisSeason` back unchanged is also what keeps the month rollover correct: the value is
read as 0 when the stored `seasonKey` is a past season, so a deepen on the 1st rolls the key forward
without inventing a spend.

Two guards came with it: the server rejects a deepen on an already-shiny companion (it previously
wrote `shiny = true` over `shiny = true`, ate the egg and changed nothing), and both clients hide the
control in that state rather than relying on the error.

**Shiny is now visible, which is what makes the trade worth taking.** One gold, `#f5b400`, shared by
both clients: a radial glow behind the creature, an Overlay tint on the sprite, the name in gold, and
the star. `characters/collection` now selects `shiny` and marks a species shiny if any owned copy is,
so a deepened creature keeps its gilding on the shelf — gold frame, lit cell, star — long after it
stops being the active companion. The **egg** is never gilded; only what hatched from it. Shiny still
has no effect on growth, rarity or luck, and that is deliberate: it is a trophy, not a stat.

## 2026-10 — The egg meter must not round up past the gate (v0.533.0)

`incubationPct` was `Math.round(progress / cost * 100)` while the Hatch button is gated on
`progress >= cost`. Anything from 99.5% up therefore displayed **"Next egg 100%"** with no Hatch
action anywhere on the screen — which reads as a broken feature, not as "nearly there". The meter now
floors and holds at 99 until the egg is genuinely ready, so 100% means exactly one thing.

The gate itself is unchanged and is deliberately two conditions: `eggReady = progress >= cost &&
eggsThisSeason < EGGS_PER_SEASON_CAP`, and `eggCapped` is the same with the cap reached. Both false
means the XP isn't there yet; `eggCapped` means it is, but this season's three are spent and the
season (a calendar month by default) hasn't rolled. `eggsThisSeason` resets by comparison against
`currentSeasonWindow().startISO`, so a month rollover frees the cap without a write.

Diagnosing one of these is a data question, not a code one — the state lives in `CompanionState`
(`incubationBaseXp`, `eggsHatched`, `seasonKey`, `eggsThisSeason`) against the person's lifetime XP,
with the cost being `FIRST_EGG_XP` (80) for the first egg and `EGG_XP` (250) after. Read the row
before theorising.
## 2026-10 — Which dashboard sections are "the day's" and which are "now's" (v0.531.0)

The app prefetches tomorrow so a morning outage still has a page. That only works if a dashboard
asked for a future date is actually that day's page, so each section had to be classified rather than
left on the blanket `dayISO === today` gate it had grown:

- **Built for the requested day** (read-only, already take a date): the day's **schedule**,
  **chore badges**, and **reading progress**. These were gated for no reason beyond the gate being
  easy, and a prefetched tomorrow with no schedule on it is exactly what a user would notice.
- **Date-aware only after v0.532.0**: `loadReadingProgress` picked the active goal against
  `todayISO()` internally and `pendingBibleRewards` was handed the server's `today`, so moving them
  out of the gate in 0.531 made them *look* day-specific while still computing today's answer under
  tomorrow's date. Both now take the requested day (the reward one matters at a month boundary: which
  months count as ended changes on the 1st). The lesson: moving a call out of a `dayISO === today`
  branch is not the same as making it date-aware — open the function and check what it does with the
  date it isn't being given.
- **Current state, no date at all**: `pendingMoneyCount` — a pending approval is pending whenever you
  look; it is not a property of a day.
- **Still today-only, by meaning**: `getAhead`, school progress / get-ahead, `upForGrabs` and
  `alwaysOpen` (a chore is up for grabs *now*, not on a day that hasn't arrived), `workoutOverdue`
  (overdue is measured against the real today), and the admin money banner.

**`ensureGenerated` keeps its `dayISO !== today` guard — do not remove it.** It looks like the reason
a future day would be incomplete, and it isn't: `generateChores`, `generateRecurringTasks`,
`generateWorkoutTasks` and `generateReadingTasks` each run with a **14–30 day horizon from today**, so
tomorrow's rows already exist in the database by the time anyone asks for tomorrow. What the guard
actually prevents is those generators being re-run with a *future* `fromISO`, where their prune step
would be evaluated against a window that no longer starts at today — a mutation, triggered by a read,
on data for a day that hasn't happened. The only single-day generators (`generatePoolChores`,
`generateAnytimeChores`) feed exactly the two sections that remain today-only, so nothing is lost.
## 2026-09 — Icon batches are checked before they ship (`tools/check-grocery-icons.py`)

Two icon defects reached production because nothing looked at the art after slicing, and neither is
visible at 20px in a list row:

1. **The sheet's card and caption were kept** on 13 icons (sunscreen, sponges, plastic-cutlery,
   paper-plates, pain-reliever, lotion, hand-soap, light-bulbs, batteries-pack, allergy-medicine,
   air-freshener, first-aid, dryer-sheets) — the slice took the whole grid cell instead of the object,
   so the white tile, its grey stroke and the printed label all shipped as part of the icon. Repaired
   in v0.530.0 by removing the card's white fill (tight ≥242 threshold, seeded from the border so
   white *objects* like plates and bulbs survive — a looser grey threshold eats them, which was tried
   and rejected), clearing the 4px stroke ring, dropping the low-saturation caption glyphs in the
   bottom third, then re-cropping. No re-generation needed; the art itself was intact.
2. **Clipped art** — ~55 icons run off the bottom of their own canvas, so a bottle has no base
   (grape-juice is the reported case). This one is **not repairable in post**: the pixels were never
   in the PNG. It needs the affected items re-generated, or the original sheets re-sliced with a box
   that follows the object rather than the cell.

`tools/check-grocery-icons.py` now detects both and exits non-zero, so an icon batch can be gated on
it. Clipping is detected by a **hard, fully-opaque run along a canvas edge** — a real silhouette
fades to alpha 0 at its boundary, a cut does not, which is what distinguishes "the art was cut" from
"a flat-bottomed object touches the edge". Run it against `public/grocery-icons/kairos` as the last
step of every icon batch, before bundling to the app. Note the known false positives: shopfront icons
(supermarket, convenience-store, delivery-truck, farmers-market, liquor-store, online-order) sit on a
deliberate flat baseline, and paper-plates trips the white-area check because the plates really are
white.

## 2026-09 — Grocery quantity lives on the line, not in the name (v0.529.0 / app 0.339.0)

`ShoppingItem.quantity` is a nullable 1-99 integer (migration `115_grocery_quantity`). The obvious
cheap alternative — letting people type "Distilled water x10" as the item name — was rejected: the
name is what the catalog remembers and what the icon matcher reads, so a count baked into it creates a
junk catalog entry with a 📦 icon and breaks the suggestion dedupe. Keeping it as its own column means
the catalog, the icons and Re-sync are all untouched by it.

- **Null is the whole "off" state.** `setItemQuantityCore` clears the value for null, a non-number, or
  anything outside 1-99, so an emptied box, a typo and a hostile API caller all land on "no quantity",
  and the line renders exactly as it did before the feature existed. There is no "× 0" and no "× 1"
  special case to explain — 1 is a legal quantity and displays.
- **One renderer rule, four surfaces**: `"<name> × <n>"` when set, the bare name when not — the web
  board, the web cart, and both the saved list and the trip list on the phone.
- The web puts it behind a small `#` button per line that swaps into a two-digit field (commit on
  blur or Enter, Escape reverts); the app shows the box only in edit mode, beside the move/delete
  icons, and commits **on focus loss rather than per keystroke**, so typing "10" is one write, not a
  write for "1" and another for "10".
- The app write goes through the same optimistic + offline queue path as move/purchase, with
  `groceries/quantity` added to the pending-write replay so a change made offline survives a reload
  instead of flickering back.

## 2026-09 — The shipped icon set is offerable as suggestions, without becoming catalog rows (v0.528.0)

The add-an-item list is the household's own catalog, which means an item nobody has bought yet can
only be typed — and a typo creates a second catalog row with a guessed icon instead of matching the
custom art. `src/lib/groceries/suggestions.ts` now holds all 244 `kairos:` items with their canonical
names, generated from the `kairos:` rules in `catalog.ts`, and both clients show catalog ∪
suggestions with the catalog row winning a name clash (case-insensitive).

**They are deliberately not rows.** Seeding them with a migration was the obvious alternative and was
rejected: it would put ~244 unused rows in every household's catalog, and "Re-sync catalog" (which
merges duplicates and refreshes icons) would then have real rows to reconcile against whatever the
household had typed. A suggestion carries no `catalogId`, so picking one goes through the ordinary
add-by-name path: the server creates the row and guesses the icon. Nothing to merge, nothing to
de-conflict.

That only works if a suggestion's name guesses back to its own icon. Every one of the 244 was
round-trip checked through `guessIconInfo`; seven didn't resolve (milk, soda, soup, spices,
mayonnaise, frozen vegetables, stir-fry — the first three matched an emoji rule, the rest nothing),
and the fix was to **widen the matcher rules**, not to rename the items to something that happened
to match. Bare "milk", "soda" and "soup" now resolve to the custom icon rather than 🥛/🥤/🥫; the
kairos rules sit first in `ICONS`, so on an equal-length tie they win. Re-run that round-trip check
after any icon batch — it is what caught the mismatch.

The app carries the same list bundled (`GrocerySuggestions.kt`) so it works offline, which means an
icon batch now touches `catalog.ts`, `suggestions.ts` and the Kotlin mirror together.

## 2026-09 — Custom `kairos:` grocery/store icon set (v0.510–0.521)

Grocery and store icons are stored as a short **token** on the row and rendered by a single
component per client. Three token forms exist:

- a plain **emoji** (still the default for anything an emoji renders well);
- **`ic:<name>`** — five legacy hand-made PNGs (napkin, papertowel, waterbottle, protein, sorbet);
- **`kairos:<slug>`** — the custom colourful set (~226 PNGs today), which is where all new art goes.

**MDI (`mdi:*`) is retired** (v0.516). The bundled Material Design Icons were monochrome and read as
"black blobs" next to emoji; every generic item they covered now resolves to an emoji or a `kairos:`
icon. Do not reintroduce a monochrome icon family. (The earlier "bundled MDI for the emoji gaps"
decision below is superseded by this one; `public/grocery-icons/MDI-LICENSE.txt` is kept only as the
attribution record for the retired set.)

**Rendering.**
- Web: `GroceryGlyph` in `src/components/icons.tsx`. `kairos:<slug>` →
  `<img src="/grocery-icons/kairos/<slug>.png">`; `ic:*` → the map of legacy paths; a bare emoji is
  printed as text. Any **prefixed token we can't resolve renders 📦**, never the raw string — that box
  is the true fallback and the signal that art is missing on this client.
- App: `GroceryGlyph.kt` (`ui/groceries/`) with two maps, `GLYPH_DRAWABLES` (`ic:*`) and
  `KAIROS_DRAWABLES` (`kairos:*`) → `drawable-nodpi/grocery_<slug>.png`. Hyphens in the slug become
  underscores in the Android resource name. Same 📦 fallback.
- Store icons render through the **same** component as item icons (v0.513/0.521), so a store shows its
  picture on the shopping board, the cart page and the add-to-store picker.

**Matching and picking.** `src/lib/groceries/catalog.ts` holds all three: `ICONS` (the name → token
matcher), `GROCERY_ICON_LIBRARY` and `STORE_ICON_LIBRARY` (the searchable picker pools the admin UI
queries). Specific `kairos:` phrase rules are ordered **before** the generic emoji rules and win by
phrase length, so "cherry tomatoes" matches the tomato rule rather than the cherry one.

**Gotchas that cost real releases:**
1. `setStoreIcon`/`setCatalogIcon` once truncated the saved value to **8 characters**, which silently
   mangled every `kairos:` token into a broken image (v0.517). The cap is now 40 — never reintroduce a
   short slice on an icon value.
2. **Ship the server before the app.** The phone can only render art it has bundled, so a token the
   server starts emitting before the matching APK is installed shows 📦. Server first, app second.
3. An HTML `<option>` cannot contain an image, so store **dropdowns** show text; every other surface
   shows the picture.

**Icon creation pipeline (repeatable).** An image tool generates a labelled grid sheet; the sheet is
sliced programmatically (border flood-fill background removal, connected-component detection,
OCR/positional label stripping), each icon named by slug, verified to carry no baked-in label text
(OCR plus an eyeball), downscaled to ~160px, and bundled to **both** repos with the token wired into
`catalog.ts` and `KAIROS_DRAWABLES`. The generation prompt must demand the **label stay clear of the
art** — bold labels touching the object get sliced in, which is exactly what forced the re-cuts in
v0.514 (prepared meals) and v0.515 (stores).

## 2026-09 — Calendar time model: real instants, day segments, exact bounds (v0.521–0.526)

This is settled architecture. Do not reopen it; extend it.

**Storage.** An event stores real `startsAt`/`endsAt` instants. Nothing stores a "day + minutes" pair.

**Layout.** The grid DTO (`src/lib/queries/calendar-page.ts`, `CalEvent`) flattens an event into
per-day **segments**: `dayISO`, `startMin`, `endMin`. In a segment, **`1440` means "the end of this
day" and is a layout boundary only** — it is never an editable clock value and never round-trips to
the server.

**Editing.** The same DTO carries the event's **true bounds**: `startDayISO`, `startMinExact`,
`endDayISO`, `endMinExact` (`toWire` falls back to the segment values when an event doesn't span
days). The editor loads these, so an overnight event (10 PM → 1 AM) opens as the whole event no
matter which day's segment was tapped, and saving a title-only change can't rewrite its end (v0.523).

**Midnight is 00:00 on the next day, never 23:59.** Clock values stay in 0–1439. The app's
`TimePickerDialog` clamps input to 0..23:59 purely as a crash guard (Material3's
`rememberTimePickerState` throws on hour ≥ 24 — the original bug); the clamp is not the time model.

**Two server paths — don't confuse them.**
- The **app** posts to `/api/v1/calendar/event*`, which calls `computeTimes()` / `createPersonalEvent`
  / `updatePersonalEvent` in `src/lib/calendar/create-event.ts`. That path honours `endDate` and
  rejects an end at or before the start.
- The **web** form uses its own server actions in `src/lib/actions/events.ts`, with separate all-day
  handling; it does **not** call `computeTimes`. A change to one path is not automatically a change to
  the other — this has been mis-stated in review before, so check the file.

**All-day is inclusive in the UI, exclusive in storage.** A one-day all-day event shows the same start
and end date; storage keeps the exclusive end (last day + 1). Convert −1 on load and +1 on save.
Both clients have Starts/Ends date fields for multi-day all-day events (app v0.333, web v0.525), and
flipping the All-day switch normalises the dates/times on both (v0.526) instead of producing a
zero-length timed event or gaining a day at the midnight boundary.

**Feedback.** An invalid interval disables Save and reddens the offending field. The app has this;
the web form's version of the red-field/disable feedback, and hiding the exclusive end, are the small
remaining cosmetic gaps (tracked in ROADMAP).

## 2026-09 - Concurrent weekly + rotation (union, each pausable)

A rotation used to suppress the weekly plan in the generator (rotationUsers skip in the planned and
schedule loops). Removed that: both plans now generate independently, so a weekly plan and a rotation
run together and a day is prompted if either schedules it (one prompt per day; the two plans' details
show/log in their own sections and screens). The weekly plan is gated by a per-user weeklyActive
setting (default on); "0" pauses it (no weekly prompts) so it can sit dormant beside a rotation and be
resumed later. The rotation's pause is the existing stop=deactivate (0.505). No migration (settings).
Both plans logging differently (weekly = tracked exercises; rotation = a session/slot) means the
overdue/day-detail merge stays weekly-centric for now; refine if needed after on-device use.

## 2026-09 - Weekly plan optional start date (no migration; via settings)

Weekly plans can now be scheduled to begin on a future day. Stored per-user as a `weeklyStart:<id>`
key in the existing appSetting store (no migration). setWeeklyStart writes it; the generator loads
all such keys and, in the weekly loop, skips any date before a user's weekly start (alongside the
trainsSince/createdAt clamp). Empty/absent = active now (unchanged default). Because a start date is
future-only, past overdue is unaffected. Web: a "Starts on" DateField on the plan editor. App control
and the concurrent weekly+rotation work (each independently pausable, both workouts allowed on the
same day - union, no per-day resolution) are the next releases; both also settings-based, no
migration.

## 2026-09 - Switching weekly <-> rotation preserves both (stop = deactivate)

Stopping a rotation used to delete it (slots cascaded), so switching to the weekly plan lost the
rotation. Both stop paths (stopRotation action, stopRotationCore) now set isActive=false instead,
keeping the rotation and its slots; the generator already ignores inactive rotations and loadRotation
already returns null when inactive, so nothing downstream changes. startRotation already reactivates
an existing rotation, so switching back restores the saved cycle. The weekly plan (PlannedWorkouts)
was always preserved across a rotation. Net: one active plan at a time, both saved, switch freely.
Web gap closed: the weekly editor now has a "Use a rotation instead" switch (it already had "Back to
weekly plan" on the rotation side); the app already had the Rotation entry + stop, so it inherits
this with no app change. Deferred (need their own design + a migration): a user-set start date for
the weekly plan, and running a rotation concurrently with the weekly plan (per-day source of truth).

## 2026-09 - Overdue workouts respect when a planned workout was added (weekly plans)

loadOverdueWorkoutDays judged each past day by loadTodayPlannedWorkouts(userId, iso), which loaded
the CURRENT weekly plan's exercises for that weekday with no time bound. So building or changing a
weekly plan made earlier days - already worked out under the previous plan - look overdue, because
the new plan's exercises hadn't been logged back then. (This was the actual bug behind the "overdue
last week" report; the earlier 0.502/0.503 rotation re-anchor work fixed a real but different
rotation path, not this - the user is on a weekly plan.) Fix: loadTodayPlannedWorkouts now filters
plannedWorkout by createdAt < start of the next day, so a workout only counts for dates on/after it
was added - the same trainsSince floor the task generator uses. The overdue list is computed live on
each load, so this clears an existing false backlog immediately with no data change and no effect on
logged history. Safe for the other caller (today's plan view): current workouts all have createdAt
<= today.

## 2026-09 - Rotation anchor (cycle start date) exposed to the Android app

The web rotation builder already had a "Cycle starts on" date field (setRotationAnchor action); the
Android editor had no equivalent, so a rotation user could only change slots/rest days, never the
start. Added a workouts/rotation/anchor API route (POST { date } -> setAnchorCore) so the app can set
the anchor, and a "Cycle starts on" control on RotationScreen that opens a date picker defaulting to
today. Setting it to today is the one-tap way to start an edited plan immediately and let the
generator sweep any stale overdue prompts - the deliberate version of the 0.502 re-anchor-on-edit fix.

## 2026-09 - Editing a rotation plan re-anchors it to today (no retroactive backlog)

The workout generator backfills an overdue window behind today and rebuilds each person's expected
workout days from their current plan. The weekly-schedule path clamps on effectiveFrom (reset to
today by setScheduleDays) and the weekly-planned path clamps on the earliest plannedWorkout
createdAt, but the rotation shape-edit cores (addSlot/removeSlot/moveSlot/setRestDays) changed the
cycle while leaving anchorDate untouched. So editing a rotation that was anchored weeks ago made the
generator recompute the whole backfill window under the NEW shape against the OLD anchor, inventing
"overdue" prompts for days the old shape never scheduled - even though those days were already
logged under the old plan. Fix: reanchorTodayIfPast() rolls a past anchorDate up to today on any
shape edit, so an edited plan takes effect immediately (from slot 0 today) and the generator's sweep
drops the phantom pending prompts. A future anchor the user set deliberately is left alone (only past
anchors are moved). This is the "assume it starts immediately" behavior; the alternative the user
floated - ask for a start date and keep the old plan running until then - needs the old shape kept
alongside the new one and was deferred. No migration (uses the existing anchorDate).

## 2026-09 - Grocery icons: bundled Material Design Icons for the emoji gaps (mdi: tokens)

> **Superseded (v0.516).** `mdi:` tokens are retired — see the `kairos:` icon-set decision at the
> top of this file. Kept for the history of why a monochrome set was tried.

Items that emoji represented poorly now use Material Design Icons (Pictogrammers, Apache-2.0),
stored as `mdi:<name>` tokens in the same icon string field: soda -> bottle-soda-classic, juice/oil
-> bottle-tonic-outline, yogurt/creamer -> cup-outline, flour -> sack, sugar -> spoon-sugar, spices
-> shaker-outline, sauces/condiments -> soy-sauce, cleaning -> spray-bottle, soap/shampoo -> pump,
tissues -> box, diapers -> diaper-outline, pet -> bowl-mix-outline. Chips/crackers/gum keep emoji
(MDI had nothing better) and the five ic:* customs stay. Rendering is bundled, not fetched (offline
first): web inlines the path from src/lib/groceries/mdi-paths.ts with fill=currentColor; Android
renders app res/drawable/mdi_*.xml vector drawables tinted to the content color. Both GroceryGlyphs
now also fall back to a box for any unknown prefixed token instead of drawing the raw string. This
is why the app (0.315) must ship before the web (0.501) emits mdi: tokens - an older app would draw
the literal text. Room caching is unaffected: the icon is just a longer string on the same payload.

## 2026-09 - Grocery icon matching by head noun + confidence, and locks folded into "manual"

The icon guesser was "first rule in the ICONS list whose keyword appears anywhere wins", so a
modifier stole compound names: "cherry tomatoes" -> cherry, "apple juice" -> apple, "fish sauce" ->
fish. guessIconInfo() now collects every matching rule and prefers the match that ends latest (the
head noun of a "modifier head" name), tie-broken toward the longer/more specific match so phrase
rules like "peanut butter" and "sweet potato" still win. It returns a `confident` flag: false when
nothing matched or two disjoint rules did (a real compound), true for a single match or a phrase
rule that spans its components. The admin derives `needsReview = !iconLocked && !confident` (not
stored, no migration) and surfaces those for one-tap confirm (setCatalogIconLock true) or correction
(picking an icon, which also locks). The visible lock toggle is gone: iconLocked now simply means
"set/confirmed by hand", which re-sync already skips -- so a manual icon is permanent without a
button to reason about. Also raised the setCatalogIcon length cap from 8 to 40 chars, which was
truncating prefixed tokens (ic:papertowel) picked from the palette. Verified the matcher on real
compound names before shipping. This is server-only Release 1; MDI artwork for the weak icons
(soda, juice, yogurt, flour, sauces, tissues, diapers, pet, ...) is the paired web+app Release 2.

## 2026-09 - Home card headline: "Nothing due today" instead of a get-ahead count

The School and Chores home cards headlined the get-ahead backlog when nothing was overdue or due
today, e.g. "180 to get ahead". That number is the sum of up to MAX_PER_SUBJECT (30) upcoming items
per subject, so it read as a to-do count ("do 180 things") when most of it is simply the rest of the
year's lessons - confusing and misleadingly large. Both cards now show "Nothing due today" in that
state. The get-ahead items are unchanged and still listed in the card's Get ahead section; only the
one-line headline changed. School's aheadCount, used only for that headline, was removed.

## 2026-09 — Grocery catalog: icon picker, lock, and custom-image display in admin

Three related admin improvements. (1) The item icon cell was a plain text input, so a custom image
icon showed its raw token ("ic:protein") instead of the picture; it now renders via GroceryGlyph
(image for ic:* tokens, emoji otherwise), same as the shopping board. (2) A picker on each row offers
the palette the guesser knows (exported as ICON_CHOICES from groceries/catalog.ts, the distinct icons
from the keyword map), rendered as their real glyphs; free-typing any emoji still works. (3) A new
iconLocked column (migration 102) lets a locked icon survive a catalog re-sync: resyncCatalogCore uses
the keeper's own icon when locked and re-guesses only unlocked items, while still merging duplicates.
Choosing an icon by hand (picker or type) auto-locks it (setCatalogIcon sets iconLocked=true), since a
deliberate choice shouldn't be re-guessed away; the per-row lock toggle (setCatalogIconLock) releases
it back to re-sync. Web-only; no app change.

## 2026-09 — Server idempotency regression tests (locking in the offline-create contract)

The offline-create idempotency now spans eight independent create paths (book, grocery add,
grocery catalog add, money, task, school, calendar event, recurring task) and exists for a failure
mode manual testing can't reproduce on demand — "DB commit succeeds, HTTP response is lost, the
client retries." Added a small vitest suite (test/idempotency.test.ts) that calls each core twice
with the same clientId against a real disposable Postgres and asserts one row / one id (for
recurring, one template, since a series has no single id to return). No production behavior changed
and there is no migration, so APP_VERSION is intentionally NOT bumped — this is test-only tooling.
The schema is built by replaying the project's own migration SQL in MIGRATIONS order via pg in a
vitest global-setup (the datasource carries no url and production applies migrations with its own
runner, so prisma db push isn't the mechanism here). server-only and next/cache are stubbed via
vitest aliases so the cores load outside the Next runtime. CI: a new Server tests workflow spins up
a Postgres service, runs prisma generate, and runs the suite; it uses npm install rather than npm
ci because the lockfile wasn't regenerated for the added vitest devDependency. test/ and
vitest.config.ts are excluded from tsconfig so the Docker/Next build ignores them.

## 2026-09 — Idempotency for calendar events and recurring tasks (completing the offline set)

Migration 100 gave clientId idempotency to Book/Task/MoneyEntry/ShoppingItem but missed the two
other offline creates. Migration 101 closes them. Calendar: Event gains a global `clientId @unique`
(family events have a null userId, so the key can't be per-owner; a random uuid is globally unique
anyway), createPersonalEvent does a findFirst on clientId before inserting and now returns the
event id, and the calendar route reads clientId and returns the id — so a calendar event created
offline reconciles its temp id to the real one exactly like every other item. Recurring tasks:
RecurringTask gains `clientId` + `@@unique([userId, clientId])`, and createRecurringTask recognizes
a retried create and skips making a second series. Deliberately, the recurring route still returns
only `{ status: "ok" }` with NO id: one recurring create fans out to many Task rows, and the
Android SyncManager treats a returned `id` as the real replacement for a `temp-...` Task id, so
returning a RecurringTask id there would mis-remap. The app needs no change for recurring — it
already sends the clientId on the same AddTask request. A newly created recurring placeholder can
still be acted on before it syncs; that is left as a known UX limitation rather than a queue
redesign. Also hardened the grocery cores: on a rare concurrent duplicate (two identical adds race
past the pre-check, one loses the unique-index insert) they now catch the unique conflict and
return the winning row instead of throwing. The other cores are left as-is: without the catch a
concurrent loser gets a 500, which the app already retries, and the retry's pre-check then finds
the committed row — eventually idempotent, with the unique index still preventing any duplicate row.

## 2026-09 — Server-side idempotency key for offline creates (clientId)

The Android app already sends a durable `clientId` (a random uuid, the client's temp-id) in the
body of every create it makes offline. The server now persists it and uses it as an idempotency
key, so a create the app retries after its response was lost — the row was committed but the id
never got back to the device — is recognized and returns the existing row instead of inserting a
duplicate. Each create core (books, groceries add + add-catalog, money entry, tasks, school work)
does a `findFirst` on the clientId before inserting and returns the existing id if found; the new
row stores the clientId. Migration 100_client_idempotency adds a nullable `clientId` column plus a
unique index to Book, Task, MoneyEntry and ShoppingItem. The column is nullable so every existing
row is unaffected, and a plain unique index over a nullable column allows unlimited NULLs while
enforcing uniqueness on real client ids (a race between two identical retries hits the index rather
than double-inserting). Book/Task/MoneyEntry key on `(userId, clientId)` since they have an owner
column; ShoppingItem keys on `clientId` alone (groceries are a shared household list with no direct
user column, and clientId is globally unique by construction anyway). School work and plain tasks
both write Task, so both are covered by the one Task key; recurring tasks never set a clientId and
so are exempt (their NULLs don't collide). This is the server half of the Android 0.311/0.312
offline-sync work; no app change is needed — the clientId was already on the wire.

## 2026-09 — Create endpoints return the created id (Android offline reconciliation)

The create APIs (books/add, groceries/add, groceries/add-catalog, money/entry, tasks/add,
school/add) returned only `{ status: "ok" }`, discarding the row they had just created. They
now return the created id (books `book.id`, money `entry.id`, tasks/school the created
`task.id`, groceries the `shoppingItem.id`). The success result types carry the id as
OPTIONAL (`{ ok: true; id?: string }`) so the shared update paths and other callers are
untouched, and because the Android client parses with `ignoreUnknownKeys` this is
backward-compatible with existing app builds (they ignore the new field). Recurring-task
creation is excluded — it can materialize multiple Task rows, so there is no single id to
return. Purpose: the Android app can swap an optimistic `temp-<uuid>` id for the real id after
an online create, so a later action (delete/move/complete) never references an id the server
never had.


## 2026-09 — Game time becomes monitoring-only; a collector container is the ingest boundary (pre-build)

Game time is being stripped down to **passive monitoring of minutes played by
children** — by game or in total, either is fine. The token / daily-allowance /
bonus-minute / manual-logging machinery is retired: it was web-only and already
hidden from web nav and the app sidebar, so nothing external calls it. No
enforcement or control; just an honest record of time played.

Collection is deliberately **decoupled** from Kairos behind a stable,
source-agnostic ingest contract, because every upstream Xbox source is fragile.
Microsoft is actively moving Family Safety's private APIs — in mid-2026 Xbox was
pulled out of the Family Safety mobile app into a separate **Xbox Family
Settings** app; the reporting data (daily/weekly totals, per-game, screen time)
still exists, but every reader of it is unofficial and breakable. Kairos never
holds Microsoft or Steam credentials and never talks to those services directly.

**The boundary is a small dedicated "playtime collector" container** — not Home
Assistant talking to Kairos directly, and not brittle HA YAML automations. The
collector owns every per-source adapter and emits one fixed JSON shape to Kairos
(`{child, date, source, game?, minutes}`); Kairos owns the history and the UI.
HA is used *as a source* the collector reads (so we don't hand-maintain the
Microsoft reverse-engineering, and MS credentials stay in HA's `.storage`, off
Kairos), but HA is not the contract — if HAFamilySafety breaks, that one adapter
is swapped inside the collector and Kairos never notices. Steam is its own
adapter polled directly (official Steam Web API `playtime_forever` deltas — no
reverse engineering). The weekly Xbox email is a reconciliation cross-check.
Kairos ingest needs a **new shared-secret service token**: no external-ingest
auth exists today (only per-device bearer + Authelia session). Data model +
contract land after direction is confirmed. (See ROADMAP → Game time.)

## 2026-09 — v0.301–0.349 decision log (reconstructed after the git slip)

DECISIONS.md fell ~69 versions behind when uncommitted entries were lost to a
stray `git checkout`; reconstructed from `version.ts` CHANGES and current code,
grouped by theme.

**Saved addresses (0.301–0.312).** A shared address book so event locations are
picked, not retyped, and carry a full address for phone navigation.
Self-contained — no external geocoder; type-ahead runs over the saved list.
Parent/admin submissions land approved; members' land pending an admin queue
(0.304–0.305). Simplified from categorized to a **single flat searchable list**
(0.308) — categories weren't earning their keep. Calendar "Where" is a
saved-address combobox with a "did you mean?" dedup (0.303); a matched location
shows its friendly name over the raw address (0.309), with a per-address "open
in maps by name" toggle (on for businesses, off for homes). Addresses is its own
page under Calendar admin, edit-gated with pencil/trash per row (0.310–0.312).

**Admin menu + lock (0.311, 0.313).** Admin menu reordered to follow the
sidebar; Device/appearance/email/household/season grouped under Settings. The
lock icon now does a **full page load** after the PIN so the admin session is
recognized on the current page's section — a soft navigation was bouncing back
to the general hub. (Same class as the existing "full navigation after
auth/admin-lock" rule.)

**Calendar & class overlays, and an app-styled date picker (0.314–0.328,
0.331, 0.335).** Event and class overlays unified: same width, side-by-side
sections (Share with beside Reminders, Starts beside Ends), the same pill
dropdowns with one inset chevron everywhere, explanatory paragraphs removed.
Share-with/Reminders became class-style toggle buttons across every event type,
the bell shown only once a person is selected, the owner dropped from the share
list. Classes gained reminders (saved onto the class's meeting event, reusing
the notification pipeline), a Subject type-or-pick combobox, a Where field, and
a Color dropdown with swatches. The browser's native date popup was replaced by
an **app-styled DateField** — first in the calendar, then everywhere it appears
(School, Tasks, Money, Chores, Bible plans, exercise logs, profile birthday,
calendar pause); it closes on any outside click. Custom reminder lead times
replaced the fixed "1 day".

**Event types (0.282, 0.306).** "Other" → "Medical / Dental" (red by default).
"Appointment" → "Event" everywhere it shows; the underlying type is unchanged so
existing events keep their color and behavior.

**Recurring tasks (0.285, 0.293–0.298).** Repeating to-dos (daily /
weekly-on-days / monthly; end never / after-N / on-date) render on the right
days from a template. Recurring history is capped to the **last 2 completed
occurrences** per template (older pruned). Editing edits the **series in place**
(completed occurrences preserved); a recurring occurrence resolves to its whole
series for edit/delete. Recurrence is creatable from the app (task-add endpoint
takes frequency/interval/weekdays/ends; admin form and app share one core).
Optional per-task alert time flows to the app's scheduler.

**Onboarding: 8-character invitation codes (0.287–0.292).** Invitations are a
short 8-char code you can text, read aloud, or paste; entering it runs the full
setup (new password / confirm / reset) then enrolls the device — replacing email
links, which clients strip. Each person has an "Add a phone" action distinct from
"Reset password". (Web `/join` and the legacy enrollment-code path were retired
— see the `/join` entry below.)

**Workout integrity (0.329–0.332).** Fixed workouts silently disappearing:
rest-day / mark-done / log-scheduled were grabbing the day's *first* session and
overwriting it, clobbering a separately-logged workout. Those actions now only
ever reuse the day's own bare/scheduled placeholder and never touch a
separately-logged workout, sport confirmation, or rest marker. Logging the
**same movement** twice in a day now prompts update-or-cancel instead of
silently duplicating; a different movement still logs on its own.

**Subscribed calendars (0.323–0.324, 0.333, 0.342–0.345).** Feed names are
edit-gated with inline rename + remove. A subscribed event can carry per-phone
reminders and — briefly — a manual address; the **web** manual-address/reminder
editor was then **removed (0.333)**: reminders on feeds are set from the app,
and most feeds already include an address. A feed can be **shared with several
people** (names and profile colors blend on its events, like shared events).
**Retiring** a finished feed (all events past) converts its events to permanent
regular events, keeping owner + shared-with members as attendees so names
persist, then removes the subscription. Reminders on subscribed events are **per
person** — each phone keeps its own minutes.

**Subscribed-calendar internals.** Retiring converts owner + shared-with members
to `EventParticipant` rows first (names persist); feed members' profile colors
are added to `memberColors` (blend); reminders are per-person via
`SubscribedReminder(eventId, userId, minutes Int[])` with
`@@unique([eventId,userId])` and an Event back-relation. The app's calendar
payload builder (`calendar-page.ts`) overrides each feed event's `reminders`
with the viewer's own.

**Tasks screen collapse (0.346).** The tasks screen (web + `/api/v1/tasks`)
shows **one line per recurring template** with a repeat label ("Every week ·
Mon"), not a row per occurrence. The **web** tasks screen has **no check-off** —
ticking happens on the home card or a person's app; the web screen is a clean
overview.

**Shared-device "Family" profile (0.339–0.341).** A shared web device shows a
**Family** profile in the sidebar (family color + family picture, both set in
Appearance) instead of the signed-in admin; signing out is gated behind the
admin PIN. Tapping Family opens a page listing each phone and the app version it
runs. The family calendar color moved from Calendar settings into **Appearance**
(0.339).

**Time format (0.344).** A 12-/24-hour setting under Calendar settings; in
24-hour mode the picker reads a typed `2315` as 11:15 PM.

**Auth cleanup (0.347).** The legacy `loginToken` was removed from the login
response now that every phone is on a current build; the login route stays (it's
the phone-unlock password check) and still returns the person, just without the
unused token. `src/lib/api/login-proof.ts` deleted. Web-only.

**Event form (0.349).** The weekly "On these days" selector defaults to and
follows the **start date's weekday** until the user manually toggles days; a
manual pick stops the auto-follow.

## 2026-09 — Retired the web `/join` page; onboarding is app-only

Onboarding moved fully into the Kairos app (enter an invitation code → set/confirm
password → enroll, all in one step). The old web `/join` redeem page is now gone:
deleted `src/app/join/*`, removed `redeemInvite` + `inviteIsRedeemable`
(`lib/accounts.ts`), `redeemInviteAction` + `RedeemState` (`lib/actions/accounts.ts`),
and `baseUrl` + `inviteLink` (`lib/url.ts`, which now only exports `appJoinLink`).
Invite/reset emails dropped the "on a computer" web link and carry only the code
plus the `kairos://join?token=…` paste fallback. All `/join` path-guards
(middleware, gate, sidebar, top-date, user-badge, content-pad) were removed too.

**Done (v0.299):** retired the `EnrollmentCode` path — removed `/api/v1/auth/enroll`,
`issueEnrollmentCode`/`redeemEnrollmentCode`/`newEnrollmentCode` and the code
constants from `device-auth.ts`, `issueEnrollmentCodeAction` + the `qr.ts` lib,
and the `EnrollmentCode` model (migration `82_drop_enrollment_code`, idempotent
`DROP TABLE IF EXISTS`). The admin **"Phone app"** panel stays — it only lists /
revokes devices; enrolling is via the invite buttons (`/auth/join`).

**Correction (v0.300).** `/api/v1/auth/login` is **not** vestigial. Tracing the
shipped app (GitHub HEAD, v0.156) settled it: `SignInScreen`/`SignInViewModel`
are gone, but `SessionRepository.unlock()` calls `svc.login()` to re-verify a
locked phone's password before unlocking (it reads `person` and reuses the kept
device token; it ignores `loginToken`). So `/auth/login` + `signLoginProof` stay.
The `loginToken` field must also stay in the response: the client's
`LoginResponse.loginToken` is a **non-nullable, non-default kotlinx field**, so
omitting it would fail deserialization and break unlock on deployed builds — it
can only be dropped in lockstep with an app release that defaults/removes it.
Only `verifyLoginProof` (used solely by the removed `/auth/enroll`) was truly
dead and was deleted. `docs/API.md` was rewritten to match: onboarding via
`/auth/join` + `/auth/join/check` + `/auth/forgot`, `/auth/login` as the unlock
password check, and the retired enrollment-code flow noted as history.

**How to verify a route is dead before removing it:** re-clone the *app* repo
fresh from GitHub (it tracks what's deployed), then trace the call graph — an
`ApiService` method or a `SessionRepository` method can linger with no reachable
caller, or (as here) turn out to have a live one in a place you didn't expect
(`unlock`). A grep for the endpoint string alone isn't enough.

## 2026-09 — App-facing API: device-authed cores, lenient responses, avatars

Building the Android client to full parity settled a few patterns worth keeping.

- **Device-authed routes call `requireDevice`, not the `"use server"` actions.**
  The actions gate on an Authelia session (`requireInteractive`/`requireCanActFor`)
  which a device token doesn't have. So each `/api/v1` route authenticates the
  bearer token and delegates to a **shared core** extracted into a lib
  (`lib/workouts/mark.ts`, `plan-edit.ts`, `rotation-edit.ts`,
  `queries/workout-log.ts`). Cores skip the session gate but still run side
  effects (`generateWorkoutTasks()` after any plan/rotation change).
- **Return shapes must be tolerant.** The Kotlin client defaults every DTO field.
  Mutation routes may return `{ status: "ok" }`; that's fine. Don't rely on the
  client to reject a partial body.
- **Avatars for the app.** `/api/avatars/*` sits behind Authelia and the app
  can't reach it, so there's a device-authed mirror `GET /api/v1/avatars/[file]`.
  `personPayload` sends `avatarUrl` pointing at that path plus `avatarPosition`
  (`"tx ty scale"`); the app reproduces the web's `translate()/scale()` transform.
- **Bible reading (v0.204).** Personal-reading writes moved into a guard-free
  core `lib/bible/personal-core.ts` (plan create/delete, day mark, book chapters,
  bulk books); the `"use server"` actions (`actions/personal-plan.ts`,
  `personal-bible.ts`) now just gate and delegate, and the `/api/v1/reading/*`
  routes call the same core after `requireDevice`. Reads use one aggregate
  (`queries/reading-page.ts` → `GET /api/v1/reading`) mirroring the Bible page.
  The family reading has **no completion endpoint** — family completion is a
  BIBLE task on the dashboard, not the Bible screen, matching the web page.
  `color` was added to `personPayload` (so `/me` and every person object carry
  the person's colour, used for their coverage bars and trophy).
- **Chores overview (v0.206).** `GET /api/v1/chores` (`queries/chores-page.ts`)
  is a read-only aggregate mirroring the web `/chores` page — no completion (that
  stays dashboard tasks) and no management (that stays the PIN-gated
  `/admin/chores`, web-only). Scope is driven by the **token's** person, not a
  session: the web uses `personalVisibleIds()` (kind only — parent sees kids); the
  app deliberately widens this to **parent OR admin** sees the household, per
  product call, so an admin who isn't parent-kind still gets the household view.
  Non-admin children see only themselves. Always-open + pool stay household-wide.
  (v0.209: the household view shows the **whole active household — every parent
  and child**, not just self + kids, so a parent sees their own and other parents'
  chores here even when none are assigned. App `/chores` endpoint only; the web
  `/chores` page keeps the shared `personalVisibleIds` scoping, reused by
  school/money/game-time.)
- **Dashboard shared chores (v0.207–0.208).** The app Home mirrors the web
  person-page "home" block: the day's **personal reading** (`personalReading`,
  toggled via `/reading/mark`), plus **up-for-grabs** and **always-open** chores
  (`upForGrabs`/`alwaysOpen` on `/dashboard`), shown to **everyone** (not gated).
  Up-for-grabs is **chores only** — the web only ever releases chore-generated
  (`locked`) tasks, so schoolwork etc. is never releasable; the API filters to
  `CHORE` to enforce it. On a single-person device "anyone can take these"
  resolves to the enrolled person, so `POST /chores/claim` and
  `POST /chores/always-open` act for the token's person (no person-picker like the
  shared tablet). Shared guard-free cores in `lib/chores/dashboard-actions-core.ts`;
  the web actions gate then delegate.
- **Calendar — phased (v0.210, Phase 1).** The calendar is large, so it ships in
  phases. Phase 1 is read-only Month/Agenda/Day: `GET /api/v1/calendar`
  (`queries/calendar-page.ts`) mirrors the web personal calendar's data exactly —
  same saved prefs (view, shown people/subs, family, school-work), same filter,
  and the same server-side `recolorForPersonal`, so a person's web colour and
  filter choices carry straight over. Colours are resolved on the server because
  the in-app colour-personalisation UI is deferred to Phase 5 (the DECISIONS
  "colour model rework" — best tuned hands-on once the base is in). Time-grid
  views (week/3-day) + swipe paging are Phase 2, add/edit is Phase 3, the options
  drawer is Phase 4.
- **Calendar timezones — viewer-local (fixed-instant).** The household model: an
  event is pinned to a timezone (default the home-server tz, and — once Phase 3
  event creation lands — selectable per event), and the calendar shows it at the
  wall-clock time it **actually occurs where the viewer is**. On a travelling phone
  a 9 AM home-tz event displays at its device-local equivalent; at home (device tz
  == home tz) nothing shifts; all-day events never shift. The server keeps sending
  home-tz times + the home tz id; the **app** converts each timed event to the
  device tz via its real instant (DST-safe, `withZoneSameInstant`), and the
  now-line runs on device time. App-side only for now; covers the common travel
  case (same calendar date, a few hours of offset). Cross-date-line, per-event tz
  overrides, and any server-side re-bucketing come with Phase 3. (This replaced an
  earlier now-line-in-household-tz approach — the opposite of the desired model.)

## 2026-09 — Edit plan on the app mirrors the web builder

Weekly plan editor (view + add via category→muscle→exercise / named workout /
rest, remove, mark-rest, copy-from-day) and Rotation (start/stop, rest-weekday
mask, 10-day preview computed server-side via `slotForDate`, slots add/remove/
reorder). Slot **edit** and **anchor date** are the remaining rotation bits.


Standing decisions for Kairos: the choices that are settled, and why, so they
aren't relitigated and so any tool or person working on the repo can see the
reasoning without reconstructing it from old conversations. ARCHITECTURE.md
covers *how the system is built*; this file covers *what was decided and why*,
especially security and product-shape calls.

**Update discipline.** This file is updated in the same commit as any change
that makes, reverses, or narrows a standing decision — the same way
`src/lib/version.ts` and ROADMAP.md are touched every release. If a release
changes a security posture, an auth boundary, a scoring rule, or the mobile
contract, it adds or edits an entry here. Entries are append-mostly: when a
decision changes, the old entry is marked superseded rather than deleted, so
the history stays legible.

Format: newest first. Each entry has a date, a short title, the decision, and
the reason.

---

## 2026-09 — No function props from Server to Client Components
A Client Component (`"use client"`) must only receive serialisable props from a
Server Component. Passing a function — e.g. an `hrefFor(iso)` builder or an
event handler — compiles and even builds cleanly, then throws at render:
"Functions cannot be passed directly to Client Components." Instead, pass the
plain data the client needs and build the value inside the client (e.g. pass the
current `view` string and construct `/calendar?view=…&date=…` there). Server
Components may still pass functions to other Server Components, which is why the
shared tablet calendar's `hrefForDay` into `MonthGrid`/`MiniMonth` is fine.

Reason: this class of bug is invisible to both the local typecheck and the
Docker build (it's a runtime serialisation error), so it only surfaces when the
page actually renders. It bit the calendar month-dropdown once; worth keeping in
mind especially as the Kotlin app adds more client/server boundaries.

## 2026-09 — Sport events are never auto-counted; they always ask
Calendar events that count as a sport workout — whether flagged on the event
type or coming from a subscribed feed marked "counts as a sport workout" — no
longer log a workout on their own. They surface a "did you do it?" prompt on the
dashboard, and only become a logged SPORT session when the person confirms (a
decline is remembered per person per occurrence). The old auto-logger
(`autoLogSportFeeds`) is removed.

Reason: auto-counting was both wrong and confusing. It credited a workout the
person may not have done, and it dated events off the raw UTC timestamp, so an
evening game slid onto the next day and could land in the wrong week. The prompt
path already dates each occurrence in the household timezone and only counts on
confirmation, so routing subscribed feeds through it fixes the day/week
attribution and the false "completed" at once. "This week" on the activity card
is the calendar week (Sunday–Saturday). Note: any SPORT sessions the old
auto-logger already wrote stay in the data until cleared by hand.

## 2026-08 — Personal calendar: per-user preferences, colour precedence, native-first gestures (planned)
Records the design agreed before building, so the plan survives across sessions.
The signed-in ("personal") calendar becomes per-person; the shared wall tablet
is untouched and keeps the household-wide settings. Built on the **web personal
view first**, then the Kotlin app renders the same model.

**Storage:** a new per-user `UserCalendarPref` (server-side, so a phone and the
web personal view always agree and a new device inherits the prefs). Holds:
default view; `othersMode`; per-kind / per-EventType / holiday / subscription
colour overrides; a `personalizeColours` master toggle; now-line override; shown
people; checked subscriptions; `showFamily` (default off); `showSchoolWork`
(default on).

**Two enums, not to be confused:** calendar events use `EventKind`
(CLASS/WORK/APPOINTMENT/BIRTHDAY/EXTERNAL/OTHER) plus admin `EventType` custom
types; tasks use `Category`. Personalisation is by event kind/type — a **new
colour axis**, since events are currently coloured by owner (person) and the
only category colouring today is for tasks.

**Others-mode** (how *other people's* items look to me): `OWN` (their profile
colour) / `GREY` (one colour, default grey, personalisable) / `FAMILY` (tablet
parity — the household scheme, for admins who want to see everyone as the
tablet does).

**Colour precedence for a personal viewer:**
1. `othersMode = FAMILY` → use the exact shared-tablet precedence
   (EventType.colour → family colour → owner colour, with bands/blend for
   shared events). Admin parity.
2. Item is someone else's **and** `othersMode = GREY` → grey / chosen colour.
3. Otherwise (mine, or `OWN`): my kind/type override if personalisation is on →
   else the system default (EventType.colour → owner colour → family). Holidays
   and subscriptions follow the same "my override else system" rule.

**Personalisable set:** Appointment, Class, Work, Birthday, each custom
EventType, holidays, subscriptions. **School work follows the Class colour** (no
separate row). `OTHER` stays system. **Vacations** stay admin-only on the family
colour scheme and are never user-recoloured. The now-line ("hour line") is
admin-set but a personal user may override it.

**Defaults on first open:** personal (family filter off), school work on,
others shown in their own colour, personalisation off (everything follows
system) until the user turns it on.

**Phasing:** A structure (model + right-side options drawer + all five views,
adding 3-day and agenda + persistent filters) → B colours (overrides +
others-mode + now-line) → C month-name mini-month dropdown + polish (clean menus,
**no explanatory text**). Web first each phase; the app follows.

**Gestures are native-first.** Swipe / one-finger scroll gets built in the
Kotlin app, not the web view — web touch handling wouldn't transfer to Compose
and would mean debugging gesture physics and colour precedence at once. Web
views navigate with prev/next; a web-swipe phase (D) is deferred and optional.
**Known issue to fix if web swipe is ever built:** the current web calendar
needs a two-finger drag to page because a single finger scrolls the grid —
single-finger should page.

## 2026-08 — Device enrollment lives on the household page; QR holds the raw code (v0.179)
**Decision:** the parent-facing enrollment surface is a per-person "Phone app"
panel in the household list (`/setup`), beside the web-login controls — not a
separate admin screen. It generates a one-time code (shown once as a short code
**and** a QR) and lists/revokes that person's devices. The **QR encodes the raw
enrollment code string itself** (not a URL or deep link), so the eventual app
scanner reads the code and posts it to `/api/v1/auth/enroll` exactly as if it
were typed. **Reason:** enrollment is per-person access management, so it belongs
next to the other per-person access controls; keeping the QR payload equal to
the typed code means scan and manual entry hit one code path, and defers any
deep-link scheme until the app actually needs one. The QR is rendered from the
dependency-free `qrcode-generator` on the server (`src/lib/qr.ts`), so it stays
out of the client bundle and the lean dependency set barely grows.

## 2026-08 — Invite links: single-use, validated at page load (v0.178)
**Decision:** an invite link is authority to set a person's *initial* password,
and nothing more. The guarantees, now made explicit and enforced end to end:
- **Unguessable / not replicable:** the token is 256 bits of randomness; only
  its SHA-256 is stored, never the raw value.
- **Single-use:** redeeming sets the password and deletes the invite in one
  transaction, and bumps `credentialVersion` so any prior sessions are voided.
  Issuing or re-issuing an invite deletes any existing one for that person.
- **Expiring:** 7-day TTL, checked on redemption.
- **Validated before the form is shown:** the redeem page (`/join`) now checks
  the token is live *on load* (`inviteIsRedeemable`) and shows an "already used
  or expired" message instead of the password form for a dead token. Previously
  the form rendered for any URL carrying a token, so a used link appeared
  reusable even though the backend correctly refused it — a fix to a
  perceived vulnerability, not a change to the (already sound) redemption path.
**Reason:** possession of the one-time link = authority to choose the first
password is the standard invite model and is fine for the household threat
model; the gap was purely that the UI re-showed the form. Validating at load
closes it without adding a heavier lock.

## 2026-08 — Sending an invite saves and uses the typed email (v0.178)
**Decision:** on the household page, "Send invite" persists the address in the
row and attempts to email the invite in one step; if it can't email (no address
on file, or SMTP not configured/failed) it reports why rather than silently
showing only a link. **Reason:** the email field had a separate Save button and
the action read the *saved* address, so a typed-but-unsaved email was ignored
and the fallback to a link was silent — it looked like sending was broken.

## 2026-08 — Native Kotlin for Android, not Capacitor
**Decision:** the Android client will be native Kotlin/Jetpack Compose, not a
Capacitor wrapper around the web UI.
**Reason:** with development driven by prompts rather than hand-coding, the
limiting cost is maintenance surface and rebuild risk, not typing. The web UI
is near feature-stable and the mobile surface is bounded, so building the native
UI once beats building a Capacitor UI now and a native one later. Native also
gives a cleaner path to notifications, background work, and widgets. The web
React app is unchanged; Android becomes a new client on a shared API.

## 2026-08 — A versioned REST API is the mobile boundary
**Decision:** the mobile client talks to `/api/v1` (see docs/API.md), not to
Server Actions. The web app keeps using Server Actions. Business logic stays on
the server, called by both doors.
**Reason:** decouples the client from Next.js internals, makes the contract
explicit, and is valuable even if the app is never built. Additive-only within
a major version.

## 2026-08 — Mobile identity: per-person device tokens (confirmed, built v0.177)
**Decision (confirmed):** enrollment binds a device to a Person; the device
token *is* the identity; there is no password login on the phone. A parent
generates a one-time enrollment code in the admin area (rendered as a short code
and a QR); redeeming it on the phone mints the token. This is the gating mobile
decision from docs/API.md, now settled as option 1.
**Shape as built:**
- A `Device` row per enrolled phone; only `sha256(secret)` is stored, never the
  raw token — same as an Invite. `Device.expiresAt` (365 d) refuses stale
  tokens; `refresh` rotates the secret; `revoke` soft-revokes the row.
- An `EnrollmentCode` row per pending enrollment: one-time, 15-minute TTL, hash
  only, deleted on redemption (or expiry). One live code per person.
- Surface: `POST /api/v1/auth/enroll` (no auth — the one internet-facing,
  rate-limited, code-gated endpoint), `POST /auth/refresh`, `POST /auth/revoke`,
  `GET /me`, `GET /meta`. All but enroll require `Authorization: Bearer`.
**Reason:** preserves the household model (no per-person passwords), keeps the
web app identity-free, and still lets a phone open to just that person. The
parent-facing "generate a code / see this person's phones" admin screen is the
next increment; the contract and token backend land first.
**Supersedes** the 2026-08 "per-person device tokens (proposed)" entry.

## 2026-08 — Authelia `/api/v1` bypass is unblocked (token surface now exists)
**Decision:** the token-based app authentication surface is built (v0.177), so
the precondition for an Authelia bypass is met. When the bypass is added it is
scoped to **`/api/v1` only**, never all of `/api`. Kairos still authenticates
every `/api/v1` request itself: a bearer token on all endpoints except
`/api/v1/auth/enroll`, which is intentionally public and guarded instead by a
one-time, short-lived, rate-limited enrollment code.
**Boundary that makes this safe:** `/api/v1` is exempt from the app's own
login-gate middleware and does its own per-request auth in the route handlers
(src/lib/api/device-auth.ts). The exemption is scoped by prefix, so no other
`/api` route is opened by it.
**Infra note:** enabling the bypass is a change to the Authelia config on the
server, not in this repo. This entry records that it is now permitted and how it
must be scoped.
**Supersedes** the 2026-08 "Authelia `/api` bypass stays off until app-auth
exists" entry — the condition it waited on is now satisfied.

## 2026-08 — Public exposure requires env enforcement, not the in-app toggle
**Decision:** for a public deployment, `REQUIRE_LOGIN=true` and `SESSION_SECRET`
must be set as container env vars. The in-app "Require sign-in" DB toggle alone
does not secure a public site.
**Reason:** middleware runs at the edge and cannot read the database, so
soft-navigation can bypass a DB-only flag. Env enforcement is checked on every
request. The Device settings page shows the green "Edge enforcement is on"
banner only when both env vars are present. (v0.172–0.176.)

## 2026-08 — Admin unlock is enforced at the edge, 4-hour TTL
**Decision:** the signed admin-unlock cookie is verified in middleware on every
`/admin` navigation; TTL is 4 hours.
**Reason:** a lapsed unlock must stop reads immediately, not linger until the
next hard reload. A true inactivity auto-lock is still open (ROADMAP). (v0.176.)

## 2026-08 — Admin PIN is internal convenience; Authelia is the front door
**Decision:** the 4-digit admin PIN is a low-friction internal lock, not the
public security boundary. Authelia in front of the whole domain is the real
front door.
**Reason:** the PIN stops a kid at the shared tablet; it is not meant to resist
a determined remote attacker, which is Authelia's job.

## 2026-08 — Config lives in the container template, not a file
**Decision:** real runtime config lives in Unraid container-template env vars.
No `.env` on the server; `.env.example` is documentation only.
**Reason:** single source of truth for deployment; avoids a stray file drifting
from the actual running config.

## 2026-09 — Android app: technical shape (scaffold, app v0.1.0)
**Decision:** the `kairos-app` client is built as: Jetpack Compose (Material 3,
single-activity) · Navigation-Compose with type-safe routes · Retrofit + OkHttp
with kotlinx.serialization (unknown fields ignored, per docs/API.md) · DataStore
for settings · the device token encrypted with an AES-256-GCM key in the Android
Keystore · **manual DI** (a small AppContainer), not Hilt. Toolchain is pinned in
a Gradle version catalog (AGP 8.13 line, Kotlin 2.2, compileSdk/targetSdk 36,
minSdk 26, JDK 17) — AGP 9 is deliberately deferred. Auth state is a single
`SessionState` flow that gates the whole UI (Setup → Enroll → Home); there is no
"navigate to login", so the soft-navigation bypass class can't occur.
**No deployment specifics in the repo:** the server base URL is user-entered at
first launch and editable any time; no host, handle, or LAN address is baked into
the source. The repo ships pointing at nothing.
**Reason:** keeps the maintenance surface and rebuild risk low (codegen-free
except serialization; lean dependency set), matches the identity model already
built server-side, and keeps a public repo free of any household's details.
Room/WorkManager/FCM and QR scanning are deferred to later increments.
**Avatars caveat:** uploaded avatar photos (`/api/avatars/*`) stay behind the
reverse-proxy auth and are not fetched by the app yet; the emoji `avatarIcon` or
initials cover identity display until a token-authed avatar path exists.

## 2026-09 — Mobile app auth: login + code (layered), code-only for kids
**Decision:** the phone app authenticates on the account credential, not on the
enrollment code alone. A person **with a password** enrolls with **login + code**:
`POST /auth/login` verifies username/email + password and returns a short-lived,
HMAC-signed **login proof** (carrying the user id and `credentialVersion`); the
app hands that back to `/auth/enroll` alongside a device code, and the server
mints a device token only when both are valid **for the same person**. A person
**without a password (a child)** enrolls by **code alone**, generated by a parent
in the admin panel — the parent's authenticated session is the auth, the code
binds the device to the chosen child.
**Reason:** device enrollment is one layer, not the whole identity. On a public
deployment the account password must be the gate (Authelia can't be assumed for
others running Kairos). Requiring both factors means a leaked password can't
enrol a new device and a leaked code can't impersonate a password-holder. The
no-password path stays only for passwordless kiosk/shared mode and local testing.
**Increment B (done, v0.188):** a `credentialVersion` column on `Device` records
the password version it authenticated at. When a password account's version
bumps (password change/disable), every request returns `reauth_required`; the
phone stays enrolled and clears it via `/auth/reauth` (password only). Explicit
revoke still cuts a device off entirely. Passwordless children are never gated.

## 2026-09 — Scoped `/api/v1` Authelia bypass: rule specified
**Decision:** the public-domain bypass is a single Authelia `access_control`
rule scoped to `resources: ^/api/v1(/.*)?$` with `policy: bypass`, ordered
**above** the host's catch-all. Everything else (including `/api/avatars` and
`/admin`) keeps its existing policy. `REQUIRE_LOGIN` + `SESSION_SECRET` stay set.
**Reason:** `/api/v1` self-authenticates every request (bearer on all routes
except the public, rate-limited `/auth/enroll`), so it never relies on Authelia —
exactly the condition that makes a *scoped* bypass safe. Broadening to `^/api/`
would expose the avatar route and any future `/api` route, so the scope is
strict. During build-out the app can instead point at a LAN base URL, avoiding
the proxy entirely.

---

## Product-shape decisions (from ARCHITECTURE.md, restated for the log)

- **No per-person sign-in on the web dashboard.** It is a shared household
  screen; the only lock is the admin PIN. (The mobile app is the first place
  per-person identity enters — see above.)
- **Derive at read time, never store computed values.** Scores, streaks, and
  expiry are computed from source rows, not persisted, to avoid backfills and
  keep logic centralized.
- **Levels never drop; no punishments; money rewards are cosmetic.**
- **Vacation pauses leave the scoring denominator** (not counted as misses);
  **rotation rest days pause the cycle** rather than consuming a slot.
- **School work stays out of scoring** until the scoring rework epic ships.
- **Idempotent migrations always** (`ADD COLUMN IF NOT EXISTS`, guarded
  `CREATE TYPE`, guarded FK creation).

---

## Approving Bible rewards from the phone (mobile admin, no PIN) — v0.248

The web's reward-payout approval lives in Admin → Money behind the PIN
(`approveBibleBase` / `approveBibleMonthAll` over `pendingBibleRewards()`). The
mobile app can't sit behind that PIN — the device token already establishes who
the person is — so a **parent admin (`person.role === "ADMIN"`) can approve from
the app** with no PIN. The two approval actions were split into session-free
cores in `lib/bible-rewards.ts` (`approveBibleBaseCore`,
`approveBibleMonthAllCore`, plus the moved `postReward`); the web actions and the
new device routes both delegate, so eligibility is re-checked server-side in one
place and a stale client can't force a payout. Same pattern as the add-entry core
(`lib/money-core.ts`), shared by the web action and `POST /money/entry`.

What stays web-admin-only (behind the PIN), by choice: approving/unapproving a
*filed* transaction, editing/deleting a row, setting starting funds, and CSV
import. The app mirrors the read-only `/money` page plus reward approval; those
management actions weren't requested for the phone.

---

## Money admin parity on the phone, minus import (v0.249)

The app now does everything the web Money admin (`/admin/money`, PIN-gated) does
except the one-time CSV import: approve / unapprove / approve-all, edit, delete,
and set starting funds — plus the Bible-reward payout approvals from v0.248. All
of it is admin-device-only: the route checks `person.role === "ADMIN"`, which
replaces the PIN because the device token already proves the parent. **The shared
web wall tablet keeps the PIN** — it's identity-free, so approval there still goes
through `/admin/money`; the app never exposes these on a non-admin device.

Every mutation is a session-free core in `lib/money-core.ts`
(`approveMoneyEntryCore`, `unapproveMoneyEntryCore`, `approveAllMoneyCore`,
`updateMoneyEntryCore`, `deleteMoneyEntryCore`, `setStartingFundsCore`) shared by
the web action and the device route, so validation/eligibility live in one place.
The home dashboard read carries admin-only `money: { pendingApprovals, rewardMonths }`
counts that drive the amber reminder banner (mirrors the web `MoneyReminder`);
Review opens Money rather than approving inline.

Still web-admin only, by choice: **CSV import** (a one-time setup task) and the
**Bible reward-settings config** (per-person opt-in/amounts, bonus, grace — a
set-once form). Both are named in ROADMAP; ask to bring either to the phone.

## Reading — leisure book-tracker (v0.250)
Strictly **self-only**, unlike Money: `personalUserId()` narrows the web page to
the signed-in person and every `/api/v1/books` route acts only on the enrolled
person's own books (mutations 403 otherwise). Parents do **not** see a child's
leisure reading here — deliberate.

A book keeps its size in **pages and/or chapters** (at least one; both allowed).
Progress runs on the single `unit`/`length` pair (pages win when both are set),
so leisure reading keeps feeding the Scholar stat unchanged.

Reading tracks a **current position** (`Book.position`, the page/chapter you're
up to). How far you've read (`read = min(position, length)`) and the Scholar XP
**derive from it at read time** — there is no per-day amount log anymore. Because
scoring is a function of the single current value (never a running sum), setting
the page back and forth can't bank extra credit: each page counts once. Marking
finished sets `position = length` (100%) and un-shelves. The old per-day `BookLog`
rows are unused now (migration 76 backfilled `position` from their sum); the table
is left in place (non-destructive).

**Bookmark was removed** (v0.250.2) as functionally redundant with Shelve — both
just moved a book to the shelf and both kept progress, so it was a second label
for one capability. The shelf is now **To read** (shelved) and **Read** (finished);
a shelved book shows where you left off and resumes there. The `bookmarked` column
is left in the DB unused rather than dropped. Operations live in session-free
`books-core.ts`, shared by the web actions (Authelia session) and the device
routes (bearer token) — same core/auth-at-the-caller split as Money.

## Groceries — device API (v0.251)
Groceries was built web-first long ago (shared list, stores, catalog, per-store
trips). To reach it from the app, the seven shopping operations moved out of the
`"use server"` actions into a session-free `groceries-core.ts`; the web actions
and the new device routes both delegate to it, so **web and app run the exact
same rules** (no drift). The shopping list is **shared family data** — the device
routes are device-authed but not self-only; any enrolled device may read and
write it, matching the web's "anyone can say we're out of milk". Store membership
follows the catalog (`GroceryItem.defaultStoreId`): a typed name that matches a
catalog entry defaults to that store; a new item's store is remembered on first
add. `trip/start` defaults the shopper to the enrolled person (it's their phone).
Store/catalog editing (admin) stays web-only — deferred, like Money's CSV import.

## workout-log.ts: explicit types for logged-set lookups (0.258.0)
The three non-noise type errors in src/lib/queries/workout-log.ts came from
Prisma-projected rows degrading to `{}` when the generated client isn't resolved
(sandbox). Fixed by typing the two lookup Maps explicitly (a shared `LoggedSet`
type; the first Map uses `Pick<LoggedSet,"weight"|"reps">`) and casting the
projected rows, which the selects back at runtime. valueForMetric now takes
`LoggedSet`. Remaining workout-log.ts noise is only the `@/generated/prisma`
type import + implicit-any params — the accepted baseline.

## Admin Tasks page + School assignment editing (0.275.0)
Admin > Tasks (/admin/tasks): server page loads all Category.OTHER tasks for active
users; TasksAdmin client has one pencil (top-left) toggling a whole-list edit mode.
In edit mode each row gets inline edit (title, due date, reassign person) + delete.
New action editTask({id,title,dueDate,userId?}) in actions/tasks.ts (reassign needs
requireCanActFor on the new owner too); deleteTask now also revalidates /admin/tasks.
Admin > School: assignments/tests are now editable, not just deletable. New action
editSchoolWork({id,title,type,subject,classId,dueDate}) updates the Task + its
SchoolWork detail; classId validated against ClassMember like add. school-admin ItemRow
gained a pencil -> inline EditForm (title, type, class-or-subject, due). Added classId
to SchoolItem query/type so the edit form pre-fills the class. No migration (selects an
existing column; edits existing rows). Next: app Settings menu.

## Web: Appearance / themes (0.276.0) - Phase 2b (household, admin-set)
Tailwind v4 @theme tokens are var()-backed, so themes = CSS overrides of the colour
variables. globals.css: added --color-on-accent (white default); html[data-theme="X"]
overrides --color-accent + --color-sidebar (light); html.dark flips neutrals (ground/
surface/ink/muted/hairline/shade) + brightens accent + darkens on-accent; html.dark
[data-theme="X"] per-scheme dark accent/sidebar/on-accent. Same 8 schemes + exact hexes
as the app for parity. Web is token-based (2175 semantic classes vs ~153 raw), so dark
mode is comprehensive; the one fix was accent buttons: migrated `text-white` ->
`text-on-accent` on every line that also had `bg-accent` (114 occ / 76 files, verified no
false positives against bg-black/ink). settings.ts: APPEARANCE_THEME/APPEARANCE_DARK +
getAppearance(); layout applies data-theme + .dark to <html> (force-dynamic already).
actions/settings.ts: setAppearanceTheme/setAppearanceDark (requireAdmin, revalidate layout).
New /admin/appearance page + tile (PaletteIcon). No migration (appSetting rows). Theme is
household-wide by decision; app theme stays per-device. Next epic items: profile (device
endpoints) + notifications.

## Web 0.276.1: server-only fix for the appearance client
0.276.0 failed the Docker build: appearance-admin.tsx (a "use client" component)
imported THEME_NAMES/THEME_LABEL as VALUES from settings.ts, which starts with
`import "server-only"` -> webpack error. (Pre-existing client imports of settings.ts
are `import type` only, which are erased, so they were fine.) Fix: moved the client-safe
constants to a new src/lib/themes.ts (THEME_NAMES, ThemeName, THEME_LABEL, THEME_SWATCH);
settings.ts + actions/settings.ts + appearance-admin.tsx import from there. Reconfirms the
standing rule: never import a server-only module's VALUES into a client component. This is
the class of bug only the Docker build catches.

## Web 0.276.2 + app 0.116.0: profile colour (ring) + toggle fix
Toggle: the dark-mode switch used absolute+translate with no explicit left, so the knob
drifted right / off-frame. Rebuilt with the reliable inline-flex + items-center pattern
(knob translate-x-0.5 off / translate-x-[22px] on, bg-white). Profile colour: new device
endpoint POST /api/v1/me/color sets the enrolled person's user.color (hex, validated) and
revalidates web paths - same field the web profile edits, so it flows to calendar + ring +
everywhere. App: ProfileScreen (settings) with the 8 PERSON_PALETTE swatches + a live ring
preview; setMyColor + refreshPerson (guarded to online so an offline save doesn't revert the
ring from cached me()). Profile is now navigable in Settings. Photo + framing (avatar upload +
pan/zoom cropper producing "tx ty scale") is the next profile phase - bigger Android build.

## Web 0.276.3 + app 0.117.0: finish profile (photo + framing, custom colour)
Web: new POST /api/v1/me/avatar (multipart: optional image + "position"). Replicates
profile.ts file-save (UPLOADS dir, 5MB cap, magic-byte check, random filename, unlink old);
image optional so it also re-frames the current photo (position only). App: ProfileScreen
finished - avatar preview now applies avatarPosition (parseXf + graphicsLayer, matches the
rest of the app so it's WYSIWYG); "Change photo" (PickVisualMedia) + "Adjust framing" open a
circular AvatarCropDialog (detectTransformGestures -> tx/ty % + scale, same transform math);
reads bytes off-main-thread and uploads via setAvatar (multipart). Custom colour: HSV
ColorPickerDialog (hue bar + SV square), last custom colour persisted per-device
(SettingsStore.lastCustomColor) and shown as an extra swatch. Text: "User color" +
"Avatar color shared across the platform" (US spelling by decision). PROFILE COMPLETE.
Remaining epic item: notifications.

## Web 0.276.4 + app 0.118.0: notifications - Phase 1 (settings + plumbing)
Notifications is the last epic item and the biggest, so phased. Phase 1 (this): the
config surface + Android plumbing, verifiable via a test notification; Phase 2 (next):
the scheduling engine that actually fires at event times. Web: GET /api/v1/notifications/
meta returns the household event types for the per-type toggles. App: NotifPrefs (per-device,
JSON in DataStore, all OFF by default) - master enabled, scope (MINE/ALL/FAMILY), per-type
{enabled,lead}, birthday {enabled,lead 1day}. Lead options: at start/15m/1h/1d. Notifications
helper: one "calendar_reminders" channel (IMPORTANCE_HIGH, created at MainActivity start),
POST_NOTIFICATIONS permission (manifest + runtime request when the master toggle is turned on),
post() no-ops without permission. ic_notification vector added. NotificationsScreen wired into
Settings. PHASE 2 TODO: web GET /api/v1/notifications/upcoming (events next ~48h + birthdays,
absolute start, type, mine/family flags); app scheduler (WorkManager periodic + AlarmManager
exact alarms + AlarmReceiver + BootReceiver) reading NotifPrefs -> posts event-name reminders.

## Web 0.277.0: per-event reminders foundation (schema + calendar API)
Migration 77_event_reminders (additive, idempotent): Event.reminders Int[] default {},
EventType.defaultReminder Int?. create-event.ts: EventInput.reminders, normalizeReminders
(non-neg whole minutes, <=40320, dedupe, sort, cap 5); create stores it; update stores it
only when the client sends it (undefined = leave unchanged). Device calendar event
create+update routes parse reminders[]. calendar.ts: GridEvent.reminders? (optional -
base/real events set it from the included row, synthetic birthday/task events omit it),
loadEventTypes + the events include now select defaultReminder. calendar-page.ts: CalEvent.
reminders + toWire + options.eventTypes.defaultReminder. App DTOs: CalEventDto.reminders,
CalEventTypeDto.defaultReminder, Create/UpdateEventRequest.reminders (Delete does NOT).
NEXT (sub-phase 2): app CalendarAddEvent reminder section (Proton-style: Add notification ->
picker, bell+label+X, multiple; new events pre-fill eventType.defaultReminder). Then web
event form + the firing engine.

## Web 0.278.0 + app 0.123.0: notification firing engine
Web: GET /api/v1/notifications/upcoming - events in the next 30 days with non-empty
reminders, scoped to the person (owned/family/participant, non-external, non-cancelled).
Non-recurring included directly; recurring expanded via occurrencesIn() (household tz),
skipping dates a cancelled single-occurrence override removes. Returns {id,title,startMs
(epoch),reminders}; recurring occurrence ids are "parentId:ms".
App engine: NotificationScheduler.refresh() fetches upcoming, computes each reminder's
fire time (startMs - min), schedules exact alarms (AlarmManager.setExactAndAllowWhileIdle,
RTC_WAKEUP; canScheduleExactAlarms guard on 31+, falls back to inexact) via a PendingIntent
to AlarmReceiver (carries title + notifId=code, code = hash("eventId|min")); cancels codes
no longer desired; tracks codes in SettingsStore. Gated by master toggle + POST_NOTIFICATIONS
(clears all if off). AlarmReceiver posts the event name. BootReceiver re-schedules on boot/
package-replace. NotificationWorker (WorkManager, work-runtime-ktx 2.9.1): periodic 2h KEEP
safety net + enqueueOnce. Triggers: MainActivity enqueues periodic+once; AppRoot enqueues
once on every dataRevision (so a calendar edit reschedules). Manifest: USE_EXACT_ALARM (33+)
+ SCHEDULE_EXACT_ALARM (<=32) + RECEIVE_BOOT_COMPLETED + the two receivers. NOTE: offline-
created reminders schedule only after sync (endpoint is server-side). NOTIFICATIONS COMPLETE.

## Web 0.279.0 + app 0.125.0: American spelling + app calendar/settings fixes
Replaced colour->color / Colour->Color across both repos (prose, comments, user-facing
strings; identifiers already used "color"). App-only fixes: (1) Settings Notifications blurb
-> "Reminders, sounds, and vibration settings"; (2) military clock now HH:00 (e.g. 13:00) not
HH; (3) CalendarViewModel.setTab resets date to today + clearPageCaches + navNonce bump, so
switching views always returns to the current day; (4) event editor "Share with" excludes the
owner (editEvent.ownerId, else the current person from session state) and uses KairosIcons.Share
(the workout-share icon) instead of the checklist icon.

## 2026-09 — Security hardening batch (v0.280.0)
From a source review (ChatGPT), verified against the tree before applying:
- **Calendar SSRF.** `syncCalendar` fetched an attacker-influenced subscription
  URL with no address checks and read the whole body unbounded. Fetching now goes
  through `lib/calendar/safe-fetch.ts`: scheme restricted to http(s), the host
  resolved and rejected if any address is loopback/private/link-local/CGNAT/
  reserved, redirects followed manually with each hop re-validated (max 5), and
  the body capped at 5 MB. Residual DNS-rebinding risk is documented in that file
  (only enrolled members can add feeds, so it's a proportionate defence).
- **Auth throttling no longer trusts a spoofable IP alone.** `clientIp` now prefers
  Cloudflare's `cf-connecting-ip` (overwritten by CF, not client-settable), with a
  `REAL_IP_HEADER` override, then XFF as a last resort — and, more importantly,
  every auth endpoint has a *secondary* limit that doesn't depend on IP: login per
  identifier, enroll per code, reauth per device. So rotating source IPs can't
  brute-force one account/code/device past the ceiling.
- **Rate-limit map is bounded** (`MAX_BUCKETS`, expired entries pruned) so varied
  keys can't grow it without bound.
- **API auth is structurally enforced.** `withDeviceAuth(handler)` is the sanctioned
  wrapper for new routes, and `scripts/check-api-auth.mjs` runs in `npm run build`
  (the Docker gate): it fails the build if any `/api/v1` route neither references a
  device guard nor is in the tiny public allowlist (meta, auth/login, auth/enroll).
  Existing routes were left as-is (all already guard); the check prevents a future
  route shipping open.
- **`lastSeenAt` throttled.** `touchDevice` now does a conditional update that writes
  only when the stamp is older than 15 min, so a chatty client doesn't amplify into
  a device write per request.
Not changed: the in-memory limiter stays process-local (single container, fine
behind Cloudflare/Traefik) — bounded now, but not moved to a shared store. The
Nodemailer bump and the false-positive enrollment-code "modulo bias" were left out
deliberately (see the review notes).

## 2026-09 — Nodemailer 7 → 9.1.1 (v0.280.1)
The source review flagged Nodemailer 7.x as carrying advisories; verified against current
sources: 7.x is affected by several (raw-option File Read/SSRF fixed 9.0.1; the *critical*
envelope.size SMTP CRLF injection fixed 8.0.4; jsonTransport/`list` issues fixed 8.0.9).
**Kairos was not exploitable through any of them** — `lib/mail/send.ts` passes only
host/port/auth/tls to `createTransport` and from/to/subject/text/html to `sendMail`: no
custom `envelope`, `raw`, `list`, `jsonTransport`, attachments, or attacker-controlled
addresses, and the only interpolated values (name/link/deviceName) are HTML-escaped.
Bumped to **^9.1.1** (top of the 9.x line — fixes all of the above) rather than 10.x, whose
only breaking change is a Node-20 floor (we run Node 22) with no functional gain and a
TypeScript-migration that could disturb the `@types/nodemailer` setup. 9.1.1 is a plain
drop-in: no code change, `@types/nodemailer ^8.0.1` kept, and nodemailer has zero runtime
deps so the lockfile delta is a single entry. `npm ci` stays valid.

## 2026-09 — Calendar UX, DateField, and workout integrity (v0.318–0.333)

**One `DateField` calendar, no native pickers.** Every `<input type="date">` across
the app was replaced with a single `src/components/date-field.tsx` — a styled popup
calendar (month nav, Today/Clear) so the picker matches the app instead of the
browser's chrome, which isn't CSS-styleable. Drop-in: `name`+`defaultValue` for
uncontrolled form fields, `value`+`onChange` for controlled, plus `min`/`max`/
`disabled`/`wrapperClassName`. All date math is on `YYYY-MM-DD` strings and local
`(y,m,d)` ints — never `new Date(iso)` — to avoid the UTC off-by-one. Outside-click
close uses a **capture-phase `pointerdown`** listener so a click on any element
(even one that stops bubbling) closes it, on touch and mouse.

**One global caret for every `<select>`.** The `.select-caret` rule was broadened to
`select, .select-caret` (unlayered, so it wins over Tailwind utilities) — every
dropdown app-wide gets the same inset chevron with no per-file class; the class is
kept for non-select triggers (the color-picker button).

**Subscribed-event reminders + address.** Migration 88 adds `Event.locationOverride`;
sync never writes it, so a manual address survives feed refreshes, and display/nav
resolve `locationOverride ?? location`. Reminders on external events already survived
refresh (sync doesn't touch `reminders`), so the `/notifications/upcoming` route was
opened to external-with-reminders. The **web** editor for these was then removed:
reminders on subscribed feeds are app-only by design, and the address editor was
dropped (most feeds already carry addresses). The backend (`saveSubscribedExtras`,
migration 88, pipeline) stays for the app to consume later.

**Workout session integrity.** A day can hold several sessions (custom logs each make
their own), but `findOrCreateSession` returned the day's *oldest* session and
`setRestDay`/`logPlannedWorkout`/`logWorkoutSession` mutated it in place — so resting
a day, marking it done, or logging a scheduled/planned workout could overwrite or hide
a real custom log (the oldest). Fixes: `findOrCreateSession` reuses only a day's
bare/scheduled session (null name/category/source); `setRestDay` converts only an
empty placeholder, else adds a separate rest marker; `logPlannedWorkout` reuses its
own plan-named session; `setWorkedOut(false)`'s delete is placeholder-only.

**Duplicate-workout prompt.** Logging a movement/plan already logged that day reports a
conflict (`{name, summary}`) instead of silently duplicating or overwriting; the client
shows "Update or Cancel." Date-scoped (works for backfilled past days). On the app the
log endpoints gate this behind a `detectConflict` flag for back-compat with old clients.

**Birthday type switch.** Selecting Birthday forces all-day + yearly; switching to a
non-birthday type now undoes them (web `chooseKind`, app kind selector) so an event
doesn't stay locked as all-day/annual.

## Game-time monitoring (Sep 2026)

The allowance/token model was retired; Game time is now automatic monitoring fed
by a standalone collector container. Source-side design lives in the collector
repo's DECISIONS.md — this covers the Kairos side.

- **Ingest is a service-token route.** `POST /api/v1/game-time/ingest` is authed
  by `GAMETIME_INGEST_TOKEN` (Bearer or `X-Ingest-Token`), not device auth — the
  only external-ingest auth in the app. It's allowlisted in
  `scripts/check-api-auth.mjs` (the build gate that requires every `/api/v1`
  route to be device-authed or explicitly public).
- **Idempotent + authoritative per day.** `GameDay` is upsert-**replace** (not
  increment) on `(userId, date)`, so the collector re-sending "today so far"
  every 5 min never accumulates. The day's `GameDayTitle` breakdown is
  delete-then-insert, so a corrected push clears stale games. (A collector bug
  that inflated a kid to ~6h was purely the collector including a bogus
  in-memory session — Kairos was replacing correctly.)
- **Data model:** `GameDay` (per person/day total), `GameDayTitle` (per
  person/day/game), `PlayerCard` (current gamerscore / gamerpic / hasGamePass /
  msBalance / platforms). Identity resolved by gamertag → steamId → name.
- **Device route for the app.** `GET /api/v1/game-time` returns the same rows as
  the web page, scoped by the enrolled person: a PARENT sees the household, a
  child sees only themselves. The app decides list-vs-detail from the count.
- **Weekly chart data is already stored** (`GameDay` per date), so the Sun–Sat
  bar chart needs no new backend — the query widens its fetch to cover the week
  even at a month boundary.
- **Per-system icon** comes from `PlayerCard.platforms` (comma-joined), set by
  the collector; the web/app just render Xbox/Steam logos.

## Sept 23–24 2026 run (web v0.458–0.483)

- **Reading goals.** New `ReadingGoal` model on `Book` (migration 107); each goal
  stores `startPage` (migration 108) so progress is measured across the goal's own
  segment `[startPage, target]`, not from page 1. `startPage` = the previous goal's
  target, or the reader's position when the first goal was set (captured in
  `syncBookGoals`, kept stable across edits). `loadReadingProgress` picks the active
  goal (earliest whose due date is today-or-later, else the last) and returns a pct
  that goes negative when you've fallen behind. Surfaced in a "Book reading" section
  on the person page and in the dashboard payload for the app home. Endpoints:
  `/api/v1/books/goals`, goals folded into add/update; `/api/v1/settings/reading-reminder`.
- **Workout overdue.** Root cause of vanishing scheduled lifts: `confirmSportCore`
  marked the day's binary EXERCISE task COMPLETE, so `loadOverdueWorkoutDays` (which
  only looked at PENDING) dropped it. Fixed by including COMPLETE tasks and filtering
  on whether the scheduled workout's exercises were actually logged. Generator now
  backfills `WORKOUT_OVERDUE_MAX` days internally. Dashboard exposes `workoutOverdue`.
- **Companions.** Growth is clean-days-since-acquired (`stageFromGrowth`); egg rarity
  is streak-driven (`luckFromStreak`) with a pity timer. **Egg cap raised 2→3 per
  month**; added `eggCapped` to the companion payload so a full-but-capped egg shows
  "hatch next month" instead of a dead full bar.
- **School catch-up note — ROOT CAUSE FOUND + FIXED (app).** The app has TWO
  school progress renderers: `SchoolScreen.ProgressRow` (has the "Do N a day…" note)
  and `HomeScreen.SchoolProgressRow` (the home school-detail view — the one users
  actually see). A refactor moved the detail to the home screen and never carried the
  note across, so behind subjects showed the orange finish date with no note. Fixed by
  adding the note to `HomeScreen.SchoolProgressRow` (app v0.288). The pace math and the
  web were always correct; the earlier "past spring term" theory was fabricated and
  reverted (first school year — impossible). Lesson: when a UI element "disappears,"
  find WHICH renderer draws the screen in the screenshot before touching the data path.
- **Subject colours are consistent per subject (web v0.484).** Class colours were manual
  (null by default → grey card dots) while the admin overlay assigned palette colours
  per student, by order — so a student missing a subject shifted everyone's colour.
  New `loadSubjectColors()` keys `CLASS_PALETTE` to the GLOBAL subject order
  (sortOrder, createdAt, name), so a subject is one fixed colour everywhere. Used by
  both `loadSchoolProgress` (card dots) and `loadStudentBars` (admin overlay); a manual
  class colour still wins.
- **School catch-up note — (was) OPEN.** The "Do N a day…" pace note
  stopped showing for behind subjects. A first theory (a past-year spring term skewing
  `targetISO`) was wrong and reverted — this is year one, so there is no past spring
  term. Verified the pace math is internally consistent: for a far-off target, any
  subject projected past `targetISO` (orange) also gets a non-null `catchUp`, so the
  computation is not the break. Remaining suspects: delivery (running server/app not
  carrying `catchUpRate`) or the subjects computing as on-track. Needs the live
  per-subject values (onTrack / finishISO / catchUp) to localize before any fix.
- **Monthly framing.** "Season" → "This month" across UI; scoring-start and
  days-to-finish controls moved to the admin "Scoring & rewards" page (off kid-reachable
  pages).

## Sept 24 2026 — base-subject colours (web v0.486)

- School colours key to a BASE SUBJECT, not the granular subject. Subject gained a
  nullable `baseSubject` (migration 109), and `loadSubjectColors` groups subjects by
  `baseSubject ?? name`, assigning one palette colour per group in first-appearance
  order. So Geometry + Pre-Algebra (both Math) share a colour everywhere: card dots,
  app home card, progress page, admin year-calendar overlay. Initial mapping baked into
  the migration (Math, Science, Foreign Language, History, Writing). Grammar/Writing/
  Handwriting currently share the Writing colour; per-subject override + an admin editor
  to set base subjects are the next step (owner: "use my mapping now, admin later").

## Sept 24 2026 — subject-colour admin editor (web v0.487)

- Added a per-subject colour OVERRIDE (Subject.color, migration 110) that wins over
  the base-subject group colour, and a "Subject colours" admin panel
  (school-structure.tsx) to set each subject's baseSubject + colour. Server action
  setSubjectMeta. loadSubjectColors resolves override ?? group colour, so all four
  surfaces update. This is the self-serve replacement for the baked-in migration-109
  mapping; that mapping stays as the seed.

## Sept 24 2026 — base subjects are first-class (web v0.491)

- Base subjects became a real table (BaseSubject: name, colour, sortOrder; migration 111)
  and Subject.baseSubjectId FK. Migration builds a BaseSubject per existing base string
  and per ungrouped subject, then links every subject. loadSubjectColors/loadBaseSubjectColors
  resolve a subject's colour from its base (base.color, else palette by base order).
  loadSubjectGroups feeds the admin editor. Legacy Subject.baseSubject/color columns kept
  but unused; setSubjectMeta retired in favour of group actions (createBaseSubject,
  renameBaseSubject, setBaseSubjectColor, deleteBaseSubject [empty only], assignSubjectToBase,
  promoteSubject). Editor: header-based, edit-mode toggle, HTML5 drag subject->group, promote,
  colour swatches per group. New subjects auto-create their own base.

## Sept 24 2026 — subject IS the colour group; classes are members (web v0.492)

- Collapsed to 2 levels: SUBJECT = colour group/header (colour on Subject.color,
  else palette by subject order), CLASS (SchoolClass) = member, grouped by subjectId.
  BaseSubject retired (table left in place, unused; migration 112 seeds Subject.color
  from base colours). loadSubjectColors back to subject-level; loadSubjectGroups returns
  subjects + distinct class names + an Unassigned bucket. New actions: assignClassToSubject
  (updateMany by class name — moves for all students), promoteClass (own subject),
  setSubjectColor, renameSubjectGroup (header only, does NOT rename classes),
  createSubjectGroup, deleteSubjectGroup (empty only). Editor: subjects as headers,
  draggable class rows (grip), promote, colour swatches per subject. Note: colours can
  shift vs the base-subject era because grouping changed base-order -> subject-order.

## Sept 24 2026 — colour consistency + feed default length (web v0.493)

- School surfaces (loadSchoolProgress, loadSchoolMetrics, loadStudentBars) now colour a
  class purely by its subject (subjectColors.get(subject.name)); the legacy class.color
  preference is dropped so cards match the subject-colours editor. class.color rows remain
  in the DB, just no longer drive display.
- ExternalCalendar.defaultDurationMin (migration 113): the length given to a feed event
  with no DTEND/DURATION (was hardcoded 60 in ics.ts). Threaded parseIcs -> buildEvent;
  sync passes calendar.defaultDurationMin ?? 60. Editable per feed in edit mode
  (setCalendarDefaultDuration, which re-syncs so existing events update).

## Sept 24 2026 — feed force-duration (web v0.494)

- ExternalCalendar.forceDuration (migration 114): when on, defaultDurationMin overrides
  every timed feed event's own end (for feeds publishing a wrong/short end). Threaded
  through parseIcs/buildEvent; sync passes calendar.forceDuration. Toggle in the feed
  edit mode (setCalendarForceDuration, re-syncs). Sandbox note: could not fetch the
  DigitalShift feed to confirm whether it sends DTEND (egress allowlist blocks
  digitalshift.ca; web_fetch refused the constructed URL) — shipped force-length so
  it works regardless.
