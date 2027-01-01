# Changelog

Every web release, newest first. The About page shows the latest few (src/lib/version.ts `CHANGES`); the rest live here (0.884.0).

## 0.931.0

- A check task's tap opens its dates. `checkInfo` adds `lastReplaced`, `replaceBy` and `early` (its check not due yet); the dashboard and tasks APIs carry them on `check`. Web Tasks page: tapping a check task opens a window with Last replaced, Next check and Replace by, and Still good (Checked, still good before it's due, which changes nothing) or Replaced it. The Replaced button beside the row is gone. `afterCheckTask` takes back a plain tick before the check is due, so an older app or the widget can't answer a check early; Replaced still works early. Turning on Check & replace starts an empty name as "Check ". Test: test/check-task-db.test.ts.

## 0.930.0

- This week marks late days. `TrainingDay.late` is set when any of the day's work (not the warm-up) was logged on a later day (`completedOn` after its date). Weekly training's This week draws a red ring just outside that day's tile. The workout days grid, the counts and the streak don't change.

## 0.929.0

- A hold's best time. `MovementLog.bestSeconds` (`longestHold`) is the longest hold before the day, either side, any weight. Web logger: a "Best 0:52" chip, green and updated once beaten today, plus "New best" on the hold that beats history and the day's earlier holds. Test: test/hold-best-db.test.ts.

## 0.928.0

- Missed Max test singles. Migration 224_missed_set adds the `MissedSet` table (userId, date, slot, poolExerciseId, position, weight, unit). `logMovementSets` keeps sets sent with `missed: true` there, replaced on each save, and made sets keep their place (`setNumber` = position). `loadMovementLog` puts missed singles back in place (`withMissed`, `MovementSetRow.missed`). Missed singles never reach SessionSet, so they're never a lift, a best, a max result or a chart point. `maxTestSets` marks the 92/100/103% singles `attempt`. Web logger: an ✕ circle beside each attempt's check. Missing a single drops the unticked rows after it, and a reloaded test with a miss adds nothing back.
- `ProgramInfo.maxes[].est` in the Max test week (training max ÷ 0.9, to 5). The Your plan card shows "Training max · Est. max".
- `POST /api/v1/workouts/sets` takes `missed` per set.
- Test: test/missed-set-db.test.ts.

## 0.927.0

- Lift more's DEADLIFT group, "Posterior chain" (extra-lifts.ts): `liftMoreGroup("DEADLIFT")` is its own group, no longer legs. Defaults are Romanian deadlift, hip thrust, back extension, good morning and kettlebell swing; it picks from deadlift-group lifts plus posterior-chain names (`POSTERIOR`). It shows in Your plan's Extra lists and the program setup's Lift more step.
- "New best for 40 yd" on a carry (`repsUnit`), not "reps".
- Web: a late workout (or a done-late card) opens as that workout once its day loads (`lateOpen`, `dataFor`), not its day's list. Back goes straight back to the day it was opened from.
- Tests: test/arnold-phat.test.ts.

## 0.926.0

- "New best for N reps" counts today's earlier sets (`newBestFlags` in records.ts): a set is flagged only if it beats history and every earlier ticked set that day. Before, each set was checked against history alone, so every set of a 5 × 10 over an old best said it. Test: test/workout-day.test.ts.

## 0.925.0

- Wide-grip bench press: a library movement (CHEST, PUSH, barbell) and part of the bench slot's matches (`BENCH`), so BBB's bench day 5 × 10 offers it in `suppOptions`, added from the library if the pool doesn't have it. Test: test/bbb-wide-grip-db.test.ts.

## 0.924.1

- Late until it comes back up. `loadDayPlanProgress` adds `openKeys` (`workoutKey`). `loadOverdueWorkoutDays` drops a day once every open key is planned on a later day through today, or a PersonProgram started or began a block after it (`nowMissed`). The overdue window still caps it. Tests: test/late-until-back-db.test.ts; test/late-day-rule-db.test.ts moves its next cardio to Thursday.

## 0.924.0

- One late-day rule. `loadOverdueWorkoutDays` lists a day until `loadDayPlanProgress` says it's done (lifts, warm-up, cardio), closed by a rest day or a bare "I worked out" — the same rule as `settleWorkoutTask`. Its workouts are every lifting entry with extras. Home's EXERCISE bar, `workoutOverdue`, dashboard and person-page rows (`personRows(..., lateWorkoutDays)`) and the household board read late workouts from that list, not the task's status.
- One cardio covers every workout trained that day (`lib/workouts/cardio-cover.ts`, `cardioCover`): used by `loadDayPlanProgress`, `simplePlansFor` (`coveredBy`) and `loadDayLogState` (`cardioCoveredBy`). `settleWorkoutTask` also settles the days linked by late logging. `resettleLateDaysOnce` closes, once, window days already finished under the rule (never reopens one).
- `simplePlansFor` reads the day's plans with `dayPlanWhereFor` (swapped weekday, alternating half) like the day's progress, instead of the raw weekday.
- Late cards count cardio (`cardFor`). `doneLateCards` and `loggedLateOn` keep a late workout on the day it was done ("logged late", Logged) and say on its own day when it was done. Web: the late cards, the day header, and the cardio card's "Covered by". Back from a late workout returns to the day it was opened from. API: `cardio`, `coveredBy`, `lateDone` on any date, `loggedLateOn`, `liftMore` on overdue days.
- Tests: test/late-day-rule-db.test.ts.

## 0.923.0

- Lift more on a late workout. `liftMoreFor` offers it on a past day when that day was logged late today (`loggedLateToday`: a session with `completedOn` today), as well as on today. The web's late workout is that day's page, so the card shows there and adds to that day. `GET /api/v1/workouts` adds `lateDone` (`finishedLateToday`): late workouts finished today, with their extras, warm-ups and `liftMore`, so the app's late page stays open after the last lift. Test: test/late-lift-more-db.test.ts.

## 0.922.0

- Not playing before a game, on any sport event. `playsIn` treats a `SportSkip` as not playing for events off a sport feed too, so `sportOn` and `sportDaysBetween` drop a game the person isn't playing. `setPlaying` takes any sport event (play days only for a feed's own games), and the calendar's `play` list is on every sport event with people. Web: the Workouts card and the sport page offer Not playing before the game and Playing to undo; after it, "Did you play?" / "Yes, I played"; "I'm playing" is now "Playing"; the home ask and the workout tile say play. Test: test/sport-not-playing-db.test.ts.

## 0.921.1

- Late workout cards (`lateWorkoutCards`, the week strip's `late`) count the day's Warm-up, Mobility and Stretching in `done`/`total`, done or skipped, as a normal day's progress does. Whether a day is late still depends only on its lifts (`loadOverdueWorkoutDays`). Test: test/late-warmup-db.test.ts.

## 0.921.0

- `GET /api/v1/workouts`: each `overdue` day carries `warmups` — that day's Warm-up, Mobility and Stretching plans (`simplePlansFor` without cardio), with done/skipped for that day — so the app shows a late workout's warm-up when it's opened today (app 0.676.0). The web already opens a late workout as its own day, warm-up included. Test: test/late-warmup-db.test.ts.

## 0.920.0

- Sport feed play days. `ExternalCalendar.playDays` ({ userId: weekdays }) and `SportPlaying` (migration 223); lib/sport/playing.ts (`loadPlayRules`, `playsIn`, `setPlaying`, `setPlayDays`): a single-game "I'm playing" (SportPlaying) or "Not playing" (SportSkip, also the prompt's "No") wins, else the person's days, else every game. Applied to `pendingSportPrompts`, `sportOn`, `sportDaysBetween` (build plan, swaps, suggestions) and `sportsForDay`, for a feed's own games only (not sport-type events or games the person was added to by name). Calendar: `play` on feed games, DECLINED mark and `didNotAttend` when not playing, drawn faded (week grid and month chips). Admin → Calendar: per-person day buttons on a sport feed. Event detail: a row per person with I'm playing / Not playing. `POST /api/v1/sport/playing`. Test: test/sport-play-days-db.test.ts.

## 0.919.1

- `checkBody`: a missing `replace` is 12. The app's JSON leaves default values out and its `CheckSpecDto.replace` defaulted to 12, so a 12-month check arrived without it, wasn't read as a check, and add/edit saved a plain task due today. Test: test/check-body.test.ts.

## 0.919.0

- Check-and-replace reminders: `CheckTask.dueMinute` and `reminders` (migration 222), cleaned by `resolveReminders` and copied onto each open task, so the phone's reminder feed (`notifications/upcoming`) picks every check up. Add task shows "Reminders for each check" with Check & replace on. `checkBody` reads them from `check` or the request; an update without them keeps them.

## 0.918.0

- Check-and-replace tasks. `CheckTask` (migration 221: `checkMonths`, `replaceMonths`, `lastReplacedOn`, `step`, `history`) with one open Task at a time, `generatedFrom` "check:<id>" (lib/tasks/check-tasks.ts). Completing it on any path (`toggleTask`, `claimAndCompleteTask`, `apiSetTaskComplete`) calls `afterCheckTask`: still good opens the next check, the last check is a replacement; un-completing puts back the latest answer from `history`. `markReplaced` / `replacedTask` / `POST tasks/:id/replaced` start over from today. Create from the web's Add task (`addTaskFull`), the device `tasks/add`, edit in place through `edit-core` (`updateCheckTask`), delete as a whole. Rows say "Check 1 of 3 · replaced Jun 3" (`checkInfo`) on the person's Tasks page (with a Replaced button), the home card, /tasks and the device APIs. Tests: test/check-task-db.test.ts.

## 0.917.0

- 0.913.0's adult days taken back out: no `ADULT_GROWTH`, `EGG_GROWTH` or `ADULT_HOLD_FROM`; the egg is at adult (12) for every companion, the row of squares runs to adult, and the hatch message, scoring guide and SCORING.md read as before. The scoring snapshot keeps rounding growth down like the card.

## 0.916.0

- Birthday greeting: `greetingForPerson` (holidays.ts) gives `birthdayGreeting` (holiday-greeting.ts) on the person's birthday (`isBirthdayOn`; Feb 29 on Feb 28 in other years), with the day's holiday greeting after it, name left out. The person page and `GET /api/v1/dashboard` use it, so the app shows it with no change. Tests: test/birthday-greeting.test.ts.

## 0.915.1

- Plan rows "made by the end of the day" compared `createdAt` with midnight UTC (a DATE column's value, or `T00:00:00Z` + 1 day), which is 6 pm the day before in Central time. A plan or program changed in the evening read as made the next day: the day log, warm-up, cardio, Concept2, conditioning, WOD and suggestions saw no plan for today, and the task generator (`trainsSince`, the UTC date of `createdAt`) removed today's Workout task. Now `dayEndsAt` (dates.ts, the household's next midnight) and `todayISO(createdAt)`. Saved plans' `savedOn` too. Tests: test/day-ends-at.test.ts, test/evening-plan-change-db.test.ts.

## 0.915.0

- BBB 5 × 10 with another lift (a variation). Scheme `SUPP` ("supp:5x10@50", `supplementalScheme`), `targetsFor` gives its sets from its own training max (none in a light, test or 7th week) and `noSupplemental` drops the main lift's own 5 × 10. `PersonProgram.supplemental` (migration 220) holds `{ <lift>: { of, tm } }`; `startProgram` plans it after the main lift with `programRole` "<role>:supp" from `picks["<day>:<role>:supp"]`, its max from `maxes` (else what it had, else 85%). It moves with its main lift in `nextBlock` and a next cycle; `setTrainingMax` sets it. Preview, `currentSetup`, versions and program info carry it. Setup: a "5 × 10" picker under each BBB main lift and its row on Maxes; the program card lists it. Tests: test/bbb-supplemental.test.ts, test/bbb-supplemental-db.test.ts.

## 0.914.0

- Plan builder: with no end date, Ends reads "No end set · <program> 7th week ends <date>" (or "cycle ends"), from `loadProgramsFor`. Display only.

## 0.913.0

- Adult days before the egg: `ADULT_GROWTH` (3) and `EGG_GROWTH` (15) in companions.ts. `companionPhase` takes `eggAt`; past adult and short of it, the phase stays `growing` (adult sprite, bar still filling) with no egg. progression passes `eggAt`, and `phaseGoal` is it. Companions acquired before `ADULT_HOLD_FROM` (2026-12-28) keep the egg at 12. `growthRow` sizes the row and its gaps to the goal (gaps at 8 and 16 of 20). Hatch message, scoring guide, SCORING.md updated. No app change needed: the app draws the server's cells and label.
- Scoring snapshot: growth and `phaseProgress` round down (`fmtGrowth`), as the card does; adds `eggGrowth`.

## 0.912.0

- Drop-downs: one picker everywhere. `components/select.tsx` is a drop-in for `<select>` (same props, `<option>`/`<optgroup>` children, `e.target.value`, a hidden input with `name`) that opens `PickerList` (`components/picker-list.tsx`), a small Modal of radio rows. `OptionPicker` and `SelectField` use the same list. All 92 `<select>`s switched.
- 5/3/1's 7 weeks: `weekLabel` counts across both cycles and the 7th week ("Week 5 of 7"); the program info has `spanEndsOn`, the 7th week's last day, shown on the program card as "7th week ends".

## 0.911.0

- `startProgram`: a new program (not the running one's next cycle) creates fresh Cardio and Conditioning rows on the days picked instead of reusing the old plan's rows on those days. Setup (web and app) starts a new program's cardio and conditioning days from the program's suggestion, not `currentExtras`.
- `components/option-picker.tsx`: `OptionPicker`, a button plus a `Modal small` radio list, the web's version of the app's option picker; Build my plan's program choice uses it.
- `Modal` and `Popup` set `text-left`, so an overlay opened inside centred content doesn't inherit it.
- Your plan's program card: "Week 1 of 3 · cycle ends Jan 17" from `endsOn`.

## 0.910.1

- Plan parts: the Cardio part takes ROWING, RUNNING and RUCKING rows (not a program's), not only CARDIO; they used to fall into "Your own workouts", where they couldn't be changed as cardio.

## 0.910.0

- Sunday-first weeks across Workouts. Lists: setup (`WEEK_ORDER`, was `MONDAY_FIRST`), the review week, the block builder, Build my plan (`buildPlan` week, popup), start weights (`previewProgramStart`), `dayList`, plan files, shared-plan text, the AI pack. Week starts: `training-heat` `weekStart`, `lift-stats` `mondayOf` (now the Sunday), core progress and endurance charts' weekly buckets.
- Day swaps key on the Sunday (`weekOf`); swaps stored Monday-keyed before still apply to their Monday–Sunday week. Suggestions and swap options run to Saturday.
- Left Monday-based: goalie splits' internal week (`splitsWithHockey`) and school term compiles (Mon–Fri school weeks), neither a list of days.

## 0.909.1

- Setup's "Match the day instead" lists every day that gets a warm-up: the program's days and other days holding core, arms, holds, strength or as it is (the same rule as the server's `warmOther`).

## 0.909.0

- Start input `warmupMatchDays` (weekdays): those days' warm-up is `"match"`, the rest the chosen routine. `currentExtras` returns them for setup to start from.
- Program choices carry `liftGroups` (the extra-lift groups any of its slots trains); setup shows a Lift more step with those groups' lists, saved as each is edited.
- Extra lifts: a group's list is edited on its own page (`Modal` with a pinned Save), not inside the card.

## 0.908.0

- A program's main slots default to the movement the person's running (else latest) program uses for a main slot, when it fits the slot (`myMains` in `loadProgramChoices`), so a training max carries by exercise.
- `previewProgramStart` returns days Monday first.
- Migration 219 merges the shared "Overhead press" and "Shoulder press" into the one with more logged sets: sets, plan entries, HIIT movements and every stored id in JSON (program picks, training maxes, start weights, raises, next/previous plans, program versions, lift lists, core rotations, warm-up steps, shared plans, HITT logs) and day extras; library tags move across so the library doesn't add it back; the other is switched off.
- Setup warm-up accepts `warmupRoutine: "match"`.
- `groupMoves` / `groupOfMove` (`lib/workouts/group-moves.ts`): new-workout movements and Compare's list are grouped by muscle group; `GET /workouts/builder` movements carry `muscleGroup`.

## 0.907.0

- `Modal` moved to `components/modal.tsx` (re-exported from `plan-file-panel.tsx`) and gained `footer` (pinned) and `layer` (z-index). About 30 hand-built overlays now use it: full pages (game card, Add transaction in Money and admin Money, admin addresses, Bible chapters, Move chore, Pick workouts, Add/Edit event and the class form, Add to day, Weight calculator, Places fix and place detail, Filter, Place type, Tasks, Add assignment) and small pop-ups (shared chores, Plan it, grocery store and shopper, Remove stop, admin toggle, family colour, action item, admin PIN, photo position, Start over, Something hurt, Catch up, Sign out). Pull-up sheets on phones are gone.

## 0.906.0

- Style audit against "Full page vs small pop-up". `Popup` gained `page` (a full page: top bar with Back, the content on one white card, the footer pinned on the page background); Build my plan, Goalie splits and its Where it fits, a plan part's setup and Where it fits, and the task form (both steps) use it. Timer settings, a pull-up sheet on phones, is a full page above the timer. Not done lately, Done once and the day log (Characters, Summary) are full pages; Swap today with is `Modal small`.

## 0.905.1

- A new program's training maxes carried from a running program whose cycle ended (What's next not chosen) get that cycle's suggested raise, hold or drop (`endOfCycleRaises`); the start preview says so ("Carried from 5/3/1: 170 +5 for the next cycle"). A planned switch applies it at start to maxes still equal to the old program's.
- What's next: "New plan · starts over" reads "Switch program".

## 0.905.0

- Other days take several adds. `other` values in the setup payload join items with `;` (`core@a,b|test;iso@c`), up to four, one per kind; Rest, Skip and As it is stay single. Each item makes its own plan row.
- Mobility rotation. Mobility with more than one routine stores `PlannedWorkout.routineRotation` `{ids, at, since}` (migration 218). The day's `warmup` routine moves to the next one the day after a finished Mobility session on its weekday, in the same pass as core rotations. Stretching stays a single routine.

## 0.904.5

- The Chores tile turns green when you finish a chore on a day with none assigned to you, such as grabbing and doing an up-for-grabs one. Before, a free day stayed plain whatever you did.

## 0.904.4

- Game time: an Ally session cut to its screen time no longer shows made-up times. It shows when the game was open ("12:00 – 8:22 am") and the time counted ("open, 2h 53m counted"), striped on the day's bar. Needs game collector 5.9.1; run its --backfill to fix earlier days.

## 0.904.3

- EZ bar and barbell lifts get the plates button on every set, also a movement you added yourself with no equipment set ("ez bar skull crusher"): Kairos goes by the library movement of the same name, then the name. The calculator opens on the EZ bar for an EZ bar lift.

## 0.904.2

- Carry and hold ladder is three even rounds: the farmer carry has 3 sets, like the wall sit and dead hang it goes round with. Every workout done in pairs or rounds now has matching sets, and a test keeps it that way.

## 0.904.1

- Arms · Preacher and dips is four rounds of both: the preacher curl has 4 sets, like the dips it alternates with. It takes effect the next time the workout comes round.
- Ice time: a section's session count no longer breaks across lines; a long name wraps instead.

## 0.904.0

- Game time goes back in time: open a person and step to last week or any week before with the arrows, a swipe on the chart, or the arrow keys. The week shows its total, the daily average, the change from the week before, each day and the top games.
- Tap a day to see when they played: a 24-hour bar and each session with its start and end time, game and device. An Ally session shortened to its screen time says so. Needs game collector 5.9.0; earlier days show their games without times.

## 0.903.0

- Arnold split: the six-day split from Arnold's Encyclopedia of Modern Bodybuilding. Chest and back, shoulders and arms, legs, then again, Sunday off. Mostly 5 × 8–12, deadlifts, stiff-legged deadlifts and good mornings at 10, 6, 4, abs every day.
- PHAT: Layne Norton's five days. Upper and lower power days (3 × 3–5), then back and shoulders, legs, and chest and arms for volume, each starting with 6 fast sets of 3 at 65% of the power day's weight. Machines and cables have home-gym stand-ins: front squats, sissy squats, TRX hamstring curls, TRX rows, band pulldowns and pushdowns, incline dumbbell flys.
- In both, every lift moves up on its own: the reps climb to the top of the range, then the weight goes up a step.
- Lift more: once a day's lifting is done, a card offers three more lifts for that muscle group. Untick any you don't want and Add puts them on the day; Back, Arms and the others are a tap away, and Not today puts it away.
- Your plan has Extra lifts, the list Lift more offers for each muscle group. It starts with defaults from your library and stays the same when you change programs.

## 0.902.1

- Action items' Plan, on Plan what's next, opens the planner instead of just the Workouts page.

## 0.902.0

- USMC HITT: the Marine Corps' 25-week program from its CFT prep guide, every one of its 125 session cards as printed. Warrior Monday, Athlete Tuesday, Reload Wednesday, Combat Thursday, Company Friday, Reload Saturday, card N in week N.
- Each session opens to its card: movement prep and drills to tick off, primary lifts to log set by set, circuits with a Start timer (work, move, rounds), then flexibility or mobility. Finish logs it, with the lifts in their history.
- Gear you don't have gets a stand-in (a 30 lb dumbbell for the ammo can, slam-ball work for battle ropes, sandbag for sled and tire) and drills say what to use for cones, ladder and hurdles. Setup lists what's missing; add it under Equipment and the card's own exercise comes back.
- Company HITT, written for a unit, runs alone: each station's two exercises back to back, 30 seconds each, 15 to move, and the squad run with the same distance, runs and rest.

## 0.901.0

- Push/pull/legs (Metallicadpa's six days): pull, push, legs twice, Sunday off. Deadlift and barbell row take turns on the pull days, bench and overhead press on the push days, the last set of each as many reps as you can; 5 lb more each session you get every rep (10 lb on the deadlift), and the accessories go up a rep at a time.
- Simple & Sinister: five days of 100 one-arm swings, 10 every 30 seconds switching hands, a minute's rest, then 10 get-ups, one a minute. Start runs it on the clock and ticks each set as it's done; the bell moves up to the next one you own after a session that felt easy.
- Armstrong pull-ups: max sets Monday, a pyramid Tuesday, nine training sets with three grips Wednesday, as many training sets as you can Thursday and the hardest day again Friday, with three max sets of push-ups every day. The training number is about a third of your best set.
- New library movements: one-arm kettlebell swing, wide-grip pull-up and dumbbell calf raise.

## 0.900.0

- Tactical Barbell Operator's easy day: setup suggests Tuesday for hard conditioning and Thursday for steady cardio. The Cardio day names its session for the program's week: easy 30 minutes in the block's first two weeks, 35 in the next two, 40 in the last two, rowing and running taking turns week by week when you have a rower.

## 0.899.0

- Tactical Barbell Operator: squat, bench and weighted pull-up three days a week, deadlift in place of the pull-up on day 3, in 6-week blocks of 3 sets from 70% to 95% of the training max, then +5 lb upper and +10 lb lower. Setup suggests Tuesday and Thursday for conditioning.
- Conditioning rotates: an empty Conditioning day suggests the workout done longest ago that your gear allows, 30 minutes or less and not the same kind as last time, with a Start button. Another, Generator and Create new are still there.

## 0.898.0

- Two novice programs: StrongLifts 5×5 and Starting Strength. Workout A and B alternate three days a week (A-B-A, then B-A-B), the squat every session. Each lift goes up 5 lb a session when you get every rep (10 lb on the deadlift), and a lift that misses reps 3 sessions in a row drops 10%.
- Boring But Big now runs like 5/3/1: 3-week cycles, and every other cycle ends with a 7th week, a deload or a training-max test, picked that week.

## 0.897.1

- Holiday greetings are text only: no icons and no image uploads, just "Merry Christmas, Alex!" and the like on the day.

## 0.897.0

- On a holiday turned on in Admin → Calendar, the home greeting is the day's own ("Merry Christmas, Alex!", "Happy Thanksgiving, Alex!") with a drawn icon in the holiday color, in place of Morning, Afternoon or Evening. Memorial Day and Patriot Day get remembrance lines. Admin → Calendar → Holidays shows each greeting and lets you upload your own image in place of the drawn icon.

## 0.896.0

- The Family page's Phones & app versions says which app version this server needs (0.647.0 or newer), notes that location and SOS work on any version, and marks a phone that's too old with Update needed.

## 0.895.0

- Lifts done together get one card on the day's list, named for them ("push-ups + pull-ups"), with a line per lift for its sets and one Logged when both are done. A card of more than three uses the group's name. The density pair's screen is named for its two lifts too.

## 0.894.0

- Program lifts that go together open together, in the order you do them. 5/3/1's two assistance lifts alternate a set of each (dips and chins, good mornings and leg raises, dumbbell bench and rows, leg press and leg curls), and 5/3/1 for Beginners' push, pull and single-leg or core work goes round by round. Odd squad's density pair alternates sets of 5, and its Start counts down the minutes: each Round done logs and ticks 5 of each. On the day's list, these lifts say what they go with.

## 0.893.0

- Arms pairs and circuits are laid out in the order you do them. Arms days (all but Heavy barbell) alternate a set of each pair: curl, skull crusher, curl, skull crusher. The High-rep dumbbell circuit, Bodyweight 100s, Carry and hold ladder, Sit-up and crunch circuit and Carry medley go round by round. The next set is highlighted. Timers now log and tick the sets they time (holds, McGill, the each-side timer) instead of only filling them in.

## 0.892.1

- Swap day lists each day by what's in it ("Arms", "Chest & legs") instead of "Strength". The Log workout card and a late day's card name a day the same way.

## 0.892.0

- Location sharing, SOS and the Family map alarm now work from any version of the app. An out-of-date app is still asked to update for everything else, but it keeps reporting where the phone is and can always send an SOS.

## 0.891.0

- "Arm lift-off hold" is now the Gerber lift-off hold, with a clearer how-to (back of the hand on the lower back, push it an inch or two off and hold; works the front of the rotator cuff). It's the same movement, history and all. A timed hold done a side at a time ends with one Done button on the last side, in place of Done and Finish.

## 0.890.0

- McGill Big 3 runs one exercise at a time: curl-up 6, 4, 2, then side plank, then bird dog. Curl-ups switch the bent knee every hold, side planks do the whole set on one side then the other, and bird dogs switch sides every hold. Start begins at your first open set (a ticked set is skipped and kept), the timer face says less (Hold, Reset, Switch sides, Rest; "Right knee bent · 2 of 4"), and McGill sets have no remove or Add set.

## 0.889.0

- Workout days shows only the lift groups again: Arms, Back, Chest, Core, Deadlift, Full body, Legs, Shoulders. Lower back counts as Back. Weighted holds, slams and club swings no longer get a color each; on the progress page they're together under Other training, after the lift groups. A Russian twist saved without a group charts under Core, as the library files it.

## 0.888.0

- McGill Big 3, done McGill's way: every rep is a 10-second hold, in a 6-4-2 pyramid done round by round (all three movements at 6, then at 4, then at 2). The side plank and bird dog are each side, and the curl-up switches the bent leg halfway. Start runs it for you: each hold counted down, a short reset between holds, a rest between rounds, and the holds done fill the sets. After an Easy day with every rung done, it adds a rep to each rung (7-5-3, then 8-6-4, up to 10-8-6); the holds stay at 10 seconds.

## 0.887.0

- Choose a plan: a library of 7 ready-made Bible reading plans (Chronological, Order of Writing, Straight Through, Daily Genre, Four Tracks, Whole Bible in 5½ Months, Monthly New Testament). Pick one for yourself or the family, a start date and reading days; dropping a day asks whether to extend the schedule or stay within it. It starts as a normal plan (a family one as a draft to publish). On your Bible page, and Admin → Bible → New plan.

## 0.886.2

- Import history: each import has "Counts toward current progress" (on by default for the family). With it on, the history leads into the progress bars, so clearing the old checkmarks and importing the dated history keeps the family where it was. With it off, it counts toward times read and milestones only.

## 0.886.1

- Import history: the file picker is a proper Choose file button, with the file's name beside it.

## 0.886.0

- Bible reading history: Admin → Bible → Import history brings in reading from before Kairos for the family or one person, from a simple file (one line per day). A preview shows what it adds and anything already in Kairos for those dates; each import can be removed. History counts toward times read, milestones and finished plans, and never changes a plan's progress.
- Each person's Bible progress now shows lifetime totals: times through the whole Bible, each testament and each book, plus books and chapters read. It counts the family's reading as well as their own; their progress bars still follow their own plan.
- Log a reading: on your Bible progress, log a passage read outside any plan, on any day. It counts toward times read and never changes your plan.

## 0.885.1

- 5/3/1's 7th-week training max test: only the four main lifts test. Assistance lifts are a light day (one set fewer at 80% of last time) instead of being worked up to a heavy 3.

## 0.885.0

- Family map: a visit's place is worked out when it's shown, so confirming, moving or resizing a place updates every past visit at once. Days that need it are saved again in the background.
- School plans: a lesson counts as done when its task is done, so reopening a task reopens the lesson everywhere.
- Two programs at once: each day uses the program that put work on it (its light or test week too), the Programs page shows the first program's card with the others beside it, and a training max change goes to the program with that lift.
- Behind the scenes: workout day notes and shared date, time and image helpers each live in one place.

## 0.884.0

- Family map: drives are drawn on roads piece by piece. Stretches with frequent reports are snapped to the road, quiet gaps are routed, and a piece that doesn't fit is drawn as recorded without turning the rest of the drive into straight lines. Every drive is redrawn once.
- Workout suggestions are down to the ones used: a sore spot, a game day and a sore movement's swap.
- The app must be 0.647.0 or newer; an older one is told to update (Settings → Software update).
- About shows the latest releases; every release is in CHANGELOG.md.

## 0.883.0

- Swap day: on today's workout, trade today with a later day this week that isn't logged yet (each shows its workout; a game day is marked). This week only, with Undo. Works on a rest day too, and the "Swapped with … · Undo" line now shows there as well.

## 0.882.0

- Log a workout: a missed workout is its own entry above today's, tinted red ("Mon Dec 21 · logging late"), with its progress and a Skip. It replaces the yellow banner; open it to log that day.
- Routines: a warm-up can be added to today as a second one (legs and arms, say), with its own card, as well as started right away.

## 0.881.0

- Admin → Health keeps its history through restarts: requests, phones, slow requests and refresh pushes for 7 days, with Last 24 hours and Last 7 days views.
- Connected services lists recent problems (last 90 days) with when each began and cleared.

## 0.880.1

- 5/3/1's TM test week: a test day with leg lifts the day of or before a game offers "Swap with …" again, so the heavy test moves to a day away from the game. Deload weeks still show no game card.

## 0.880.0

- Admin → Health has Connected services: the game collector, Home Assistant and its Xbox integration, Steam, and ice-time, each checked every 5 minutes.
- Admins get a notification when one needs fixing (for example, the Xbox integration needs you to sign in again), a reminder each day it lasts, and another when it's working. Held during quiet hours.

## 0.879.10

- Home page: a card with five areas keeps the usual layout, just a little tighter, so it fits without a scroll bar (replaces 0.879.9's one-line rows, whose bars came out too short).

## 0.879.9

- Home page: a card with five or more areas shows each on one line (name, bar, count), so it fits without a scroll bar and stays the same size as the others.

## 0.879.8

- A page left open across an update (the app's Family map, a wall tablet) reloads itself when it comes back on screen or within 15 minutes, never while you're typing, so fixes show without closing the app.

## 0.879.7

- Home page: each person's card counts workouts like their page and the app do, a game from the calendar included (it said 1/1 where the page said 1/2).

## 0.879.6

- Date pickers stay on screen: near a side of a phone, the calendar slides in instead of running off the edge.

## 0.879.5

- Family map: a drive from home starts when you left, not at the phone's last half-hourly check-in, so it no longer shows 41 minutes for a 22-minute drive.
- Drives stay on the roads near home: a stretch that didn't fit is asked again with closer waypoints instead of being drawn as straight lines through houses, and fuzzy fixes are left out of the question.
- A stop's spot is where the phone rested, not the drive in.

## 0.879.4

- Family map: arriving home is Home. A stop's zone is decided by the points sent while resting there, not by the drive-in points out on the street, which outnumbered them and left unnamed spots across the street.
- Days with unnamed spots are written again once, so those at home become Home.

## 0.879.3

- Family map: a stop inside a zone's circle is that zone, even when the phone didn't say so. Only stops within 50 m of the middle counted before, so a bigger Home still left unnamed spots across the street.
- A stop just past a confirmed place's edge counts as that place when nothing else covers it.
- Unnamed spots that a zone or a confirmed place now covers clear up by themselves within the hour.

## 0.879.2

- A person's day: the date fits between the arrows again, and the calendar opens upward when there's no room below.
- Date pickers everywhere open upward near the bottom of the screen.

## 0.879.1

- Family map: no date in the top corner.
- A person's day: tap the date between the arrows to pick a day from a calendar, or Today.

## 0.879.0

- Plan what's next: Change lifts, under Continue, picks next cycle's companion lifts and their sets, with the same choices as the setup. Main lifts, days and training maxes stay.
- The changes go into the plan when the cycle ends. The program card shows how many lifts change.

## 0.878.0

- Lighter database reads that stay fast as the years of history grow. Nothing on screen changes.
- Levels and character sheets are worked out again only when something they count changes, not on every page load.
- The Exercise page reads each person's logged sets once (it read them four or five times) and loads everyone at once.
- Whose turn, rep records, overdue workouts, recurring-task tidying, the zone list and backpacking trips read only what they need.
- Misses that can't come back are marked once a day, so the home page and the phones' dashboard skip them. They still count as missed.

## 0.877.2

- Notifications held for quiet hours still get their buzz if one background pass fails.
- One person's backpacking day or planned program that errors no longer stops everyone else's.
- Morning "your turn" chore notifications carry on with the rest of the family after a restart partway through.
- Lighter background work: a trip day's hike is worked out only when new points arrive, and visits look back two weeks (all history once a day).
- The workout day's Concept2 check and Family map's clock pause in a hidden tab.

## 0.877.1

- No more error page just after midnight when several screens load at once and a shared chore or a core workout day moves on.
- A saved address that won't look up is tried once an hour, not on every map refresh.
- The Calendar page opens straight away; outside calendars refresh in the background.
- The chores page no longer reloads over and over when a device's clock is a little ahead.

## 0.877.0

- Family map: someone who switches off Share my location shows greyed out at their last spot, with "Sharing off since …", instead of looking current. Anyone, not just kids.
- An SOS that starts on a weak signal alerts the family once, not once per retry.
- A day's visits are saved again when its points arrive late (a phone that was offline, or sends in batches), so the evening isn't missing.
- A phone that was off for days no longer starts its next day with a made-up stop since 12:00 AM or a drive from where it was.
- Very busy days (a drive followed live, an all-day hike) keep their end: older points are thinned instead of the newest being cut.

## 0.876.13

- Family map wakes the phones only while someone is looking: for 10 minutes after it's opened or touched (or while following someone). A map left open on a tablet no longer keeps everyone's GPS on all day.
- Recurring tasks stay on paused days (the dog's vitamin still needs doing); the pause sweep no longer removes them, which also ends a back-and-forth that pinged every phone.
- Notifications aren't lost on a dropped connection: the app confirms what it showed, and anything not confirmed comes again after 2 minutes. Held ones that came due while the server was down still go out.
- A push error only forgets a phone when Google says the phone's registration is gone; waiting refresh pings collapse into one for a sleeping phone; refresh pings are capped at 20 an hour.

## 0.876.12

- Every timer shows Get ready on its own screen before you start, like the warm-up timer; a hold done one side at a time also shows its time to switch sides.
- A hold's Timer button times one set (or one side pair) at a time; sets aren't run back to back.

## 0.876.11

- Russian twists take a weight, for a ball, plate or dumbbell held; leave it blank for bodyweight.

## 0.876.10

- Club mills, swipes, front raises and torch presses say “each side”. Shield casts and front swings keep the Clubs program's two-hand and one-hand weeks.

## 0.876.9

- Lunges, step-ups and dead bugs say “each side” too: their reps are per leg or side.

## 0.876.8

- Rotational slam, side bend, thoracic rotation and single-leg bridges and deadlifts say “each side” on their targets, like rotational throws and Pallof presses.

## 0.876.7

- A program's weeks hold through a pause: sick for a week, the week you missed is the week you come back to, and the cycle ends a week later. A pause of 4 days or more holds a week; a day or two off doesn't move it.
- A pause can start up to 30 days back, for when you were sick last week and didn't pause. Past pauses are listed so they can be removed.

## 0.876.6

- The weight calculator loads your plates the way people load a bar: the heaviest plates first, so a 45 put on for one set stays on for the next (165 is 45 + 10 + 5 a side, not 35 + 25).

## 0.876.5

- A drive still going at midnight is one drive: it stays on the day it started and ends where you arrived (“Arrived 12:01 AM”), and the next day starts there instead of in the road.
- The last two weeks of visits are written again with this, so spots it made mid-road go away on their own.

## 0.876.4

- New place type: Medium business, 300 ft (between Shop or restaurant and Grocery store).

## 0.876.3

- The app's Programs list loads much less: each movement is sent once instead of in every slot of every program.
- Every response says how long the server took, so the app's diagnostics can tell a slow server from a weak signal.

## 0.876.2

- A drive still going at midnight no longer leaves an unnamed spot in the road: the day's last seconds at driving speed aren't a stop.

## 0.876.1

- Game today says only what today has. Suggestion cards are white with a green edge and stripe, so they stand out from the page.

## 0.876.0

- Game day on a program's leg day: the choices are Swap with another day, Lighter extras (the program's lifts stay as written), or Keep as planned. Swap legs only shows on days without program lifts.
- “Not today” on the game card is now “Keep as planned”.
- Lighter days (Go light, Low energy, Sick, a tournament's lighter week) no longer teach programs: their sets don't count for 5/3/1 raises, ladders or a Max test, and the next day's weights come from your last full day. A + set done only on a lighter day shows “Done on a lighter day” and holds the max.

## 0.875.0

- Plan what's next: in a program's last week, its card and Action items offer “Plan what's next”. Continue, the Max test week, or another program set up now. A planned program starts by itself the day after the cycle ends; continuing still asks you to confirm the raises when it ends.
- If the 7th week is a TM test and you plan a Max test week, a note suggests a deload first, with one tap to switch it.
- A cycle that ends with nothing planned opens What's next when you open Workouts, so the next program is picked first.

## 0.874.4

- A game you said you didn't go to shows "You didn't go" with Change, instead of asking again. Its warm-up is hidden.

## 0.874.3

- Companions: browsers and the app now load the cleaned images instead of old cached copies, so the white outline is really gone. A few remaining light corner pixels were removed too.

## 0.874.2

- Companions: the rest of the light outline is gone in dark mode (0.874.1 only caught pure white; this also catches the grey blend).
- Profile photos look sharp on the website: small avatars now load a small, properly resized copy instead of the full photo.

## 0.874.1

- Companions no longer have a thin white outline in dark mode.

## 0.874.0

- Workouts tile: a skipped workout is grey and says Skipped instead of turning green. It still counts toward "1 of 2".
- Admin → Health: Copy summary copies the whole page as text in one tap.
- Calendar feeds only save events that changed, so a feed refresh no longer tells every phone to refresh when nothing is new.

## 0.873.0

- Admin → Health: requests by hour and by kind with their speed, the busiest phones, slow requests, and every refresh push to phones with what set it off. Warnings at the top when a phone or the pushes run away.
- The server log flags a phone making over 60 requests a minute ([busy]) and names what set off each refresh push ([sync]).

## 0.872.1

- Fixed the app slowness: opening Home told every phone to refresh, and each refresh told them again, so phones kept re-loading in bursts of 100+ requests. Phones are now only told when something really changed.

## 0.872.0

- The Reading tile stays while you have unfinished books, even with no reading goal: those books show how far through you are, with a grey bar.
- Slow or very large app requests are now written to the server log, to track down slowness.

## 0.871.0

- Family map: each face is centered on where the person is, so someone driving sits on the road at any zoom. The speed still shows below the face. Groups are centered on the middle of the group.

## 0.870.2

- Family map: fitting everyone leaves room for the faces, so someone near the top edge is no longer cut off.

## 0.870.1

- Family map fits everyone again when you come back to it after a minute or more. The app keeps the map loaded, so it was reopening wherever you'd left it. Following someone stays on them.

## 0.870.0

- Action items tile: the Shopping lists line gives totals that always fit (4 items · 3 stores), or names the store when there's one (Costco · 2 items).
- Action items page: tapping a store opens that store alone, with its list, a Shop button for it, and All stores to see every list. Adding an item there puts it on that store's list.
- When someone else is shopping, the page says so where Go shopping was (Sam is shopping Costco · 3 of 8); Go shopping stays below it while another store is free.

## 0.869.0

- Max test week is now its own one-week program: squat, bench, deadlift and press, one test a day, each followed by two lighter lifts. Set it up like any program: days (skip any test), lifts, off days, starting numbers.
- When the week ends, or every lift has its single, What's next shows your results: use each best (training max at 90%) or keep your training max, then pick your next program. It starts from those numbers.
- The add-on test week from 0.868 is gone; What's next at the end of a program offers the Max test week instead.

## 0.868.0

- Max test week: at the end of a cycle, What's next can offer a max test week before the next cycle. Each main lift works up to a heavy single (warm-ups, then three singles); the other lifts stay, a little shorter.
- Squat and bench test days ask for pins or a spotter first, and say how much to drop after a miss.
- After the test, choose for each lift: use your best (training max at 90%) or keep your training max.
- Coming back to a program after a different one picks fresh companion lifts instead of last time's.

## 0.867.0

- Equipment rebuilt: bars with their weights; plates by kind (bumper, steel, change, fractional) in pairs; dumbbells and kettlebells as weights with how many of each; wall balls, rubber bouncing balls and slam balls apart; gear as on/off switches.
- The calculator offers your bars and only loads plates you own (never fractional ones), and barbell targets never ask for more than your plates make.
- Bell lifts use a weight only when you have enough of it (two for one in each hand), and when a bell lift felt Hard, the app offers the next lighter one you own.

## 0.866.1

- Removed the training-max check after week 1: in 5/3/1 the training max only goes up between cycles.

## 0.866.0

- Starting a new program shows a Weights step: every lift's week-1 sets and weights, where each number comes from, and how it moves on. Any number can be changed.
- Training maxes carry over between 5/3/1-style programs; otherwise they're 90% of your best estimate from the last 8 weeks (not the heaviest weight ever).
- Rep-scheme lifts start at the weight for their lowest reps with 2 reps left in the tank; lifts you keep doing the same way carry on from last time; new movements find their weight in week 1.
- Finishers on lift days carry over to the new program's days.

## 0.865.0

- Zones: the map and address search work again when Family map is opened from the Admin page.
- Zones have 16 colors to pick from, and the label says Color.

## 0.864.2

- What each logged set saves is now checked by tests, so a field you type in can't be dropped on save again.

## 0.864.1

- Weighted holds now save their weight. It was being dropped on save, so farmer and kettlebell holds never kept it.

## 0.864.0

- Weighted holds: "Last time" shows the weight with the time, and the app fills in your newest weight for it.

## 0.863.1

- "Last time" on a regular day skips tests: the Isometric holds' and plank's monthly max hold, and a program's test week, no longer show as last time (or set the targets). The test card still compares with the last test.

## 0.863.0

- Action items → Shopping: each store row taps through to its list (chevron on the right) instead of a List button.

## 0.862.0

- A movement's "Last time" shows how that day felt: "Last: Dec 1 · Solid".

## 0.861.0

- Riding together: people in the same car show as one marker on Family map, at the same spot and speed, with "With Sam" on their cards. They split again once one stops or they part ways.
- History drives say who rode along, and a finished drive is told once for everyone in the car ("Alex and Sam").
- A child's speed alert is held while they're riding with a parent.

## 0.860.1

- The "% over your recent top" note shows once, on the first set over it, and goes away when that set is ticked.

## 0.860.0

- Companion hatches are more of a mix: commons are less likely, each rarity's chance shrinks as you collect more of it (so commons don't run out first), and a rarer one is guaranteed after 3 commons in a row (was 4). Legendaries stay the rarest.

## 0.859.1

- Fix: opening a movement (back squats, lunges…) on a person's Workouts page crashed the page.
- In a program, a set's "Last time" is the last time you did that same week of the program (5/3/1 week 2 shows the last week 2), not simply last week. Targets still come from the newest session.

## 0.859.0

- Notifications: "Finished drives" (everyone, or picked people): the person's name and picture, "Completed a 5.2 mile drive · Top speed 48 mph". Arrive/leave notifications carry the person's picture too (app 0.631).

## 0.858.1

- Action items tile on the web: two lines per item like the Tasks tile (the name, then when or what's wanted), two items then "+N more", as in the app.

## 0.858.0

- Action items tile: a Shopping lists row with every store that has something on its list, fullest first: Costco (8) · H-E-B (3). It sits under what needs you, and a parent's tile always keeps it in view.

## 0.857.1

- Home tiles keep the light border in their own color, and the face gets a hue again when done (light green), overdue (light red) or paused (light grey).

## 0.857.0

- Home tiles are white with a light border in each area's color, whatever their state (done is the green check, overdue the red count). Action items is royal blue.

## 0.856.0

- Cardio: the best split says it counts rows of 1,000 m or more, and shorter rows are hollow dots. Rows get Best by distance (set pieces like 500 m, 2,000 m) and Best by time (timed pieces like 10 min).
- Action items: no explanatory text on the rows; a calendar button to change the family goal's day; every store's list size when no one is shopping it, with a List link.
- Family goal: parents can fix a reward's name with the pencil, before or after it's picked (its calendar event follows).

## 0.855.0

- Action items page in the same check-off style as Bible, Chores and Tasks: tap a question's check for Yes (a sport then asks how hard right under it; a class asks about work), or the red pill for No. The family goal checks off once its day is over; Not yet picks a new day.
- Questions about a subscribed calendar's events use the name you gave the calendar, not the feed's title.

## 0.854.0

- Action items has its own page, like the other tiles: a card per kind. Family goal: pick a tie, Plan it, or once its day is over We did it or Not yet (pick a new day). Questions: Answer. Shopping is always there with Go shopping. Money: Review. School: Open.
- The Action items tile is always on a person's page, last in the grid, and opens the page.

## 0.853.0

- Action items: the family reward's row is now named Family goal, with what's wanted under it (Pick the winner, Earned: plan it), its planned day, then Did you do it? once that day is over.

## 0.852.0

- Family reward events show a gold trophy on the calendar, Home and the event details.
- Summary: a gold count of family rewards done on the Family goal card (counted after We did it, or once the planned day is over).
- Home schedule: an event for the whole family says Everyone instead of listing each name.

## 0.851.0

- Family reward: picking between tied ideas, planning the day and We did it are now in the parents' Action items. The family goal card on Home just shows where things stand (voting, working, Earned, Planned · Tue, Dec 8) for everyone.
- Rebuild with Build my plan, on Your plan: goals, your week, what goes in and where it fits, starting from the plan you have (its days, program and parts). Keeping the same program leaves it running as it is; picking another runs its setup. Your plan as it was is saved under Saved plans first; warm-ups stay.

## 0.850.1

- A planned family reward now goes on the calendar as an ordinary event, not as Medical / Dental. Reward events already on the calendar are fixed automatically (unless you changed their type yourself).

## 0.850.0

- Bible tracker: reading a single book again (a Hebrews plan after the whole New Testament) starts that book over, not its section or testament. The General letters and the New Testament stay full while every book in them is.
- All books shows one testament at a time, with an Old Testament / New Testament switch and each one's percentage. It opens on the testament you're still reading.

## 0.849.0

- HIIT and CrossFit: every workout card and the workout picker show Your best (your best Rx result, or Scaled if you've only done it Scaled) next to Your last. On the web the household best is shown too when it's someone else's.

## 0.848.1

- Goalie splits: the short session is now Split holds (was Practice, which read like hockey practice), and the middle-only one Middle split holds.
- When hockey moves a long splits session, the Tasks page and the Home Workouts tile now name that day's session too ("Splits · Split holds · hockey today"), like the day page.

## 0.848.0

- Export for AI: Saved plans → Export for AI makes one text to paste into ChatGPT, Claude or Gemini: what you want, your week, rest and hockey days, your equipment, your recent lifts if you like, the movements Kairos knows, and the exact format to answer in. No names or contact details.
- Import from AI: paste the AI's whole answer. Before anything changes you see its notes, the plan, the parts it sets up (Core, cardio programs, stretching, Goalie splits), new movements, and anything to look at: a part on a rest day, leg work on a hockey day, equipment you don't have. Then Replace my plan or Add to my plan.
- Workouts files can now carry parts and notes; Kairos sets the parts up the way + Add a part does.

## 0.847.0

- Cardio programs: the Cardio part can follow Couch to 5K (the NHS plan: 9 weeks, 3 runs a week, up to a 30-minute run) or Aerobic base (8 weeks, 3 days of any cardio: easy days you can talk through and, from week 3, 4 × 4 minutes hard with 3 minutes easy). Pick it from Your plan → Parts → Cardio.
- Each cardio day you log moves you to the next session and a missed day repeats it. The day's card names the session ("C25K W3 · …"), and Your plan shows the week you're on.
- Build my plan: the Endurance goal now suggests Cardio with Aerobic base, 3 days a week.

## 0.846.0

- Build my plan: with no plan, pick up to 3 goals, the days you can train and the time you have. Kairos suggests a lifting program and the parts that go with it (Core, Arms, cardio, conditioning, stretching, Goalie splits for a goalie), each with the reason, lays out the week, and you change any count before you start. Hockey comes from your calendar, or pick your usual days.
- With a program in it, you pick the lifts and starting weights next; then the whole plan goes in. The No plan yet card and the Start a workout plan invite open it; Pick a program is still there.
- Changing to a new program keeps the rest of your plan: Core, cardio, stretching and other days you had stay as they were, instead of starting fresh. The setup's Other days step shows them and you can still change any.

## 0.845.0

- Your plan has a Parts card: what your plan is made of (your program, Core, Arms, Isometric, cardio, conditioning, stretching and your own workouts), each with its days.
- Change a part on its own: Change opens where it fits, and nothing else in your plan moves. + Add a part offers Core, Arms, Isometric, Cardio, Conditioning, General stretching and Goalie splits, and Kairos suggests the days with the reason (rest days kept, cardio and conditioning off leg days and the day before, arms on a day without pressing or pulling).

## 0.844.0

- General stretching: ten-minute routines that rotate through the body (shoulders and upper back, calves and quads, hamstrings, hips, hockey legs, full body, desk reset), each hold timed and logged. Set it up from Your plan → Stretching; Kairos suggests the days. On a Goalie splits day it leaves the hips alone.
- Goalie splits follows your calendar: a long session on a day with hockey becomes practice that day, and the long one moves to a free day that week. Its setup now looks at hockey coming up on your calendar, not the last 12 weeks, and leaves out games you made for someone else.
- With Goalie splits in your plan, the older Front splits and Middle splits stretching routines are no longer offered, so the same work isn't added twice.

## 0.843.0

- Goalie splits: a stretching program for middle and front splits, with the hip and strength work around them. Two long sessions a week and short practice on most other days, logged like your other workouts.
- Set it up from Your plan → Stretching: Kairos reads your week (lifting days, rest days, hockey) and proposes a role for each day with the reason. Change any day before you start. It stays when you change your lifting program.

## 0.842.1

- Workouts: a person's full-screen workouts page no longer shows a second scroll bar for the page behind it.

## 0.842.0

- Chores page: every row has the round check. Always-open chores show how many times you did them today inside the circle, in their badge's color.
- Your turn: a shared chore you did longest ago gets its own red card ("You last did it 83 days ago, longer than anyone else"); the rest stay in the amber Up for grabs card. The Chores tile shows the same red and amber boxes.

## 0.841.0

- Home tiles: the Tasks tile matches Workouts (small dots, two tasks, then "+N more"), so every tile in a row is the same height.
- Chores: an up-for-grabs chore sits in an amber box with a hand and "Up for grabs", so it's clearly not one of yours.
- Workouts paused: the tile stays, grey with a pause badge, saying until when and why ("Paused until Dec 12 · Sick", or "Family pause").

## 0.840.0

- Chores and Tasks pages now look and tick like Today's reading: big round checks (tap anywhere on the row), late items in a red "to catch up" box inside Today, and Always open, Up for grabs, Get ahead and Upcoming as their own cards. "All chores ›" and "All tasks ›" open the full lists.
- No trash cans on these pages; delete from Edit or the full lists.

## 0.839.1

- The Tasks tile opens the Tasks page, where tasks are checked off, like Chores and School; the tile itself only lists them. The Tasks page now shows Upcoming under Today.

## 0.839.0

- Task reminders: a task can have a due time and up to five reminders (1 hour before, 1 day before, and so on). With no time they go by day: "On the day at 8:00 AM", "1 day before at 7:00 PM". Old "Remind me at" times carry over as "On the day at".
- A repeating task's reminders can't reach back past the one before; ticking a task off early cancels what's left. The phone says "Due in 1 hour · 7:00 PM" or "Due tomorrow", and event reminders say when they start ("In 1 day · Sat 3:00 PM").
- Tasks tile: late tasks, today's, then what's coming up, with when each is due. Edit a task in full (time, repeat, reminders) from Admin → Tasks.

## 0.838.0

- Action items: questions after a class or a sport, money to approve, a new school term and a shopping run no longer stack on the home cards. A card shows how many ("3 action items"); the person's page lists them in an Action items tile.
- Tap a question for a pop-up, one at a time: Did you attend? (and any work assigned), Did you go? (then how hard). The app's home gets the same tile, including the class questions it didn't have.

## 0.837.0

- Rename a zone in Admin → Family map → Zones: change its name and Save. Past visits, History, place alerts and everyone's notification choices follow. Home keeps its name.

## 0.836.0

- Workout log, as the app: in a workout opened from Today's workouts, Back goes back to Today's workouts, the small link is gone, and the week strip and Another day are hidden.
- Due dates, as the app: tasks, reading goals and the Bible plan say Dec 30, 2026; school, chores, Bible days and the rotation say Dec 30 (some said 12/30).

## 0.835.1

- A fix that jumps away and straight back no longer makes a drive on the map or History, and a fast reading needs a fix at least 10 s away to vouch for it (the Dec 2 "100 mph" was a fuzzy fix 130 m off and a good one 3 s later).

## 0.835.0

- Speeds are checked against where the phone actually went: a bad GPS fix no longer sets off a speed alert or shows as a day's top speed (one read a parked phone as 100 mph). Past days' History uses the check too.
- Timers: tap anywhere on the timer to press its main button, and bigger buttons. Every timed hold runs set after set with the get-ready and the time to switch.

## 0.834.0

- A scheduled workout logged from its card no longer shows again under Additional (a scheduled Isometric did).
- Workout log: sets of a movement done a side at a time say Left or Right, as in the app.
- Windmills, Turkish get-ups, Pallof presses, rotational throws and concentration curls say "each side" on their target.

## 0.833.0

- On plank-test day the warm-up leaves out its planks: front, side and back. Moving drills like plank shoulder taps stay. Isometric's test day does the same for wall sits, dead hangs and push-up holds.

## 0.832.0

- Saving a zone fixes the past: stops where the zone is now count as the zone, and stops outside it no longer do. Past days' visits update over the next hour or so; visits you moved by hand stay.

## 0.831.0

- Confirming a place: a much bigger map that starts on satellite (Map to switch back), with + and - zoom buttons.
- New place type Shop in a shared building (50 ft), so two shops in one building can be separate places. Small places side by side need a closer call before asking Which one.

## 0.830.2

- School due dates in the app read Dec 30 (they said 12/30).

## 0.830.1

- App Tasks: a repeating task shows its next due date after "next due" (it was blank).

## 0.830.0

- Family goal: voting closes on the 20th (Scoring & rewards) and the most votes wins on its own; a tie asks a parent.
- At month end the winner is Earned or Missed. An earned reward stays under Still to do: Plan it (day, time, family calendar), then We did it.
- Past rewards: each month's winner, votes, runner-up and how it ended. Last month's winner is filled in from its votes.

## 0.829.2

- Home's Reading tile shows the % of the current goal read again (red "behind" only when a goal date was missed).

## 0.829.1

- Reading: a book's bar shows this goal's pages read (2 of 25 is 8%, not page 369 of 392), and home shows pages left. A goal whose date has passed says how far behind and asks for a new goal instead of a pages-a-day number.

## 0.829.0

- Bible: the home tile shows today's reading and how many days to catch up, and opens Today's reading — one card per plan, with missed days and Mark all read.

## 0.828.1

- A new month's plank or isometric test no longer lands on last month's finished rotation day and turns it overdue: it waits for this month's first Core or Isometric day.

## 0.828.0

- Family map takes locations only from the Kairos app: Home Assistant no longer sends them, and its token and entity settings are gone. Past locations stay.

## 0.827.2

- Cardio chart names every color in its bars, not just this week's.
- Repeating tasks show their next due date.

## 0.827.1

- Every saved place is for the whole family: places saved just for one person are now everyone's, copies of the same place merge, and naming a place no longer asks who it's for.

## 0.827.0

- Places saved twice are merged into one (the oldest, at its own size), so they no longer show twice or ask "Which one?".
- A stop just outside a confirmed place (within about 100 ft of its edge) that Google names as that same place goes to it without asking.

## 0.826.2

- Family map history no longer asks "Which one?" between two places with the same name, and confirming a place that's already saved reuses it instead of adding a twin.

## 0.826.1

- Family map refreshes faster: everyone's location is looked up at once instead of one person after another. In the app (0.602), Family map stays loaded between visits.

## 0.826.0

- Admin → Family map → People shows whether each person's location is coming in: the newest point from the Kairos app and from Home Assistant, a warning after an hour with nothing, and Share my location turned off.
- Each person's phones are listed with their app version, last check-in, and "no push" when live updates can't reach them.

## 0.825.1

- Family map loads faster: waking phones for live updates no longer reads every location point of the day on each refresh.

## 0.825.0

- SOS (app 0.601): hold SOS in the Family map title bar or the Quick Settings tile; the family is alerted with battery and floors, and the phone sends its exact location fast.
- Family map shows a red SOS card: Follow, Find (in the app), Sound alarm (siren, flashlight, screen flash, vibrate), More time, Found.

## 0.824.0

- Parents are told at once when a child turns off location sharing or Kairos loses location permission (app 0.600).
- A child's phone going quiet with a nearly flat battery says it may have died.
- Family map History: a removed stop can be put back for a week, then it's gone from the day.

## 0.823.1

- Family map in the app: the map and page stay put — a swipe at an edge or between cards no longer slides the page.

## 0.823.0

- Walks, runs, rucks, hikes and backpacking trips: climb and descent from the phone's barometer (app 0.598), checked against the map's terrain.
- Recent workouts: tap a tracked outing or trip day to see its elevation profile, high and low points, steepest stretch and climbing pace.

## 0.822.0

- Family map: Follow zooms in close enough to see the buildings around them.
- While following, the map refreshes every 10 sec and their marker and the map glide smoothly instead of hopping.

## 0.821.1

- Family map live: phones stay live only while the map is open (app 0.597), and anyone resting at Home or another quiet zone isn't woken at all.

## 0.821.0

- Family map: opening the map tells phones sharing from the Kairos app (0.596) to go live for 10 minutes, so it shows where everyone is now.

## 0.820.0

- Admin → Family map → Zones: “Track inside this zone” — on for a campus (walking paths around it), off to let phones rest their GPS there.
- For app 0.595: phones fetch the zones so they can rest at Home and wake when they leave.

## 0.819.1

- Admin → Family map → Zones: the map now loads, bigger, on the left with the settings beside it.

## 0.819.0

- Family map: phones can share their location from the Kairos app (app 0.594), no Home Assistant needed. Steps tell walking from driving.
- Admin → Family map → Zones: place each zone on the map, set its size and an optional Wi-Fi (on it counts as there).
- Admin → Family map → People: put someone on Family map without a Home Assistant entity; each person shows where their location comes from.

## 0.818.5

- Tests: placeholder coordinates only.

## 0.818.4

- Family map History: tap a stop to see where you moved while there (between buildings, round a park), when the phone reported it.

## 0.818.3

- Family map: in a zone other than Home, each person shows where they actually are, not all stacked at the zone's centre.

## 0.818.2

- Home: each book shows % of the way to its goal; once a goal date is missed, the pages left, in red. Pages a day is on the Reading page.

## 0.818.1

- Reading: red only when a goal's date has passed short of it; otherwise pages a day just says what's needed.
- Reading: the bar shows how close you are to the goal's page.

## 0.818.0

- Tracked walks: pressed Start late or Stop late? Kairos offers to add the minutes Home Assistant saw, or end the walk where you got back.
- Asked when you save the walk, and on the walk in the Family map; yes changes its time, distance and route.

## 0.817.1

- Home: the Reading tile keeps to pages a day; how far behind is on the Reading page, so tiles stay even.

## 0.817.0

- Reading: books with goals show pages a day to finish on time, catch-up included.
- Reading: red when behind steady reading for today, with how many pages ("68 pages behind the Nov 30 goal").
- Reading: the bar only grows as you read; a tick marks where on pace would be today.

## 0.816.0

- Add readings: whole books in one tap.
- Add readings: a pace — chapters a day (different on some days) or finish by a date, on days you pick.
- Add readings: even the days out by verses, so short chapters share a day.

## 0.815.5

- Recent workouts: a rotation day's second line is just the workout's name.

## 0.815.4

- Recent workouts: rotation days read "Arms rotation", with the workout done in the line under it.

## 0.815.3

- Workouts: a Core, Arms or Isometric day ahead shows the workout due then, not the one up now.
- Your plan: rotation days read "Arms rotation", with "Up now: Dumbbell pump · 2 of 7".

## 0.815.2

- Family map: a slow walk the phone says was moving no longer shows as a stop.

## 0.815.1

- Family map: no stops during a walk tracked from Workouts; a stop it overlapped is trimmed to the walk.
- Family map: each trip shows when it started and ended.

## 0.815.0

- Timer button: set up on the timer's own screen, types as tiles, Start runs it at once.
- Warm-up timer: Get ready can be set before Start.

## 0.814.1

- Home: the right column ends where the person cards do; the schedule scrolls inside it.

## 0.814.0

- Cardio page: activities as icon buttons, most recent first; past five, More opens a menu over the page.
- Activities not done in the chart's 12 weeks move under More, Older.

## 0.813.2

- Family map: a stop right at home counts as Home even when the phone didn't report the zone.

## 0.813.1

- Workout day: Family WOD is always a button; Log another drops Something else.

## 0.813.0

- One timer everywhere: Ring or Full color, a bar of rounds, now and next, and one settings sheet.
- Workout day: Train and Tools buttons, a Log another page, Routines and a free Timer.
- Tracked walks, runs and rucks show as Walk 2.1 mi on the home tile, the day and Recent.
- History map: out-and-back walks draw side by side; walks and runs get their own icons.
- All places: parents see who stopped at each unconfirmed spot.

## 0.812.2

- Family map in the app: the menu swipe works anywhere off a map, History included.

## 0.812.1

- Places: move the map to put the pin on the place; the zoom holds so sizes compare.
- Place type opens its own list. Home is now Home or small shop.
- A new spot starts as Shop or restaurant, and the circle is what gets saved.
- Unnamed spots pick up the name History already found.

## 0.812.0

- History: a Filter for who and when, with any dates; it applies to All places too.
- A place shows its map with the area that counts, and a Place type in feet.
- Unnamed spots show the street nearby and a Name this place button.
- Everyone confirms places they stopped at; Admin can let someone confirm all.

## 0.811.0

- Warm-ups: every step has an ⓘ with Watch how.
- Family map: the search page is called History.

## 0.810.0

- Workouts tile: a day that had two workouts keeps its list after one is done or skipped; the finished one is green, a practice you didn't go to is greyed out.

## 0.809.0

- Farmer hold is timed: no more yards on its target.
- Workouts tile: a started workout reads "In progress" under its name; a finished one turns green.

## 0.808.0

- A practice or game you said you didn't go to is no longer one of the day's workouts.
- The Workout chip at the top counts the same workouts as the tile (plan plus practices and games).

## 0.807.0

- Family goal votes: a vote shows the person in full colour with a check; everyone who hasn't voted for that idea is grey.

## 0.806.0

- Workouts tile: a workout's details are in a smaller font.

## 0.805.0

- Workouts tile: tiny bullets, and each workout's details sit under its own name.

## 0.804.0

- The family goal badge says Vote for everyone.
- The + button sits left of the admin lock instead of on top of it.
- Area pages go Back to the person's page.

## 0.803.0

- Home: the character is large in the right column, with the family goal as a small tile under it; tiles are bigger on a computer.
- Add a task is a round + in the corner: a pop-up with who, due date, repeat and a reminder, like the app.
- School: Get ahead is a button with a pop-up; every subject's next lesson on one list.
- Reading opens your own reading; workouts on the tile get small bullets.

## 0.802.0

- Shared home: the family goal tile is one tap, shows how many kids finished their month, and carries a Vote badge until a goal wins.
- Today's schedule is one card with the date and small arrows; its header stays put and only the events scroll.
- The overdue total above the cards is gone, so the cards line up with the goal.

## 0.801.0

- Shared home: person cards are all one size; a long day scrolls inside its card.
- The family goal is a small gold tile at the top of a right-hand column, over today's schedule, which scrolls on its own.

## 0.800.0

- School, Chores, Bible, Tasks and Workouts open as their own pages from the home tiles, with the side menu, instead of pop-ups.
- Late work sits on the left, oldest first, and scrolls on its own when it's long; today, progress and extra work stay on the right.
- Bible and Tasks tiles: tap a line to check it off; tap the name to open the page.

## 0.799.0

- Web home matches the app: a greeting card with the day's ring and a chip per area, tiles for each area, and the gold family goal.
- Bible and Tasks tiles check off right on the tile; Chores, School and Workouts open their lists; Reading opens Reading.
- Schedule and Add a task sit on the right on a wide screen.

## 0.798.0

- Home (app 0.574): each of the day's workouts by name, done or not, and the kinds the plan covers.

## 0.797.1

- Places: All places sits at the top, above the search.

## 0.797.0

- Family map: one map-settings button holds full screen, everyone, traffic and map style; search stays on its own.
- Admin: Workouts, Chores, Family map and Bible reading are split into tabs. The exercise pool shows one type at a time, with search.
- Isometric: a new workout, Knees, hamstrings and shoulders. Knee to wall and arm lift-off holds switch sides each set.
- Places: a day that fails to write no longer holds up the days after it; the error shows on Admin → Family map.

## 0.796.0

- Maps are fingers only: no zoom buttons or arrow pad.
- Admin: Game time is on the menu; Characters left it (it isn't admin). Pages inside a section go back to that section.
- Every main page's lock opens its own admin section, Ice time, Family map and Game time included.
- Movement library: hamstring press, arm lift-off, knee to wall and reverse Nordic holds.

## 0.795.0

- Family map: a search button opens Places — find where anyone went by place, your name for it, or street, over any time.
- Places keeps every visit for good. Confirm a place once and every past and future visit uses it; name homes too.
- All places lists what's left to confirm, with sorting; “Which one?” when a stop sits between two places.
- One map-style button cycles map, satellite and terrain.

## 0.794.0

- Family map in the app: one finger moves the map.
- History: tap a stop to see the trip that leaves it, other trips faded; tap again for the whole day.
- History: the facts strip and day picker keep the same size every day.
- History: edit and remove sit on the right of a stop; remove asks first and keeps the route.

## 0.793.0

- Family map history: name on the map, miles, top speed and stops in one strip with the day picker; only the timeline scrolls.
- A day spent in one place opens at neighbourhood zoom instead of all the way in.
- In the app, the Family map stays put and only the people list scrolls.
- Recurring tasks can't show up twice on a day either.

## 0.792.0

- Bible readings and workouts no longer show up twice on a day.
- New area colors: Workouts deep crimson, Game time magenta, Ice time navy, Chores orange.

## 0.791.0

- Workouts: every lift on a barbell or EZ bar has the plate calculator on each set instead of the remove X.
- Log with sets not done asks first: Log finishes the movement without them.

## 0.790.0

- Family map: Tracks is one icon; tap it to pick whose tracks to show, tap again to hide them all. With everyone home the map opens a little further out.
- History: satellite and terrain are icons, a day with nothing recorded opens where the person was last seen, and a drive the phone was quiet for is shown as a drive.

## 0.789.0

- Calendar times and names are smaller. Summary is gold, and the family goal card has a gold outline. Book reading's icon is Reading's color.

## 0.788.0

- Work and backpacking events sit behind the day on the calendar, so other events go on top at full width.
- Work feed shifts show the feed's name; events show whose they are.

## 0.787.0

- The Family WOD button shows only on a day that has one.
- Backpacking trips are planned on the calendar; the app's trip tile can end a trip early with Finished.

## 0.786.0

- Workouts has two tabs: Progress (the charts) and Train (your plan and the buttons, in three groups).
- The plan card's buttons are one row with icons, and its week starts on Sunday.

## 0.785.0

- Moving or cancelling one occurrence of a repeating event no longer asks about attendance, reminds or counts it on the original day.

## 0.784.0

- The plan card has a header band saying Program (or Plan) with its name and week, and its actions are buttons.

## 0.783.0

- 5/3/1 runs 3-week cycles, and every other cycle ends with a 7th week: a deload or a training-max test, picked when it starts. A running 5/3/1 keeps its current cycle. A lift's page shows the program, week and cycle without the "Today" sets line.

## 0.782.0

- "Color", not "colour", everywhere you see it.

## 0.781.0

- Workouts on the web: Saved plans moved to the plan card, like the app; the other eight buttons sit four to a row.

## 0.780.0

- Walks, runs, rucks and hikes tracked in the app get their elevation gain and loss, shown with the cardio entry (backpacking days too).

## 0.779.0

- Backpacking with the phone's GPS: the app's points go to Family map and are used where Home Assistant's overlap, so trip miles and routes are exact; without it the trip still goes by Home Assistant. Each trip day keeps its elevation gain and loss, and a summary (miles, time hiking, feet up and down) arrives when the trip is over. Family map cards are tinted by where people are: the zone's color with its Home Assistant icon, coral when in no zone; pick zone colors in Admin → Family map.

## 0.778.0

- Backpacking: a new Backpacking event type. On the days of a trip (one event over several days, or a repeating one on back-to-back days) each day's hiking is read from Family map locations and logged as that day's workout; the first time you're seen hiking you're asked "Hiking today?", and a day you didn't answer is still logged. Long stops show as Camp and the hiking as a workout line on History; people on a trip have a backpack on their card. Family map: a Terrain button, and Kairos stops opening maps for the day at 300 map loads.

## 0.777.0

- Workouts: a walk, run, ruck or hike tracked in the app is saved as its own cardio workout for the day (one of two with a planned workout), and its route shows on Family map History as a thin dashed line. Family map: a drive whose phone went quiet ends where it was last seen (and is drawn on roads); drives are drawn on roads a minute after they end; a drive still under way is drawn faded.

## 0.776.0

- Family map History: the map stays put while the timeline scrolls, and the day's totals are one line. Smarter places: quick stops at zones and saved places (a drop-off) show up, chargers, ATMs and parking lots are passed over for the store you went to, and a phone that went quiet while moving shows where it was last seen instead of still driving.

## 0.775.0

- Family map History: adding a stop is a small, soft + and pin on the dashed line between stops, in the person's color.

## 0.774.0

- Calendar reminders: an event's reminders go to everyone on it, and each person can change or mute their own on any event (app 0.556); reminders on calendar subscriptions now go off; the bell picker is gone from the event form; default reminders are saved per person. Existing events keep exactly who got reminders before.

## 0.773.0

- Optional news for those who turn it on in the app (0.555): money and suggested family workouts waiting for approval (parents), a family workout you're in, and each morning your turn on shared chores. Family map History: the add-stop button sits on the line between stops in the person's color.

## 0.772.0

- Phones hear about changes right away (reminders reschedule, screens refresh); calendar reminders split into my events, family events and others' events I'm on; an optional alert when someone gives you a task; Family map drives follow the roads better (each stretch checked on its own).

## 0.771.0

- Notifications are each person's own, set in the app (0.553): calendar reminders (mine / set by others), task alerts, Family map arrive/leave, parents' safety alerts (speeding, no update, low battery) and quiet hours. Family map History: + between stops adds a stop by search along the trip or by dropping a pin.

## 0.770.0

- Family map: one visit to a big store is one stop, not two; slow drives through parking lots draw smoother.

## 0.769.0

- Family map: directions to anyone from their card (your own maps app in the app); fixing a day lives in History — rename a stop, remove one that wasn't a stop, or add one the phone missed by tapping the map (parents).

## 0.768.0

- Family map: "Not right?" lets you type the real place (a business, place or address), looks it up and keeps it — on the web and in the app; History and fix-it are icons on each person; Named places shows each name's address and a map link.

## 0.767.0

- Family map: Home shows when you're home, saved addresses (like a rink) name the place by their address, and big stores are found from anywhere inside them.

## 0.766.0

- Places is now called Family map.

## 0.765.0

- Places: round icon buttons on the map (full screen, everyone, traffic, satellite) that don't overlap the tracks bar; no repeat bubble when a card is picked; "Just the address" only offered when it would change something.

## 0.764.0

- Places: the lines to people fanned out from one spot are straight and crisp.

## 0.763.0

- Places in the app: opening it no longer jumps to the browser behind a reverse proxy.

## 0.762.0

- Places for the phone app: the app (0.550) shows the Places map and each person's day, signed in through the phone, and collects Kairos notifications.

## 0.761.0

- Places: drives with long gaps between updates now follow the roads (Google Routes), off-road trips still show as recorded, and people inside a zone like Home are drawn at its centre so they group together.

## 0.760.0

- Places: Home Assistant zones (like Home and Work) name places and can be used in notifications; better street addresses; a nicer fan-out for people in the same spot.

## 0.759.0

- Places: car and walking icons, people in the same spot grouped (tap to fan out), selected stops tinted, and notification rules in Admin for arriving at or leaving a place (they reach phones with the next app update).

## 0.758.0

- Places: speed while driving, Follow someone, today's tracks per person on the roads, a History page for each person's day with replay, and "Not right?" to fix a place's name.

## 0.757.0

- New Places page: everyone on one Google map, with where they are, since when, last update and battery. Full screen, traffic and fit everyone. Admin → Places shows Google usage.

## 0.756.0

- Admin → Places: a Map ID box for the coming Places map, and fuller setup steps for phones, Home Assistant and Google.

## 0.755.0

- Admin → Places: connect Home Assistant to send everyone's location to Kairos. Make a token, link each person's tracker, and see the last location received. Delete history by person and dates. The Places map comes next.

## 0.754.0

- Endurance days: in Other days, pick Long steady (cardio and minutes), Intervals, or circuits to rotate through; they count toward the endurance heart. Finishers after the lifts: Core, Holds or Carries on each lift day. 5/3/1's What's next: a missed + set drops the max 10%, and a lift that felt too hard holds.

## 0.753.0

- Rest days get a moon: on Workout days when you rested on a workout day, and in This week for a day that ended as a rest day. A missed day stays blank. Setup's Other days: picking Core, Arms, Isometric, Mobility, Stretching or Strength opens its own window to choose the workouts, routine or movements.

## 0.752.0

- Plateau card on the plan card: when two or more main muscle groups have no new best in 4 weeks, try a program (with a preview), take a light week at 60%, swap the movements, or keep going. For your own plan and programs without training maxes.

## 0.751.0

- A day always opens on its workouts, even with one. Finished workouts read Complete and sport events Logged · minutes; Did you go? waits until the event is over; a day to come shows no progress. Logging late shows only while the day is still open. Set a time left the day page: Usual workout time is on your profile.

## 0.750.0

- With two programs on a day, each is its own workout: its own card in Today's workouts, its own progress, and Skip for just that one. The home card counts each program in its x of y.

## 0.749.0

- Two programs can run at once: Add program on the plan card sets one up beside the first (its own days, lifts and weights; a third asks first). Each has its own What's next, Change movements and End, and ending one takes only its days.

## 0.748.0

- Program setup asks about the other days: Rest, Skip, or add Core, Arms, Isometric, Mobility, Stretching, Cardio, Conditioning or a muscle group. Rest days carry over; a new program starts the other days fresh, the same program keeps them. Warm-up, Cardio and Finishers are their own steps, then the week to review.
- At the end of a cycle, What's next suggests each lift's raise from your + sets (or every ladder done) to keep or change: Continue, or New plan. The program's days wait for the choice. A continued program shows its cycle and what went up.

## 0.747.0

- Workouts: the plan card shows your program or your own plan with the week at a glance, and Edit / Change / End. Edit opens Your plan, where a program's movements change too. The Edit plan button is gone; Saved plans takes its place.
- Every program setup looks and steps the same, and Odd squad now asks about warm-up, cardio and conditioning; each can be left out. Rotation is now Rolling plan.

## 0.746.0

- Cardio names your sport ("Hockey") even for old games whose calendar event is gone, and lists more than one with commas ("Hockey, Soccer"), only the ones you did. Sport stays one green.

## 0.745.0

- Cardio splits each week by type in its own color, with sport in green. Hike and Walk are new.
- Pick the sport on an event type or subscribed calendar; with none named it is just Sport, not Hockey.
- The home card shows "1 of 2 workouts" on days with more than one; a skipped one counts. Weekly training's Planned line counts planned parts and sport events, saved each day from now on.

## 0.744.0

- Workouts as blocks: a sport event from the calendar is its own workout. With two or more on a day, Workouts lists them in time order and each opens its own page.
- Your workout has a time: a usual one per weekday, changeable for one day.
- Sport adds to Cardio. Weekly training counts workouts and parts by type, with Core and Isometric of their own; warm-ups no longer count.

## 0.743.0

- Every movement in a conditioning workout, a Family WOD and the core, arms and holds lists now has its ⓘ with the how-to and Watch how.

## 0.742.0

- Buttons, choice chips and fields are white everywhere, not see-through to the page, and the Next / Start bar at the foot of the program and builder pages no longer sits in a white box.

## 0.741.0

- Summary weeks and months load in a fraction of the time, and pages that work out dates across many tasks are quicker everywhere.

## 0.740.0

- Summary changes weeks faster: the family goal isn't worked out again for every week, and on the web it loads alongside the grid.

## 0.739.0

- The side menu fits the screen without scrolling: rows close up a little on shorter screens, and the bottom is one row with your name, the version under it, switch and collapse.

## 0.738.0

- The note now reads "Hollow hold was removed because it is in another workout today." It's dropped whether or not the other workout is done yet.

## 0.737.0

- A workout that leaves out a movement done on another workout today now says so plainly: "Hollow hold was removed because it was already completed today."

## 0.736.0

- A movement on two workouts the same day (Hollow hold in Core and in Isometric) stays on the first one only. The second card shows it as "in Core" and no longer takes the first card's sets or how it felt as its own.

## 0.735.0

- Docs only: the roadmap starts with the one list of open work, and the README, API and architecture docs match the current app. No change to the app.

## 0.734.0

- Odd squad: a missed rep repeats that week's ladders.
- Pull-ups, push-ups, dips and other bodyweight movements are charted by reps.
- The garage length can be set from a parent's phone.
- Admin → Calendar: mark a subscribed calendar as work shifts.

## 0.733.0

- Summary, last in the menu: the family goal and a week or month completion grid. Parents see everyone, kids see themselves. Late work counts on the day it was finished.
- Characters is its own page now, without the family goal.
- Admin → Activity: every change a parent makes, kept 12 months. About → Export downloads everything as JSON.

## 0.732.0

- Workouts: Odd squad, a 5-week program set up by blocks: a muscle group a day, then A main lift in ladders, B a 15-minute density pair, C a carry, hold or club finisher.
- Lift charts: estimated max from every set with the training max, a Top weight / Volume switch, a consistency row, and Holding or Last done in place of Flat. Sandbags and clubs chart reps, density or time.
- The Core day and its monthly test carry across program changes, wherever the Core day moves.

## 0.731.0

- Workouts: on a day still to come, a movement opens read-only to show its planned sets and weights.

## 0.730.0

- Bible: Start over moved off the reading pages — the family's to Admin → Bible, a person's to their plan's options.

## 0.729.0

- Bible: an All books page, a card per section. Add readings is three steps: what, how (additional readings or insert into the plan), review.
- Start over asks whether to keep the plan or end it and start a new one.
- Combine a carry-on plan with the plan it continues; the generator's Carry on adds to the same plan.

## 0.728.0

- Bible tracker: extras (added readings, Christmas and Easter days, "+" lines in a typed plan) no longer start a finished book again.

## 0.727.0

- Bible tracker: books open in a window from a section or the Bible / OT / NT cards.
- Milestones roll up into bigger ones and show at most five.

## 0.726.0

- Bible tracker: starting a finished book again shows its new time through.
- Start over sets every bar back to 0%; times read and milestones are kept.

## 0.725.0

- Bible tracker bars show this time through the Bible: a finished testament or section stays full until the whole Bible is done.

## 0.724.0

- Bible tracker: how many times each book, section, testament and the whole Bible has been read, with milestones and bests. Replaces eras.
- Manual checklist has Reset: what's marked stays counted, and the next mark starts a new timed reading.
- Added readings are extras: they count on the tracker, never toward the plan. Chapters-a-day plans always push back.

## 0.723.0

- Bible reading eras: start a new pass at 0%, compare sections with an earlier era, and count full passes. Personal plans get them too.
- Add readings to a plan by picking chapters or typing passages: push the plan back, add to days, or some of each.
- Import a plan (dated, or passages with a start date and weekdays) and export one in the same format.

## 0.722.0

- New Bible plans can even out days by verses, and a plan never schedules the same chapter twice.

## 0.721.0

- Warm-ups put the rotator cuff work before any arm or upper-body step.

## 0.720.0

- A sport's warm-up goes with the game: it no longer holds your workout open.
- Parents see who voted for each family reward in the app.

## 0.719.0

- Invitations show a QR code that the app can scan, with this server's address, so a new phone sets up in one scan.
- The workout card says "Remaining" for what's left.

## 0.718.0

- Today's workout is checked again under the new rule, so a day marked complete with a warm-up still to do reopens.

## 0.717.0

- A movement with sets still to fill in no longer shows Logged on the day page.

## 0.716.0

- A workout reads "Complete for today!" only when every part is done or skipped, warm-ups and cardio included; once started, the card shows what's left.

## 0.715.0

- Workout charts (a lift, Core, Cardio, Conditioning) sit on cards instead of the page background.

## 0.714.0

- Class approvals are gone. Semesters and new subjects are added in Admin → School, and a class doesn't need a semester (summer or break work).

## 0.713.0

- A missed chore stays on your list one extra day, marked overdue, after it comes due for someone else, so it can still be logged.

## 0.712.0

- A warm-up switched for the day keeps Shoulder prep on weights days, and the Hockey tab shows the hockey warm-up again.

## 0.711.0

- Switch on a day's warm-up now changes it for that day only; your plan and rotation stay as they are.

## 0.710.0

- Appearance: choose a background (Classic, Stone, Mist, Linen, Sage, Lavender, Blush or Two-tone) separately from the color, with a new Graphite color.
- The web can follow the device's light or dark setting.

## 0.709.0

- Housekeeping: the roadmap is up to date.

## 0.708.0

- Working up to a bodyweight target (like 5 × 10 pull-ups): each set starts from what you did last time, and the target stays at the top.

## 0.707.0

- Monthly tests show your last test, not your last workout: the plank, and the wall sit, dead hang and push-up hold.

## 0.706.0

- Security: pages only run Kairos's own scripts now.
- The app shows the ROG logo on Game time (app 0.506).

## 0.705.0

- Game time shows the ROG logo beside Xbox and Steam for time played on the ROG Ally.

## 0.703.0

- Catch up also lists, locked, a class that's on schedule but set to finish after the school year.
- The app can show a paused class (app 0.505).

## 0.702.0

- Pause a class for one student from Curriculum plans. A paused class has no schedule: the next lesson is always on their list, never late, and the one after shows up as soon as it's done (or pull it into today to do more).
- Resume lays out the rest from the next school day.

## 0.701.0

- Catch up on Curriculum & schedule: re-baseline a student who's behind, or everyone at once. Their overdue lessons restart from the next school day, oldest first, for every class that still finishes on time.
- Curriculum plans show which classes are fit to term.

## 0.700.0

- Updated to Next.js 16 under the hood.

## 0.699.0

- Signing in is now required on the web, with a parent's account. A shared screen signs in once and then works for everyone.
- The admin PIN allows 3 tries every 15 minutes, and changing it locks admin on every other screen.
- Security fixes under the hood.

## 0.698.0

- Security updates under the hood.

## 0.697.0

- Switching characters keeps every bit of growth: work done before the switch stays with the one you switched away from.
- A character switched out partway through deepening carries on where it left off when it comes back.

## 0.696.0

- Admin locks itself after a set time with no use: 5, 15 or 30 minutes, 1 or 4 hours (Admin → Settings → Device).
- Full-body lifts like cleans, thrusters and the Turkish get-up now show on the body map; burpees, slams and jump rope add to the heart.
- The Remaining sets −5 / +5 buttons are gone from logging a movement.
- An event that ends before it starts turns the end red, and Save waits until it's fixed.

## 0.695.0

- About now checks every database update, including the workout ones added since October.

## 0.694.0

- Extra lifts (not a program's main lift) only suggest more weight after you mark them Easy. Solid, Hard, or no answer keeps the same weight.
- Dumbbells and kettlebells step to the next size you own (Admin → equipment), never one you don't have.
- A lift's step size comes from the exercise itself, so a fly steps like a fly even in a leg-day slot.

## 0.693.0

- Cardio and Conditioning pages get the chart pop-up: each pace dot, weekly bar and workout attempt shows its number and date on hover or tap.
- Conditioning's attempt dots now use conditioning's color.

## 0.692.0

- Charts show a small pop-up beside a point as soon as you hover it (or tap it on a phone): lift charts, Compare and the plank test.

## 0.691.0

- Edit plan and HIIT / CrossFit pages match the other full pages: white section cards, the plan's dates, pause and order together on one card, and filled movement chips.

## 0.690.0

- Farmer, suitcase and overhead carries now show on the body map: grip (arms), core and shoulders.
- The heart rises and eases too: steady at about 120 hard minutes a week is yellow, and it warms as you do more than you used to.

## 0.689.0

- Heat map colors are now earned by getting stronger over months and ease back when progress stalls, so the map rises and falls instead of filling up red.
- A muscle's own exercises drive its color: bench and rows count only a quarter toward arms.
- Tap a muscle to see how far it's come since you started.

## 0.688.0

- Heat map: starting a program no longer reads as losing strength — its lighter, training-max weights are compared only with what you've done since it began.
- Heat map: older logs that kept just the top set still count those weeks as trained.
- Admin → Calendar → Vacations & pauses can pause one person (away at camp, say): their chores and workouts only.

## 0.687.0

- Heat map: a shorter hold (wall sit, split squat hold) no longer counts as losing strength, so groups trained with holds stop going grey.
- The body map pop-ups say why a group is its color, under the week's sets.
- A page left open past midnight refreshes itself, so today is today.

## 0.686.0

- One “+ Additional” button at the bottom of the day: Conditioning, Family WOD, Strength, Cardio, Sport, Mobility, Stretching, Isometrics or something else, each on its own page.
- Conditioning is one page with a Pick · Generator switch; Create new opens the HIIT/CrossFit builder.
- Weekly training: Cardio is sky blue, Conditioning magenta and Sport green, so none matches a muscle group.
- A workout plan can have an end date; after it, no more prompts.
- A sore spot keeps its muscle groups from cooling on the heat map while it heals.

## 0.685.0

- Family WOD: one button — parents see New family WOD, everyone else Suggest one.
- Training maxes show on the program card but can't be changed there; they change at the end of a cycle.

## 0.684.0

- Pause workouts: pick the first and last day on a calendar; the range highlights.
- Workouts menu: nine buttons like the app, Family WOD, Pause and Recent included.
- Workout days: bigger squares, and as many weeks as fit the width.
- Pop-ups for chores, school, money, games, tasks, calendar events and admin open full screen.

## 0.683.0

- Workouts: a person's page and the windows inside it open full screen, so charts like Workout days fit without scrolling.
- Workout days: three or more groups show as pie slices, however many. Tap a day for the list.

## 0.682.0

- Workout days: a day with three or more groups shows a small tile for each one.
- Conditioning: Build one is now Generator, and Write your own is Create new.

## 0.681.0

- Tap a day on Workout days to see what each color was, with the movements.
- Family WOD: you're first in the list of people, and the day and workout sit on their own card.

## 0.680.0

- Family WOD and Pause workouts open as full pages.
- A new family WOD starts with nobody in: tap who's doing it. Workout names show in full, with ⓘ for what each one is.
- Pause workouts takes an exact first and last day, so you can plan one ahead. Vacation is a reason now.

## 0.679.0

- Family WOD: a parent picks a conditioning workout for a day and who's in. Anyone else can join, any time that day. It never counts as missed.
- Each family WOD has a board, Rx first; past ones stay on the Workouts page. Anyone can suggest one for a parent to approve.

## 0.678.0

- Pause workouts from your Workouts menu when you're sick or injured, from today through a day you pick. End it early anytime.
- Paused days, and household pauses from Admin, get no workout prompts, never count as missed, show as rest, and don't cool the heat map.

## 0.677.1

- Farmer, overhead kettlebell and plate pinch holds take the weight you held beside each time.

## 0.677.0

- Game coming with a leg day: the card can also swap today with a later day this week that has no leg work and no game near it. The swap ends with the week, and Undo puts both days back.
- Sore spots now come only from a workout's band-aid (“Something hurt?”). The map shows them with Better, and nothing when nothing hurts.

## 0.676.1

- Medicine ball and slam ball moves (rotational throw, ball slam, wall ball and the rest) log the ball's weight with the reps.

## 0.676.0

- A game today or tomorrow with leg work on the plan: the day offers lighter legs or swapping them out.
- A tournament (3 games in 4 days) offers a lighter few days of lifting.
- Lots of pressing and little pulling: the day offers to add a pull you've been doing.
- Skipping a third of planned workouts over 3 weeks: the day asks if the plan is too big, with Pick days to drop, Smaller program or Not now.
- Admin → Calendar: a sport event type can be set to Game, Practice or Other.

## 0.675.0

- Mark a sore spot under the body map. It shows on the map until you tap Better.
- Answering “Something hurt?” after a movement marks that spot too.
- When today loads a sore spot, the day page offers to work around it.
- Hurt in Adjust today can add a replacement for each move left out, from your own recent lifts. Neck is an area now.

## 0.674.1

- Cardio's page adds Since best, Sessions and Last, like a lift's page.
- Conditioning's page ends with your recent sessions, and the Core page with your recent core days.

## 0.674.0

- Cardio has its own card on Workouts: this week's minutes and each activity. Tap it for pace per session, distance per week and your best split or pace.
- Conditioning has its own card too: this month's sessions and time. Tap it for workouts you've done more than once, each attempt as a dot, with new bests.
- In the Endurance pop-up, tap Cardio or Conditioning to open its charts.

## 0.673.1

- The Core page shows its chart first, then the tiles, like a lift's page.

## 0.673.0

- Core is one card on Workouts: your core progress, its line, the plank test, core days this week and moves improving.
- Tap it for the Core page: the progress line with plank tests, and your moves grouped as Front, Sides and twist, and Leg raises and crunches.
- Tapping a muscle or the heart shows this week: exact sets or minutes, then a row per movement, or for sport, cardio and conditioning.
- Sport days are named by the sport, never the event.

## 0.672.0

- Every ready-made warm-up move has an ⓘ with how to do it, the hockey warm-up included.
- The body map stays put when you switch to the heat map; the endurance heart sits between the two figures.
- Core is one card: the plank test first, then your most recent core movements. All of them are a tap away.
- Good mornings and back extensions are listed as Lower back, beside the deadlifts, and no longer show up as deadlift days.
- A past core rotation day shows the workout you did that day, and isn't marked overdue.
- Workouts done outside the plan show just their name; tap for what was in them.
- Weekly training: dates under the bars, and Strength, Conditioning, Cardio and Sport in their own colors.
- Lift rows give long names the room the small chart isn't using.

## 0.671.0

- New Weekly training chart: each week split into lifting, conditioning, cardio and sport, with your planned days marked. Tap a week to see its days.
- Core shows each movement by hold time or reps, not weight. Tap one for its page.
- Deadlifts, RDLs, good mornings and back extensions all sit under Deadlift on the body map, with legs (and upper back for deadlifts) lightly shaded.
- Long exercise names wrap to a second line instead of being cut off.
- The sport warm-up says Hockey warm-up, is a white card, and can be skipped or ticked done.

## 0.670.0

- Workouts: each lift is one row with a small trend line. Tap it for the lift's own page.
- A lift's page shows every session, light weeks shaded, sick or changed days marked, your record circled and your next planned set.
- New estimated max on each lift's page.
- Workout days and Weekly training sit side by side.
- The Routines button is just Routines; the small line under it was getting cut off.

## 0.669.0

- Repeating tasks whose next date is more than a month away (every 90 days, yearly) show on the task list again.

## 0.668.0

- Repeating tasks keep their due date: it's the first due date, and repeats count from it.
- Repeats: Daily, Weekly, Monthly, Yearly, or Custom for every 90 days and the like.
- Every 90 days now saves as 90 (it was cut to 52).

## 0.667.0

- + Conditioning is now + Additional: add conditioning, or a mobility or stretching routine or an isometric workout, to just that day.
- What you add is optional: it never counts against finishing the day. ✕ takes it off.

## 0.666.0

- Changed a program and then ended it? Next time you pick it, start from your version or the default.

## 0.665.0

- A late workout stays on today until every movement in it is logged or skipped.
- Companion lifts (anything but a program's main lifts) step up a set only when that set reached the top of its reps, or the movement felt Easy.
- Back from a movement never logs what you typed; it's kept for when you come back. Log still logs it.
- Warm-up ticks stay when you close and reopen the warm-up.
- Good mornings, back extensions and kettlebell swings show on the lower back in the heat map.

## 0.664.0

- A new heat map: muscles warm up as you train them steadily and improve, cool off when missed, and only turn blue after about a month away or a real loss of strength. No ranges to pick. Tap a muscle to see why.
- A heart beside the body shows endurance, from hockey, rowing, running, rucking and conditioning, by minutes and how hard they felt.

## 0.663.0

- Stretching: add it to a day like Mobility, one routine or a rotation. Seven ready-made routines, including goalie hips and front and middle splits; every hold is 30 seconds or more.
- A day without a program workout (a Core day beside 5/3/1) is titled by its own workout, not the program.

## 0.662.0

- On a hockey day, the warm-up can be for your workout (as planned) or for hockey; switch it inside the warm-up. A hockey warm-up is there to open whenever the planned one isn't for hockey.

## 0.661.0

- Isometric days: a rotation of timed holds like Core, on any day. Six ready-made workouts, or make your own.
- A monthly test on the first isometric day: max wall sit, dead hang and push-up hold.

## 0.660.0

- The warm-up card on the day is back to its name and routine; tap it to see the moves.

## 0.659.0

- Mobility: add it to a day like a Warm-up, as one routine or a weekly rotation. Seven ready-made routines, or make your own; tap ⓘ on a move for how to do it.

## 0.658.0

- Go light is now Adjust today: Low energy, Short on time, Sick, or Hurt. Short on time fits a warm-up and your picks into 15, 30 or 45 minutes.
- The warm-up card lists every move, Shoulder prep included, and Shoulder prep changes from day to day.

## 0.657.0

- After Yes on a game, How hard? is back; the check mark saves it and clears the card, with no Done step.

## 0.656.0

- The week strip snaps to whole days.
- Saying you did a game from the calendar saves it straight away; set how hard it was from its card under Additional on the day.
- Event types can be marked “time varies” (stick and puck, drop-in), so you can change how long you stayed.
- Go light has an Any option for time. Match the day shows what each warm-up holds, and the warm-up rotation looks like the core rotation.

## 0.655.0

- Seven new warm-ups, one for each kind of day: squat and legs, deadlift and back, upper push, upper pull, core, arms and hockey legs.
- A warm-up can be one routine, match the day's lifts, or rotate through a list you pick.
- Shoulder prep is added to the warm-up on any day with weights, unless it already has rotator cuff work.

## 0.654.0

- Go light: on a low-energy, sore, busy or sick day, answer a few questions and get a lighter version of today. It counts as done, and you can undo it.

## 0.653.0

- The week strip scrolls a day or many at a time; the arrows still jump a week, and a reset button brings you back to today.

## 0.652.0

- The week strip no longer shifts when the Today link appears.

## 0.651.0

- Look ahead (and back) in the week: page the days with the arrows or a swipe, and open a coming day to see what's planned.
- Arms days: a rotation of arms workouts like Core days. Pick which are in it, or make your own.
- Rest days say Rest day.

## 0.650.0

- Rest days say Rest day! on the Workouts card, whether the plan has them or you pressed Rest / skip.
- A skipped day shows as a grey dot in the week, and its workouts fade so nothing looks open. If you logged a game or another workout that day, it counts as done.

## 0.649.0

- A game or an extra workout no longer marks the day's workouts complete while a planned workout is still open.

## 0.648.0

- Dumbbell and kettlebell movements say in their ⓘ what weight to log: one bell's, even with one in each hand.

## 0.647.0

- Hockey is now Ice time, with a skate icon.

## 0.646.0

- A rest day in your plan just says Rest day: no Rest / skip and no + Conditioning. Anything you do log that day still shows.

## 0.645.0

- The workout plan shows “Saved” after each change, with a Done button at the bottom.

## 0.644.0

- The core rotation moves on at your next core day, not the day after, so a core day you logged no longer shows as late.
- The monthly plank test is its own card on the day, apart from the core workout.
- In the workout plan, Core reads like Warm-up: tap the workout's name to change the rotation.

## 0.643.1

- The plank test shows under Core even when Core has weighted charts too.

## 0.643.0

- Core's chart is now the plank test: your best and latest time with PFT points, and every test over time.

## 0.642.0

- Times show and type as minutes and seconds (2:06), and the set boxes are narrower.
- One-side-at-a-time movements (side plank, suitcase carry) come in even sets, a side each.
- On a core day, the timer for a side plank has Switch: it keeps each side's time, pauses 1–3 seconds, and fills every set.

## 0.641.0

- Public skate shows on the Hockey page, and adding one to the calendar doesn't file it as hockey.

## 0.640.0

- Core day screen: each movement under its own heading, with Skip, Timer and Log once at the bottom and one "how did it feel" for the workout. The timer fills the next hold.
- Carries (suitcase, farmer, overhead) log weight and distance in yards.

## 0.639.0

- A core day is one card on the day page. It opens every movement on one screen, each in its own section, with one Log.
- Weights is now called Strength.

## 0.638.0

- Progress opens on today's muscle group, or the next one planned, instead of yesterday's. Core shows its hard sets and bests.
- Adding a warm-up lets you pick the routine right there, or make a new one.
- The home workout card names the main workout (a core day counts) and lists the rest once underneath, without the warm-up.

## 0.637.0

- Core days: add Weights → Core to a day and pick core workouts for its rotation. Each week brings the next one, with its sets filled in; a missed week repeats it.
- Eight ready-made core workouts, with equipment or without, and you can make your own.
- On the first core day of the month, a max plank comes first, scored on the Marine Corps PFT.
- Timed holds now show target times to beat.

## 0.636.0

- Workout days shows core days (and other days without weights) in their own color; the legend sits in two tidy rows.
- Planks and other holds count on the heat map. A plank's best shows its Marine Corps PFT points.
- New core movements: McGill curl-up, TRX Pallof press, back extension hold and overhead carry (add them from Admin).

## 0.635.0

- The body map has a heat view: tap the flame to see how many hard sets each muscle gets a week, over 1 week to all time. Tap a muscle for its heavy sets and best lifts.

## 0.634.0

- Progress shows everything you've lifted, whatever your plan is now: muscles you no longer program (like Arms) stay on the body map, in Workout days and in your records.

## 0.633.0

- Companion lift suggestions are a little lighter: five sets of 10 come out about 55% of your estimated max.

## 0.632.0

- Companion lifts suggest a weight for all their sets, not just one: five sets of 10 come out about 60% of your estimated max.
- Timer number choices show each font and color as it looks; the colors are neon.

## 0.631.0

- Sets you haven't done yet stay on a lift after you leave it, so you can come back and finish.
- Log asks first when sets are left: Keep going or Finish for now.

## 0.630.0

- Choose the workout timer's number font and color (Profile → Workout timer).

## 0.629.0

- Push-ups, pull-ups, dips and other bodyweight movements log reps only.
- The warm-up card's check fills in when it's done; tap the card to open the routine.
- The warm-up timer asks which side to start on.

## 0.628.0

- Button outlines are thinner.
- The home workout card lists what else is on the day: conditioning, cardio, or a game on the calendar.

## 0.627.0

- Recent workouts shows one entry per day, named by what you trained and the program it was part of, like “5/3/1 · Legs”. A warm-up isn't listed as the workout.
- Past days keep the program they were part of, even after changing programs.
- Setting up the program you're already on keeps your week and anything else in your plan.
- Companion lifts keep their weight until you change it.
- A day with nothing planned no longer says “logging late”.
- Warm-up timer pauses: 0, 1, 2, 3, 5 or 10 seconds.
- Buttons on the workout pages share one style.

## 0.626.0

- A program day's title is the program and its main lift, like the home card.
- Games from a subscribed calendar are named by the calendar on past days.
- Companion lifts suggest a weight that fits their reps, not your heaviest set.
- ⓘ beside exercises in program setup, the plan editor and logging an additional workout.
- At the end of a cycle: Next cycle, with changes opens the setup on your plan as it is, and keeps everything else in your plan.
- Save, share or export is a proper button.

## 0.625.0

- Rest / skip day and + Conditioning are proper buttons.
- + Conditioning sits where Conditioning is in your section order.
- The day's title is your program's name (with the week under it), or the kind of workout.
- Past days name a game by its type, like “Hockey game · Back”.
- Timed warm-up steps have a Timer: a full-screen countdown with the exercise name, what's next, both sides, and a pause you choose between.
- Program setup finds more of your own movements, like a sandbag lunge.

## 0.624.0

- Program setup offers companion exercises of the right kind, never your main lifts, plus ones from the library you can add. Days are listed in weekday order.
- Warm-ups has its own place on the Workouts page: look through, edit and create them.
- Rest / skip is on the day you're logging.
- Rotation is with the programs; save, share, export and import are one button at the foot of the plan.
- A parent's shared plan is shared right away.

## 0.623.0

- A lift's sets are grouped: Warm-up, Main sets, then 5 × 10 or 5 × 5.
- Past days show what you logged, even when your plan has changed since, and only say “logging late” when nothing was logged.

## 0.622.0

- Warm-ups can be a routine: steps with reps, or timed holds with a Start button. Tap the warm-up on the day to follow it, or just check it off.
- Pick a ready-made warm-up or write your own in the plan editor, and switch it from the day.
- Choose the warm-up when starting a program.
- The workout timer can be dark, light or match the app (Profile → Workout timer).

## 0.621.0

- 5/3/1 programs start each main lift with three warm-up sets (W), before the working sets.
- Program setup names each companion lift by type (Push, Pull, Hinge, Core) and shows Time for timed movements like planks.
- Program setup asks for your max, filled in from your best, with the training max under it.
- The Workouts page shows today's muscle groups first.
- Rowing totals read in metres.

## 0.620.0

- New programs: 5/3/1, Boring But Big, 5/3/1 for Beginners and Wave loading. Strength waves is now 5/3/1.
- 5/3/1 top sets are + sets: do as many good reps as you can.
- Starting a program goes step by step: days (two on one day is fine), lifts, warm-up, cardio and conditioning, then training maxes.
- Companion lifts can be swapped, removed or added, each with its own sets.
- My plans: save your plan and open it again later. Starting a program saves the plan it replaces.
- At the end of a cycle, choose how much each lift goes up, repeat, or switch program.
- Rowing a program plans shows as Rowing with the program's name.

## 0.619.0

- Deadlifts have their own group, Deadlift, on the plan, the charts and the body map.
- On a 5/3/1 day each set shows its percentage, and the plates button shows what to load.
- Timed movements like planks log by time in programs, with a timer on the movement.
- Add a conditioning workout to any day.
- Program setup fills in your top weights, and finds pull-ups and deadlifts.
- The lighter-day suggestion only comes up after a muscle group felt too hard twice in a row.
- The Workout days chart shows every day you've logged.
- The home card shows the program and the day's main lift.

## 0.618.1

- How did it feel is now a slider: slide to Easy, Solid, Hard or Too hard and tap the check to save it. The small bandage is for when something hurt.
- Cardio is one card: Concept2 and add are on it, and rows from Concept2 can't be deleted.

## 0.618.0

- Export your workout plan and your own workouts to a file, with everything you've logged if you like, and import a file to replace your plan or add to it.
- Share your plan with the household. A parent approves it, then anyone can start from it under Household plans.

## 0.617.0

- New: a library of conditioning workouts, from quick daily ones to benchmarks and hero workouts. An admin adds them from Workouts.
- Plan Conditioning as "Pick on the day", then pick one, build one from the equipment you have, or write your own that day.
- Workouts can have a Scaled version. Younger people start on Scaled, and results show which one was done.
- Once you have a month of conditioning, you're offered a monthly benchmark to track your progress.

## 0.616.1

- Starting the timer on a workout you already logged today asks first, since the new result replaces it.
- Add cardio opens in its own window.

## 0.616.0

- New: a timer for conditioning workouts. Start it from the workout on the day page; it counts you in, beeps and fills in your result.
- AMRAPs count rounds with +1 round, EMOMs and Tabatas call each interval, and for-time workouts stop with Done.
- Each conditioning workout shows your last result and the household best, and asks how it felt.
- New workout type: EMOM.

## 0.615.1

- Cardio shows as a card with Add cardio and Skip on it.
- Warm-up and cardio never make a day late. You can still log cardio on an earlier day by picking the date.

## 0.615.0

- New in the plan: Cardio (any row, run, ruck or jump rope fills it, Concept2 included) and Warm-up (done with a tap).
- Set the order of your workout day once for every day, or differently for one day.
- Pick how a lift is done in your plan: 3 × 5, 5 × 5, 3 × 8–12 or a 5/3/1 wave.
- Say how cardio and games felt: Easy, Solid, Hard or Too hard.

## 0.614.1

- Recent workouts show the distance, time and pace of rows and runs, not just "Logged".

## 0.614.0

- Connect Concept2 on your profile and your rows show up in the day's Cardio on their own.
- A Concept2 row replaces rowing you entered by hand that day, with Undo.

## 0.613.0

- Tap ⓘ beside a movement to see how it's done, with a link to watch it.
- Admins can add the starting movement library and list the household's equipment and weights.

## 0.612.0

- Workouts suggest things now: the next weight, a lighter day, a swap around something that hurt. Nothing changes unless you say so.
- A set much heavier than your recent best gets a quick check.
- Start a workout program from the home page.

## 0.611.1

- Logging a workout from the home page opens the new day page.

## 0.611.0

- New: workout programs. Pick one, choose your days and lifts, and it writes your plan.
- Logging sets shows the program's target for each set.
- Light and test days show as open circles on the charts.

## 0.610.0

- Logging sets shows your best weight for 1, 3, 5 and 10 reps, and marks a new best.
- Say how a lift felt, or that something hurt.
- Charts can show one rep range at a time. Tap a point to see the weight and reps.
- New: weekly training, with weeks trained in a row.

## 0.609.0

- Planks, wall sits and other holds log time instead of weight.
- Admin → Exercise: set how each movement is logged. Plans using it follow.

## 0.608.0

- Log a workout for another day with the date picker.
- The phone logs every set too (app 0.414.0).

## 0.607.1

- Fixes the 0.607.0 build.

## 0.607.0

- Log workout opens today's workout by section: warm-up, cardio, each muscle group, conditioning.
- Tap a movement to log every set. Last time's sets show in grey; tick a set to save it.
- The week strip shows each day's workout. Tap a missed day to log it late.

## 0.606.0

- Admin → Workouts can download everyone's workouts, plans and logged sets as a file.

## 0.605.1

- The paper plates picture on the grocery list is no longer cut off at the bottom.

## 0.605.0

- Change your own password from your profile page (and in the app's Settings).

## 0.604.0

- The phone app's menu hides Hockey until it's set up, and Money when there's nothing in it, like the web.

## 0.603.0

- Characters grow from every day, not just perfect ones: finish most of your list and it still grows most of a step.
- Today's growth shows straight away, in a lighter color.
- The bar's colors show what you did to grow your character.
- This month and the family goal count the same days of work.
- Rarer eggs come from finishing your list over the last two weeks, not from a streak.
- Team practices and games you confirm add to Life.
- New: How scoring works, on the Characters page.

## 0.602.2

- The shared tablet keeps its own Hockey layout instead of changing the signed-in person's phone.

## 0.602.1

- Fixed a newly hatched companion showing as a full adult after 0.602.0.

## 0.602.0

- Fixed characters not growing after switching them in the gallery. Growth that was missed is added back to your current character.

## 0.601.0

- Hockey sections collapse and expand. They start collapsed and stay how you leave them.
- Arrange puts the Hockey sections in your own order. Each person has their own.

## 0.600.0

- New Hockey page: stick & puck, drop-in, parent & child and youth open hockey for the next 7 days, with sign-up counts.
- Add a session to the calendar in one tap, already named, timed and located.

## 0.599.2

- Curtain-Call Curly's juvenile has its raised fist back, and Inkbelle's hatchling its full glove.

## 0.599.1

- Old-Reel Rufus's hands are no longer cut off.

## 0.599.0

- Cleaned stray lines off several characters: Curtain-Call Curly, Inkbelle, Newsreel Nettie, Old-Reel Rufus, Turbo Tusk, Pluck and Chillwing.

## 0.598.0

- 16 more shopping icons: naan, couscous, sandwich cookies, buttermilk, sprinkles, candy, party and foam cups, pens, gift cards and more.
- Men's and women's deodorant each have their own icon.

## 0.597.0

- Fixed repeating events that showed as duplicates across several days. Existing ones correct themselves.
- Editing or deleting one night of an overnight event from its after-midnight part now changes that night instead of adding a copy.
- Editing a whole repeating series from a later date no longer removes its earlier dates.

## 0.596.1

- Emoji shopping icons (apples, bread, anything you type in) get the same dark-mode tile.

## 0.596.0

- Shopping icons sit on a small light tile in dark mode, so they look clean on a dark page.
- Store icons no longer have a white card and border.
- Removed the feminine care icon.

## 0.595.0

- 49 new shopping icons: baking (pecans, cacao, vanilla, yeast…), fruit and herbs, more cuts of meat, muffins, bagels and more.
- Green, yellow and Cosmic Crisp apples, lemon and lime juice, and powdered sugar each get their own icon.

## 0.594.1

- The workout body map in light mode is a softer grey.

## 0.594.0

- Groceries is now called Shopping.
- Warning and error boxes are readable in dark mode.
- The workout body map is easier to see: a dark figure in light mode, a light one in dark mode.
- Fixed the paper plates icon in dark mode and the missing ground sausage icon.

## 0.593.0

- Workout log buttons look and act like the app's: "logged" for a moment, then "edit".
- The workouts card on a person's page says "Complete for today!" when today's workout is done.

## 0.592.0

- A shopping trip ends at the end of the day it started: unbought items go back on the list.
- Marine Corps Birthday (Nov 10) is on the holiday list. It isn't a no-school day unless you mark it.

## 0.591.0

- New event type: Anniversary — all day, every year, like Birthday.
- Birthday and anniversary names are no longer suggested when naming an event.

## 0.590.0

- Fixed all-day events (birthdays, trips, vacations) also showing on the day before.
- A repeating event no longer has a second end date: each one lasts its day, and Ends under Repeats decides when the series stops.
- A Feb 29 birthday shows on Feb 28 in other years.

## 0.589.0

- Type your birthday on the profile page, or pick it.
- Date pickers: click the month or the year to jump straight to it.

## 0.588.1

- An all-day event spanning several days shows once on the Android widget, not on every day.

## 0.588.0

- Adds what the new Android home-screen widget needs (app 0.398.0).

## 0.587.0

- Logging an additional weights workout now has a reps box beside the weight.

## 0.586.1

- Workout days that were only partly logged before 0.586 no longer show as complete.

## 0.586.0

- A workout day is complete only once every planned movement is logged or skipped.
- Skip now skips just that movement, not the whole day.
- Logged reps stay filled in when you come back to a workout.
- Rep counts are labelled “reps” everywhere.

## 0.585.0

- A companion brought back from the gallery keeps the stage it reached — it no longer restarts as a hatchling.

## 0.584.1

- A name's shared-chore list now opens in the middle of the screen.

## 0.584.0

- “Available for” now applies to always-open chores too.
- Shared chores have a Turn reminder list in admin — people left off can still do the chore but are never told it’s their turn.
- Click a name in Shared chores to see what it counts.

## 0.583.0

- One family-goal vote per person each month — voting for another idea moves your vote.
- The home page stops asking you to vote once you have.
- Parents are asked to pick the goal instead.

## 0.582.0

- Companions can be your profile picture — chosen in the app's gallery.

## 0.581.0

- Add event has an Import .ics button. Pick a calendar file — an invite saved from an email — and the form fills in the name, date and times, location and the description as the note. Choose whose calendar it goes on, the type and any reminders, then save.
- Times come in on the household’s clock, whatever zone the file was written in, including Outlook’s.
- A file holding a whole schedule doesn’t import; it says how many events it has and points to subscribing to the calendar instead. A cancellation says so.
- A repeat carries over when it is a plain daily, weekly, monthly or yearly one. Anything fancier is left off, and the form says so, rather than being guessed at.

## 0.580.0

- Events and medical appointments take a short note — flight numbers, a confirmation code, what to bring. The box sits in the empty space beside the All day switch, so the add and edit windows are the same size and shape they were.
- The note shows on the event when you click it, under the location.
- On the phone, a parent can now file an event under anyone else in the house. The Calendar picker lists My calendar, Family calendar, and each person — the same choice the web’s Whose dropdown has always offered, which is what a child’s appointment or practice needed.

## 0.579.0

- Every movement on the Log workout page now carries its own Rest / skip, Calculator and Log buttons, under a rule of its own. Two movements added to a plan in one go look exactly like two added separately — how they got there no longer changes how they are logged.
- Logging one movement no longer touches the others on the same card: the bench press saves while the incline press stays open, and only the button you pressed says “Logging…”.
- The button names what it is logging — Log weight, Log time — and switches to Edit for a movement already recorded today.

## 0.578.0

- One bar on the companion card instead of two. The row of squares now fills with growth and breaks where each stage ends, so the squares tie straight to raising the creature. The colors still show what earned it.
- Dropped the “growing” caption — a bar that is filling says that already.
- Deepening keeps its own short rail, since it is a separate job from the growth the row is about.

## 0.577.0

- A companion deepened before it was grown no longer holds an egg it never earned. It keeps the glow, but has to be raised to adult before there is anything to hatch — so it reads hatchling, juvenile, adult, then the egg.
- The growth bar shows its stage segments again. They were hidden because a shiny companion was being treated as finished regardless of how little it had grown.
- Deepening now gets a visibly shorter bar in its own right, rather than reusing the full-width growth one.
- The caption just says “A new egg is ready!” — it was describing how the egg was earned rather than what to do next.

## 0.576.0

- A companion in the gallery can be brought back and made your active one again. Whoever was with you goes back to the gallery keeping everything it grew, and the returning one picks up exactly where it left off — then deepens normally once fully grown.
- Growth now survives a spell on the shelf. It is banked when a companion retires and resumed when it returns, so swapping back and forth neither loses progress nor invents it.

## 0.575.0

- Fixes a companion deepened before it was grown being redrawn as an adult. 0.574.0 treated “shiny” as implying adult, so a shiny hatchling got an adult sprite it had never grown into. The stage now always comes from the growth actually done.
- The skill-blend XP bar is back — it was deliberate. Growth sits below it as one segment per stage with a gap between, so the stages read without a label.

## 0.574.0

- Companions now run on one thing: growth. Raise it to fully grown, and that is when an egg appears — never before, so “a new egg is ready” can no longer show up under a hatchling.
- One bar on the card, with a tick where each stage begins. It used to show the skill-blend XP bar, which was neither growth nor eggs, with a separate egg meter underneath.
- Deepening is a phase you work through rather than an instant flourish. Choose it on a grown companion, keep working, and the glow tells you it is finished — which is also when the next egg arrives.
- The three-hatches-a-month cap is gone. Growth paces hatching on its own, and the second limiter only produced states nobody could explain.
- A hatchling can no longer become shiny. Companions already shiny keep their glow.

## 0.573.0

- Do some extra work: adding a lesson now returns to the subject list and confirms what went in, instead of staying put.
- It also no longer skips an assignment. The list drops the item you just added AND the picker was stepping its own index past the one that moved up, so every add advanced twice.
- School work pulled into today keeps the date it was first scheduled for, and says “ahead of Oct 20” (or “moved from”) alongside its due date.
- Work you are behind on is tinted red on the card itself, not only grouped under an Overdue heading that scrolls away.

## 0.572.0

- Fixes the 0.571.0 build failure: a field was read off a query that had not selected it.

## 0.571.0

- Schoolwork completed on a person's card now marks its curriculum plan unit done. Only the admin school-work screen did that, so work finished on the card or the phone stayed “overdue” in the plan review forever.
- Migration 118 repairs the units already in that state, from the task rows that recorded the completion. It only ever sets done, never clears it.
- Fixed ten places in the school and exercise admin screens printing a raw escape (“Both semesters \u00b7 180 items”) instead of the character.

## 0.570.0

- The movement history labels now start in one column and the values end in another, instead of each pair drifting to wherever its own value ended.
- “Most recent” is now “Latest”, matching the phone — which had been shortened to “Recent” to fit, so the two said different things for the same line.

## 0.569.0

- The movement history moved to the right of the entry fields, on the same row, instead of sitting underneath them.
- Three fixed lines now, each answering a different question: Best weight is the heaviest ever lifted (weight only), Best reps is the MOST reps ever done with the weight they were done at — usually a lighter bar — and Most recent is the last session even when it is below both.
- A line with nothing behind it shows a dash rather than disappearing, so the block keeps its shape as you log.

## 0.568.0

- Recent workouts now reads the same on both: the weekday above a 10/5 date, both hard left. The web said “Oct 7” where the phone said 10/7 for the same workout.
- Under each movement on the log card: Best, Best reps and Last. Computed on the server and shared with the phone, so the two can't disagree about your record.
- The REPS tile no longer says “none logged yet” while LAST, two tiles over, shows the same lift at ×2. It means reps AT the record, and the record predates reps being stored — it now falls back to the best rep count logged at any weight.

## 0.567.0

- The weight and reps you just logged now stay in the boxes. They were being cleared on save, so a successful log looked like a failed one until you refreshed.
- Swap moved next to the movement name and picked up a swap icon, instead of sitting across the card.
- Reps moved to sit directly after the weight box rather than hard right. Both changes apply on the home page and the Workouts page — they share one row component.

## 0.566.0

- Reps now save when you log a workout on the web. The box was being filled in and thrown away on the server, which is why the charts showed ×1, Recent workouts showed only a weight, and reopening the day left Reps empty.
- “Edit weight” now actually edits. It was creating a second session for the same day instead of updating the first.
- A swapped movement now keeps the slot it was swapped into, instead of losing it on save.
- All three came from the web having its own copy of the logging code, which had drifted from the one the phone uses. It now calls the same function, so there is only one.
- Reps logged on the web before this were never stored and can't be recovered — reopen the day and enter them, which will now update the entry in place.

## 0.565.0

- The family goal no longer disappears when the month turns. A goal that was picked but never checked off carries forward and shows until a parent marks it done — September's is back, with its votes.
- The goal now shows on the home page for everyone, with this month's progress and, for a parent, a “We did it” button once every kid has finished their month.
- A carried goal is judged on ITS month, not the current one. September's goal unlocks on September's clean days; October starting over doesn't move the finish line.
- Checking off a goal is now enforced on the server. Previously the button was hidden when the gate wasn't met, but the API would still grant it.

## 0.564.0

- The same overdue fix now applies to workouts logged from the phone. The app posts to /api/v1/workouts/log, a different path from the web's, which had no completedOn — so a catch-up logged on a phone still landed on the due day.
- Needs app 0.374.0 to take effect. An older phone omits the field and behaves exactly as before.

## 0.563.0

- An overdue workout now counts for the day it was due but shows as done on the day you actually did it — in the workout-days grid, the progress charts and Recent workouts.
- Before this, logging Monday's workout on Tuesday put Tuesday's weights on Monday's square and dated it 10/5. Adherence still reads the due day, so a missed Monday stays missed.

## 0.562.0

- Log workout on the Workouts page now fills in today's weights and reps, the same as it does from the home page. That copy of the plan was never being handed the logged sets at all.
- Fixes “Loading logged weights\u2026” showing the escape as raw text.

## 0.561.0

- A logged movement keeps its normal row with the weight and reps filled in and the button reading “Edit weight”, instead of collapsing to a tick that hid the numbers.
- Compare orders each person's bars by date, so they read as that person's progression rather than a tidy staircase.

## 0.560.0

- Today's logged weights and reps now fill in on the plan, and the button reads Edit. They were being fetched for every day EXCEPT today, which is the day you are most likely to be correcting.
- Compare stops at the heaviest lift — no solid or dotted line drawn above it.
- A day with three muscle groups splits into wedges, four into quadrants, five or more into bands.

## 0.559.0

- Workout days reaches the current week. It was ending several days short, so this week never appeared.
- Reopening a logged day fills in the weight and the reps you recorded, and the button says Edit rather than offering to log it again.
- A day with three or more muscle groups splits into that many colors instead of showing only the first two.
- Compare no longer draws a second line above the top one when nothing rises past it.

## 0.558.0

- Fixes two workouts with the same name on one day being ticked off together — logging one Back workout marked both, and the second could only be recorded through “log a different workout”.
- A logged row now names the movements you did rather than repeating the muscle group, so a Back card reads “bent over row” instead of “Back, Back”.
- Workouts logged today appear in Recent workouts. They were being excluded outright, which is why your phone showed them and the web did not.
- Opening Recent workouts starts at the top instead of wherever the previous screen was scrolled to.
- On Compare, ×1 is no longer written on every bar (a bar exists because a set was done), the rep count is lighter and tucked against the bar, and the top gridline is solid and labelled when it lands on a round load.

## 0.556.0

- The dotted gridlines on every chart are dark enough to see now, and Compare draws them too, so a bar never tops out over blank space.
- A set with no rep count shows as ×1 rather than ×0 — the set happened, so zero was never the right word for it.
- The reset button on the body map is a reset icon instead of a calendar.

## 0.555.0

- Compare reads in real gym numbers now — 45, 95, 135, 185 down the side instead of quarters of the maximum — with wider bars, centred in the card.
- A muscle group with several movements has one “Additional charts” at the foot of the group, holding one plot with a line per movement, instead of a link and a chart under every exercise.

## 0.554.0

- Compare now draws a bar for every weight a person has lifted, not one bar each — so working up through 155, 175 and 185 shows as three bars climbing, with the reps written above each and the weights down the left.
- Bars are a fixed width and never stretch, the toggle is gone, and names sit centred under each person rather than being clipped.

## 0.553.0

- Compare is a bar per person now instead of a scatter of sessions, with the reps written above each bar and a toggle between heaviest weight and most reps.
- The dots on a movement's chart take its muscle group's color, so the chart matches the body you tapped.
- “Best weight at each rep count” is now “Best reps per weight”.

## 0.552.0

- Both bodies stay on screen now. A lift that only works the back leaves the front grey instead of taking the figure away.
- “Show details” is now “Additional charts”, sits under each movement's numbers, and holds that movement's chart and nothing else.
- “Which lifts are moving” is now “Lift progress”. It and Workout days are always visible at the bottom, and both cover every movement rather than only the muscle you have selected.

## 0.551.0

- Sends the phone what it needs to draw the body map: which region selects each movement, and which muscles it works.

## 0.550.1

- Tapping a muscle now works on any day, not just the one you are training. The page was only being sent today's movements, so every other region had nothing behind it.
- Workout days now covers your whole plan rather than only today's muscle group.

## 0.550.0

- Fixes the body map rendering as two black silhouettes — it was asking for colors by the wrong names, and nothing was being painted.
- The body now opens on everything today asks for, so a day that trains Core and Legs lights both. Tap a muscle to narrow to it, and the calendar button comes back to today.
- Each muscle group has its own fixed color now, the same one on the body, in the heading above its charts, and in the Workout days legend.

## 0.549.0

- Progress now opens on a body. Tap a muscle to see just that group's lifts instead of every movement at once, and the figure shades what the lift works — strongly for the muscle it trains, faintly for the ones it also uses.
- Hip hinges are reached from the lower back and glutes rather than the thigh, so a deadlift is one tap from where you feel it.

## 0.548.1

- Fixes the 0.548.0 build.

## 0.548.0

- A movement can now sit in no muscle group at all. Pick “No group” on it and it charts as its own progress block, named after itself — for lifts like the deadlift that are neither a back lift nor a leg lift.
- Ungrouped movements get their own color and their own name on the Workout days grid instead of sharing an “Other”.

## 0.547.0

- Progress now reads your logged history rather than only your plan, so a rotation or no plan at all still shows what you have lifted. A weekly plan still leads with its own movements.
- The server works out which weekdays the attendance grid should draw — your plan's days, a rotation's working days, or the days you actually trained — so both clients agree.

## 0.546.1

- A movement in a weights plan can now be logged as time or reps, not only as a weight — so a plank asks for a hold and sit-ups ask for a count instead of pounds.
- A held movement is logged as minutes and seconds rather than one “time” box. A single box could not say whether 2 meant minutes or seconds, and the phone read it the other way round — the same plank logged on each differed sixtyfold.
- Added a movement involvement table: what each lift works beyond the group it is filed under, for shading the body map. The group you filed a movement under is still what decides its charts.

## 0.545.0

- Progress is split into one block per muscle group, each with its own numbers and its own plot, so a Core + Legs day reads as two sections instead of hiding movements behind a picker.
- Six equal tiles per movement — record, reps at that record, 30-day change, time since best, sessions (with the date they start from) and your last session. Dates read “29 Sep”.
- “Did you show up” is now “Workout days”: squares colored by muscle group, a row only for weekdays your plan uses, Sunday first, month labels across the top and bigger squares.
- The rep-count card now says why it is empty instead of disappearing — it fills in as reps get logged.

## 0.544.0

- The attendance grid colors each day by the movement logged, so every workout reads on one grid, with a key naming each color. A day with two movements is split between them.

## 0.543.0

- The lift section leads with the numbers — record, 30-day change, time since your best and session count, each in its own tile. No chart until you ask for one.
- The session plot moved under Show details, as the last card.
- Points on every weight chart are smaller.
- “Which lifts are moving” uses a fixed scale, so one movement no longer fills the whole bar.
- The attendance grid has weekday and month labels, a legend and larger squares, and says what a filled square means.

## 0.542.0

- The lift numbers and the Show details views now appear on each person's workout card on the exercise page, where the graph already was. In 0.541 they were only inside the personal menu, which is why they could not be found.
- Weight charts draw one point per session instead of a connecting line — a line claimed a lift on the days between sessions, which were days nobody trained.
- The Compare chart uses points too. It keeps its line-per-person shape; the lift detail cards do not apply there.

## 0.541.0

- The logging page now uses the same three labelled buttons as the phone — Rest / skip, Calculator and Log weight — in the same square tiles.
- Swap sits in a fixed spot to the right of every movement, so it is in the same place whatever the movement is called.
- The weight box is smaller and the same size everywhere, its hint reads “weight”, and reps sit at the right edge.
- Behind the lift numbers there is a Show details link with three new views: best weight at each rep count, which lifts have moved in 90 days, and a 16-week grid of the days you logged a session.
- The swap list is in plain alphabetical order by muscle group, with each group named in bold.
- A muscle group is counted once in the day's workout summary, so two Core workouts no longer read “Core · Core · Legs”.
- Fixed a rep-count chip that printed a raw character code instead of a separator.

## 0.540.1

- Each movement is named once now, right above its own entry fields, instead of twice — once under the muscle group and again over the fields.
- A muscle group is named once per card. Two chest workouts on the same day no longer read “Chest / Chest”.
- One rule between movements instead of two stacked together.
- The workouts row on a person's board lists a muscle group once. Two Core workouts read “Core · Core · Legs”; it now reads “Core · Legs”.

## 0.539.0

- Swapping a movement now works on the web, not just the phone. Each movement in the day's plan has a Swap button; the weight you log goes under what you actually lifted, and the plan keeps the movement it always had.
- The swap list is grouped by muscle group with a heading for each, instead of one long alphabetical run — your movement's own group first, then the rest.
- Logging part of a plan no longer clears the rest of it. A log now replaces only the movements it covers, so splitting a plan across cards is safe.

## 0.538.1

- Two workouts for the same muscle group now share one card — “Chest” once at the top, then each workout with its own fields and buttons underneath. Different muscle groups still get their own card.
- A movement swapped for the day (front squat instead of back squat on the phone) now shows in the planned slot it replaced, with what you lifted, instead of leaving that row blank.
- The lift section now leads with what you are lifting now: each movement's record, how much it moved in the last 30 days, how long since that best, and your last five sessions — with the best weight at each rep count underneath. Every number is a real logged set.
- The lift chart now shows the same movements the phone does (the ones your plan tracks), so the two no longer disagree.
- “Log a different workout” is now “Log an additional workout”, matching the phone.

## 0.537.1

- Fixes the “\u00d7” showing as raw text next to the reps box, and the same thing in the “Loading logged weights” line.
- “Log a different workout” is now “Log something else you did” — it adds an extra workout to the day alongside your planned one; it never replaces it.

## 0.537.0

- Logging a lift now takes an optional rep count next to the weight. The record is still the weight — reps ride along so that 185 × 5 and 185 × 12 stop looking identical, which is where most of the progress between weight jumps was hiding.
- Under the lift chart you now get the record for each movement (heaviest set and the reps it was done for) and the best weight you have actually lifted at each rep count. Real logged sets only, no estimates.

## 0.536.0

- Each missed workout under Overdue now has a “Skip this day” button, so a day you are not going back to can be cleared from where it is shown. Previously the only way was to switch the date picker to that day.

## 0.535.0

- The display name on a profile is now set by a parent only. Everyone can still change their own picture, color and birthday; the name field shows as read-only with a note to ask a parent, and the server ignores a name sent by anyone who isn't an admin.

## 0.534.0

- Making a companion shiny (“deepen”) still costs the egg but no longer uses up one of your three hatches for the month — so you can take it without giving up a new creature. It is also offered once this month's three are gone, which is when it is worth taking.
- A shiny companion now looks it: gold glow behind the creature, a gilded sprite and its name in gold, and it stays shiny in the gallery forever — gold frame, lit cell and a star — instead of being a star you had to go looking for.
- Deepening a companion that is already shiny is no longer possible; it used to consume the egg and change nothing.

## 0.533.0

- The egg meter no longer rounds up to 100% before the egg is actually ready — it now holds at 99% until there is something to hatch, so “100%” always means the Hatch button is there.

## 0.532.0

- A dashboard asked for a particular day now works out that day's reading-goal progress and, for admins, that day's ready Bible rewards — previously both were calculated for the server's today, so a page the phone cached for tomorrow carried today's numbers under tomorrow's date. Today's page is unchanged.

## 0.531.0

- The phone can now hold a complete page for tomorrow: a dashboard requested for a specific day builds that day's schedule, chore badges and reading progress instead of only filling them in for today. Nothing changes on today's page.

## 0.530.0

- Fixed 13 grocery icons that were showing the icon sheet's white card and its caption underneath the picture — sunscreen, sponges, plastic cutlery, paper plates, pain reliever, lotion, hand soap, light bulbs, batteries, allergy medicine, air freshener, first aid and dryer sheets are now just the object, like the rest of the set.

## 0.529.0

- Grocery lines can carry a quantity. On the list, the number button beside an item sets a count from 1 to 99; the line then reads “Distilled water × 10” on the board, in the cart and on the phone. Leave it blank and the item looks exactly as it did before.

## 0.528.0

- Adding an item now offers every item Kairos has a custom icon for — 244 of them — not just the ones your household has bought before, so you can pick “Rotisserie chicken” or “Brussels sprouts” instead of typing it (and it lands on the right icon). Anything already in your catalog wins, so nothing doubles up and there is nothing new for Re-sync catalog to merge.
- Better icon guesses for a few plain words: milk, soda, soup, spices, mayonnaise, frozen vegetables and stir-fry now get their colorful icon instead of an emoji or a box. Run Re-sync catalog once to update items already on your list.
- Admin: the “Re-sync catalog” button is now white, so it reads as a button against the grey page.

## 0.527.0

- Added 30 more grocery icons: chocolate chips, coffee filters, k-cups, plums, pomegranate, cannoli, doritos, sunflower seeds, almonds/cashews/walnuts/pistachios, beef & turkey jerky, protein bar, granola, cornmeal, heavy cream, whipped cream (can & tub), sliced cheese, black olives, distilled water, motor/avocado oil, car oil & air filters, birthday candles, iceberg lettuce, and backpacking food. Chocolate chips and coffee filters now get their own icon instead of a chip bag / coffee bag.

## 0.526.0

- Calendar: flipping the All-day switch now adjusts the dates/times sensibly — an all-day event turned timed gets a real time span instead of an invalid zero-length one, and a midnight-boundary timed event turned all-day no longer gains a day.

## 0.525.0

- Web calendar: all-day events now have Starts and Ends date fields, so you can create and edit a multi-day all-day event (e.g. a vacation Sep 29 → Oct 2) on the web, matching the app. Dates are inclusive — a one-day event shows the same start and end.

## 0.524.0

- All-day events: a one-day all-day event now shows the same start and end date (not the next day), and multi-day all-day events (e.g. a vacation) now save their full span instead of collapsing to one day. Changing an event’s end date no longer drags the start date with it.

## 0.523.0

- Calendar editing now uses the event’s real start and end (day + time), so an overnight event like 10 PM → 1 AM opens as the whole event instead of a single day’s slice. Save is disabled while the end is before the start.

## 0.522.0

- Calendar: an event ending at midnight now edits correctly as 12:00 AM the next day instead of showing 11:59 PM, and saving a title-only change no longer alters the end time. Editing an overnight/multi-day event keeps its real end date. The offending time turns red when the end is before the start.

## 0.521.0

- Fixed store icons showing as raw text (like “kairos:warehouse-club”) instead of the picture on the shopping board, the store cart view, and the add-to-store picker.

## 0.520.0

- Updated the bottled-water icon to a clean transparent version (no box around it).

## 0.519.0

- Removed the white box/border around the bottled-water icon so it is transparent like every other icon.

## 0.518.0

- Added 12 juice & drink icons: orange, apple, grape, and cranberry juice, lemonade, sweet tea, iced tea, kombucha, hot chocolate, chocolate milk, apple cider, and coconut water. Orange juice now shows a real orange-juice bottle.

## 0.517.0

- Fixed store icons showing as a broken image — the icon value was being cut to 8 characters, which mangled the new icon names. Re-pick the icon for any affected store. The store icon picker now shows the icons much larger so they are easy to tell apart.

## 0.516.0

- Retired the old black monochrome icons: juice, oil, soda, sauce, and other generic items now show a colorful emoji (orange juice is a juice box now). Run Re-sync catalog once to update items still showing the old icon.

## 0.515.0

- Fixed the 12 store icons (they had the name baked into the picture) and added 29 new icons: drinks (milk carton, coffee, wine, beer, and spirits) and seafood (salmon, tuna, tilapia, shrimp, crab legs, lobster tail, scallops, and more). All searchable and auto-guessed.

## 0.514.0

- Fixed six prepared-meal icons (fajitas, stir-fry, mac and cheese, frozen pizza, tacos, soup) that had a stray word baked into the bottom of the picture.

## 0.513.0

- Store icons: pick from a set of colorful store icons (warehouse club, big-box, supermarket, pharmacy, farmers market, delivery, and more) in the store admin, and stores now show that icon everywhere instead of an emoji-only field. Assign e.g. Costco → warehouse club, Walmart → big-box.

## 0.512.0

- Re-sync catalog now upgrades hand-picked items to the new colorful icons when one exists (e.g. feta, ravioli), instead of skipping every manually-set icon. Icons you deliberately set to a colorful icon are still left alone.

## 0.511.0

- Added 173 colorful custom grocery icons (olive oil, ravioli, ziti, brisket, ribeye, cold cuts, italian bread, potato/onion varieties, cheeses, canned goods, prepared meals, household & personal care, and more). The list now auto-picks the specific icon for these items, and they’re all in the icon search picker. 12 store icons are bundled for a stores update next.

## 0.510.0

- Grocery icon picker is now a searchable pool of ~125 icons — type “feta”, “vitamin”, “juice” etc. to find one (the box searches now; you can still paste an emoji). Auto-guess also recognizes more items: feta and other cheeses, magnesium and other supplements, and sports drinks.

## 0.509.0

- Workout plan editor now shows a Weekly / Rotation switch at the top so it’s clear both can run at once — “Add a rotation” when there isn’t one, and “Stop rotation” to turn it off (kept for later). No more “use a rotation instead” wording that implied one-or-the-other.

## 0.508.0

- A weekly plan and a rotation can now run at the same time — e.g. weights on the weekly plan and HIIT on the rotation, both on the same day. A rotation no longer replaces the weekly plan. Each can be paused independently (pause the weekly plan, or stop the rotation) and turned back on without losing it.

## 0.507.0

- The Android weekly-plan editor can now set its start date too (matching the web), via a new plan-start endpoint.

## 0.506.0

- Weekly workout plans can be given a future start date (on the web plan editor): pick a day and the plan won't prompt or count as overdue until then. Default is unchanged — active now. Handy for scheduling a revised plan to kick in next week.

## 0.505.0

- You can now switch between a weekly plan and a rotation without losing either — stopping a rotation keeps it (and its cycle) saved, and switching back restores it, and your weekly plan is preserved the whole time. Added a “Use a rotation instead” switch on the web weekly-plan editor (it already had “Back to weekly plan”).

## 0.504.0

- Fixes a false "overdue workouts" backlog after building or changing a weekly workout plan. Past days were being judged against the current plan's exercises, so a plan you set up recently made earlier days (already worked out under the old plan) look overdue. A day now only counts a workout that existed on that day. Clears itself on load — no history is affected.

## 0.503.0

- The Android rotation editor can now set the cycle start date (defaulting to today), matching the web. Setting it to today is the clean way to start an edited plan fresh and clear any leftover overdue prompts.

## 0.502.0

- Fixes a false "overdue last week" workout backlog after editing a rotation plan. Changing your rotation (adding, removing, reordering, or re-resting a slot) now starts the edited plan from today instead of re-scoring already-passed days under the new shape. To clear an existing false backlog, re-save the plan or set its start date to today.

## 0.501.0

- Better grocery icons for the items emoji handled poorly: soda and juice are now bottles (not a fountain cup and a juice box), plus real product icons for yogurt, flour, sugar, spices, oil, sauces/condiments, cleaning spray, soap/shampoo, tissues, diapers, and pet food. These use bundled Material Design Icons (offline, no external service). Requires the Android app updated to 0.315+ to show them.

## 0.500.0

- Smarter grocery icon matching: a multi-word item now takes the icon of its main word, so "cherry tomatoes" is a tomato (not a cherry) and "apple juice" is juice. Items the matcher isn't sure about are flagged "needs review" in the grocery admin so you can confirm or fix them; anything you set or confirm is kept and never re-guessed. Removed the separate lock control (setting an icon now locks it on its own) and fixed custom icons being cut off when chosen from the picker.

## 0.499.0

- Home School and Chores cards now say "Nothing due today" when nothing is overdue or due today, instead of headlining the get-ahead backlog as a count (e.g. "180 to get ahead"), which was unclear and misleadingly large. Work-ahead items still show in the card's Get ahead section.

## 0.498.0

- Grocery admin: pick an item’s icon from a palette of the ones the app knows (custom images included, shown as images now instead of their “ic:…” code), and lock an icon so a catalog re-sync leaves it alone. Choosing an icon locks it automatically; the lock toggle on each row releases it back to re-sync.

## 0.497.0

- Extends offline-create idempotency to calendar events and recurring tasks, the two creates that were still outside it. A calendar event created offline now carries a client id, is de-duplicated on a retried/lost-response create, and returns its id so the app reconciles it like every other item. A recurring task retried after a lost response no longer creates a second series. Also returns the existing row instead of erroring on a rare concurrent duplicate grocery add.

## 0.496.0

- Server-side idempotency for offline creates. A create the app retries after its response was lost (the row was saved but the id never made it back to the device) is now recognized by the client id it carries and returns the existing item instead of making a duplicate. Covers books, groceries, money entries, tasks, and school work. No visible change; it closes the last duplicate-on-reconnect edge in the Android offline sync.

## 0.495.0

- Create endpoints (add book, grocery, money entry, task, school work) now return the new item’s id. No visible change on the web; it lets the Android app reconcile an item created offline to its real server id, so a follow-up action can’t reference an id the server never had.

## 0.494.0

- Calendar subscriptions: a “Force this length on every event” toggle in edit mode. Turn it on and set the length (e.g. 75) and every event from that feed uses it, overriding whatever end time the feed publishes — for league feeds that send a wrong or short game length. Saving re-syncs the feed so games update immediately.

## 0.493.0

- Two fixes. (1) School dots now match everywhere: the card, progress page and admin overlay use the subject's color instead of a leftover per-class color, so a subject looks the same in the editor and on the cards. (2) Calendar subscriptions: in edit mode you can set a “default event length” per feed — feed events that publish only a start time (like 75-minute hockey games) get that length instead of the old fixed 60 minutes. Saving re-syncs the feed so existing games update right away.

## 0.492.0

- Subject colors editor reworked to the model you wanted: the SUBJECT is the color group, and CLASS NAMES hang under it. Geometry + Pre-Algebra sit under Math and share its color. Press Edit, then drag a class onto another subject, ↑ to give a class its own color, rename / add / recolor subjects; classes with no subject sit in an “Unassigned” bucket. Moving a class name moves it for every student who has it. Colors now live on the subject (the base-subject layer is retired) — a subject's color may look different than before since grouping changed; re-pick any you want in the editor.

## 0.491.0

- The Subject colors editor is now organised by base subject. Base subjects are real, editable groups with a color, and each subject hangs under one (Science → Biology, Geology, Science; Math → Geometry, Pre-Algebra). It's read-only until you press Edit; then you can drag a subject onto another group, promote it to its own color, and rename / add / recolor groups — everything alphabetical. Colors flow to the school card, app home card, progress page and admin overlay. The migration builds the groups from your existing mapping.

## 0.490.0

- Five more subject colors to choose from: light green, bright yellow, dark yellow, dark orange and brown. The warm ones sit near the holiday-marker amber, so they're kept distinct from it and placed last — auto-assignment still reaches the clearly-different cool colors first, and these are mainly there to pick in the Subject colors panel. (Bright yellow is faint on white, so use it sparingly.)

## 0.488.0

- More variety in the subject-color palette — spread across more distinct hues instead of clustering in near-identical blues, greens and purples (and the pink that was quietly collapsing into cyan is gone). Still steers clear of red and the holiday/vacation ambers.

## 0.487.0

- Admin can now edit subject colors. A “Subject colors” panel on the school structure page sets each subject's base subject (share one color with everything under it — Geometry + Pre-Algebra = Math) and, optionally, an exact color that breaks a subject out of its group. So Grammar / Writing / Handwriting can each get their own color while staying under Writing. Changes apply everywhere colors show.

## 0.486.0

- School colors are now grouped by BASE SUBJECT. Different class names under the same base share a color — Geometry and Pre-Algebra are both Math, Geology/Biology/Science are all Science, etc. — and the same color is used everywhere it appears: the school card dots, the app home school card, the School progress page, and the admin year-calendar overlay. A subject with no base keeps its own color. Ships the base-subject mapping (Math, Science, Foreign Language, History, Writing); a way to edit it in the admin is coming next.

## 0.484.0

- School subjects now have a consistent color. Each subject gets a fixed color from its place in the shared subject order, so the same subject is the same color for every student (a student missing a subject no longer shifts the others), and a subject added later just takes the next color. The School card dots and the admin year-calendar overlay both use it, so they finally match instead of the card showing grey.

## 0.483.0

- Companions: the monthly egg limit is now 3 (was 2). When an egg is full but you've used up the month's hatches, the character now says the next egg can be hatched next month, instead of a full bar with no hatch button.

## 0.481.0

- Reading goals now show on the home page. A “Book reading” section under Bible reading — on both the person page and the app home — lists each book with an active goal and a progress bar toward that goal's page, measured across the goal's segment (the previous goal's target up to this one's, or your position when the first goal was set). Once a goal's date passes without you reaching it, the bar and percentage go red. Adds the migration and moves reading off the character screen.

## 0.478.0

- Added a settings endpoint for the reading-goal reminder lead (how far ahead the next reading goal surfaces on the reading button), so the app's Default reminders screen can read and set it. No visible change on the web.

## 0.477.0

- The dashboard now reports a workout overdue count by the scheduled-workout rule (a scheduled workout whose exercises weren't logged), so the app's Workouts home button shows the right number — matching the log screen — instead of the task-status count that missed a lift you skipped on a day you logged something else.

## 0.476.0

- The separator on the home Workouts button is now the same “·” character the School and Chores cards use, so its size and weight match them instead of being a heavier filled circle.

## 0.475.0

- The home Workouts button now matches the School card: overdue first (in red), then today's workout names, separated by a small black dot — and the redundant “Workouts” line beneath it (it's already the section header) is gone.

## 0.474.0

- The home Workouts button now shows its “N overdue” count in red right away, without having to open it — the count is computed on the server and passed in, instead of only being fetched once the overlay opens.

## 0.473.0

- The home page now has a single Workouts button instead of a row per workout. It lists today's workout name(s) with a dot between each (up to three, or two when something's overdue), plus “N overdue” in red, and opens the full log overlay — today's plan and the overdue section — on tap.

## 0.472.0

- Overdue workouts now track the scheduled workout itself, not just “did you work out that day.” If a day's workout task was completed by something else — a sport confirmation, an ad-hoc log — the scheduled workout still shows as overdue when its own exercises were never logged. Fixes a missed lift being hidden because a sport was logged the same day.

## 0.471.0

- Overdue-workout fix, corrected. The backfill now runs whatever start day the caller passes — the dashboard was calling the generator with “today,” which skipped the backfill entirely — so a missed Monday now shows alongside a missed Tuesday. Also, workout cards no longer print the exercise name twice: the field label is dropped on single-exercise cards (the name is already in the card subtitle), which lines the log button up with the entry field.

## 0.470.0

- Fixed overdue workouts. A scheduled day that passed without the app running the task generator that day never got its task, so it couldn't show as overdue — the generator now backfills the overdue window (guarded so a brand-new plan doesn't invent missed days), so multiple non-expired overdue workouts all show. Also, in “Log a different workout” the Type and Exercise pickers now sit on one row (Type narrow, Exercise wide) instead of stacked.

## 0.469.0

- The home-screen “Log workout” overlay header now matches the workouts page: it reads “Log workout” with the date pill on the same line to the right, instead of the workout name over a “Logging for…” line with the date in a separate field below.

## 0.468.0

- Workout logging: the overdue section now reads “Overdue workout” or “Overdue workouts” depending on how many there are, and the redundant “(today’s max)” next to each weight field is gone — the placeholder inside the box already says it.

## 0.467.0

- Reading-goals server API (part 2). Books now carry their goals in the reading payload; adding or editing a book can create, update or remove goals, and an edit preserves a goal's completion. Saving progress auto-completes any goal whose page you've reached (and un-completes it if you page back). A new endpoint returns the reading action items — the current goal per book plus any already inside the reminder lead. No visible change yet; the app UI is next.

## 0.466.0

- Groundwork for reading goals (part 1). Adds a reading-goal record to each book — reach a page by a date, optional and sequential — and a setting for how far ahead a goal surfaces as a reminder. Ships the database migration; no visible change yet. The fullscreen add/edit and the reading button follow in the app.

## 0.465.0

- The app's family-goal API now sends the monthly clean-days model (each child's clean days, the month target, and the family progress bar), so the Android co-op screen can match the web instead of showing the old tier language. No visible change on the web.

## 0.464.0

- Moved the “days to finish the month” control off the family-goal screen — where a child could change it — onto the admin-only “Scoring & rewards” page, next to the reset. Both real settings now sit behind admin auth in one place, and the page says so. The family-goal screen just shows the goal.

## 0.463.0

- Simplified the scoring admin page and fixed its navigation. Removed the projection sliders and the reward-window-length setting: they only existed to help pick a season length, and the reward is now simply monthly, so they were redundant and confusing. The page — renamed “Scoring & rewards,” including its menu card — now explains the two clocks plainly, says outright that it all runs on sensible defaults with nothing to set up, and keeps only the two real controls: a fresh-start reset and a read-only tuning snapshot. Its back button now returns to the admin menu instead of the home screen.

## 0.462.0

- Clarified scoring, dropped the “season” jargon (stage 3). The admin page is now “Scoring & rewards” and spells out the two clocks in one place: levels, XP, streaks and companions are all-time and never reset, while the family reward runs this month and starts fresh on the 1st. The “scores count from…” control moved off the setup page into that admin page, next to the reward-window length. And “Season · Tier” on the summary and person pages now reads “This month.”

## 0.461.0

- Egg rarity reworked (companion rework, part 3). Which creature you get is still random and never a duplicate, but the odds of a rarer one now rise with your current streak instead of a season tier, on a steeper curve — and rares and legendaries stay genuinely special even at a long streak, so pulling one is a moment. A pity rule guarantees a non-common after four commons in a row, so dry spells always break. The tell is visual, not text: the next-egg meter glows in the rarity color your streak is unlocking — slate, then blue, purple, gold — so a strong streak visibly makes the egg more promising.

## 0.460.0

- Fixed the companion card on the home and summary screens clipping its contents: with the new next-egg meter added, the fixed-height card was too short, so it now grows to fit the creature, its stage, the XP bar and the egg meter.

## 0.459.0

- Companions now hatch as babies and grow up (companion rework, part 2). A creature's stage — hatchling, juvenile, adult — is driven by clean days since it hatched (about a week per stage, a little faster with perfect weeks), so it's a real journey and fair whatever a child's load. The character gallery now shows each creature at the stage you've actually raised it to instead of always the adult; a shelved creature keeps the stage it reached.

## 0.458.0

- Companions now show a “Next egg” meter under the active creature, so a new egg is something you watch fill and earn rather than something that appears out of nowhere. First piece of the companion rework.

## 0.457.0

- Family goal, reworked (part 1): it is now a monthly, sticky goal instead of a live tier that flickered. A child “finishes their month” by building up clean days — days where they completed everything assigned — which only ever counts up, never drops, and is fair whatever the load, since every child has daily chores and Bible to finish. The family bar climbs steadily toward everyone finishing and no longer swings from “3 of 4” to “2 of 4” on an off day. The admin control now sets “days to finish the month” instead of a season tier.

## 0.456.0

- Season planner: added a “Scoring snapshot” button that dumps everyone's live scoring numbers — level and XP, this season's tier and completion, streaks, companion, and each person's weekly XP broken down by domain — as JSON to copy out for tuning. Also clarified the two season-length controls: the top slider is now “Preview a length” (a projection that sets nothing), and the box below is “Set the season length” (the one that actually applies).

## 0.455.0

- School card fixes: an overdue assignment no longer shows its due date twice — the grey “due” in the detail line is dropped when the red overdue “due” is shown (the app already showed it once). And “Add assignment or test” now opens as its own overlay on top of the School card, instead of an inline box that overlapped the card behind it.

## 0.454.0

- School admin: the “‹ School” back link is now a colored button, not faint text. On the year calendar, a student's classes keep the same order no matter which student you're viewing (by subject setup order), and each class is guaranteed its own color — older classes that shared a color now get distinct, non-reserved colors per student on the overlay. And the “after class” attendance prompt on a student's card now shows when it met (Today, Yesterday, the weekday, “last week”, or a date once it's a couple of weeks old), while a sport/subscribed-event prompt shows the date next to the day.

## 0.453.0

- School admin: the “‹ School” back link (Curriculum, Year calendar, Classes and Work pages) is now a bordered pill button so it's easier to spot as a way back. And imported classes are now given a distinct color per student automatically — chosen to avoid that student's other class colors and to stay clear of the reserved calendar colors (past-term-end red, and holiday/vacation amber), so two of a student's classes no longer land on the same color.

## 0.452.0

- Up-for-grabs chores can now be limited to who they're available for. New PoolEligibility table (migration 100) and an admin "Available for" picker per shared chore; no rows means everyone. The Chores-page roster now lists every eligible person (even those who've never done it, shown with no last-done), and the app home card only shows a shared chore to people it's available for, tells them if they've never done it, and flags whoever is furthest behind (never counts as furthest) so the app can badge "your turn".

## 0.451.0

- Fix the app home-page up-for-grabs "last done" value: it now reports the viewing user's OWN most recent completion using the real completion time (completedAt), matching the chores-page table, instead of the household's most recent scheduled due date (which read too many days ago).

## 0.450.0

- More chores data for the app: up-for-grabs home cards now include how long ago the chore was last done (any person) and its cadence; the Chores-page always-open section is now per-chore participation for the week (counted from actual completions, not the unused ChoreLog); and shared/always-open chores carry their icon so the app can show a badge. No web UI change.

## 0.449.0

- Chores page (app): the shared-chore section is now “Up for grabs” and, on parent/admin phones, sits right under “This week” above the weekly rotation. Each up-for-grabs chore lists everyone who has done it with how many times (last 90 days) and when they last did it, most-recent first — so whoever's overdue to pitch in sinks to the bottom. Always-open chores become a simple per-person weekly tally. No web UI change; this adds the data the app reads (per-chore participation + always-open weekly tally).

## 0.448.0

- School page: completed assignments now show a green check in front of them, so you can see at a glance what a child has finished versus what is still due — even when they're not at 100%. (Home cards are unchanged.)

## 0.447.0

- Fixed: editing a repeating event with “all events” and changing the day or start date now actually moves the whole series (it was snapping back to the original day). “This and future” already worked; this makes “all events” match. Applies to both the web and the app.

## 0.446.0

- Week/day view now keeps the hours where you left them when you page between weeks or days, instead of re-scrolling to each week's earliest event — so a recurring meeting stays at the same spot and you can flick through weeks to see when it moves. (All-day events still nudge the grid down as before.)

## 0.445.0

- Event name field no longer auto-opens its dropdown when the form opens (the cursor no longer lands in it) — it opens when you click it, like the location field.

## 0.444.0

- Moved the event-search control above the calendar as a small magnifying-glass icon just left of the week/day/month switcher (out of the sidebar).

## 0.443.0

- Event search moved to the shared/tablet calendar (removed from the personal view). Search results are now clickable to edit the event (recurring events open at their first occurrence with the this/future/all scope), and each result has a delete that removes the whole series after a confirm.

## 0.442.0

- Added a search icon (magnifying glass) to the calendar toolbar: it opens a full-screen event search that lists matching events grouped by year (agenda style), across all dates — handy for finding an event or checking whether one still exists.

## 0.441.0

- The Whose, Type, Repeats, Ends and repeat-unit dropdowns on the event form — and Student, Type, Class type and Semester on the class form — now use the app’s rounded styled dropdown (matching the name/address/date/time pickers) instead of the browser’s square native menu.

## 0.440.0

- Count-limited repeating events (“repeat N times”) now keep their total when edited with “this and future”: the forward part gets the remaining count after the occurrences already past, instead of restarting the full count from the edit date (and the app no longer drops the count entirely).

## 0.439.0

- Editing a repeating event no longer requires admin unlock — removed the “only a parent can edit a repeating event or a birthday” block that was stopping edits. Editing also can no longer blank an event’s owner (“Whose”): if the form doesn’t send one, the existing owner is kept.

## 0.438.0

- “All events in the series” now consolidates a series that had been split by earlier “this and future” edits into one clean series anchored at its first occurrence, clearing moved/deleted occurrences — matching how “this and future” already reconnects. All three edit scopes now behave consistently, and the recurrence end date stays correct.

## 0.437.0

- Fixed the recurrence end date (“Ends → On a date”) showing a wrong, earlier date when editing a series that had been split by a “this and future” edit. The edit form now shows the ongoing series’ end date instead of an older split-off piece’s capped date.

## 0.436.0

- “This and future events” now reconnects the whole series: it consolidates every split-off piece from the edit date forward into one series and restores occurrences that had been moved or deleted in that range, so a series with changes in the middle resets cleanly (previously it could leave the series disconnected). A warning on the edit form notes that later moved/deleted occurrences will be reset.

## 0.435.0

- Weekly events: “On these days” is now single-select and moves the start/end date to the day you pick, so the whole series (and future occurrences) actually shift to that weekday — fixing “this and future” edits that change the day. A new “Allow multiple days” tickbox restores multi-day selection when you want it.

## 0.434.0

- Fixed two repeating-event bugs. Deleting a whole series now removes every part of it, including pieces split off by earlier “this and future” edits (previously only the matching-time occurrences were deleted). And a “this and future” edit that moves the event to a different weekday now works — the series repeats on the new day instead of losing the moved occurrence.

## 0.433.0

- Editing a repeating event now offers “This and future events” alongside “This event only” and “All events.” It splits the series: occurrences before the one you edited stay exactly as they were, and this one and every later one take the change.

## 0.432.0

- Calendar event names are now a combobox: type anything (it saves), and matching names you've used before appear below as you type. The list of names is remembered automatically from every event and can be tidied — fixed spelling, merged, normalized — on the new Admin → Event names page (alphabetical, web-only). Classes keep their subject dropdown, unchanged.

## 0.431.0

- Removing a workout from a plan in the plan builder now asks for confirmation first. The class Subject field is now a styled dropdown (matching the Student picker) instead of the raw browser autocomplete list — you can still type a brand-new subject to create it.

## 0.430.0

- Device-token rejection now returns split error codes (missing_bearer / invalid_token / device_revoked / device_expired) instead of a single unauthenticated, so the phone can tell a missing/racing credential (never drop enrollment) from a genuinely dead one, and logs show which. Login/reauth wrong-password and ingest keep unauthenticated. Additive — older apps treat unknown 401 codes as recoverable, so it is safe to deploy before the app updates.

## 0.429.0

- Game-time ingest now stores a per-title platform (e.g. PC vs console) sent by the collector, so the PC/console split is queryable. Additive — existing rows stay null and older collectors are unaffected.

## 0.428.0

- Web log workout now shows an Overdue section too (matching the phone): past days whose workout is still pending appear at the top with a light-red tint, each logging to its own day, on both the dashboard workout card and the Workouts page. Honours the same clearing rule, so aged-out workouts drop off.

## 0.427.0

- Overdue workouts on the log page now honour the same clearing rule as the dashboard: a missed workout that has aged past the overdue window (its weekday came around again) no longer shows as overdue.

## 0.426.0

- App workout log: the plan payload now includes overdue workout days (past days whose “Worked out?” prompt is still pending), each with its own scheduled plan, so the phone can show an Overdue section.

## 0.425.0

- The workout card that opens from the dashboard now has the same Date picker as the Workouts page: pick an earlier day to log a back-dated workout, with that day's scheduled plan and any weights you already logged pre-filled.

## 0.424.0

- Logging a workout for an earlier day now pre-fills the weights you already recorded for that day (like the phone) — pick a past date in Log workout and the plan comes back with those numbers filled in, ready to review or re-log.

## 0.423.0

- Logging a workout for an earlier day now shows that day's scheduled plan with per-movement weight logging (like the phone), not just a “mark done” button — use the Date picker in Log workout to pick a past day.

## 0.422.0

- The day's workout now lists every planned block — a Legs + Chest day reads “Legs · Chest” on the phone's home workout row instead of just the first block.

## 0.421.0

- School pace fix (root cause): “falling behind” now treats a lesson as done when its task is complete — not just the plan's internal skip flag, which normal completions never set, so finished past lessons were being counted as behind.
- Student work: lessons marked done on upload (skipped units that have no task) now show as completed items, so every lesson appears. Added a “Hide complete” toggle next to Edit completion.

## 0.420.0

- Student work (formerly “Open work”) now shows completed work too: inside each student's subject, completed work is listed first (green, “complete”), then late (orange), then upcoming. A pencil in the top right turns on a completion-edit mode whose only control is a checkbox to mark each item complete or reopen it — nothing else is editable there.

## 0.419.0

- Year-calendar overlay, take two: past-term-end days now key off each class's term-end date, so scheduled days that land after the term end show red (previously only unscheduled overflow did, which was empty here), and the calendar extends to the last day a class actually occupies — so an overflow into June now renders June.

## 0.418.0

- Year-calendar overlay: the calendar now extends past the term end to show a class's overflow days (they were being computed but had no month to render in), the overflow projection skips holidays and vacations rather than only weekends, and a reddish class color is shown in a substitute so red stays reserved for “past term end” (now marked with a ring so it never blends into a red class).

## 0.417.0

- School pace now reads from each unit's actual scheduled date: a class is “falling behind” only if a unit dated before today is still undone, “getting ahead” if a unit dated after today is done, and on schedule otherwise — so today's still-pending work no longer flags behind.
- Admin plan view (published plans): completed work is now listed first with a green “complete” marker, overdue units show in orange, and upcoming work is unchanged.

## 0.416.0

- Category progress bars now read Bible reading, Chores, School, Workouts on both the dashboard and the phone. Fixed School missing from the phone's bars and score — it now counts there too, matching the web.

## 0.415.0

- School pace fix: a class is no longer flagged “falling behind” just because today's work isn't done yet — you have all day, so today counts as on schedule. Behind now means unfinished work from earlier days; “getting ahead” shows when you’ve done future work early; on schedule shows no tag.

## 0.414.0

- Fix: Up for grabs and Always open chores now show on each person's Chores card on every device — they were only loading on personal (phone) devices, so they were missing when viewing a person's card on the shared dashboard. The card also opens when a person has only those (no assigned chores due today).

## 0.413.0

- Chore badges: a chore can now carry a small glyph — grass or water — set in the Chores admin (on the master list or a pool chore). It shows after the Chores summary line on the day the chore is done: once for a one-time chore, ×N for an always-open one done several times. Appears on both the web card and the phone.

## 0.412.0

- Up for grabs and Always open now live on each person's Chores card instead of the home dashboard: a single “Done” on your card claims and completes a pool chore for you in one tap — no name-picker, no separate claim step — and Always open logs one completion for you with a running ×N count.
- App API: added a chore "claim-complete" endpoint so the phone can one-tap an up-for-grabs chore the same way.
- Added grass and water chore-badge icons (green / blue) ahead of the completed-today badges.

## 0.411.0

- Each person's Chores card now includes Always open and Up for grabs (ordered Overdue → Today → Always open → Up for grabs → Get ahead), and the card shows an up-for-grabs line — the chore name if one is available, otherwise “Up for grabs chores are available”.

## 0.410.0

- App API: added a chore "release" endpoint (release a chore to the household pool), so the Android Chores screen can offer Release like the web. (No web change.)

## 0.409.0

- App API: added a school "add to today" endpoint so the Android app's “Do some extra work” flow can pull an upcoming lesson into today and reschedule (matching the web). (No web change.)

## 0.408.0

- App API: the dashboard now includes the person's school card (per-class progress, get-ahead, and the school-year end date), so the Android home School screen can show the full detail. (No web change.)

## 0.407.0

- App API: the dashboard now includes each person's chore get-ahead work, so the Android home Chores card can offer upcoming chores to do early. (No web change.)

## 0.406.0

- App API: the School endpoint now returns each child's live card data — per-class projected finish, ahead/behind pace, and catch-up, plus get-ahead work and the school-year end date — and its stats report progress against work due so far. (Backs the Android School cards; no web change.)

## 0.405.0

- Chores now have a pop-up card like School: overdue (carried-over) chores at the top, then today's, then get-ahead — with “Complete for today!” in green once they're cleared. This declutters the home screen.
- Overdue items no longer pile into one “Carried over” list — an overdue Bible reading, task, or workout now sits under its own category, oldest first, above today's items.
- Fixed “Complete for today!” on the School card (it now goes by what's still pending, so finishing the day's work shows it).
- The add assignment/test button is now in the theme color.

## 0.404.0

- Lessons that don't fit the semester now get real dates past the term end (spilling onto the next weekdays, shown in amber in the view-class list) instead of being dropped as “won't fit,” matching the finish date on the home card. Republish a class to apply it.

## 0.403.0

- Home category headers now use the side-menu icons (Bible reading, Chores, School, Workouts) and line up correctly; sections are ordered Bible reading, Chores, School, Workouts.
- The School button shows “Complete for today!” in green once the day's school work is done.
- The “add assignment or test” button moved off the bottom of the home screen into the School overlay, top-right.
- Fixed a stray bullet that appeared next to the workout row.

## 0.402.0

- Fixed a scheduling bug where republishing a class could leave lessons that no longer fit the term still carrying a date from a previous publish — so two students in the same class could show different “won’t fit” lists. Overflow lessons are now consistently cleared on every publish.
- The view-class screen now has a link back to Curriculum & schedule.

## 0.401.0

- Projected finish dates on the School card are now computed from the real remaining schedule: the leftover work is laid out from today at the class's pace, and anything that won't fit the semester projects to a real later date — so a class that runs long shows when it will actually finish, and finishing work early pulls the date in.
- “Getting ahead” / “falling behind” now compares completed work against where the plan expects you to be by today, not whether the class happens to end early — so a class that's simply scheduled to finish early no longer reads as “ahead.”
- Fixed the catch-up tip math (it accounts for no-school days and only suggests a pace that actually lands on time).
- School page stats now show progress against work due so far, not the whole year: each person and subject reads completed-of-due-to-date (e.g. “3 of 4 due so far”), with overdue called out — so a freshly-loaded semester no longer looks like “0 of 256.”

## 0.400.0

- The School page is decluttered: each person's card now shows just what's overdue, what's due today, and this week's classes that meet on the calendar — not every upcoming lesson. Items read subject-first. The progress/stats section is unchanged.

## 0.399.0

- School card: each item now reads subject-first (class on top, lesson details below), the school-year end date is in the theme color, and each subject shows a “falling behind” (orange) or “getting ahead!” (green) tag once there's a real gap. For a class that won't finish in time, tap its projected finish date for a catch-up tip (e.g. “do 2 a day for the next 10 school days”).
- Published plans can be unpublished to edit and republished without losing completed work — republishing moves dates on the existing assignments instead of recreating them.

## 0.398.0

- School card polish: the school-year end date shows at the top, each subject shows its projected finish date (orange when it lands after the year ends), and “Get ahead” is now “Do some extra work.” Working ahead pulls a lesson into today (“Add to today”) to tick off with the rest — tap the subject again to add another. School work can't be deleted from the home page (admin-only). The back-to-subjects control is clearer.
- Publishing a plan now returns you to Curriculum & schedule, and on that screen the import section sits above the build-a-class form.

## 0.397.0

- The School section on the home page is now a pop-up card: tapping it opens an overlay with overdue, today, progress, and get-ahead all in one place, instead of expanding inline. It sits right below Bible reading and above Workouts, and the colored dots on the home page now match each section's side-menu icon color.

## 0.396.0

- School admin tidied: the landing page uses the standard admin tiles with icons, and “Terms & classes” is now “Classes & subjects.” Setting up the year, the “add classes” step now opens the upload/build screen, which shows the year calendar on top so you can see how a class lays out once imported.
- Open work is now collapsible — tap a student to see their subjects, expand a subject for its scheduled work. Lines are clean until you hit Edit; each subject also has a Compress schedule button to pull its remaining work earlier.

## 0.395.0

- Build a class without a CSV: Curriculum & schedule has a form to set up a class — pick the student, term, days and start, then either generate numbered lessons (with a test every N) or type a list of items (prefix a line with TEST: for a quiz). It creates a draft you review and publish like any other.

## 0.394.0

- Vacations vs. school work: when a vacation on the calendar overlaps the school year, School admin asks whether to shift school work off those days (the default) or keep school running through it — and remembers your choice. Also fixed all-day vacations counting one day too long in scheduling.

## 0.393.0

- Planned break reminders: before a planned break arrives, School admin shows a reminder to confirm it. “Taking it” keeps the days off; “Not taking it” cancels the break and pulls school work into those days so the plans re-fit. A break already covered by a real vacation is skipped (no nagging).

## 0.392.0

- Working ahead now compresses the schedule: when a student completes upcoming school work early, the rest of that class's remaining work slides earlier so it finishes sooner (and a class that was overflowing can re-fit). Overdue work never reshuffles the schedule — only getting ahead does.

## 0.391.0

- School work is now one card on the home page instead of scattered through the day. It opens to show overdue and today's work, each subject's projected finish against a finish-by goal (the end of Spring), and the get-ahead flow — nudging you to work ahead to hit the goal.

## 0.390.0

- School admin tidied up: instead of one long page, it's now a short hub with four areas — Set up school year, Terms & classes, Curriculum & schedule, and Open work — each on its own page.

## 0.389.0

- Holidays off school: the Set up school year screen now lists the year's holidays with a checkbox for each — uncheck the ones that aren't school days off, and scheduling/the calendar respect it.
- Classes on the calendar: pick a student, then a class, to overlay that class's days on the year calendar in its own color, with any days past the term end shown in red.
- Date pickers on the school-year screen now match the rest of the app, and a planned break with no name saves fine (it just needs dates).

## 0.388.0

- Year calendar reworked: semesters are stacked (Fall, then Spring, then Summer only if you add one) and months wrap to fit — no more sideways scrolling. Hovering a day shows the date as DD MMM YYYY, with the holiday or break name. The final day of the school year is marked green (“Final school day”), and planned breaks show in their own tentative color, separate from holidays and vacations.
- Fixed a vacation showing one day too long on the calendar (an all-day end-date rounding issue).

## 0.387.0

- Year calendar: the Set up school year screen now shows a month-by-month calendar of the whole year — semesters labeled across the top, small day squares with weekends shaded, and holidays and breaks marked — so you can see the windows before scheduling any classes.
- Fixed the version number shown on the About page and side menu (it was still reading an older release).

## 0.386.0

- Set up your school year: a new setup screen (School admin → Set up school year) defines the Fall and Spring semesters, an optional Summer term, and planned breaks (spring break, a fall week off, estimated vacations), showing how many weeks each semester runs. Classes get scheduled into these windows, and school work skips the breaks. Re-open it any time to edit the dates or add another student's classes.
- Deleting a class now removes it completely — the class, its plan, and every assignment it generated — so nothing is left orphaned on a student's card.

## 0.384.0

- Curriculum planner — finish by term end: a new option front-loads extra work early so a plan that wouldn’t fit at one a day still finishes on time (turn it on from the review screen, or add a fit column to the CSV). The schedule recomputes live so you can see the doubled-up early days.
- Self-paced courses: quizzes/tests from a published class plan can now be done early through “Get ahead in school”, alongside the lessons.

## 0.383.0

- Get ahead in school: when a student has finished the day, their dashboard offers a “Get ahead in school” card — pick a subject, see the next lesson coming up, and complete it early. Steps through upcoming work one item at a time, per subject.

## 0.382.0

- Curriculum planner — start date: a class plan can now begin on a chosen day instead of always today. Set it on the review screen (with the schedule recomputing live) or add a startDate column to the CSV. Handy for “pick up here tomorrow”.

## 0.381.0

- Curriculum planner — compile a term: Admin → School now has a Term schedule view that lays out a student’s whole published term day by day across every subject, highlights days that are heavier than usual (and days with 2+ tests), and lets you move items to another day (tap an item then tap a day, or drag) and publish the rebalanced schedule to their card.
- Fixed some school-planner labels (overdue/“won’t fit” warnings, delete controls) that weren’t showing in their intended red.

## 0.380.0

- Curriculum planner — review & publish: open a draft class plan to reorder its lessons/tests (drag or arrows), skip ones already done, and tune per-day / weekdays / both-semesters while the schedule updates live. Publish generates the student’s schoolwork on the scheduled dates. The plan schedule now also skips enabled holidays, not just vacation days.
- You can now upload a curriculum CSV file in admin → School instead of only pasting it.

## 0.379.0

- Curriculum planner — CSV import: paste a class CSV in admin → School to create draft class plans, and see each one’s spread across your terms (per-term item counts and projected finish). Review/reorder and publish are next.

## 0.378.0

- Foundation for the curriculum planner: class-plan data model and the schedule builder (expands a class's lessons/tests and spreads them across school days). No screens yet — intake and review come next.

## 0.377.0

- The calendar now loads instantly from stored data instead of waiting on external feed syncs — subscribed calendars refresh in the background.

## 0.376.0

- Sport attendance prompts now stick around until answered: a practice nobody confirmed keeps its pending Yes/No prompt (up to a week) instead of vanishing after the day.

## 0.375.0

- Sport attendance prompts now reach everyone on a subscribed team calendar (added kids included), and confirming a practice logs it for the event’s real length instead of one minute.

## 0.374.0

- Workout logging now serves every planned workout for a day (Core and Arms), and adds the ability to expire a missed workout. App screens for these follow.

## 0.373.0

- Added a sorbet icon for grocery items like Island Way Sorbet.

## 0.372.0

- Subscribed calendar events you’re not on now show in grey (with custom colors), and newly added calendars are visible to everyone by default (opt-out) instead of hidden.

## 0.371.0

- Sport attendance now asks everyone on the event (the owner and every added person), and subscribed sport calendars now get attendance prompts and icons too — not just the event owner.

## 0.370.0

- Grocery items named “sorbet” (e.g. Island Way Sorbet) now get a sorbet icon automatically.

## 0.369.0

- Groundwork for self-service phone recovery: a new endpoint that verifies your password and emails a single-use setup code, so a phone can be re-added without an admin or home PC. The in-app flow comes next.

## 0.368.0

- Game time page now shows a small Xbox or Steam icon by each person, based on which system they actually play on.

## 0.367.0

- Game-time ingest now replaces each day’s game breakdown so corrected totals from the collector fully overwrite stale data (no visible change on its own).

## 0.366.0

- Tap a person’s Game time card to open a zoomed-in view with a Sunday–Saturday bar chart of their daily play, plus their stats and games.

## 0.365.0

- Game time page: gamerscore now shows as an Xbox-green “G” badge and the wallet balance as a green wallet icon.

## 0.364.0

- Game time page now spells out “Gamerscore” and labels the “Microsoft balance” instead of the terse “G” and a bare dollar amount.

## 0.363.0

- Fixed a stray “\u2014” showing instead of a dash in the Game time page’s empty message.

## 0.362.0

- Added the data feed the phone app’s Game time screen needs (no visible web change).

## 0.361.0

- Retired the old game-time limits and tokens (Game time is now automatic monitoring): removed the per-person quick-log card and the Game time admin screen, and gave the Game time page a proper empty state.

## 0.360.0

- New Game time page: each person’s time played today, this week, and this month, their top games, and their Xbox gamerscore / Game Pass / Microsoft balance — all pulled automatically. Added it back to the sidebar.

## 0.359.0

- Groundwork for game-time monitoring: Kairos can now receive each person’s daily play totals, game breakdown, and profile status (gamerscore, Game Pass, Microsoft balance) from the collector. Nothing visible yet — the screens come next.

## 0.356.0

- Calendar event background pictures now load in the phone app (served over the app’s authenticated connection).

## 0.355.0

- On the month view, the little sidebar calendar no longer highlights every day of the month — the day highlight now only appears in week and day views, where it’s useful. Today is still marked.

## 0.354.0

- Event pictures now show in their natural wide 16:9 shape, so the full artwork is visible without any cropping or squishing.

## 0.352.0

- Lightened the shading over the event details picture so the artwork’s colors show through, with the buttons kept legible on top.

## 0.351.0

- The event details popup got a visual refresh: the picture is larger and less cramped, the edit/close buttons sit on the image itself to give the artwork more room, and the popup is a little wider. Removed the small footnote lines from event details.

## 0.350.0

- Family vacations and other calendar pauses no longer show up as red “Medical / Dental” events. Pauses now have their own type and color (and a vacation background), and any existing ones on your calendar are fixed automatically.

## 0.349.0

- When you create a repeating event, the weekly “On these days” selector now follows the start date — it highlights the weekday you actually start on and updates if you change the date, instead of sticking to a fixed default. Picking your own days still works and stops the auto-follow.

## 0.347.0

- Removed the legacy login-proof token from the app login response now that every phone is on a current build — the login route (used by the phone unlock flow) still verifies the password and returns the person, just without the unused token. Web-only cleanup.

## 0.346.0

- The tasks screen now shows one line per recurring task with its repeat schedule (e.g. “Every week · Mon”) instead of a separate row for every upcoming occurrence.
- Removed the check-off control from the tasks screen — tasks are ticked off from the home card or a person’s own app; the tasks screen is now a clean overview.

## 0.345.0

- Retiring a subscription now keeps everyone it was shared with (owner + extra members) as attendees on its events, so their names stay after the subscription is gone.
- Subscribed events shared with several people now blend everyone's profile colors on the calendar, matching how shared events look.
- Reminders on subscribed events are now per person — each phone keeps its own minutes instead of sharing one set.

## 0.344.0

- Subscribed calendars can now be shared with several people — everyone's name shows on the feed's events in the agenda and detail views. Editing a subscription lets you change who it belongs to and who else it's shared with.
- Retire a finished subscription: once all its events are in the past, a Retire button turns them into regular calendar events (kept for good) and removes the subscription.
- Per-phone reminders on subscribed events, set from the app.
- New 12- / 24-hour time format setting under Calendar settings — in 24-hour mode the picker reads a typed 2315 as 11:15 PM.

## 0.343.0

- Subscriptions admin: renamed “Show it as” to “Display name”, and corrected the sport-workout label to “Sends an attendance confirmation to count as a workout” (it prompts now rather than auto-logging).

## 0.342.0

- Event detail popup now shows the event location on the web (subscribed and other events), matching what the app already displayed.

## 0.341.0

- Centered the shared-device sign-out / PIN dialog on screen — it was rendering trapped and distorted inside the sidebar.

## 0.340.0

- Shared devices now show a “Family” profile in the sidebar instead of the signed-in admin — with the family color and a new family picture set in Appearance — and signing out is gated behind the admin PIN. Tapping the Family profile opens a page listing each phone and the app version it’s running.

## 0.339.0

- Moved the Family calendar color setting out of Calendar settings and into Appearance, next to the theme and dark-mode options.

## 0.338.0

- The class subject/semester approval queue is now available to the app too, so an admin can approve or merge proposals from their phone.

## 0.337.0

- Subjects and semesters a family member adds now wait for admin approval — they work for that person right away but stay hidden from everyone else’s pickers until an admin approves them (with a spelling/date check) or merges them into an existing one, from a new “Needs approval” panel on the School admin page.

## 0.336.0

- Class form: Semester now offers “+ Add a new semester” (name + dates) in place of the no-term option; custom reminders default to minutes; and converting an existing event reads “Convert to a class event” with clearer wording.

## 0.335.0

- Calendar reminders: the “1 day” option is now “Custom…” — enter any lead time (minutes, hours, days, or weeks) — on both the event and class overlays. Plus backend support for turning an existing event into a class (used by the app).

## 0.334.0

- Backend groundwork for creating real classes from the app: endpoints that serve the class form’s pickers (subjects, class types, semesters, students) and create a class through the same logic the web uses. No visible web change.

## 0.333.0

- Removed the subscribed-event reminders/address editor from the web calendar — reminders on subscribed feeds are set from the app, and most feeds already include an address. And the schedule-pause form now needs both a start and end date before it can be submitted.

## 0.332.0

- Groundwork for the app’s duplicate-workout prompt: the workout log endpoints can now report when the same movement or plan is already logged that day, so the app (next release) can ask to update or cancel. Existing clients are unaffected.

## 0.331.0

- The calendar date picker now closes whenever you click anywhere outside it — including on buttons and other controls — instead of sometimes staying open. Works on touch and mouse.

## 0.330.0

- Logging a workout you already logged that day (the same movement) now shows what’s already there and asks whether to update it or cancel, instead of silently adding a duplicate. A different movement still logs on its own — a day can hold several.

## 0.329.0

- Fixed workouts disappearing. A day can hold several logged workouts, but the code that handles “rest day,” “mark done,” and logging a scheduled/planned workout was grabbing the day’s first session and overwriting it — so resting a day, or logging another workout into it, could silently overwrite or hide a workout you already logged (usually the oldest one). Those actions now only ever reuse the day’s own bare/scheduled session and never touch a separately-logged workout, sport confirmation, or a rest marker. Un-marking a day likewise only clears an empty placeholder.

## 0.328.0

- The app-styled date picker now replaces the browser’s native date popup everywhere else it appears — School, Tasks, Money, Chores, Bible plans, Exercise logs, the profile birthday, and the calendar pause form — matching the event and class overlays.

## 0.327.0

- Date fields in the event and class overlays now use a built-in calendar picker styled to match the app, in place of the browser’s native date popup — same click-to-open with month navigation and Today/Clear.

## 0.326.0

- Every event overlay now drops the “Whose” owner from the Share with list and updates it as you change the owner, matching how classes work. And every dropdown across the app now uses the same inset chevron — including the calendar Day/Week/Month view switcher, whose caret had been sitting at the far right.

## 0.325.0

- Share with + Reminders now sit on one line on every event type (Event, Work shift, Birthday, Medical, custom) like the class overlay, instead of bunching into a narrow column. The Where field on all-day and birthday events is full width to match other types. Switching Type away from Birthday no longer leaves an event stuck as all-day/yearly. And the Type dropdown keeps your custom event types when you switch away from Class.

## 0.324.0

- Subscribed (feed) events can now carry reminders and a manual address. Open a subscribed event to set “Remind me” and to add an address when the feed doesn’t include one (useful for maps and navigation). Both persist across feed refreshes.

## 0.323.0

- Subscribed calendars now have an Edit button (matching Addresses): feed names are read-only until you tap Edit, which reveals a pencil to rename each one and the remove button. Renaming stays inline.

## 0.322.0

- Unified Share with + Reminders across every event type (event, work shift, birthday, medical, custom) to the class-style toggle buttons, with the notification bell showing only once a person is selected. Share with and Reminders now sit side by side, and the event overlay widened to match the class overlay.

## 0.321.0

- Class form: Color is now a custom dropdown that shows a swatch beside each option, styled to match the other pill dropdowns (same shape, size, and caret); and the Where field moved below the Class type / Semester / Color row.

## 0.320.0

- Class form reordered to match the new layout: Subject on top; Student and Type side by side; Shared with and Reminders on one line; Meets on; Start/End times with Runs-from/Runs-until all on a single line; Where; then Class type, Semester and Color across one line; homework last. The Type picker now lives in the form's Student row, and the class overlay is a little wider to fit the new rows.

## 0.319.0

- Class form updates: Subject is now a type-or-pick combobox (the separate "new subject" box is gone); "Type" is renamed "Class type" and "No type" removed; the Color dropdown shows a swatch of the chosen color; a "Where" field was added for the class meeting; and the helper text under "Meets on" and the homework checkbox was removed. (Field reorder and one-line layout coming next.)

## 0.318.0

- Every calendar-form dropdown now has the same caret, inset from the right, instead of the browser's default arrow that varied and sat at the field edge (Whose, Type, Repeats on events; Student, Subject, Class type, Semester, Color on classes).

## 0.317.0

- Made the class overlay match the event overlay: fields are now the same pill shape (dropdowns, dates, and times align), and the kind selector moved from the header into an inline Type field at the top, like events. On the "turn into a class" overlay, removed the "replaced, not duplicated" note and made the banner red instead of blue.

## 0.316.0

- Classes can now carry reminders like any other calendar event. The class form has a Reminders section and per-student notification bells (matching events); they're saved onto the class's meeting event, so the same notification pipeline delivers them. Editing a class preloads its existing reminders. Also removed the explanatory text from the class Shared-with section for consistency.

## 0.315.0

- Made the event and class calendar overlays consistent and wider so they fit on screen: both are the same width with side-by-side sections. Removed the explanatory paragraphs under Share with and Reminders; the notification bells now show "Notifications on/off for <name>" on hover; the location placeholder is just "Add location". The class form now uses the same time picker as events and defaults its end time to one hour after the start.

## 0.314.0

- Widened the add/edit event overlay and paired its tall sections side by side (Share with beside Reminders, Starts beside Ends) so the whole form fits on screen without the top and bottom getting clipped.

## 0.313.0

- The lock icon now reliably lands on the current page's own admin section after the PIN — it does a full page load so the admin session is recognized (a soft navigation was bouncing back to the general admin hub) — and the Tasks page now maps to its admin section too.

## 0.312.0

- Addresses is its own page again, reached by an Addresses card on the Calendar admin page rather than mixed in with the feeds. In the address list's Edit mode, each row now has a pencil to edit and a trash to delete, so editing is an obvious button instead of tapping the row.

## 0.311.0

- Reorganized the admin menu to follow the sidebar order — Settings first, then Tasks, Calendar, Chores, Bible, School, Workouts, Groceries, Money, Game time, Characters, and About last. Device, appearance, email, household, and the season planner are grouped under a new Settings card; saved addresses now live inside the Calendar section.

## 0.310.0

- Admin → Addresses now has an Edit button. The list is read-only until you tap Edit, which reveals the delete buttons (still confirm-before-delete) and lets you tap a row to edit its name, address, or maps setting.

## 0.309.0

- Calendar events now show a saved place's friendly name instead of its raw address when the location matches your address book — in the compact chips on the web, and as name-over-address on the app's event card.
- Added a per-address "open in maps by name" setting (on for a business, off for a home). When on, opening the place from the app hands the name to your nav app for a better pin; when off it uses the address alone.

## 0.308.0

- Simplified the address book to a single flat, searchable list — addresses are just a name and address now, no categories. The picker still shows every address on every event and filters as you type; the category column is dropped.

## 0.307.0

- Dropped "Birthday" from the saved-address categories (birthdays rarely need an address); any that used it move to General.

## 0.306.0

- Renamed the "Appointment" event type to the more general "Event" everywhere it shows (the add-event picker, the calendar filter, the detail label, and the address categories). The underlying type is unchanged, so existing events keep their color and behavior.

## 0.305.0

- Admin → Addresses now has a "Pending approval" section: an address submitted from a member's phone shows there (with who sent it) to approve into the shared book or reject. Completes the saved-address feature.

## 0.304.0

- Device API for the address book: GET /api/v1/addresses returns the approved book plus category options for the phone's location picker, and POST submits a new address — a parent/admin's lands approved, anyone else's lands pending for admin approval — with a duplicate check.

## 0.303.0

- The calendar event "Where" field is now a saved-address picker: tap to browse your address book (grouped by category), or start typing to filter by name or address, then pick to fill in the full address. Typing a brand-new address offers to save it for next time, with a "did you mean?" check against what you already have.

## 0.302.0

- Address categories now include the event types from the add-event picker (Appointment, Medical / Dental, Class, Work shift, Birthday), alongside General, your custom event types, and your calendars.

## 0.301.0

- New Admin → Addresses: a shared address book. Add a place with a friendly name, full address, and a category (drawn from your event types and subscribed calendars). The intake pop-up has "Save & add another" for entering several at once and warns when an address looks like one you already saved; the list is grouped by category and editable. Calendar events will be able to pick from these next.

## 0.300.0

- Corrected /api/v1/auth/login: it is not vestigial — the app's unlock flow re-verifies a locked phone's password through it — so it and its login-proof stay. Only the genuinely dead verifyLoginProof (used solely by the removed enrollment path) was dropped.
- Rewrote docs/API.md to document the current onboarding (/auth/join, /auth/join/check, /auth/forgot), /auth/login as the unlock password check, and the retired enrollment-code flow.

## 0.299.0

- Retired the legacy enrollment-code path now that phones onboard with an invitation code (POST /auth/join): removed the /api/v1/auth/enroll endpoint, the EnrollmentCode table, and the code-issuing helpers. Managing enrolled phones — the admin "Phone app" panel — is unchanged.

## 0.298.0

- Deleting a repeating task from Admin → Tasks now asks for confirmation first.
- Retired the web /join page and its redeem flow — onboarding is fully app-based (invitation code in the Kairos app). Invite and reset emails no longer carry the "on a computer" link.

## 0.297.0

- Editing a recurring task now updates the series in place, so completed occurrences are preserved (kept to the last 2, per the recurring-history cap) instead of being cleared.

## 0.296.0

- Task editing (backend): endpoints to fetch a task’s editable form, update it (full edit, including converting between one-off and recurring), and delete it — a recurring occurrence resolves to its whole series, so editing or deleting affects the series. Parents/admins can act on any task; others only their own. App edit UI is next.

## 0.295.0

- Task alerts (backend): a task — and a recurring template — can carry an alert time (minutes from midnight), recurring occurrences inherit it, and the upcoming feed returns each person’s task alerts for the app to schedule. The phone-side time picker is the next step.

## 0.294.0

- Recurring tasks can be created from the phone app: the task-add endpoint accepts a recurrence (frequency, interval, weekdays, ends) and builds a repeating template. The admin form and the app now share one recurring-task core.

## 0.293.0

- Recurring tasks now carry a flag the app shows as a repeat icon in the task list, and recurring history stays light — only the last 2 completed occurrences per recurring task are kept; older ones are pruned.

## 0.292.0

- The invitation code in emails now copies as exactly the 8 characters (dropped the display letter-spacing that a few email clients folded into the copied text).

## 0.291.0

- Invitations are now a short 8-character code you can text, read aloud, or paste. Entering it in the app runs the full setup: create a password (new person), confirm it (add a phone), or set a new one (reset), then enrolls the device.
- Household admin: each person now has an “Add a phone” action (a confirm-password code that doesn’t reset other devices) next to “Reset password”; the invite box shows the code prominently; and the old separate enrollment-code generator is gone (the device list and revoke stay).

## 0.290.0

- Invite and reset emails no longer show a button that email apps silently disable (they strip app links). Instead they show the invite as copyable text with a clear “open the app, paste this” instruction, so it actually works.
- The invite link shown in Household admin is now the app link (kairos://…), so you can text it to someone and it opens the app on tap — messaging apps allow app links even though email doesn’t. It still carries only the token, never your server address.

## 0.289.0

- Household admin: a person’s email is locked until you tap Edit, so it can’t be changed — or used for an invite — without saving.
- Self-service password reset (backend): a forgot-password request emails a single-use reset link to the address on file; the link sets a new password and enrolls the phone. Invites now carry a purpose, so a reset always sets a new password while a normal invite confirms an existing account.

## 0.288.0

- Join endpoint returns a clearer error the app can show when a returning user’s password doesn’t match, instead of a session-expiry code.

## 0.287.0

- One-link onboarding (backend): a public join endpoint lets the app set a new account’s password (or confirm an existing one) and enroll the phone in one step, and invite emails now open the app. Your server address never leaves the household — the link carries only the invite. The phone-side flow is next.

## 0.286.0

- The app now knows an event’s reminder recipients, so a person can open an event, edit it, and turn off just their own reminder — without affecting anyone else’s.

## 0.285.0

- Recurring tasks: set up a repeating to-do (daily, weekly on chosen days, or monthly) that ends never, after a number of times, or on a date. It appears on the right days automatically.

## 0.284.0

- Web event editor now sets reminders and who receives them. Each person has a bell — green means notified, a red slashed bell means not — off by default, so you choose exactly who’s reminded. Editing an event shows its current reminders and recipients.

## 0.283.0

- Groundwork for choosing who gets an event's reminders: each event now tracks its reminder recipients (the app sets these; per-person control on the web is next).

## 0.282.0

- The "Other" calendar event type is now "Medical / Dental", selectable on the web, and these events are red for everyone by default.

## 0.281.0

- The reminders feed the app reads now includes each event's location, so a calendar reminder can offer a "Navigate" action that opens the spot in your maps app.

## 0.280.1

- Updated the email library (Nodemailer 7 → 9) to a fully patched release, clearing several dependency advisories. Kairos was never exposed to them — it doesn't use the affected send options — but staying on a maintained, patched version is the right default. Email behavior is unchanged.

## 0.280.0

- Security hardening (from a source review): subscribed calendar feeds are now fetched with SSRF protection — private, loopback and link-local addresses are refused, every redirect is re-checked, and the response size is capped.
- Mobile API throttling no longer relies on a spoofable forwarded-IP header alone: sign-in is also limited per account, enrollment per code, and re-auth per device; Cloudflare's real-client-IP header is preferred when present.
- Every /api/v1 route is verified at build time to authenticate (or be explicitly public), so a new route can't ship unguarded.
- Device last-seen timestamps are updated at most every 15 minutes instead of on every request.

## 0.279.1

- Spelling: American forms throughout — "color" → "color", "personalise" → "personalize", "behaviour" → "behavior".

## 0.278.1

- Added a device endpoint the app uses to schedule reminders: upcoming events (next ~30 days) that carry reminders, with recurring events expanded to their occurrences.

## 0.277.0

- Groundwork for per-event reminders: events can now carry their own reminder times, and each event type can set a default reminder (the editors to set them come next).

## 0.276.4

- Added a device endpoint (event types) that the phone app's notification settings use.

## 0.276.3

- Added a device endpoint so the phone app can set a person's profile photo and its framing (same storage the web profile uses, so it shows everywhere).

## 0.276.2

- Admin → Appearance: fixed the dark-mode toggle, which sat on the wrong side and slid out of frame.
- Added a device endpoint so the phone app can set a person's color (their ring, calendar, and everywhere it shows).

## 0.276.1

- Admin → Appearance: a color theme (teal, olive drab, green, blue, purple, pink, orange, or red) and dark mode for the whole household's web view. The accent, sidebar, buttons, highlights and — in dark mode — the backgrounds and text all follow the choice. The phone app keeps its own per-device setting.

## 0.275.0

- Admin → Tasks: a new admin page listing every one-off task across the household. Tap the pencil (top-left) to edit the whole list, then rename, re-date, reassign, or delete any task.
- Admin → School: assignments and tests can now be edited (title, type, subject or class, and due date), not just deleted — tap the pencil on any item.

## 0.274.0

- Hid the Game time section from the sidebar (kept for a future enhancement).

## 0.273.1

- Tasks (web): the pop-up's close (×) button now sits in the true top-right corner.

## 0.273.0

- Tasks: parents and admins now see (and can assign to) everyone, including each other. On the web Tasks page, tapping a person opens their tasks in a pop-up, and assigning uses the same Add task button as the home dashboard.

## 0.272.0

- Tasks: added a Tasks page to the web (sidebar) — a card per person; tap a card to see their open and completed tasks, tick them off, and assign a new one. New checkbox-style Tasks icon (distinct from Chores).

## 0.271.0

- Tasks: added a device API for the app — GET /api/v1/tasks (assigned general tasks by person, open + complete) and POST /api/v1/tasks/add. Completing reuses the task endpoints. Tasks default their due date to today so they land on the home page.

## 0.270.0

- School API: /api/v1/school now returns meId (so the app can tell your own work from a child's), and added POST /api/v1/school/rename.

## 0.269.0

- School: added a device API for the app — GET /api/v1/school (classes, open work, and per-term progress, scoped a child to themselves and a parent to their kids) plus add/delete. Completing work reuses the task endpoints. The web School page is unchanged.

## 0.268.0

- Family goal: added a device API so the app's Family goal card can open a full co-op screen — see children's progress, propose rewards, vote, and (for parents/admins) select/grant/remove. Shared cores; the web co-op page is unchanged.

## 0.267.0

- Characters: added the final 8 sprites (Nibbles; the WW2 set — Victory Vip, Wingsley, Pluck; and the Imaginary set — Mozzle, Glimbit, Grobble, Zephra). The full 52-creature roster now has art.

## 0.266.0

- Characters: added sprites for 18 more creatures (3 Modern, 8 '80s/'90s, and the 7 Vintage cartoons incl. two new ones — Eugene and Knox). Removed the placeholder Arcade Wyrmlet (the dragons cover it).

## 0.265.0

- Characters: added the Dragon era with 7 dragons (Rosewyrm, Nightscale, Frostwyrm, Tidewyrm, Sunscale, Blazewyrm, Ferndrake) and their sprites, plus the dragon egg.

## 0.264.0

- Characters: expanded the creature roster to the full 44 across Modern, '80s/'90s, Arcade, Vintage, WW2, and Imaginary (dropped the unused Dragon era, added Imaginary). Sprites can be added under /public/companions/<id>/ as they arrive.

## 0.263.0

- Companion sprites: replaced the catch-all /api/v1/companions/[...] route (whose folder name broke file uploads and may have kept the app showing the egg) with a plain /api/v1/companion-sprite?p=… route. The old bracketed route folder should be deleted.

## 0.262.0

- Companion sprite endpoint: tries more candidate public paths and logs where it looked when a sprite isn't found, to pin down why the app shows the egg fallback.

## 0.261.0

- Characters API: /api/v1/characters now includes the season name and the segmented XP-bar cells; added /api/v1/characters/collection (the gallery, grouped by era, owned vs mystery). Made the companion sprite endpoint resolve /public robustly.

## 0.260.0

- Characters API: the app's /api/v1/characters now also returns the family-goal status, and a new POST /api/v1/characters/hatch lets a device hatch its own ready egg (new creature or deepen). Extracted a shared hatch core; the web hatch button is unchanged.

## 0.259.0

- Characters: added a device API for the app — GET /api/v1/characters returns the signed-in person's own character sheet (companion, level, season tier, stats, streak, mastery), and GET /api/v1/companions/* serves companion art to enrolled devices.

## 0.258.0

- Internal: fixed the three long-standing type errors in the scheduled-workout query by giving the logged-set lookups explicit types (no behavior change).

## 0.257.0

- Workouts admin: the HIIT/CrossFit instructions box now hints "example: 100 thrusters…" instead of "How the workout goes…".

## 0.256.0

- Calendar: fixed the holiday color shown in the app's color picker (it was showing the family color, not the holiday color). Moved the Family calendar color picker into Admin → Calendar, and choosing a color now asks to confirm before saving (Cancel keeps the previous one).

## 0.255.0

- Groceries (app): a device can now only remove a shopping item it added; parents and admins can remove anything. Enforced on the device remove endpoint. The web board is unchanged.

## 0.254.0

- Groceries: napkins, paper towels, bottled water, and protein now show real picture icons. The saved/shopping lists and the admin catalog are sorted alphabetically. Re-run "Re-sync catalog" (or re-add) to refresh existing items to the new icons.

## 0.253.0

- Grocery icons: items with no matching emoji now get a small drawn glyph instead of a generic box — napkins and bottled water are the first two. Re-run "Re-sync catalog" (or re-add) to refresh existing items to the new glyphs.

## 0.252.0

- Groceries: adding an item now matches the catalog case-insensitively, so "napkins" and "Napkins" (or "bottled water" and "Bottled Water") are the same item — the first spelling wins. A new admin "Re-sync catalog" button merges any existing duplicates that differ only by case or spacing and refreshes every item's icon from its name. Napkins no longer guess a place-setting icon. Added a device route to move a saved item to a different store (for the app's item editor).

## 0.251.1

- Grocery icons: a much bigger, better food pool for auto-guessed item icons, and fixes to some wrong guesses (napkins no longer show the toilet-paper roll). Icons are assigned on the server, so this improves both the web and the app.

## 0.251.0

- Groceries is now reachable from the phone app: added the self-serve device API for the shared shopping list — read the whole board (stores, saved list, active trips, catalog, roster), add items (with the catalog's remembered store), start a store's shopping trip, tick items bought, and complete a trip. The grocery logic moved into a shared core so the web and the app run the exact same rules; store/catalog editing stays web-admin only.

## 0.250.2

- Reading now works by the page you're on: enter what page (or chapter) you're up to and how far you've read is figured out from that for scoring — paging back and forth never double-counts, each page counts once. Mark finished completes the book to 100%. Bookmark was dropped as redundant with Shelve; the bookshelf is now To read / Read, and a shelved book shows where you left off so you resume there.

## 0.250.1

- Reading now tracks a book's optional author and its size in pages and/or chapters (one required, both allowed). Set a book aside two ways: bookmark it to keep your place and resume later, or shelve it to save for later. A new bookshelf groups everything into To read / Bookmarked / Read, and moving a book back to the queue resumes from your last logged page. The web reading page is now a per-person card you open to see that person's books and shelf. Reading still feeds the Scholar stat. Adds the self-only /api/v1/books surface for the mobile app.

## 0.249.0

- Mobile app: parent admins can now approve, unapprove, edit, and delete transactions and set starting funds from the phone (everything the web Money admin does except CSV import), and the home dashboard shows a reminder banner when money or Bible-reading rewards are waiting. Backed by new device-authed admin routes; the shared web tablet still keeps these behind the PIN.

## 0.248.0

- Mobile app: added the Money section — a per-person ledger with running balances, add a deposit or payment, and (for parent admins) approve the month's Bible-reading rewards right from the phone. Backed by new device-authed API routes; no change to the web Money page.

## 0.247.0

- Class meetings now show per-person attendance markers (attended / did not attend / unknown), the same as sport events — driven by each person's class check-in.

## 0.246.0

- Event detail no longer shows a color dot next to attendee names, and multi-person names now left-align to a common start position.

## 0.245.0

- Attendance markers now bottom-align to each name's baseline.

## 0.244.0

- Attendance markers now sit bottom-aligned with each name.

## 0.243.0

- Web calendar now shows per-person sport attendance too: one name per line with a green/red/grey person marker to the left, in the day schedule and event details.

## 0.242.0

- Sport events now carry per-person attendance (attended / did not attend / unknown) for everyone on the event, shown as a marker beside each name.

## 0.241.0

- Fixed "did not attend" so it actually shows (it now appears on the calendar and the home dashboard). Log-a-different-workout gained muscle-group data for the new step-by-step logging flow.

## 0.240.0

- Answering "No" to a sport prompt now shows "Did not attend" on the event, with a red marker in the calendar detail and agenda.

## 0.239.0

- Logging a one-off workout: HIIT/CrossFit now lists your named workouts (shared library incl. Hero, plus your own) and logs the chosen one as its type's result.

## 0.238.0

- Logging a HIIT/CrossFit workout now asks for the one result its type calls for — a time for "for time", rounds for AMRAP, otherwise total reps — instead of not being loggable.

## 0.237.0

- HIIT/CrossFit is now a choice when logging a one-off workout.

## 0.236.0

- You can now rename or delete your custom workout exercises, and each personal workout's own custom exercises are listed for editing.

## 0.235.0

- Personal workout builder now edits existing workouts too, pulls exercises from the HIIT/CrossFit pool only, and its time cap applies only to the workout types that use one.

## 0.234.0

- Groundwork for personal workouts: you can create your own HIIT/CrossFit workouts, they show under a 'Personal' section when browsing, can be shared to another person (who gets their own copy), and you can add custom movements that appear only in your own menus. The app screens for this land next.

## 0.226.0

- Confirming a sport event now counts it for the day the event happened, not the day you tapped 'Yes' — so a late Saturday game you confirm Sunday morning stays in Saturday's week instead of showing up in the new week.

## 0.225.0

- Sporting-event 'did you do this?' prompts now only appear on the home dashboard after the event has actually finished, instead of showing all day for events that haven't happened yet.

## 0.221.0

- Fixed calendar events showing a grey broken-image icon (and a washed-out color) on first load. Event background art now stays hidden until it actually loads, so events without art just show their color cleanly.

## 0.207.0

- Your personal reading plan is no longer a separate button on your page. When you have a plan, the day's reading now shows right in the Bible reading section as 'Personal bible reading', ready to check off. Create or change your plan on the Bible reading page.

## 0.205.0

- Tidied the personal Bible page: the 'Mark what you've read' section is now called 'Manual checklist', and the small helper notes under it and 'Your plan' have been removed.

## 0.184.0

- Sport events from your calendars and subscribed feeds no longer count as a workout automatically \u2014 they always ask whether you did it, and only count once you confirm.
- Sport events now land on the day they actually happened (an evening game no longer slips onto the next day), and \"this week\" is a clean Sunday\u2013Saturday.
- Weight calculator: the barbell is drawn true to life \u2014 a narrow shaft between the collars, then the sleeves running out to the ends \u2014 and there's a new Olympic EZ-curl bar (19 lb).
- Chores weekly rotation: a green check appears beside each completed chore, and a chore that's past due and still not done shows in red.
- Renamed \"Dashboard\" to \"Home\" in the side menu.

## 0.183.0

- On the personal calendar's week, day, 3-day, and agenda views, tap the month name to drop a small month calendar \u2014 with a colored dot on each day that has something on it \u2014 and jump straight to any date.
- Renamed the color options for clarity: the on/off is now \"Customise\", and how others' events look is a simple \"Custom\" or \"System\" choice.

## 0.182.0

- Personalize colors now covers the rest of your calendar: pick your own color for each custom event type (like a sports schedule) and for each subscribed calendar.
- As before, each color has an Auto option to fall back to the shared default.

## 0.181.0

- Your personal calendar can now be recolored to your taste: turn on Personalize colors in the options panel to set your own colors for appointments, class, work, birthdays, and holidays.
- Choose how other people's events look to you \u2014 in their own colors, all in one grey, or exactly as the shared wall tablet shows them.
- You can also set your own color for the current-time line.
- Day view is cleaner: it no longer labels the column with your name (you already know it's you), and the top now shows just the month, with the weekday and date on the day itself.

## 0.180.0

- When you're signed in on your own phone, the calendar is now your own: it opens to just your events, remembers how you like it, and stays separate from the shared wall tablet.
- Five ways to look at it \u2014 Month, Week, 3 days, Day, and an Agenda list \u2014 chosen from a new options panel on the right.
- That panel also lets you add other people, the whole family, school work, and any subscribed calendars to your view; whatever you tick is remembered for next time.
- It starts with just you and your school work showing, and the family turned off, so it's uncluttered until you add more.

## 0.179.0

- On the household page, each person now has a Phone app panel to set up the mobile app on their phone.
- Generating an enrollment code shows it once as both a short code and a QR to scan; it expires in a few minutes and can only be used once.
- The same panel lists the phones already set up for that person, when each was last active, and lets you remove any of them \u2014 removing one signs that phone out for good.
- Setting up a phone is separate from a web password: a person can have one, both, or neither.

## 0.178.0

- Fixed: on the household page, typing an email and pressing Send invite now saves that address and emails the invite in one step, instead of quietly ignoring an unsaved address and only showing a link.
- When an invite can't be emailed, the page now says why \u2014 no email set up, or the send failed \u2014 rather than silently falling back to a link.
- Closed a confusing invite-link issue: once an invite has been used or has expired, opening its link now shows a clear "already used or expired" message instead of re-opening the password screen.
- Confirmed and hardened invite links: each is single-use, random and unguessable, stored only in scrambled form, expires after 7 days, and is invalidated the moment a password is created or a new link is issued.

## 0.177.0

- Mobile groundwork: the phone app's identity model is settled \u2014 each phone enrolls to one person and carries that person's identity, with no per-person password. The wall tablet stays a shared, no-login screen.
- Added the first pieces of the phone app's connection (`/api/v1`): a phone redeems a one-time code a parent generates to get signed in, can refresh or sign itself out, and can ask who it's signed in as. A version check is included so the server can ask an outdated app to update.
- Enrollment codes are short-lived and single-use, shown once as a short code (also QR-able); only a scrambled form is stored, never the code itself. A phone's saved credential is stored the same way and can be rotated or revoked at any time.
- This app connection does its own check on every request and is the only part of the site that can safely sit in front of the main sign-in wall \u2014 nothing else changed about how the website is protected.
- The button for a parent to generate a code and see a person's phones is the next step; the connection and its safeguards land first.

## 0.176.0

- Hardening: sign-in and admin cookies are now marked Secure when the site is served over HTTPS, so they can't leak over a plain connection. This is detected automatically; it can be forced on or off with COOKIE_SECURE if needed.
- Hardening: an expired admin unlock now takes effect immediately as you move around the admin area, instead of lingering until the next full page load. The unlock also now lasts four hours rather than eight.
- Hardening: uploaded profile photos are checked to be real images, not just files with an image name.
- Hardening: sign-in attempts are now rate-limited per source address as well as per account.
- Hardening: server actions can be restricted to known site addresses with ALLOWED_ORIGINS, and the mail library was updated to a patched release.

## 0.175.0

- Fixed the sidebar not appearing until a manual refresh. The page frame (sidebar and top bar) is now always present and decides its own visibility as you move around, instead of being decided once on the server and getting stuck. This also fixes it going missing after closing the admin menu.
- Removed the Dashboard button from the create-password screen.
- Hardening: API routes are now protected by default — only the avatar-image route is public — so a new endpoint can't be left unprotected by accident.

## 0.174.0

- Web now correctly defaults to the shared view; only phones and the app default to personal. The admin toggle still overrides per device.
- Auth verification pass: found and fixed two more places with the same refresh-needed bug as sign-in — accepting an invite, and signing out — so both now land you in the right place immediately. Locking admin now clears the admin bar right away too.

## 0.173.0

- Signing in now lands you fully in the app — the sidebar and your personal view appear right away instead of only after a refresh (login now does a full navigation so the page frame reloads with your session).
- Phones and the app default to the personal view once signed in; the shared wall tablet (which doesn't sign in) stays on the whole-household view. An admin can still pin either mode per device.
- Removed the Dashboard button from the sign-in screen — it now shows only the login form.

## 0.172.0

- Security fix: the sign-in gate is now enforced in middleware on every request. Previously it lived only in the page layout, which a client-side navigation could skip — so a link back to the dashboard from the login screen could open the site without signing in. Closed.
- Going public now uses two container variables — REQUIRE_LOGIN=true and SESSION_SECRET — which the gate reads to enforce on every navigation. The Device settings page now shows whether this edge enforcement is actually active, so the app can't give a false sense of being locked down.

## 0.171.0

- Security hardening (F1): the admin area can no longer be left open by accident when the app is public. Requiring sign-in now can't be turned on until an admin PIN is set, and if an install is ever public without a PIN, admin fails closed (locked) instead of open. No change to a private LAN tablet with no PIN.

## 0.170.0

- Security hardening (F2, part 2): the shared chore/task pool now checks ownership too. Once login is required, a person can claim and complete tasks and always-open chores only for themselves; an unclaimed pool item is still grabbable by anyone (you claim it for yourself first). Admins and the shared tablet are unchanged, as is today's open mode.

## 0.169.0

- Security hardening (F2): personal actions — logging money, workouts, school work, game time, reading, and the like — now check ownership on the server, so once login is required a signed-in person can only act for themselves (an admin, and the shared tablet, still act for everyone). No change to how the shared wall tablet works today.

## 0.168.0

- New weight calculator on the personal Workouts page. Tap the plates and they load onto a drawn barbell — bumpers, steel, and fractional plates in their real colors and to scale — with the total (bar included) shown big underneath. Each tap adds a pair, one per side, and you can pick a 45 or 15 lb bar
- (Saving your bar and plate set in personal settings is the next step — for now it opens with the full set and a 45 lb bar.)

## 0.167.0

- Personal Workouts page reworked: it no longer jumps into logging. The weight graph sits at the top with larger, readable weight numbers on the side, and it defaults to today's lifting workout — or, if today isn't a lifting day, the next day that is
- If you have no logged lifts, the graph gives way to your week's workouts by count (ran 3× · 4 mi, and so on). That weekly readout also sits under the graph when you do have lifts
- The person's avatar and name are gone from this page (it's already just you), and the edit-plan / log / rest / browse / recent actions sit below

## 0.166.0

- Workouts personal view: on a signed-in personal device the Workouts page shows just you and opens straight into your workout detail — landing on a stacked list of today's workouts, each expanded and ready to log, with no grid to tap through
- The Dashboard icon now stays highlighted on the personal home (which lives at your own page), and tapping it takes you there
- Cleaned up the “log a different workout” section on the Workouts page to match the rest of the app

## 0.165.0

- Personal home rewritten: on a signed-in personal device the home now opens straight onto your card contents instead of the little summary tile. Your completeness bars sit at the top, then your day's tasks, reminders (including your shopping-cart line), the up-for-grabs and always-open chores that were missing, and today's schedule
- The shared wall tablet home is unchanged

## 0.164.0

- Character page shows just you on a personal device, and your character now lives here — the creature and its hatch controls moved off the home card onto this page
- Tidied the personal home: dropped the “personal view — {name}” tag and the red overdue banner (the overdue banner still shows on the shared tablet)

## 0.163.0

- Personal view is now role-aware for School, Chores, Game time, and Money: a signed-in child sees only their own, while a parent sees themselves and the children too, so they can check what the kids have assigned. The shared wall tablet still shows everyone
- Money hides itself: on a personal device the Money tab (and page) disappears for someone who has no transactions

## 0.162.0

- Personal view continued: on a signed-in personal device the School page shows only your classes, assignments, and tests, and the chores “This week” and “Weekly rotation” show only you. Shared chores and the household counts are unchanged, and the shared wall tablet still shows everyone

## 0.161.0

- Personal view, first pages: on a signed-in personal device the Reading and Game time pages now show just you. The shared wall tablet still shows everyone

## 0.160.0

- Weights graph reads in real gym numbers now: common barbell loads (45, 95, 135, 185…) are labeled on the side with lighter lines filling in between, starting at your lowest logged lift
- The graph is weights only — sport has come off it

## 0.159.0

- Logging a workout is one tap fewer: opening a scheduled workout now shows the weight/time boxes straight away instead of a Complete-then-reveal step, and the button reads for what you’re logging (“Log weight”, “Log time”…)
- The weights graph now reads in real gym numbers — the left scale steps in plate-sized amounts (45, 90, 135…) starting at your lowest logged lift, instead of odd values like 191 or 212. An unusual max just sits between lines; tap the dot for the exact weight
- Chores page now shows an “Always open” section counting how many times each up-for-grabs chore has been done today and this week
- Tidied the person cards: removed the “Missed” section, the week calendar at the bottom, and some explanatory blurbs
- Renamed the Bible “How far we’ve come” heading to “Family reading”

## 0.158.0

- The shopping checklist now has its own page. Tapping a store’s trip (or the line on your dashboard card) opens a full, focused list to tick off — no longer sharing the screen with the add box and the other stores
- On the main groceries page you can now drag items to reorder them within a store, or drag one onto a different store to move it there — grab the handle on the left of each item
- Dropped the separate ‘Drop’ button — ‘Complete trip’ covers it: finish with nothing ticked and everything simply goes back to the list

## 0.157.0

- Groceries now works in shopping trips, one per store. Tap Shop on a store, pick who’s going, and that store’s list becomes their trip — even on one outing, each store stays its own trip
- Whoever is shopping gets a line on their dashboard card (“Shopping Costco 3/8”) that opens their cart. The cart only opens on that person’s own device; on the shared hub and everyone else’s, the store just shows who’s shopping and their progress
- While shopping, the whole list stays put — checked items show as done rather than vanishing — until you tap Complete trip. Completing drops the purchased items and returns anything you didn’t get to the saved list for next time
- Anything added while a trip is live drops straight into that trip. A trip can also be dropped if the run doesn’t happen, which puts everything back and reopens the store for anyone

## 0.156.0

- Adding a grocery item is simpler: no more store drop-down. Type or tap the item, and a small pop-up asks which store to buy it at — tap the store and it drops into that store’s list. The item’s usual store is offered first
- Fixing a misspelled (or re-iconed) item in the admin catalog now also corrects it on the list itself, not just for future adds
- Admin grocery edits now flash green for a moment to confirm the change saved
- On a personal device the person signed in is quietly logged as who asked for an item; on the shared hub items stay unassigned

## 0.155.0

- Groceries redesigned into two clear steps. The main page is now the list: add what you need (start typing and past items pop up to tap, or add something new in one go), with everything grouped under the store you’d buy it at
- Each store has its own “Shop” button. Tapping it opens a focused, big-button checklist of just that store’s items — made for holding a phone in the aisle. Tick something off and it leaves the list right away, with a running “3 of 8” progress and an Undo in the basket if you tap the wrong thing
- The admin area now lets you fully edit groceries: rename a store or item, change its icon, set which store an item belongs to by default, hide it, or delete it (a store can be deleted once its list is empty)

## 0.154.0

- A photo’s adjusted framing now shows everywhere it appears — the dashboard cards, the calendar people row, workouts, and the side menu — not just in some places
- Tapping your photo or name in the side menu now opens your profile, where you edit the picture and its framing (no need to go through your dashboard card). Signing out is still the separate icon

## 0.153.0

- Profile photo positioning now lets you move the picture freely and zoom in or out, instead of only nudging it a little — much better for images (like transparent PNGs) that don’t fill the whole circle. Drag to move, use the slider to zoom, Reset to re-centre
- Uploaded photos now sit on a faint tint of the person’s color, so a picture with a see-through background still reads as a filled circle

## 0.152.0

- Homework and other school work on the calendar now tell you which class they’re for — hovering shows the class name (instead of just “Homework”), and the pop-up card names the class too

## 0.151.0

- Profile photos can now be repositioned: on the profile page, tap “Adjust position” and drag the picture around inside the circle to choose what shows, then Apply. It applies everywhere that person’s avatar appears, and can be nudged again any time — no re-cropping
- Calendar: fixed the lopsided gap on the left — the filters and month now sit the same distance from the side menu as they do from the calendar
- The version number now shows in small text at the bottom of the side menu when it’s expanded

## 0.150.0

- Bible reading: removed the extra date that sat above the cards — the date and “Today” are already on each card. And stepping through days no longer nudges the cards up and down when the “Back to today” button comes and goes
- Made the calendar’s top spacing match the other pages

## 0.149.0

- Cleaned up the top of every page on phones: content now starts in a consistent spot below the corner logo, so headings, buttons, and tables no longer sit underneath it, and pages don’t jump around as you move between them
- The date in the top-right corner is now hidden on phones (where it wasn’t helpful) and on Bible reading (where the reading cards already show it)
- Removed two more explanatory lines — the one under personal reading and the one on workouts
- The “School work” filter on the calendar now uses the app’s green theme when on, instead of a stray blue

## 0.148.0

- On phones, the sidebar now tucks away into the logo in the corner: tap the logo to roll it out over the page, tap it again to roll it back up — so a narrow screen isn’t eaten by the menu. Tablet and desktop are unchanged
- School work on the calendar now takes the color of whoever it belongs to, instead of everything being blue, with the person’s name shown small beside the item
- Made the day/week/month dropdown on the calendar a little smaller

## 0.147.0

- Sign-out reworked: when the sidebar is open, a sign-out icon sits next to your name, and tapping it asks for confirmation in a small popup — no more leftover box stuck in the collapsed rail
- Calendar: the day/week/month dropdown is back over on the right
- Calendar week view now shows the month rather than a day range — “August 2026”, or “Aug – Sep 2026” across two months, or “Dec 2026 – Jan 2027” across a year — since the day numbers are already on the grid

## 0.146.0

- Sidebar sign-in tidied up: your name now shows in dark, readable text, and the sign-out stays tucked inside the menu instead of spilling out over the page
- Removed more of the small grey explanation lines that were adding clutter — on the dashboard, chores, Bible reading, personal reading, school, and the characters page
- The characters page now shows what you’re working toward next (“Next up: Tier N”) in plain language instead of a vague note
- Fixed the date overlapping the calendar’s view control: the date now correctly hides on the calendar as you move around the app, and the day/week/month dropdown sits beside the month instead of jammed in the corner

## 0.145.0

- The top navigation bar has moved to a collapsible menu down the left side. Collapsed, it’s a thin strip of icons; open it and each icon gets its page name, with the logo and current page name at the top and the collapse control at the bottom. It opens over the page rather than pushing everything across
- The sign-in moved into the bottom of that side menu
- Cleared out the clutter: the small grey explanation line under each page title is gone everywhere, and “Today” is no longer shown as the dashboard’s title. The date now sits quietly in the top-right corner instead
- Calendar controls reworked to match: Today, then the ‹ › step arrows (hover for “Previous/Next”), then the month and year, with day/week/month now a dropdown over on the right — and the calendar itself sits higher up the page

## 0.144.0

- Fixed editing a class from the calendar when classes are set to admin-only: tapping a class meeting no longer falls back to the appointment editor (which could have damaged the class). It now opens the class editor, asking for the admin PIN first when needed, then opens straight into it

## 0.143.0

- Today now stands out at a glance: its column in week view and its cell in month view get a light tint, on top of the date still being circled
- You can now edit a class straight from the calendar — tapping a class meeting opens the same full form used to create one, so existing classes and new ones behave identically
- Older “Class” blocks that were never a real class can be upgraded in place: open one, fill in the details, and it becomes a proper class — the old block is replaced, not duplicated

## 0.142.0

- You can now create a full class straight from the calendar: pick “Class” when adding an event and the overlay opens the same form as the admin page — subject from the pool (or add a new one), term, type, color, who it’s shared with, and the homework prompt — with the meeting time filled in from the slot you picked
- A new admin setting under School decides who can add classes from the calendar: admin only (the default) or anyone, so older kids can add their own. The setting shows plainly which way it’s set
- Fixed a shared class only showing under the owning student: a shared class now appears the same way under every student it’s shared with, not just the owner
- Managing subjects, terms, and class types stays admin-only

## 0.141.0

- Bible reading now has its own icon — a book with a cross — so it’s no longer just a color apart from ordinary reading. It shows in the top navigation, on the admin Bible reading page, and on the Bible reading reward badges in the money area

## 0.140.0

- Always-open chores are now tap-to-complete right on the home dashboard: tap whoever did it and it counts for them straight away — no more claiming it to a card first, and no more error when you tick it off
- The same person can do an always-open chore as many times a day as it happens (e.g. refilling water), and each one earns its points
- When setting up an always-open chore you can now have it step aside for a set number of minutes after it’s done, then come back on its own — or leave that at 0 and it simply stays up all the time

## 0.139.0

- Removed the separate “throughout the day” chore — it did the same job as an “always open” shared chore, which already reopens the moment it’s done, so you can do it as many times a day as it happens
- Make repeated chores like refilling water or taking out the garbage “always open” instead — tap to grab it on the home dashboard, and a fresh one is up again as soon as it’s finished

## 0.138.0

- Once you have a personal reading plan, that day’s personal reading now sits right beside the family reading on your day — two check-offs together under Bible reading
- If you don’t have a personal plan, nothing changes and nothing looks missing

## 0.137.0

- Personal Bible reading plans: create your own dated plan — pick which books to read, a start date and a chapters-per-day pace, and it lays out the daily readings just for you
- Tick a day off and those chapters are marked read in your own record, which feeds your coverage stats and your Wisdom — no separate bookkeeping. Your plan sits alongside the free-form “mark anything read” tracker
- Personal plans are entirely yours and never affect the family reading or the family’s figures

## 0.136.0

- More than one Bible reading plan can be published at once. Publish a plan that starts when your current one ends, and the family reading rolls straight from one into the next with nothing to do on the changeover day
- Each day’s reading comes from whichever published plan covers it, across the whole schedule — daily cards, prompts, and coverage all follow suit

## 0.135.0

- Personal Bible reading now follows the device mode. On a personal device the Bible page has a Family Progress / Personal Progress switch — your own coverage and tracker live behind Personal Progress; a shared device stays family-only
- On any device, each person’s dashboard card has a Personal Bible Reading button that logs that person’s own reading — so on the shared tablet anyone can record their reading from their own card, the household way chores are logged

## 0.134.0

- Personal Bible reading now follows the device mode. On a personal device, the Bible page has a Family Progress / Personal Progress switch — your own coverage and tracker live behind Personal Progress
- On a shared device the Bible page stays family-only. To log your own reading there, open your own dashboard card and use the new Personal Bible Reading button under Bible reading
- You can only see and log your own personal reading, never anyone else’s

## 0.133.0

- Personal Bible reading (part one): when you’re signed in on your own account, the Bible page now shows your own coverage below the family’s — the same Old/New Testament and by-group percentage bars, in your color
- Mark any chapters or whole books you’ve read, in any order — your own record, kept separate from the family totals
- Personal reading nudges your Wisdom level up slightly (a couple of XP per chapter, capped at the whole Bible), with no reward attached
- Scheduled personal plans (your own dated reading program) are the next part

## 0.132.0

- New Reading section for books read for pleasure: add a book with its length in pages or chapters, then log how much you read each day and watch the progress bar fill
- Leisure reading is deliberately low-key — it never goes overdue and never shows as a checklist item. It just nudges your Scholar level up a little; the more (and longer) you read, the more it adds, but only slightly
- Reading credit is capped at each book’s length, and pages and chapters are balanced so both count fairly

## 0.131.0

- Classes can run part of a term: the class form now has optional “Runs from” and “Runs until” dates. Leave them blank to use the whole semester, or set them to run a shorter window — e.g. a class that meets only the first half
- These dates also work without a term, for a class on any custom start-to-end span

## 0.130.0

- Recurring classes now ask about the semester: when a class has meeting days, the form prompts you to tie it to a term so its meetings automatically stop at the term’s end date (leave it off to repeat with no end)
- If there are no semesters yet, you can add one right there in the class form — no need to set it up separately first

## 0.129.0

- Share an event with more than one person: every event’s add/edit form now has a “Share with” picker at the bottom. Shared events show on each person’s calendar and appear in everyone’s colors — as split bands (one stripe per person) or a single blended color
- The blend mixes on the color wheel, so two colors meet at a vivid hue rather than turning brown
- Choose bands or blend under Admin → Calendar (bands by default). Editing an event now also updates who it’s shared with

## 0.128.0

- Log a workout for an earlier day, not just today: the Log screen now has a date picker (back up to 90 days). Pick a past day to record what was done, mark it done, or mark it a rest day — it clears that day’s missed prompt just like logging on the day would have
- Logging for today is unchanged

## 0.127.0

- Setting up a rotation now lives on your own workout card, not in admin — each person builds their own plan. Open your card, tap the plan, and choose Weekly plan or Rotation; the right builder opens from there
- If you already have a plan, tapping the plan goes straight to it (weekly or rotation) as before

## 0.126.0

- New workout rotations: put a person on a repeating cycle of workouts (e.g. Chest, Legs, Push, over and over) instead of a fixed weekly plan — useful when the same workout comes round every few days and doesn’t line up with the calendar
- Fixed rest days pause the cycle: mark weekends (or any days) always-off and the rotation holds its place, picking up where it left off on the next working day, so you never lose your spot over a weekend
- A rest day placed inside the rotation itself advances the cycle, so an “every 4th day off” pattern works too. Each rotation workout carries its muscle group
- Set it up from a person’s workout page (Who’s tracking → tap a person): start a rotation, pick fixed rest days, set the start date, add and reorder the days, with a 10-day preview of what’s coming

## 0.125.0

- Fixed a phantom “late” workout: taking a rest day on a day with no workout planned no longer invents a workout prompt, and deleting a rest day no longer turns it into an overdue workout. Any stray late-workout prompts left by the old behavior are cleared automatically on the next load
- A rest day never affects scoring — it only excuses a workout that was actually planned that day

## 0.124.0

- Editing a repeating event now asks up front — the moment you tap Edit — whether you mean just that one occurrence or the whole series, the same way deleting already does. Whichever you pick is pre-selected in the form and can still be changed before you save

## 0.123.0

- New event form picks a start time and an end time directly, each from a clean drop-down of half-hour slots (with the current time highlighted) — no more choosing a length from a list. You can still type a time like “4:15 PM” for anything off the half-hour
- An event can now end on a later day than it starts, so something running past midnight can be entered in one go
- In the week view, when two appointments overlap on the same day, the longer one is now drawn on the left — so the bigger commitment reads first at a glance. The day view is unchanged

## 0.122.0

- New “throughout the day” chore — for things done many times a day like refilling water or taking out the garbage. It’s always available and countable: on the home dashboard, tap a family face each time someone does it, as often as it happens
- The summary page shows who did each throughout-the-day chore today, with counts — so at a glance you can see everyone who pitched in
- Set it up with the new “Throughout the day” checkbox when you make a chore shared in Admin → Chores. These log on their own (a mistap has an “undo”) and don’t clutter the scheduled-chore list

## 0.121.0

- Shared chores can now be managed in Admin → Chores. “Open now” puts a chore up for grabs immediately — and clears any stuck or abandoned claim, which fixes chores that got stuck reading “<name> is on it” after a pause
- “Mark done” records who did a shared chore and on what date, which resets the countdown so it reopens on the right day. Use it to correct a chore that was finished during/after a vacation
- Together these give you full control over shared chores: force one open, or fix the completion date so the next round comes due correctly

## 0.120.0

- Fixed “up for grabs now” on the Chores page — it was showing that even for shared chores someone had already claimed. Now it only says up for grabs when nobody has taken it; once claimed it reads “<name> is on it,” matching the dashboard where you actually grab it
- The Chores page now shows a tally of who has done the shared chores, by count — and the claim buttons stay on the home dashboard where they belong
- New “always open” shared chore (e.g. take out the garbage): perpetually up for grabs, with no schedule — the moment someone does it, a fresh one is available again. Set it with the “Always open” checkbox when making a chore shared

## 0.119.0

- Fixed “Up for grabs” on the Chores page — shared/released chores now show tap-to-claim buttons (pick who did it) right at the top, above the weekly rotation, instead of a read-only list you couldn’t click. The cadence reference moved down to “Shared chore schedule”
- Tap anyone’s card on the Characters page to see exactly what they completed that day — with arrows to scroll back through previous days. Handy for checking who actually did what (and for spotting things like a rest day that shouldn’t have counted)

## 0.118.0

- Companions are now a real collection! Everyone starts as an egg that incubates from your XP — the first hatches quickly, then each takes a week or two of steady work, capped at 2 per season so the roster stays a long haul
- When an egg is ready, you choose: hatch a brand-new companion (always one you don’t already own — no duplicates) or deepen the one you have (it turns shiny). How high you climbed your season nudges the odds toward rarer creatures
- Your active companion now evolves on its OWN tenure — the work you do while it’s your buddy — not your all-time level, so raising each one feels earned. Retired companions are kept on your shelf
- The roster is corrected to its eras (Modern = common, ’80s = uncommon, Arcade = rare) with 19 creatures so far. Reset now clears companions, so everyone genuinely starts over as an egg

## 0.117.0

- Fixed the rest-day bug: logging a rest day was quietly marking the day’s workout as done, which earned Strength XP and could make someone an “Athlete” with no real workouts. A rest day now counts for nothing — it’s just a noted day off, no points, no effect on completion
- The roster grew from 3 to 19 creatures across the eras (foxes, cats, a frog, turtle, rabbit, owl, sheep, axolotl, hedgehogs, a penguin, red panda, hamster, husky, cardinal, and more), so starters are far more varied and there’s a real pool ready for egg-hatching

## 0.116.0

- Companion variety — everyone no longer starts with the same creature. There are now three (Sprout Pup, Coincroc, Emberkit), and each person gets a distinct starter. More creatures and the egg-hatching collection are coming next
- New pixel XP bar on the companion: a tight row of little squares showing progress into your level, colored by what you actually did (chores green, workouts orange, Bible gold, school indigo, life teal) and grouped into bands. It replaces the confusing “evolves in N” line
- Fixed the class bug where someone could show as “Athlete” with no workouts. A class now needs real activity in that area and a clear gap above the family average; otherwise you’re an All-Rounder (or Newcomer with no activity yet)
- Clearer wording: the season strip now reads “Season tier 3/10” so it’s obviously the tier, not XP

## 0.115.0

- Test scores — when a test is marked done, there's now an “Add score” button on it. Enter the score out of a total (defaults to 100, so a plain percentage works), and it shows the result and percentage
- Scores feed the Scholar stat: a higher score pours more into School, so doing *well* on tests — not just finishing them — is what pushes School toward being your focus. It pairs with the new signature system, where an area only stands out when you go beyond the family norm
- Only tests take a score; homework, assignments and projects stay simple done/not-done

## 0.114.0

- Your class and your companion’s color now come from your “signature” — what you do *above* the family average in each area — instead of your raw totals. So work everyone does equally (like the daily Bible reading) no longer makes everyone the same class; it’s the floor everyone stands on
- What sets you apart is rising above the norm: extra workouts, extra or heavier chores, reading past the plan. An area only becomes your focus if you do more of it than the family typically does
- Two people who do everything identically are now honestly All-Rounders (not both “Sage”), and their different companions are what make them distinct — which is the point of the collection. Your per-area stat levels still climb from all your work, as before

## 0.113.0

- Companions (first creature!) — everyone now has a companion that grows with them. It appears on your own page and on your character card, and evolves through three stages as your character levels up (hatchling → juvenile → adult)
- Its card glows with your personal color — a smooth blend of where your XP actually goes (chores, strength, wisdom, scholar, life), so no two people’s look quite the same, and it shifts a little as your habits shift
- It has a gentle mood: bouncy when you’re on a streak, napping when the streak’s asleep — it always perks back up, never a punishment
- This is the mechanism built end-to-end against one creature (Coincroc, arcade-pixel era). The roster is a simple list, so more creatures — and the egg-hatching collection, shinies, and color-fingerprint keepsakes — drop in as the art arrives

## 0.112.0

- Family goal (co-op) — a shared seasonal reward the kids earn together. From the Characters page, open Family goal to propose rewards, vote (tap your face on an idea), and watch the meter: it fills as each child reaches the participation tier, and unlocks only when every kid gets there. No one can be “behind” a sibling
- A parent picks which idea becomes the season’s reward and grants it once the whole meter is filled. The reward is a real-world family thing you honor — no money involved
- Admins set the participation floor (the season tier every child must reach) with a slider; tier 8 is a full season, so the default of 6 leaves headroom for the youngest. The Season planner shows what’s reachable
- Clearer Setup toggles — Child/Parent and Member/Admin are now segmented controls showing both options with the current one highlighted, instead of a pill that silently flipped when tapped

## 0.111.0

- Account types — each person is now a Child or a Parent, kept separate from the admin permission. Not every parent needs to be an admin, and a child is never one. Existing admins became parents automatically; everyone else starts as a child, and you can flip anyone in Setup
- Setup shows a Child/Parent toggle next to each person, and the “Add person” form lets you pick the type. Making someone an admin makes them a parent too
- This is the groundwork for the kid-focused features coming next — the family co-op reward and its participation gate will measure the children

## 0.110.0

- Season planner (Admin → Season planner) — a projection of how fast everyone would level at the workload you’ve actually loaded into Kairos. It reads the real schedule (chores, workouts, Bible, and this week’s school) and shows each person’s earnable XP per week and where their level lands over 4, 6, 8 and 13 weeks
- What-if knobs: a completion-rate slider (it’s a ceiling assuming everything gets done, so dial it down for a realistic band) and a season-length slider. It recommends a length that gets even your slowest-levelling kid to a satisfying level
- Season length is now configurable — keep the calendar month, or run fixed multi-week seasons (up to 26 weeks) if a lighter workload needs longer to reach a full ladder. Only the season tier ladder is affected; character levels and stats are never touched
- School is flagged as an estimate in the projection, since it changes week to week; chores, workouts and Bible are the steady backbone

## 0.109.0

- Seasons — the scoreboard becomes an RPG. The Summary is now “Characters”: each person has their own character card, and no one is ranked against anyone. You level up yourself, not past your siblings
- Character level and per-category stats (Chores, Strength, Wisdom, Scholar, Life) climb from doing your work and never drop. Your stat spread gives you a class — Athlete, Scholar, Sage, Homesteader, or All-Rounder — so everyone becomes a different character
- Each month is a season: a 10-tier ladder that refills fresh. Doing all of your own work completes your season (reachable by everyone, whatever their load); the top couple of tiers come from getting ahead and grabbing shared chores — so going above and beyond reads as a higher tier, never an odd over-100% score
- Streaks, perfect weeks, streak milestones and a new personal best (“best week yet”) live on each card, plus playful mastery titles you earn by repetition — “Master of Dishes ×80”. The head-to-head “monthly winner” is retired
- Your own page now shows your level, class, season tier and streak at a glance
- Admin → Setup: “Reset” now wipes character levels and stats too, alongside scores, streaks, badges and the season — a true “new game” for clearing a testing period. The money ledger, schedules and assignments stay untouched

## 0.108.0

- Scoring rework, part three — initiative bonuses. On your own page, a “Get ahead” list now offers upcoming chores you can knock out early for a small bonus. You’re only offered ones you’re next up for, so you can’t jump ahead of someone whose turn comes first
- Getting a chore done before its due date earns a slight, effort-scaled bump (a heavier chore is worth a touch more), flat no matter how early. The chore still counts toward its own week — the bonus is on top, in the week you actually did it
- Grabbing a shared, up-for-grabs chore quickly earns a promptness bonus: full the day it’s available (or before), half a day later, nothing after that. Sooner is better
- The Summary board shows each person’s bonus points, and they’re the tiebreak that separates a family sitting at 100% — same fairness score, whoever showed the most initiative leads
- Reset now also clears streaks and badges. It was keeping them across a reset; since a testing period leaves inflated streaks and badges behind, “Reset from today” now starts scores, streaks and badges over together. The money ledger, schedules and assignments are still untouched

## 0.107.0

- Scoring rework, part two — streaks. Each person now has a single “perfect day” streak across everything they’re assigned (chores, workouts, Bible, school, tasks). It only breaks when something actually expires unfinished; being late but catching up never breaks it, and a rest day with nothing due is neutral. A flame with the day count shows on the Summary board and on each person’s own page
- Monthly winners — the Summary now crowns the winner of a finished month (with a trophy, and co-winners on a tie). Page back with the arrows to see past months; the live month still shows who’s currently leading
- Badges — a new “Streaks & badges” shelf: perfect weeks, perfect months, monthly wins, and streak milestones at 7, 30 and 100 days
- Streaks, badges and past winners are worked out from what actually happened, all the way back — so a scoring reset freshens the live board without ever clearing them
- Past months on the Summary now read from full history too, so paging back always shows what really happened that month regardless of where the current scoring window starts

## 0.106.0

- Scoring rework, part one — the scoreboard is now a fair “what you finished vs. what you were handed” score instead of a raw count. Everyone can reach 100%, so being given more or harder work can’t sink you; heavier chores (by their effort weight) simply count for more of your own total
- The Summary page now shows a month-in-progress leader (the month’s winner is crowned at month end), a this-week board with a per-category breakdown (Chores, Workouts, Bible, School, Tasks), and back/forward arrows to look at past months
- School now counts toward scores — with no school work assigned it changes nothing, but assignments and tests will start to matter as the term begins. Workouts, Bible reading and school stay flat (the point is doing them); only chores, and any admin-weighted one-off task, carry effort
- Admin → Setup: the “count scores from” date box is replaced by a single “Reset from today” button (with a confirm). It starts everyone even from today and clears the overdue-chore backlog, while leaving every schedule, assignment, workout, streak, badge, reward and the money ledger untouched — a clean family reset after testing or an unplanned break

## 0.105.0

- Adding a payment now has a “Frequently used” drop-down above the details, filled from the payments you make most often — pick one instead of retyping it
- Money transaction rows now show the year, so older lines read clearly when scrolling back
- You can now add assignments and tests straight from the School page, not just the dashboard card and admin

## 0.104.0

- Calendar feeds can now be marked “Counts as a sport workout” in Admin → Calendar. Every event from that feed auto-logs a sport workout on its day for the feed’s owner and ticks that day’s exercise — handy for a hockey or game schedule
- Deleting a repeating event now asks whether to remove just that occurrence, this and all future events, or the whole series
- The event delete confirmation no longer opens off the bottom of the screen for events near the bottom of the window — the popup repositions to stay in view
- Locking or closing admin from the Money page now returns you to the Money page instead of the home screen

## 0.103.0

- Money page side menu now shows each person’s balance to the right of their name
- The lock on the Money page now opens straight into Admin → Money, and locking admin there returns you to the Money page (both previously went to the wrong place)
- CSV import: the file picker is now a clear “Choose file” button that shows the chosen filename, instead of plain clickable text

## 0.102.0

- Money part three — import a person’s history from a CSV. In Admin → Money → Import CSV, pick who it’s for and paste or upload an export from Actual
- Kairos reads Date and Amount (a single signed amount, or Outflow/Inflow), plus optional Payee and Notes; the Account column and blank columns are ignored. Negative amounts become payments, positive ones deposits
- Every row lands in a review grid first: dates, amounts, details, and a category drop-down on deposits are all editable, and a payee that doesn’t match a Kairos category is kept as details with the category set to Other. Imported rows are saved already approved
- Reconcile as you go: enter the expected ending balance and, if the import doesn’t land there, add a one-line adjustment so the balance matches exactly

## 0.101.0

- Money part two — automated Bible-reading rewards. In Admin → Money, tick who earns money for finishing a month’s reading and set each person’s amount, plus a household group bonus and a grace period
- When someone finishes every Bible reading due in a month, an approval appears on each admin’s dashboard card and in Admin → Money. Approve it and an auto-approved reward lands on their ledger. If everyone who’s ticked finishes within the grace period after the month ends, one “Approve all + bonus” grants base plus bonus to all of them at once
- Bible reading never pauses, so a vacation doesn’t shrink what a month needs; rewards can still be granted late (up to six months back), just without the group bonus once the grace window has passed
- Setting starting funds moved to Admin → Money (admin-only) and is now approved automatically

## 0.100.0

- New Money section (first of three parts): a personal ledger for whoever keeps one — birthday money, gifts, earnings. Names of people with money run down the left; pick one to see their running balance and transactions. Balances count every transaction the moment it's entered, so approving is a verification mark, not what moves the number
- Add a deposit (birthday, gift, holiday, earnings, Bible reading, other — with optional notes) or a payment (a note and an amount). Deposits show green, payments show red with a minus and no dollar sign. Set a “starting funds” baseline for anyone new to the ledger
- The search icon filters a person's rows live by category, note, or amount. Every entry files as pending and lands on each admin's dashboard card to approve; Admin → Money has the approval queue (with Approve all), plus edit and delete for any row
- Still to come: automated Bible-reading rewards, then per-person CSV import from Actual

## 0.99.2

- Background image support for calendar items — events, birthdays and holidays can show a background image (behind the block on the calendar and as a banner in the detail popup), chosen by kind/holiday with a dark scrim so text stays readable
- It’s wired and ready but ships with no art: drop JPGs into public/event-bg/ (see the README there for the exact filenames) and they appear. Missing images just show the item’s color, so nothing breaks in the meantime

## 0.99.1

- The event detail popup now works in month view too — click a chip to open it (edit, duplicate, delete, class due-items) instead of jumping to the day
- Holidays are now listed in the order they occur through the year within each category, and the shared holiday color is editable in Admin → Calendar → Holidays
- Trimmed the suggested extra holidays to Cinco de Mayo, Palm Sunday and Patriot Day

## 0.99.0

- Built-in US & Texas holidays — no subscription needed. They’re computed for every year (so they never stop at year’s end) and show as all-day items in a shared color. Turn exactly the ones you want on or off in Admin → Calendar → Holidays, grouped by Federal / Texas / Religious / Observance / Seasonal
- The full list is on by default; a few fitting extras (Cinco de Mayo, Ash Wednesday, Palm Sunday, LBJ Day, Cesar Chavez Day, Patriot Day, Tax Day, Grandparents Day) are available to toggle on

## 0.98.0

- Clicking a calendar event now opens a detail popup beside it (on whichever side has room), replacing right-click and long-press. It shows the category, who it belongs to, the time and how it repeats, with edit, duplicate, delete and close buttons
- Delete now asks to confirm inside the popup instead of removing right away. Duplicate opens the new-event form pre-filled from the event
- A class meeting’s popup lists the work due that day — who has something and what it is, by name
- Subscribed (read-only) calendar events, birthdays and school-work markers open as read-only detail, without edit or delete

## 0.97.0

- Post-class prompt: after a class meeting ends, each student gets a quick check on their dashboard — did you attend, and was work assigned? If so, name it, pick a type and due date, and it’s added as school work linked to the class. Attendance and work are asked separately (you can miss class and still have work). It’s on by default per class, with an off switch in Admin → School for classes that never have homework, and it waits until the class has actually ended
- The assignment form’s Subject field now picks from your subject pool (with an “Other” option for one-offs), instead of a plain text box
- Clearer wording on the “show only on the due date” option when adding work, so it’s obvious what checking it does

## 0.96.0

- School work on the calendar now uses a small icon per type — a lined page for homework, a clipboard for assignments, a checked page for tests, a folder for projects
- Work due on a day its class meets now rides the class’s calendar block as a badge: one icon per student with something due, so a class plus two students’ homework stays one block instead of three. Each icon drops off as that student finishes. Work with no class (or due on a non-meeting day) still shows as its own marker. All behind the “School work” filter

## 0.95.0

- School work on the calendar: a new “School work” filter (in the calendar sidebar) drops every pending assignment, test, homework and project onto the calendar by due date, in one shared color, so a parent can see at a glance how loaded a day is. It’s off by default, keeping the scheduling grid clean until you want the overload view
- Assignments can now carry an optional due time — with one, the item sits as a timed block at that time; without one, it’s an all-day chip
- Fixed: a student who shares a class (but isn’t its owner) can now file work under it, matching the shared-class picker added in 0.93.0

## 0.94.1

- The lock button on the School page now jumps straight to the School admin section, not the general admin page
- The “start a new semester” reminder now also rides each admin’s dashboard card, not just the Admin → School banner. It’s shared: whichever admin sets up the term (or taps “Later”) clears it for both

## 0.94.0

- Semester rollover: once a term has ended and nothing newer is set up, Admin → School shows a “start a new semester” prompt — name the new term, set its dates (pre-filled to follow the last one), and tick which classes to carry over. Reused classes come back with the same subject, type, color, students and weekly meeting, re-anchored to the new term
- The reminder can be snoozed with “Remind me later,” and how often it comes back is adjustable (default every 7 days)

## 0.93.0

- Classes now have real membership: the owner and everyone it’s shared with are members, and any member can file their own assignments and tests under a shared class — not just the class owner. Shared classes now appear on each member’s card on the School page
- A class can be shared even if it has no meeting time (a co-op or independent work with several students), from the “Shared with” picker in Admin → School. Existing shared classes were carried over automatically

## 0.92.0

- Classes now take their name from a reusable Subject pool, managed in Admin → School like the chore master list — pick a subject when adding a class, or type a new one and it’s added to the pool. Renaming a subject renames every class using it. Existing class names and subjects were seeded into the pool automatically
- Classes can be given a Type (Homeschool, Church, Dual credit…), also a managed pool in Admin → School and seeded with those three to start. It’s a label for now, shown on the class line — the groundwork for the term-rollover and post-class prompts coming next

## 0.91.0

- School work now comes in two flavours. By default an assignment or project is a “window”: it shows on the dashboard and School tab every day from its start date until it’s checked off, so a week-long project stays put as a reminder. Tick “Due on a specific date (e.g. a test)” and it only appears on the due date
- Window work has a start date — defaults to today, or set it ahead for work assigned early (known now, starts later). Overdue school work keeps showing until it’s done either way

## 0.90.0

- A class meeting can be shared between students. When a class has a meeting time, a “Shared with” picker lets you add other students, and the class shows as one block on everyone’s calendar rather than a separate event per kid

## 0.89.0

- Classes can be edited in place now, instead of delete-and-re-add. Hit Edit on a class to change its name, term, color, or meeting schedule — the class’s calendar block is updated, created, or removed to match (e.g. clearing the meeting days turns it into independent work and removes the calendar event)

## 0.88.0

- School, phase 3: a read-only progress view on the School page. Per student it shows completed-of-total, how many were on time, and anything overdue, broken down by class — scoped to a term you pick (it defaults to the term you’re in) or all time. Tracked, not scored

## 0.87.0

- School, phase 2b: assignments and tests can be filed under a class. When adding one, pick the class (or leave it as a free-text subject as before). On the School page each person’s work is grouped by class, with anything unfiled under “Other work”

## 0.86.0

- School, phase 2a: terms and classes. In Admin → School you can set up terms (a name and date range) and add classes per student. Give a class weekdays and a time and it becomes a recurring class block on the calendar automatically, running to the end of its term
- Classes show on the School page under each student, and independent (no-time) classes are supported too — just leave the meeting days blank

## 0.85.0

- School is now a real section: a School icon in the top navigation opens a shared page showing everyone’s open assignments and tests, with late ones flagged. Tap a person to jump to their day
- The School admin tile is live — it opened nothing before because it was still marked “not built yet.” It now goes to the School admin page

## 0.84.0

- School, phase one: assignments and tests. A student can add their own from their day (“Add assignment or test”), and a parent can add for anyone from the new Admin → School page. Each has a subject, a type (homework / assignment / test / project), and a due date
- School work shows on the daily page and as a School line on the dashboard card, but is tracked-only for now — it stays out of the score until scoring is reworked. Timed classes still live on the calendar

## 0.83.0

- Runs can be logged in meters as well as miles — handy for track work (400s, 800s). Pick Distance or Meters when logging a run
- Named (HIIT/CrossFit) workouts now have an Instructions field. Type out how the workout goes when building it in admin, and Browse shows those instructions instead of the raw movement list
- Browse workouts now splits into two tabs — Workouts and Hero WODs — so you can jump straight to the benchmarks

## 0.82.0

- Named (HIIT/CrossFit) workouts can now be fully edited from Admin → Workouts — name, type, cap/pyramid, movements, and the Hero WOD flag — not just deleted. Hit Edit on any workout to load it into the builder
- In the log picker, named workouts are grouped as Personal, Shared, and Hero WOD (Hero WODs now have their own section). The HIIT category now reads “HIIT/CrossFit” when choosing a type

## 0.81.0

- Named workouts can be flagged as a Hero WOD (the CrossFit benchmarks named for the fallen, like Kalsu). Set it with a checkbox when building a workout in Admin → Workouts, or toggle it on an existing one from the list. Flagged workouts show a Hero WOD badge in Browse

## 0.80.0

- New “Browse workouts” button on a person’s workout card. It lists the named workouts — HIIT and other multi-part sessions, with their type and movements — from the shared library plus that person’s own. Simple single movements like push-ups aren’t listed

## 0.79.0

- Tapping a workout on someone’s dashboard now opens the full log pop-up — the same one as the Workouts page — instead of a plain checkbox. You can complete the day’s scheduled workout with its tracked metrics, or log a one-off run, game, or lift
- A workout carried over from an earlier day logs against that day: tapping yesterday’s missed workout opens it as yesterday’s, so it’s recorded on the day it belonged to and clears off the card

## 0.78.1

- Bible reading is now fully excluded from vacation pauses. A leftover piece of the pause was still keeping reading off the board during a break; reading now always shows and counts as usual, pause or not

## 0.78.0

- A vacation pause now fully clears the main dashboard: past-due chores that were sitting on a person’s card during a break are cleared away too, not just the days still ahead. Each person’s card shows a “Paused for <trip>” note while you’re away, and their page shows a matching banner. Bible reading keeps going through a break

## 0.77.0

- A vacation pause now covers every kind of chore, not just the scheduled weekday ones. “Do anytime” chores and shared (pool) chores step aside for the break too — nothing shows as due while you’re away, and they pick back up the day after the pause ends
- The Chores page shows a note at the top while a pause is on, so it’s clear why the board is quiet — the same idea as the paused note on the workout cards

## 0.76.0

- A vacation pause now pauses workouts too. For every day a pause covers, nobody gets a workout prompt — the plan steps aside and nothing shows as due or overdue — and workouts resume the day after the break ends. You can still log a session during a break if you want it on the record; it just won’t be asked of you

## 0.75.0

- A workout on the dashboard now shows the name of the day’s workout from the plan (e.g. “Leg day”) instead of a plain “Workout”, with “Workouts” still underneath as the category. Days set up with only a single scheduled exercise, and no named plan, keep the plain label
- Missed workouts now expire like chores do. Set how long one stays overdue in Admin → Workouts — anywhere from the day after it was due up to “Until next due”, which keeps it until the same weekday’s workout comes round again. Defaults to “Until next due”. An expired workout greys out, stops counting, and drops off “Carried over”

## 0.74.0

- A weekly event can now repeat on several days of the week — pick “Weekly” and tap the days (e.g. Monday and Wednesday for a twice-a-week practice). It defaults to the day the event starts on
- Removed “Other” from the event type list; if you ever need it, add it as a custom type in Admin → Calendar

## 0.73.0

- A subscribed calendar can now belong to the whole family instead of one person — pick “Family (shared)” when adding a feed, and its events show for everyone in the family color (good for a town or school-wide calendar). Feeds owned by a person still take that person's color
- When adding an event, custom types (like a hockey game or a dentist appointment) now sit in the same Type list as the built-in ones instead of under a separate “Custom” heading

## 0.72.0

- The person/family filter now applies to the day view too: it shows a column only for each selected person, and the columns resize to fill the space — so you can line two people up side by side to compare their days
- An event shared by several people (a workout, a shared appointment) now appears in each of their columns, so deselecting one person still leaves it in the other's — dropping a person removes their copy without hiding the whole event
- An event that runs past midnight is now split across the two days instead of being cut off at midnight, so the tail end shows on the next day

## 0.71.0

- Day view now shows a column for each person side by side, headed by their name pill, so you can see everyone's day at once
- All-day events (like a vacation) span across the top of all the columns, and shared “Family” timed events span across every person's column
- Tapping a spot in someone's column and adding a new appointment fills in that person as the owner

## 0.70.0

- The calendar has a new side panel: a “New event” button, a small month calendar you can page through and tap to jump around, and the person/family filters — which frees up the schedule to show more hours
- Clicking the grid now selects the half-hour block you clicked inside (a click at 2:46 gives 2:30–3:00), and dragging lengthens it in 15-minute steps without moving the start
- Removed the “whole family's schedule” line at the top

## 0.69.0

- Right-clicking a time block you dragged now keeps that block instead of snapping back to the default length
- Grid taps and clicks now snap to the hour or half-hour (:00 / :30) instead of quarter-hours
- Vacations & pauses moved from Admin → Chores to Admin → Calendar, where scheduling lives

## 0.68.0

- Adding an event is simpler: tap or click an empty spot and a block of time highlights (30 min by default, set it in Admin → Calendar), then right-click or long-press it and choose “New appointment.” On a mouse you can drag to make the block longer
- All-day events (birthdays, vacations) can now be right-clicked or long-pressed to edit, copy, or delete
- Fixed a vacation longer than a week vanishing from the middle weeks — a multi-day event now shows across every week it covers
- Fixed this week opening in the afternoon: the current time line stays in view and is what the grid snaps back to
- Fixed a long-press highlighting the menu text; hour lines are darker so they read under the day shading; and events have a little more room on the right

## 0.67.0

- New events are now started with a double-click (or double-tap) and drag, so a single click is free to pick an event and no stray selection line flashes on a plain click
- On a shaded day, today is drawn a little darker so the current day still stands out during a vacation
- Jumping to another week now opens at the morning instead of the afternoon, so you see the start of the day first
- Past vacations drop off the Admin → Chores list once they're over (they stay on the calendar); day, week, and month views are now the same height with a bit more room for hours; and the calendar filters are smaller with the divider and “Show” label removed

## 0.66.0

- New in Admin → Chores: pause the household for a vacation or break. Give it a name and a date range and no chores are due for those days — they start again the day after it ends
- A pause drops a shaded multi-day event on the calendar so the break is visible, and its days don't count against anyone's score
- Multi-day all-day events now show across every day they span, not just the first

## 0.65.0

- Fixed: tapping or clicking an empty spot on the calendar no longer creates an event. A new event now starts only when you drag across a time range (the tap just clears any highlighted event)
- Editing a repeating event with “all events in the series” chosen now lets you change how it repeats and when it ends, or stop it repeating altogether

## 0.64.0

- A repeating event can now end after a set number of times, not just on a date: the add-event form's “Ends” option offers Never, On a date, or After a number of times

## 0.63.0

- Calendar events can now be edited: long-press (tablet) or right-click (computer) an event and choose Edit to change its name, who it's for, type, time, duration, and details
- For a repeating event, editing asks whether to change just that one occurrence or the whole series — changing one leaves the rest of the series alone
- The Edit option replaces the “coming soon” placeholder in the event menu

## 0.62.0

- Day shading is now decided per event instead of by one global switch: the add-event form has a “Shade this day” box for all-day events, and each person’s profile has a “shade this birthday” toggle — so you can shade immediate family birthdays every year and leave extended family unshaded
- When more than one all-day event on the same day is set to shade, the day splits into side-by-side color bands — so two shared birthdays can both show, or you can shade just one, or neither
- The old global all-day shading switch in Admin → Calendar has been removed in favour of this per-event control

## 0.61.0

- Birthdays now shade their day too, and there's a new switch in Admin → Calendar to turn the all-day shading on or off — when on, any all-day event (a vacation, a birthday, a day off) tints its whole day column in a light wash of its color
- Adding an event now has a Duration picker (15 min up to 3 hours, or a custom end time) instead of only an end time
- Custom event types can be given a default length in Admin → Calendar (e.g. hockey practice = 90 min), and picking that type when adding an event fills the duration in automatically

## 0.60.0

- Calendar events are now interactive: a tap highlights an event, and a long-press (on the tablet) or a right-click (on a computer) opens an action menu
- The menu can Copy an event — it opens the add-event form already filled in as a duplicate, so you drop it on whatever day or time you want — or Delete it; an Edit option is coming in the next update
- On the tablet the calendar now scrolls with two fingers, which leaves a single finger free to pick an event instead of accidentally scrolling

## 0.59.0

- Calendar day/week grid now follows the clock as intended: in the afternoon it opens scrolled to the current time instead of always parking at the morning — the fix that was silently not firing before
- A shared all-day "Family" event (like a vacation) now tints its whole day column with a light wash of the family color, with the event pill still pinned at the top; birthdays don't trigger the wash

## 0.58.0

- A sport-workout event can now include several people: when the event type is a sport workout, the form shows a "who's going?" picker, and each person checked gets their own "did you do it?" prompt
- Each person answers independently per occurrence — one completing and another declining never affect each other or future days
- Leaving the picker empty keeps the old behavior: just the person the event is for is asked

## 0.57.0

- Sport calendar events no longer auto-log a workout — instead the person gets a "did you do it?" prompt on their dashboard card. Yes logs the workout; No is remembered for that day only
- Each occurrence is its own prompt per person: on a recurring practice, one person confirming and another declining don't affect each other, and a decline never carries to future days
- Calendar page: removed the redundant day/schedule list that repeated below the calendar grid

## 0.56.0

- Calendar: drag across the day or week grid to pick a time range \u2014 it highlights as you go, and letting go opens the new-event form pre-filled with that start and end (mouse/trackpad; a tap still adds an event on touch)
- Calendar: the person filter avatars moved to the bottom, below the calendar
- Calendar page now shows only calendar items \u2014 the to-do / chore lists were removed (chores live on the Chores page)
- Dashboard: open and up-for-grabs chores now sit directly under the person cards instead of at the bottom

## 0.55.0

- Once sign-in is required, the shared-screen actions (checking off tasks, logging workouts, adding groceries and events, and the like) now need a signed-in session too \u2014 no change when sign-in is off
- Names are now treated case-insensitively when adding people, matching how login already works, so \"Alex\" and \"alex\" can't both exist

## 0.54.0

- Device modes: Admin \u2192 Device sets this screen to Shared (the whole household, for the wall tablet) or Personal (just the signed-in person, for a phone). Remembered per device
- Require sign-in: a switch in Admin \u2192 Device that makes every page need a personal login \u2014 off by default, and it can't be turned on until at least one person has a login
- Personal mode shows only your card and hides the household add-task and open-chores sections
- Once sign-in is required, editing a profile is limited to that person or an admin (open as before when it isn't)

## 0.53.1

- Replaced the example values in the SMTP settings fields with generic placeholders (no real addresses or hosts in the public code)

## 0.53.0

- Invites can now be emailed: set a person's email in Household \u2192 Accounts and sending an invite also emails them the link (the copy link stays as a backup)
- New Admin \u2192 Email page to configure an SMTP server (Proton Bridge: STARTTLS, accept self-signed cert, TLS 1.2), with a \"Send test email\" button that reports the real error
- Any SMTP field can instead be set as a container environment variable, which overrides the GUI \u2014 the page lists which ones are
- Sign-in now accepts a name or an email; email is optional (kids without one still sign in by name)

## 0.52.1

- Fixed the Copy button on an invite link doing nothing over plain-HTTP LAN access (the browser only exposes one-click copy on HTTPS) \u2014 it now falls back so it works either way
- The invite link is also a tap-to-select field now, so it can always be copied by hand if a locked-down browser blocks automatic copy

## 0.52.0

- Personal accounts: a parent can give someone a login for their own phone from Household \u2192 Accounts \u2014 send a one-time invite link and they set their own password
- No self-signup: an account only works after a parent invites it; re-sending an invite is also how a password is reset, and Disable turns a login off
- Sign in at /login; a small badge in the bottom-left shows who's signed in, with sign-out. The shared tablet still needs no login and nothing is gated behind it yet
- Hardening: repeated wrong admin PIN or password attempts are now rate-limited

## 0.51.0

- Sport calendar events can count as workouts: flag an event type as a sport workout in Admin → Calendar
- An event of that type (a one-off or a recurring practice) auto-logs a SPORT workout for that person on the day — delete it like any workout if they skipped

## 0.50.0

- Day view is now a time grid like the week, with tap-to-add and the same scrolling
- A now-line tracks the current time on the day and week grids (color set in Admin → Calendar)
- Grids open on the morning's earliest event and follow the clock into the afternoon so evening events come into view; scroll freely and it eases back after a configurable pause

## 0.49.0

- Adding a calendar event is now a pop-up over the calendar, opened from a + at the top
- Tap a day/time slot in the week grid to start an event there, with the day and time pre-filled (still editable)
- Custom event types can be renamed and recolored from Admin → Calendar

## 0.48.0

- New HIIT type: Tabata (20s on / 10s off × 8)
- Building a HIIT workout: drag movements up and down to reorder, and the input adapts to the movement — a run asks for distance, a barbell/kettlebell/dumbbell movement asks for reps and weight, everything else asks for reps
- Exercise pool items can now be renamed — tap the pencil

## 0.47.0

- Share your own HIIT/CrossFit workout: pick it when logging and tap "Share with the family" — it goes to a parent to approve
- Admin → Workouts shows pending share requests to approve (adds it to the shared pool for everyone) or dismiss
- Each person's own HIIT workouts now appear under their name in admin, where you can rename, share, or delete them

## 0.46.0

- Weekly plan: add a named HIIT/CrossFit workout to a day (pick from yours or the shared pool); it carries week to week
- On that day it shows up in Today's plan to complete — log its result and it's done, just like a scheduled lift

## 0.45.0

- Logging a HIIT/CrossFit workout now starts with a workout dropdown — pick a named workout (yours or shared) and just log its result
- "+ New workout" sits on top of that dropdown: build one on the fly and it's saved into your own workout pool as you log it

## 0.44.0

- HIIT/CrossFit workout builder in Admin → Workouts: build named workouts (like "Cindy") from your HIIT movement pool
- Six workout types — For time, For reps, AMRAP, Stations, Timed stations, Pyramid — each with the right config (time cap, seconds per station, pyramid range) and per-movement reps
- This is phase 1; next these named workouts become pickable by name when logging and planning

## 0.43.0

- Calendar: "Kind" is now "Type", and parents can add custom event types from Admin → Calendar (e.g. Hockey game, Medical appointment), each with its own color
- Events given a custom type show in that type's color on the calendar
- The Family calendar color now accepts any custom color, not just the presets

## 0.42.0

- HIIT / CrossFit builder: from "Log something else", pick HIIT to name a workout, choose a type (AMRAP / for time / max sets), pull movements from the HIIT pool, and log one result
- Results read back naturally — "AMRAP · 12 rounds", "For time · 8:32", "Max sets · 60" — in today's list and history

## 0.41.0

- Plans can now include a rest day: pick "Rest day" from the category dropdown to schedule a weekday as rest (no workout prompt is created for it)
- The opened person card is a little wider and now matches the layout of the tile — same avatar and a matching row of Plan / Log / Rest actions, so the icons line up as it zooms open

## 0.40.0

- The opened person card now shows their progress graph up top, above the plan/log/rest buttons — a bigger version of the tile
- That graph is now pool-based (it reflects logged workouts) and, when a plan is scheduled today, focuses on today's movements

## 0.39.0

- Weights units are now set per muscle group in the pool (lb or kg each), replacing the single global measurement system
- Fixed the one-off "Log something else" button staying greyed out — it now works the moment you've picked an exercise and entered a result
- Logging a planned lift now labels the field "today's max" so it's clear what the number is
- Progress charts: the legend shows just each person's name and color; hover a point to see the value and date
- Admin: the pool creation form says "Muscle group", each group has a lb/kg switch, and opening a person now shows just their logged workouts (with a count on the list) instead of the empty exercise/plan sections

## 0.38.0

- New Compare section on the Workouts page: pick a pool movement and see a line per person of their best-per-day, so the same lift finally charts across everyone
- Tap a name in the chart legend to hide or show that person's line
- Only movements someone has actually logged appear in the picker

## 0.37.0

- One "Log workout" button per person now opens a single sheet: today's scheduled workouts sit at the top, each completed by filling in only the metrics it tracks
- Retired the "Mark done" toggle and the gear/"add a lift" panel — completing a real workout (or logging a one-off) is what marks the day done
- "Log something else" for one-off pool logging lives in the same sheet, so there's no longer a confusing split between logging weights and logging a workout

## 0.36.0

- Planning a workout now pulls from the shared pool instead of free-typing: pick a category, choose the movements, and mark which ones to log a number for
- Weights plans pick a muscle group first; run/row/ruck days need no movements — the day itself is the workout
- Each planned movement carries a per-exercise "log a metric?" setting, ready for one-tap completion next

## 0.35.0

- Logging a workout now pulls the exercise from the shared pool — pick a type, then choose the movement (Sport → Hockey practice, weights grouped by muscle)
- Logged sets are recorded against the pool movement, so the same exercise can line up across people for comparison later

## 0.34.0

- New shared exercise pool: admins build one household-wide library of movements on the Workouts page, with weights grouped by muscle (Chest, Back, Legs…)
- Groundwork for picking exercises from the pool when planning and for comparing the same movement across people

## 0.33.0

- Admin can open a person from the Workouts page to see and delete their exercises, weekly plan, and logged workouts — for clearing out test or mistaken records

## 0.32.0

- Delete a workout you logged by mistake — today's from the day's list, and older ones from a new Recent workouts list on each person's card

## 0.31.0

- Log more than one workout a day — a lift and a run, hockey and a ride; each shows in the day's list and can be removed
- Adding a workout now picks the metric from the type: running is distance, rowing is meters, rucking is distance with an optional load
- New Rucking workout type; a workout's name defaults to its type if you leave it blank

## 0.30.0

- Custom workouts from a card: name a one-off (HIIT, a run, a game…), pick what to record — reps, time, distance, meters, or weight — and log today's result
- Reuses a workout of the same name so repeats don't pile up; optionally add it to your progress graph

## 0.29.0

- Workout cards now preview just the action icons (no labels), softly out of focus
- Tapping a card zooms it open, growing and pulling into focus from where it was tapped

## 0.28.0

- Workout cards preview Create plan / Log / Rest icons; tap the card to open a larger version where they're active
- Admin sub-pages: Close admin and Lock admin now sit together on the right

## 0.27.2

- Logo now shows on the PIN overlay too, and is the favicon / installable app icon
- Admin sub-pages: "Dashboard" replaced by "Close admin" (leaves without locking)

## 0.27.1

- Kairos logo in the top-left of every page and on the unlock screen

## 0.27.0

- Add calendar events for the whole Family, not just a person
- Family events always show, in the Family color, like birthdays

## 0.26.0

- Birthdays now always show on the calendar, whatever the filter
- Birthdays read "<name>'s Birthday" (no age) and use the Family color
- The calendar's "Everyone" filter is now "Family", with its own color
- Set the Family color in the Household admin page

## 0.25.2

- Admin-change dialog now has an on-screen number pad and accepts Enter

## 0.25.1

- Changing who is an admin now asks to confirm and, if a PIN is set, to enter it
- The last admin can't be demoted or removed — there's always at least one

## 0.25.0

- One shared admin PIN instead of a PIN per parent (your current PIN is kept)
- Admin is now a per-person toggle on the household page; the first person is the admin
- Turn the PIN on or off, or change it, from the household page (off needs the current PIN)
- With no PIN set, admin is simply open (single-adult homes)

## 0.24.4

- Fixed the PIN overlay lingering and reappearing after unlocking
- Lock admin now returns to the matching dashboard (chore admin → chores, etc.)

## 0.24.3

- Bottom-right lock now shows open when admin is unlocked, closed when locked
- Locked with a PIN, it opens the PIN pad as an overlay (with Cancel); unlocked, it goes straight in
- Every admin sub-page now has a Lock admin button up top; "Admin" is now "Admin Menu"
- With no PIN set, admin is open (optional PIN)

## 0.24.2

- Admin lock moved to a small icon in the bottom-right of every page
- It jumps straight to that page's admin section; top edit buttons removed
- PIN pad now accepts a real keyboard as well as taps
- Renamed "Shared chores" to "Up for grabs"; catch-up list moved to the bottom

## 0.24.1

- Anytime chores now appear on the person cards and in the effort table
- Effort table counts an anytime chore as a per-week share of its effort
- One master lock to lock or unlock every chore's effort at once
- Calendar events keep each person's color when filtering (never grey)

## 0.24.0

- New "Do anytime" chore: sits on the list all period, done any day, late only at the end
- Its "how often" sets the period — weekly, every other week, every N weeks — then it resets
- Collaborative, shared, and anytime chores are now picked from the master list, not typed in

## 0.23.0

- The calendar avatar (circle + name tag) now used on the dashboard cards
- Dashboard cards show the name only in the avatar, and bounce on hover
- Workouts cards now share the dashboard card layout and avatars
- Everyone filter shows a little person per family member instead of a symbol

## 0.22.4

- Avatars now use one fixed circle whether a photo, icon, or letter — no more shifting when a photo is added
- Calendar name tags stay locked in place regardless of avatar type
- Profile page no longer jumps when you pick an image

## 0.22.3

- Calendar filters compacted, and every name tag now sits low like the photo ones so more of each circle shows

## 0.22.2

- Calendar filter names shifted right again — text starts at the circle center, spacing kept even

## 0.22.1

- Fixed a build error in the calendar's people filter

## 0.22.0

- Calendar filters: select several people at once, or none
- Unselected people go grayscale so the chosen ones stand out
- Caption now names whose schedules are shown (or none)
- Even spacing — every filter is the same size regardless of name length

## 0.21.2

- Calendar filter name tags shifted right, aligned to the circle center

## 0.21.1

- Calendar filters: all circles the same size, all name tags aligned

## 0.21.0

- Tapping a workout card now asks: log the plan, log new, or rest/skip
- No plan yet? The card leads with creating one first
- Cards show what each person is doing today; rest/skip won't count later
- Calendar name tags line up with the circle; fixed the gear icon

## 0.20.0

- Workouts laid out like the dashboard; tap a card to open a full view
- Build a weekly workout plan — name workouts per day, copy a day across
- Chore effort is now a 1-5 scale and can be locked so it isn't nudged
- Calendar name tags moved back to the bottom-right

## 0.19.3

- Fixed profile icons not saving — they now stick and show everywhere
- Calendar badges: name pill sits in front, dark with white text
- Everyone badge now uses the stylized ∀ ("for all") mark

## 0.19.2

- Calendar person filters redesigned — a bigger photo with a small name tag
- Filters bounce on hover; "Everyone" now sits last and matches the style

## 0.19.1

- Shared chores now have an effort weight too, set and edited like the rest

## 0.19.0

- Chores carry an admin-only effort weight (easy / average / hard)
- New effort-balance table shows each person's load by day and week
- Highest load each day and for the week is highlighted, to even things out
- Renamed "Who has what" to "Assigned chores"

## 0.18.0

- Workouts reworked into a personal training log
- Define your own lifts, schedule them by weekday, pause or end a plan
- "Worked out today?" is binary on the dashboard; logging completes it
- Weightlifting progress graph — a colored line per lift you can toggle
- Admin sets the measurement system; per-exercise units override it

## 0.17.1

- Collaborative chores can start on a date you pick
- Renamed Exercise to Workouts
- Calendar: bigger profile circles, tidier pills tinted to each person
- About moved to the end of the admin panel

## 0.17.0

- Collaborative chores: share one chore across several people
- Frequency for collaborative chores — weekly, every other week, every N weeks
- Rename a chore in place with the pencil on the master list
- Fixed the singular wording when only one chore is unassigned

## 0.16.1

- Fixed the crash when dragging chore cards
- Cards now shift out of the way live as you drag, not just on drop

## 0.16.0

- Admin chores: drag person cards to reorder the household
- Move a chore to another person or day from a card, via a pop-up
- Reordered the page — assign first, cards next, master list at the bottom

## 0.15.0

- Exercise: build routines of movements and assign them per person by weekday
- Daily workouts show on the dashboard and count like any other category
- Log the sets, reps, and weight you actually did, with a last-time hint
- Admin: routines, movements with targets, and a weekday assignment grid

## 0.14.2

- Clearer shopping-cart icon for Groceries
- Buttons show the pointer cursor again on desktop

## 0.14.1

- Family reading progress moved to its own page, colored by genre
- Editing chapters is now a pop-up you save or cancel — no more auto-save
- Books are shaded dark when complete, lighter when part way through

## 0.14.0

- Groceries: a shared shopping list, filtered by store (Costco, grocery…)
- The list learns — common items surface as quick picks with icons
- Assign items to a person and check them off into the cart
- Admin: manage stores and the remembered catalog

## 0.13.1

- Check off reading by chapter, not just whole books — open a book to tick chapters
- Plan progress fills the check-off in automatically as the days pass
- Reading cards label each day by its real date again, fixed as you scroll
- Admin is reached from an admin person's card; the header gear is gone

## 0.13.0

- Renamed to Kairos
- Plan generator: chapters-per-weekday, and a reorderable reading list
- Extra one-off readings (Christmas, Easter) that don't count towards coverage
- Mark books already read so the coverage percentage reflects where you are
- Whole-Bible badge; reading cards label days relative to the one in focus
- Fixed: normal pages no longer show admin controls

## 0.12.0

- Bible plan generator: pick books and a pace, dates worked out
- Reading deck centres today by layout, not by scrolling
- Shared pages opened from admin offer a way back to it

## 0.11.1

- Architecture notes added

## 0.11.0

- Bible reading shown as a deck of day cards
- Calendar feeds moved to the admin area
- Top bar no longer wraps on narrow screens

## 0.10.0

- Shared navigation bar on every page, fixed width and position
- Calendar header rules and half-hour lines
- About page with version and migration check

## 0.9.0

- Bible reading: plan import, draft and publish, coverage statistics
- Unlock page moved out of the guarded admin routes
- Roadmap added

## 0.8.0

- Game time: daily allowance, weekly tokens, admin limits
- Task categories removed; one navigation control per page

## 0.7.0

- Admin area behind a numeric PIN, guarded at the route level
- Chores split into a read-only overview and a locked editor
- Event recurrence and birthdays as events
