/**
 * Bumped with every set of changes handed over, so a deployed instance can be
 * checked against what it was meant to receive. The migration list is the
 * quickest tell for a partial upload: a missing file usually shows up as a
 * missing migration.
 */
export const APP_VERSION = "0.883.0";

export const MIGRATIONS = [
  "0_init",
  "1_chores",
  "2_expiry_by_succession",
  "3_settings",
  "4_open_tasks",
  "5_pool_chores",
  "6_birthday",
  "7_event_recurrence",
  "8_game_time",
  "9_reading_plans",
  "10_calendar_family_color",
  "10_reading_extras_and_completions",
  "11_chapter_completions",
  "12_groceries",
  "13_exercise",
  "14_collaborative_chores",
  "15_workouts",
  "16_chore_effort",
  "17_effort_scale",
  "18_planned_workouts",
  "19_rest_day",
  "20_anytime_chores",
  "21_shared_admin_pin",
  "22_family_events",
  "23_multi_workout_sessions",
  "24_exercise_pool",
  "25_session_pool_ref",
  "26_planned_pool",
  "27_planned_rest",
  "28_workout_type",
  "29_event_types",
  "30_hiit_workouts",
  "31_planned_hiit",
  "32_hiit_share",
  "33_hiit_movement_metrics",
  "34_sport_events",
  "35_accounts",
  "36_user_email",
  "37_sport_skip",
  "38_event_participant",
  "39_event_duration",
  "40_shade_day",
  "41_recurrence_override",
  "42_pause",
  "43_family_calendar",
  "44_hero_wod",
  "45_school_work",
  "46_school_classes",
  "47_school_work_class",
  "48_school_window",
  "49_school_subjects_types",
  "50_class_members",
  "51_school_due_time",
  "52_class_prompts",
  "53_money_entries",
  "54_bible_rewards",
  "55_calendar_sport_and_cancel",
  "56_task_weight",
  "57_account_kind",
  "58_coop",
  "59_test_score",
  "60_companions",
  "61_always_open",
  "62_perpetual_chore",
  "63_workout_rotation",
  "64_leisure_reading",
  "65_personal_bible",
  "66_personal_plan",
  "67_always_open_taps",
  "68_avatar_position",
  "69_shopping_trips",
  "70_grocery_sort",
  "71_devices",
  "72_calendar_prefs",
  "73_device_credential_version",
  "74_personal_workouts",
  "75_reading_books",
  "76_reading_position",
  "77_event_reminders",
  "78_reminder_recipients",
  "79_recurring_tasks",
  "80_invite_purpose",
  "81_task_notify",
  "82_drop_enrollment_code",
  "83_saved_addresses",
  "84_appointment_to_event",
  "85_birthday_category_to_general",
  "86_drop_address_category",
  "87_address_nav_by_name",
  "88_event_location_override",
  "89_pending_school_items",
  "90_device_client_build",
  "91_subscription_members",
  "92_subscribed_reminder",
  "93_pause_event_kind",
  "94_retag_pause_events",
  "95_game_time_monitoring",
  "96_player_platforms",
  "97_class_plans",
  "98_class_plan_start_date",
  "99_class_plan_fit_term",
  "100_client_idempotency",
  "101_calendar_recurring_idempotency",
  "102_grocery_icon_lock",
  "100_school_break",
  "101_school_break_confirmed",
  "102_school_vacation_decision",
  "103_chore_icon",
  "104_game_title_platform",
  "105_event_names",
  "106_event_series_id",
  "100_pool_eligibility",
  "107_reading_goals",
  "108_reading_goal_start",
  "109_subject_base",
  "110_subject_color",
  "111_base_subject",
  "112_subject_colour_group",
  "113_feed_default_duration",
  "114_feed_force_duration",
  "115_grocery_quantity",
  "116_set_swapped_from",
  "117_session_completed_on",
  "118_plan_unit_done_backfill",
  "119_task_original_due",
  "120_companion_deepening",
  "121_companion_tenure",
  "122_coop_one_vote_per_month",
  "123_pool_reminder_opt_out",
  "124_companion_minted_floor",
  "125_workout_movement_skip",
  "126_anniversary_kind",
  "127_marine_corps_birthday",
  "128_pool_movement_metric",
  "129_workout_feedback",
  "130_programs",
  "131_suggestion_answers",
  "132_movement_library",
  "133_concept2",
  "134_cardio_warmup",
  "135_emom",
  "136_wod_library",
  "137_shared_plans",
  "138_deadlift_group",
  "139_deadlift_move",
  "140_warmup_routines",
  "141_bodyweight_reps",
  "142_core_workouts",
  "143_rotation_kind",
  "144_event_type_flex_time",
  "145_mobility",
  "146_program_versions",
  "147_day_extras",
  "148_event_type_sport_kind",
  "149_ball_moves_weight",
  "150_workout_pause",
  "151_family_wod",
  "152_person_pause",
  "153_companion_growth_float",
  "154_class_plan_paused",
  "155_drop_school_proposals",
  "156_reading_eras",
  "157_bible_tracker",
  "158_tracker_reset",
  "159_admin_activity",
  "160_calendar_work",
  "161_event_sport",
  "162_program_cycles",
  "163_plan_program",
  "164_places",
  "165_places_lookups",
  "166_places_names",
  "167_places_notify",
  "168_places_zones",
  "169_places_routes",
  "170_places_lookup_retry",
  "171_places_name_lookup",
  "172_places_stop_edits",
  "173_notify_prefs",
  "174_places_retrack",
  "175_my_reminders",
  "176_workout_tracks",
  "177_backpacking",
  "178_trip_gps",
  "179_track_elevation",
  "180_seventh_week",
  "181_generated_once",
  "182_generated_once_rtask",
  "183_place_visits",
  "184_app_location",
  "185_zone_track_inside",
  "186_baro_elevation",
  "187_sos",
  "188_merge_place_twins",
  "189_places_for_everyone",
  "190_drop_ha_ingest",
  "191_coop_lifecycle",
  "192_task_reminders",
  "193_retag_reward_events",
  "194_push_about",
  "195_program_start_weights",
  "196_program_picks_max_test",
  "197_drop_max_test_week",
  "198_program_next_plan",
  "199_redo_recent_visits",
  "200_russian_twist_weight",
  "201_push_ack",
  "202_sharing_off",
  "203_task_reads",
  "204_redo_spot_days",
  "205_reroute_drives",
  "206_health_history",
] as const;

export type Change = { version: string; summary: string[] };

export const CHANGES: Change[] = [
  {
    version: "0.883.0",
    summary: ["Swap day: on today's workout, trade today with a later day this week that isn't logged yet (each shows its workout; a game day is marked). This week only, with Undo. Works on a rest day too, and the \"Swapped with … · Undo\" line now shows there as well."],
  },
  {
    version: "0.882.0",
    summary: [
      "Log a workout: a missed workout is its own entry above today's, tinted red (\"Mon Dec 21 · logging late\"), with its progress and a Skip. It replaces the yellow banner; open it to log that day.",
      "Routines: a warm-up can be added to today as a second one (legs and arms, say), with its own card, as well as started right away.",
    ],
  },
  {
    version: "0.881.0",
    summary: [
      "Admin → Health keeps its history through restarts: requests, phones, slow requests and refresh pushes for 7 days, with Last 24 hours and Last 7 days views.",
      "Connected services lists recent problems (last 90 days) with when each began and cleared.",
    ],
  },
  {
    version: "0.880.1",
    summary: ["5/3/1's TM test week: a test day with leg lifts the day of or before a game offers \"Swap with …\" again, so the heavy test moves to a day away from the game. Deload weeks still show no game card."],
  },
  {
    version: "0.880.0",
    summary: [
      "Admin → Health has Connected services: the game collector, Home Assistant and its Xbox integration, Steam, and ice-time, each checked every 5 minutes.",
      "Admins get a notification when one needs fixing (for example, the Xbox integration needs you to sign in again), a reminder each day it lasts, and another when it's working. Held during quiet hours.",
    ],
  },
  {
    version: "0.879.10",
    summary: ["Home page: a card with five areas keeps the usual layout, just a little tighter, so it fits without a scroll bar (replaces 0.879.9's one-line rows, whose bars came out too short)."],
  },
  {
    version: "0.879.9",
    summary: ["Home page: a card with five or more areas shows each on one line (name, bar, count), so it fits without a scroll bar and stays the same size as the others."],
  },
  {
    version: "0.879.8",
    summary: ["A page left open across an update (the app's Family map, a wall tablet) reloads itself when it comes back on screen or within 15 minutes, never while you're typing, so fixes show without closing the app."],
  },
  {
    version: "0.879.7",
    summary: ["Home page: each person's card counts workouts like their page and the app do, a game from the calendar included (it said 1/1 where the page said 1/2)."],
  },
  {
    version: "0.879.6",
    summary: ["Date pickers stay on screen: near a side of a phone, the calendar slides in instead of running off the edge."],
  },
  {
    version: "0.879.5",
    summary: [
      "Family map: a drive from home starts when you left, not at the phone's last half-hourly check-in, so it no longer shows 41 minutes for a 22-minute drive.",
      "Drives stay on the roads near home: a stretch that didn't fit is asked again with closer waypoints instead of being drawn as straight lines through houses, and fuzzy fixes are left out of the question.",
      "A stop's spot is where the phone rested, not the drive in.",
    ],
  },
  {
    version: "0.879.4",
    summary: [
      "Family map: arriving home is Home. A stop's zone is decided by the points sent while resting there, not by the drive-in points out on the street, which outnumbered them and left unnamed spots across the street.",
      "Days with unnamed spots are written again once, so those at home become Home.",
    ],
  },
  {
    version: "0.879.3",
    summary: [
      "Family map: a stop inside a zone's circle is that zone, even when the phone didn't say so. Only stops within 50 m of the middle counted before, so a bigger Home still left unnamed spots across the street.",
      "A stop just past a confirmed place's edge counts as that place when nothing else covers it.",
      "Unnamed spots that a zone or a confirmed place now covers clear up by themselves within the hour.",
    ],
  },
  {
    version: "0.879.2",
    summary: [
      "A person's day: the date fits between the arrows again, and the calendar opens upward when there's no room below.",
      "Date pickers everywhere open upward near the bottom of the screen.",
    ],
  },
  {
    version: "0.879.1",
    summary: [
      "Family map: no date in the top corner.",
      "A person's day: tap the date between the arrows to pick a day from a calendar, or Today.",
    ],
  },
  {
    version: "0.879.0",
    summary: [
      "Plan what's next: Change lifts, under Continue, picks next cycle's companion lifts and their sets, with the same choices as the setup. Main lifts, days and training maxes stay.",
      "The changes go into the plan when the cycle ends. The program card shows how many lifts change.",
    ],
  },
  {
    version: "0.878.0",
    summary: [
      "Lighter database reads that stay fast as the years of history grow. Nothing on screen changes.",
      "Levels and character sheets are worked out again only when something they count changes, not on every page load.",
      "The Exercise page reads each person's logged sets once (it read them four or five times) and loads everyone at once.",
      "Whose turn, rep records, overdue workouts, recurring-task tidying, the zone list and backpacking trips read only what they need.",
      "Misses that can't come back are marked once a day, so the home page and the phones' dashboard skip them. They still count as missed.",
    ],
  },
  {
    version: "0.877.2",
    summary: [
      "Notifications held for quiet hours still get their buzz if one background pass fails.",
      "One person's backpacking day or planned program that errors no longer stops everyone else's.",
      "Morning \"your turn\" chore notifications carry on with the rest of the family after a restart partway through.",
      "Lighter background work: a trip day's hike is worked out only when new points arrive, and visits look back two weeks (all history once a day).",
      "The workout day's Concept2 check and Family map's clock pause in a hidden tab.",
    ],
  },
  {
    version: "0.877.1",
    summary: [
      "No more error page just after midnight when several screens load at once and a shared chore or a core workout day moves on.",
      "A saved address that won't look up is tried once an hour, not on every map refresh.",
      "The Calendar page opens straight away; outside calendars refresh in the background.",
      "The chores page no longer reloads over and over when a device's clock is a little ahead.",
    ],
  },
  {
    version: "0.877.0",
    summary: [
      "Family map: someone who switches off Share my location shows greyed out at their last spot, with \"Sharing off since …\", instead of looking current. Anyone, not just kids.",
      "An SOS that starts on a weak signal alerts the family once, not once per retry.",
      "A day's visits are saved again when its points arrive late (a phone that was offline, or sends in batches), so the evening isn't missing.",
      "A phone that was off for days no longer starts its next day with a made-up stop since 12:00 AM or a drive from where it was.",
      "Very busy days (a drive followed live, an all-day hike) keep their end: older points are thinned instead of the newest being cut.",
    ],
  },
  {
    version: "0.876.13",
    summary: [
      "Family map wakes the phones only while someone is looking: for 10 minutes after it's opened or touched (or while following someone). A map left open on a tablet no longer keeps everyone's GPS on all day.",
      "Recurring tasks stay on paused days (the dog's vitamin still needs doing); the pause sweep no longer removes them, which also ends a back-and-forth that pinged every phone.",
      "Notifications aren't lost on a dropped connection: the app confirms what it showed, and anything not confirmed comes again after 2 minutes. Held ones that came due while the server was down still go out.",
      "A push error only forgets a phone when Google says the phone's registration is gone; waiting refresh pings collapse into one for a sleeping phone; refresh pings are capped at 20 an hour.",
    ],
  },
  {
    version: "0.876.12",
    summary: [
      "Every timer shows Get ready on its own screen before you start, like the warm-up timer; a hold done one side at a time also shows its time to switch sides.",
      "A hold's Timer button times one set (or one side pair) at a time; sets aren't run back to back.",
    ],
  },
  {
    version: "0.876.11",
    summary: ["Russian twists take a weight, for a ball, plate or dumbbell held; leave it blank for bodyweight."],
  },
  {
    version: "0.876.10",
    summary: ["Club mills, swipes, front raises and torch presses say \u201ceach side\u201d. Shield casts and front swings keep the Clubs program's two-hand and one-hand weeks."],
  },
  {
    version: "0.876.9",
    summary: ["Lunges, step-ups and dead bugs say \u201ceach side\u201d too: their reps are per leg or side."],
  },
  {
    version: "0.876.8",
    summary: ["Rotational slam, side bend, thoracic rotation and single-leg bridges and deadlifts say \u201ceach side\u201d on their targets, like rotational throws and Pallof presses."],
  },
  {
    version: "0.876.7",
    summary: [
      "A program's weeks hold through a pause: sick for a week, the week you missed is the week you come back to, and the cycle ends a week later. A pause of 4 days or more holds a week; a day or two off doesn't move it.",
      "A pause can start up to 30 days back, for when you were sick last week and didn't pause. Past pauses are listed so they can be removed.",
    ],
  },
  {
    version: "0.876.6",
    summary: ["The weight calculator loads your plates the way people load a bar: the heaviest plates first, so a 45 put on for one set stays on for the next (165 is 45 + 10 + 5 a side, not 35 + 25)."],
  },
  {
    version: "0.876.5",
    summary: [
      "A drive still going at midnight is one drive: it stays on the day it started and ends where you arrived (\u201cArrived 12:01 AM\u201d), and the next day starts there instead of in the road.",
      "The last two weeks of visits are written again with this, so spots it made mid-road go away on their own.",
    ],
  },
  {
    version: "0.876.4",
    summary: ["New place type: Medium business, 300 ft (between Shop or restaurant and Grocery store)."],
  },
  {
    version: "0.876.3",
    summary: [
      "The app's Programs list loads much less: each movement is sent once instead of in every slot of every program.",
      "Every response says how long the server took, so the app's diagnostics can tell a slow server from a weak signal.",
    ],
  },
  {
    version: "0.876.2",
    summary: [
      "A drive still going at midnight no longer leaves an unnamed spot in the road: the day's last seconds at driving speed aren't a stop.",
    ],
  },
  {
    version: "0.876.1",
    summary: [
      "Game today says only what today has. Suggestion cards are white with a green edge and stripe, so they stand out from the page.",
    ],
  },
  {
    version: "0.876.0",
    summary: [
      "Game day on a program's leg day: the choices are Swap with another day, Lighter extras (the program's lifts stay as written), or Keep as planned. Swap legs only shows on days without program lifts.",
      "\u201cNot today\u201d on the game card is now \u201cKeep as planned\u201d.",
      "Lighter days (Go light, Low energy, Sick, a tournament's lighter week) no longer teach programs: their sets don't count for 5/3/1 raises, ladders or a Max test, and the next day's weights come from your last full day. A + set done only on a lighter day shows \u201cDone on a lighter day\u201d and holds the max.",
    ],
  },
  {
    version: "0.875.0",
    summary: [
      "Plan what's next: in a program's last week, its card and Action items offer \u201cPlan what's next\u201d. Continue, the Max test week, or another program set up now. A planned program starts by itself the day after the cycle ends; continuing still asks you to confirm the raises when it ends.",
      "If the 7th week is a TM test and you plan a Max test week, a note suggests a deload first, with one tap to switch it.",
      "A cycle that ends with nothing planned opens What's next when you open Workouts, so the next program is picked first.",
    ],
  },
  {
    version: "0.874.4",
    summary: [
      "A game you said you didn't go to shows \"You didn't go\" with Change, instead of asking again. Its warm-up is hidden.",
    ],
  },
  {
    version: "0.874.3",
    summary: [
      "Companions: browsers and the app now load the cleaned images instead of old cached copies, so the white outline is really gone. A few remaining light corner pixels were removed too.",
    ],
  },
  {
    version: "0.874.2",
    summary: [
      "Companions: the rest of the light outline is gone in dark mode (0.874.1 only caught pure white; this also catches the grey blend).",
      "Profile photos look sharp on the website: small avatars now load a small, properly resized copy instead of the full photo.",
    ],
  },
  {
    version: "0.874.1",
    summary: ["Companions no longer have a thin white outline in dark mode."],
  },
  {
    version: "0.874.0",
    summary: [
      "Workouts tile: a skipped workout is grey and says Skipped instead of turning green. It still counts toward \"1 of 2\".",
      "Admin → Health: Copy summary copies the whole page as text in one tap.",
      "Calendar feeds only save events that changed, so a feed refresh no longer tells every phone to refresh when nothing is new.",
    ],
  },
  {
    version: "0.873.0",
    summary: [
      "Admin → Health: requests by hour and by kind with their speed, the busiest phones, slow requests, and every refresh push to phones with what set it off. Warnings at the top when a phone or the pushes run away.",
      "The server log flags a phone making over 60 requests a minute ([busy]) and names what set off each refresh push ([sync]).",
    ],
  },
  {
    version: "0.872.1",
    summary: [
      "Fixed the app slowness: opening Home told every phone to refresh, and each refresh told them again, so phones kept re-loading in bursts of 100+ requests. Phones are now only told when something really changed.",
    ],
  },
  {
    version: "0.872.0",
    summary: [
      "The Reading tile stays while you have unfinished books, even with no reading goal: those books show how far through you are, with a grey bar.",
      "Slow or very large app requests are now written to the server log, to track down slowness.",
    ],
  },
  {
    version: "0.871.0",
    summary: [
      "Family map: each face is centered on where the person is, so someone driving sits on the road at any zoom. The speed still shows below the face. Groups are centered on the middle of the group.",
    ],
  },
  {
    version: "0.870.2",
    summary: ["Family map: fitting everyone leaves room for the faces, so someone near the top edge is no longer cut off."],
  },
  {
    version: "0.870.1",
    summary: [
      "Family map fits everyone again when you come back to it after a minute or more. The app keeps the map loaded, so it was reopening wherever you'd left it. Following someone stays on them.",
    ],
  },
  {
    version: "0.870.0",
    summary: [
      "Action items tile: the Shopping lists line gives totals that always fit (4 items · 3 stores), or names the store when there's one (Costco · 2 items).",
      "Action items page: tapping a store opens that store alone, with its list, a Shop button for it, and All stores to see every list. Adding an item there puts it on that store's list.",
      "When someone else is shopping, the page says so where Go shopping was (Sam is shopping Costco · 3 of 8); Go shopping stays below it while another store is free.",
    ],
  },
  {
    version: "0.869.0",
    summary: [
      "Max test week is now its own one-week program: squat, bench, deadlift and press, one test a day, each followed by two lighter lifts. Set it up like any program: days (skip any test), lifts, off days, starting numbers.",
      "When the week ends, or every lift has its single, What's next shows your results: use each best (training max at 90%) or keep your training max, then pick your next program. It starts from those numbers.",
      "The add-on test week from 0.868 is gone; What's next at the end of a program offers the Max test week instead.",
    ],
  },
  {
    version: "0.868.0",
    summary: [
      "Max test week: at the end of a cycle, What's next can offer a max test week before the next cycle. Each main lift works up to a heavy single (warm-ups, then three singles); the other lifts stay, a little shorter.",
      "Squat and bench test days ask for pins or a spotter first, and say how much to drop after a miss.",
      "After the test, choose for each lift: use your best (training max at 90%) or keep your training max.",
      "Coming back to a program after a different one picks fresh companion lifts instead of last time's.",
    ],
  },
  {
    version: "0.867.0",
    summary: [
      "Equipment rebuilt: bars with their weights; plates by kind (bumper, steel, change, fractional) in pairs; dumbbells and kettlebells as weights with how many of each; wall balls, rubber bouncing balls and slam balls apart; gear as on/off switches.",
      "The calculator offers your bars and only loads plates you own (never fractional ones), and barbell targets never ask for more than your plates make.",
      "Bell lifts use a weight only when you have enough of it (two for one in each hand), and when a bell lift felt Hard, the app offers the next lighter one you own.",
    ],
  },
  {
    version: "0.866.1",
    summary: ["Removed the training-max check after week 1: in 5/3/1 the training max only goes up between cycles."],
  },
  {
    version: "0.866.0",
    summary: [
      "Starting a new program shows a Weights step: every lift's week-1 sets and weights, where each number comes from, and how it moves on. Any number can be changed.",
      "Training maxes carry over between 5/3/1-style programs; otherwise they're 90% of your best estimate from the last 8 weeks (not the heaviest weight ever).",
      "Rep-scheme lifts start at the weight for their lowest reps with 2 reps left in the tank; lifts you keep doing the same way carry on from last time; new movements find their weight in week 1.",
      "Finishers on lift days carry over to the new program's days.",
    ],
  },
  {
    version: "0.865.0",
    summary: [
      "Zones: the map and address search work again when Family map is opened from the Admin page.",
      "Zones have 16 colors to pick from, and the label says Color.",
    ],
  },
  {
    version: "0.864.2",
    summary: ["What each logged set saves is now checked by tests, so a field you type in can't be dropped on save again."],
  },
  {
    version: "0.864.1",
    summary: ["Weighted holds now save their weight. It was being dropped on save, so farmer and kettlebell holds never kept it."],
  },
  {
    version: "0.864.0",
    summary: [
      "Weighted holds: \"Last time\" shows the weight with the time, and the app fills in your newest weight for it.",
    ],
  },
  {
    version: "0.863.1",
    summary: [
      "\"Last time\" on a regular day skips tests: the Isometric holds' and plank's monthly max hold, and a program's test week, no longer show as last time (or set the targets). The test card still compares with the last test.",
    ],
  },
  {
    version: "0.863.0",
    summary: ["Action items → Shopping: each store row taps through to its list (chevron on the right) instead of a List button."],
  },
  {
    version: "0.862.0",
    summary: ["A movement's \"Last time\" shows how that day felt: \"Last: Dec 1 · Solid\"."],
  },
  {
    version: "0.861.0",
    summary: [
      "Riding together: people in the same car show as one marker on Family map, at the same spot and speed, with \"With Sam\" on their cards. They split again once one stops or they part ways.",
      "History drives say who rode along, and a finished drive is told once for everyone in the car (\"Alex and Sam\").",
      "A child's speed alert is held while they're riding with a parent.",
    ],
  },
  {
    version: "0.860.1",
    summary: ["The \"% over your recent top\" note shows once, on the first set over it, and goes away when that set is ticked."],
  },
  {
    version: "0.860.0",
    summary: [
      "Companion hatches are more of a mix: commons are less likely, each rarity's chance shrinks as you collect more of it (so commons don't run out first), and a rarer one is guaranteed after 3 commons in a row (was 4). Legendaries stay the rarest.",
    ],
  },
  {
    version: "0.859.1",
    summary: [
      "Fix: opening a movement (back squats, lunges…) on a person's Workouts page crashed the page.",
      "In a program, a set's \"Last time\" is the last time you did that same week of the program (5/3/1 week 2 shows the last week 2), not simply last week. Targets still come from the newest session.",
    ],
  },
  {
    version: "0.859.0",
    summary: [
      "Notifications: \"Finished drives\" (everyone, or picked people): the person's name and picture, \"Completed a 5.2 mile drive · Top speed 48 mph\". Arrive/leave notifications carry the person's picture too (app 0.631).",
    ],
  },
  {
    version: "0.858.1",
    summary: ["Action items tile on the web: two lines per item like the Tasks tile (the name, then when or what's wanted), two items then \"+N more\", as in the app."],
  },
  {
    version: "0.858.0",
    summary: [
      "Action items tile: a Shopping lists row with every store that has something on its list, fullest first: Costco (8) · H-E-B (3). It sits under what needs you, and a parent's tile always keeps it in view.",
    ],
  },
  {
    version: "0.857.1",
    summary: ["Home tiles keep the light border in their own color, and the face gets a hue again when done (light green), overdue (light red) or paused (light grey)."],
  },
  {
    version: "0.857.0",
    summary: [
      "Home tiles are white with a light border in each area's color, whatever their state (done is the green check, overdue the red count). Action items is royal blue.",
    ],
  },
  {
    version: "0.856.0",
    summary: [
      "Cardio: the best split says it counts rows of 1,000 m or more, and shorter rows are hollow dots. Rows get Best by distance (set pieces like 500 m, 2,000 m) and Best by time (timed pieces like 10 min).",
      "Action items: no explanatory text on the rows; a calendar button to change the family goal's day; every store's list size when no one is shopping it, with a List link.",
      "Family goal: parents can fix a reward's name with the pencil, before or after it's picked (its calendar event follows).",
    ],
  },
  {
    version: "0.855.0",
    summary: [
      "Action items page in the same check-off style as Bible, Chores and Tasks: tap a question's check for Yes (a sport then asks how hard right under it; a class asks about work), or the red pill for No. The family goal checks off once its day is over; Not yet picks a new day.",
      "Questions about a subscribed calendar's events use the name you gave the calendar, not the feed's title.",
    ],
  },
  {
    version: "0.854.0",
    summary: [
      "Action items has its own page, like the other tiles: a card per kind. Family goal: pick a tie, Plan it, or once its day is over We did it or Not yet (pick a new day). Questions: Answer. Shopping is always there with Go shopping. Money: Review. School: Open.",
      "The Action items tile is always on a person's page, last in the grid, and opens the page.",
    ],
  },
  {
    version: "0.853.0",
    summary: [
      "Action items: the family reward's row is now named Family goal, with what's wanted under it (Pick the winner, Earned: plan it), its planned day, then Did you do it? once that day is over.",
    ],
  },
  {
    version: "0.852.0",
    summary: [
      "Family reward events show a gold trophy on the calendar, Home and the event details.",
      "Summary: a gold count of family rewards done on the Family goal card (counted after We did it, or once the planned day is over).",
      "Home schedule: an event for the whole family says Everyone instead of listing each name.",
    ],
  },
  {
    version: "0.851.0",
    summary: [
      "Family reward: picking between tied ideas, planning the day and We did it are now in the parents' Action items. The family goal card on Home just shows where things stand (voting, working, Earned, Planned · Tue, Dec 8) for everyone.",
      "Rebuild with Build my plan, on Your plan: goals, your week, what goes in and where it fits, starting from the plan you have (its days, program and parts). Keeping the same program leaves it running as it is; picking another runs its setup. Your plan as it was is saved under Saved plans first; warm-ups stay.",
    ],
  },
  {
    version: "0.850.1",
    summary: [
      "A planned family reward now goes on the calendar as an ordinary event, not as Medical / Dental. Reward events already on the calendar are fixed automatically (unless you changed their type yourself).",
    ],
  },
  {
    version: "0.850.0",
    summary: [
      "Bible tracker: reading a single book again (a Hebrews plan after the whole New Testament) starts that book over, not its section or testament. The General letters and the New Testament stay full while every book in them is.",
      "All books shows one testament at a time, with an Old Testament / New Testament switch and each one's percentage. It opens on the testament you're still reading.",
    ],
  },
  {
    version: "0.849.0",
    summary: [
      "HIIT and CrossFit: every workout card and the workout picker show Your best (your best Rx result, or Scaled if you've only done it Scaled) next to Your last. On the web the household best is shown too when it's someone else's.",
    ],
  },
  {
    version: "0.848.1",
    summary: [
      "Goalie splits: the short session is now Split holds (was Practice, which read like hockey practice), and the middle-only one Middle split holds.",
      "When hockey moves a long splits session, the Tasks page and the Home Workouts tile now name that day's session too (\"Splits · Split holds · hockey today\"), like the day page.",
    ],
  },
  {
    version: "0.848.0",
    summary: [
      "Export for AI: Saved plans → Export for AI makes one text to paste into ChatGPT, Claude or Gemini: what you want, your week, rest and hockey days, your equipment, your recent lifts if you like, the movements Kairos knows, and the exact format to answer in. No names or contact details.",
      "Import from AI: paste the AI's whole answer. Before anything changes you see its notes, the plan, the parts it sets up (Core, cardio programs, stretching, Goalie splits), new movements, and anything to look at: a part on a rest day, leg work on a hockey day, equipment you don't have. Then Replace my plan or Add to my plan.",
      "Workouts files can now carry parts and notes; Kairos sets the parts up the way + Add a part does.",
    ],
  },
  {
    version: "0.847.0",
    summary: [
      "Cardio programs: the Cardio part can follow Couch to 5K (the NHS plan: 9 weeks, 3 runs a week, up to a 30-minute run) or Aerobic base (8 weeks, 3 days of any cardio: easy days you can talk through and, from week 3, 4 × 4 minutes hard with 3 minutes easy). Pick it from Your plan → Parts → Cardio.",
      "Each cardio day you log moves you to the next session and a missed day repeats it. The day's card names the session (\"C25K W3 · …\"), and Your plan shows the week you're on.",
      "Build my plan: the Endurance goal now suggests Cardio with Aerobic base, 3 days a week.",
    ],
  },
  {
    version: "0.846.0",
    summary: [
      "Build my plan: with no plan, pick up to 3 goals, the days you can train and the time you have. Kairos suggests a lifting program and the parts that go with it (Core, Arms, cardio, conditioning, stretching, Goalie splits for a goalie), each with the reason, lays out the week, and you change any count before you start. Hockey comes from your calendar, or pick your usual days.",
      "With a program in it, you pick the lifts and starting weights next; then the whole plan goes in. The No plan yet card and the Start a workout plan invite open it; Pick a program is still there.",
      "Changing to a new program keeps the rest of your plan: Core, cardio, stretching and other days you had stay as they were, instead of starting fresh. The setup's Other days step shows them and you can still change any.",
    ],
  },
  {
    version: "0.845.0",
    summary: [
      "Your plan has a Parts card: what your plan is made of (your program, Core, Arms, Isometric, cardio, conditioning, stretching and your own workouts), each with its days.",
      "Change a part on its own: Change opens where it fits, and nothing else in your plan moves. + Add a part offers Core, Arms, Isometric, Cardio, Conditioning, General stretching and Goalie splits, and Kairos suggests the days with the reason (rest days kept, cardio and conditioning off leg days and the day before, arms on a day without pressing or pulling).",
    ],
  },
  {
    version: "0.844.0",
    summary: [
      "General stretching: ten-minute routines that rotate through the body (shoulders and upper back, calves and quads, hamstrings, hips, hockey legs, full body, desk reset), each hold timed and logged. Set it up from Your plan → Stretching; Kairos suggests the days. On a Goalie splits day it leaves the hips alone.",
      "Goalie splits follows your calendar: a long session on a day with hockey becomes practice that day, and the long one moves to a free day that week. Its setup now looks at hockey coming up on your calendar, not the last 12 weeks, and leaves out games you made for someone else.",
      "With Goalie splits in your plan, the older Front splits and Middle splits stretching routines are no longer offered, so the same work isn't added twice.",
    ],
  },
  {
    version: "0.843.0",
    summary: [
      "Goalie splits: a stretching program for middle and front splits, with the hip and strength work around them. Two long sessions a week and short practice on most other days, logged like your other workouts.",
      "Set it up from Your plan → Stretching: Kairos reads your week (lifting days, rest days, hockey) and proposes a role for each day with the reason. Change any day before you start. It stays when you change your lifting program.",
    ],
  },
  {
    version: "0.842.1",
    summary: ["Workouts: a person's full-screen workouts page no longer shows a second scroll bar for the page behind it."],
  },
  {
    version: "0.842.0",
    summary: [
      "Chores page: every row has the round check. Always-open chores show how many times you did them today inside the circle, in their badge's color.",
      "Your turn: a shared chore you did longest ago gets its own red card (\"You last did it 83 days ago, longer than anyone else\"); the rest stay in the amber Up for grabs card. The Chores tile shows the same red and amber boxes.",
    ],
  },
  {
    version: "0.841.0",
    summary: [
      "Home tiles: the Tasks tile matches Workouts (small dots, two tasks, then \"+N more\"), so every tile in a row is the same height.",
      "Chores: an up-for-grabs chore sits in an amber box with a hand and \"Up for grabs\", so it's clearly not one of yours.",
      "Workouts paused: the tile stays, grey with a pause badge, saying until when and why (\"Paused until Dec 12 · Sick\", or \"Family pause\").",
    ],
  },
  {
    version: "0.840.0",
    summary: [
      "Chores and Tasks pages now look and tick like Today's reading: big round checks (tap anywhere on the row), late items in a red \"to catch up\" box inside Today, and Always open, Up for grabs, Get ahead and Upcoming as their own cards. \"All chores ›\" and \"All tasks ›\" open the full lists.",
      "No trash cans on these pages; delete from Edit or the full lists.",
    ],
  },
  {
    version: "0.839.1",
    summary: ["The Tasks tile opens the Tasks page, where tasks are checked off, like Chores and School; the tile itself only lists them. The Tasks page now shows Upcoming under Today."],
  },
  {
    version: "0.839.0",
    summary: [
      "Task reminders: a task can have a due time and up to five reminders (1 hour before, 1 day before, and so on). With no time they go by day: \"On the day at 8:00 AM\", \"1 day before at 7:00 PM\". Old \"Remind me at\" times carry over as \"On the day at\".",
      "A repeating task's reminders can't reach back past the one before; ticking a task off early cancels what's left. The phone says \"Due in 1 hour · 7:00 PM\" or \"Due tomorrow\", and event reminders say when they start (\"In 1 day · Sat 3:00 PM\").",
      "Tasks tile: late tasks, today's, then what's coming up, with when each is due. Edit a task in full (time, repeat, reminders) from Admin → Tasks.",
    ],
  },
  {
    version: "0.838.0",
    summary: [
      "Action items: questions after a class or a sport, money to approve, a new school term and a shopping run no longer stack on the home cards. A card shows how many (\"3 action items\"); the person's page lists them in an Action items tile.",
      "Tap a question for a pop-up, one at a time: Did you attend? (and any work assigned), Did you go? (then how hard). The app's home gets the same tile, including the class questions it didn't have.",
    ],
  },
  {
    version: "0.837.0",
    summary: ["Rename a zone in Admin → Family map → Zones: change its name and Save. Past visits, History, place alerts and everyone's notification choices follow. Home keeps its name."],
  },
  {
    version: "0.836.0",
    summary: [
      "Workout log, as the app: in a workout opened from Today's workouts, Back goes back to Today's workouts, the small link is gone, and the week strip and Another day are hidden.",
      "Due dates, as the app: tasks, reading goals and the Bible plan say Dec 30, 2026; school, chores, Bible days and the rotation say Dec 30 (some said 12/30).",
    ],
  },
  {
    version: "0.835.1",
    summary: ["A fix that jumps away and straight back no longer makes a drive on the map or History, and a fast reading needs a fix at least 10 s away to vouch for it (the Dec 2 \"100 mph\" was a fuzzy fix 130 m off and a good one 3 s later)."],
  },
  {
    version: "0.835.0",
    summary: [
      "Speeds are checked against where the phone actually went: a bad GPS fix no longer sets off a speed alert or shows as a day's top speed (one read a parked phone as 100 mph). Past days' History uses the check too.",
      "Timers: tap anywhere on the timer to press its main button, and bigger buttons. Every timed hold runs set after set with the get-ready and the time to switch.",
    ],
  },
  {
    version: "0.834.0",
    summary: [
      "A scheduled workout logged from its card no longer shows again under Additional (a scheduled Isometric did).",
      "Workout log: sets of a movement done a side at a time say Left or Right, as in the app.",
      "Windmills, Turkish get-ups, Pallof presses, rotational throws and concentration curls say \"each side\" on their target.",
    ],
  },
  {
    version: "0.833.0",
    summary: ["On plank-test day the warm-up leaves out its planks: front, side and back. Moving drills like plank shoulder taps stay. Isometric's test day does the same for wall sits, dead hangs and push-up holds."],
  },
  {
    version: "0.832.0",
    summary: ["Saving a zone fixes the past: stops where the zone is now count as the zone, and stops outside it no longer do. Past days' visits update over the next hour or so; visits you moved by hand stay."],
  },
  {
    version: "0.831.0",
    summary: [
      "Confirming a place: a much bigger map that starts on satellite (Map to switch back), with + and - zoom buttons.",
      "New place type Shop in a shared building (50 ft), so two shops in one building can be separate places. Small places side by side need a closer call before asking Which one.",
    ],
  },
  {
    version: "0.830.2",
    summary: ["School due dates in the app read Dec 30 (they said 12/30)."],
  },
  {
    version: "0.830.1",
    summary: ["App Tasks: a repeating task shows its next due date after \"next due\" (it was blank)."],
  },
  {
    version: "0.830.0",
    summary: [
      "Family goal: voting closes on the 20th (Scoring & rewards) and the most votes wins on its own; a tie asks a parent.",
      "At month end the winner is Earned or Missed. An earned reward stays under Still to do: Plan it (day, time, family calendar), then We did it.",
      "Past rewards: each month's winner, votes, runner-up and how it ended. Last month's winner is filled in from its votes.",
    ],
  },
  {
    version: "0.829.2",
    summary: ["Home's Reading tile shows the % of the current goal read again (red \"behind\" only when a goal date was missed)."],
  },
  {
    version: "0.829.1",
    summary: ["Reading: a book's bar shows this goal's pages read (2 of 25 is 8%, not page 369 of 392), and home shows pages left. A goal whose date has passed says how far behind and asks for a new goal instead of a pages-a-day number."],
  },
  {
    version: "0.829.0",
    summary: ["Bible: the home tile shows today's reading and how many days to catch up, and opens Today's reading — one card per plan, with missed days and Mark all read."],
  },
  {
    version: "0.828.1",
    summary: ["A new month's plank or isometric test no longer lands on last month's finished rotation day and turns it overdue: it waits for this month's first Core or Isometric day."],
  },
  {
    version: "0.828.0",
    summary: ["Family map takes locations only from the Kairos app: Home Assistant no longer sends them, and its token and entity settings are gone. Past locations stay."],
  },
  {
    version: "0.827.2",
    summary: ["Cardio chart names every color in its bars, not just this week's.", "Repeating tasks show their next due date."],
  },
  {
    version: "0.827.1",
    summary: ["Every saved place is for the whole family: places saved just for one person are now everyone's, copies of the same place merge, and naming a place no longer asks who it's for."],
  },
  {
    version: "0.827.0",
    summary: [
      "Places saved twice are merged into one (the oldest, at its own size), so they no longer show twice or ask \"Which one?\".",
      "A stop just outside a confirmed place (within about 100 ft of its edge) that Google names as that same place goes to it without asking.",
    ],
  },
  {
    version: "0.826.2",
    summary: ["Family map history no longer asks \"Which one?\" between two places with the same name, and confirming a place that's already saved reuses it instead of adding a twin."],
  },
  {
    version: "0.826.1",
    summary: ["Family map refreshes faster: everyone's location is looked up at once instead of one person after another. In the app (0.602), Family map stays loaded between visits."],
  },
  {
    version: "0.826.0",
    summary: [
      "Admin → Family map → People shows whether each person's location is coming in: the newest point from the Kairos app and from Home Assistant, a warning after an hour with nothing, and Share my location turned off.",
      "Each person's phones are listed with their app version, last check-in, and \"no push\" when live updates can't reach them.",
    ],
  },
  {
    version: "0.825.1",
    summary: ["Family map loads faster: waking phones for live updates no longer reads every location point of the day on each refresh."],
  },
  {
    version: "0.825.0",
    summary: [
      "SOS (app 0.601): hold SOS in the Family map title bar or the Quick Settings tile; the family is alerted with battery and floors, and the phone sends its exact location fast.",
      "Family map shows a red SOS card: Follow, Find (in the app), Sound alarm (siren, flashlight, screen flash, vibrate), More time, Found.",
    ],
  },
  {
    version: "0.824.0",
    summary: [
      "Parents are told at once when a child turns off location sharing or Kairos loses location permission (app 0.600).",
      "A child's phone going quiet with a nearly flat battery says it may have died.",
      "Family map History: a removed stop can be put back for a week, then it's gone from the day.",
    ],
  },
  {
    version: "0.823.1",
    summary: ["Family map in the app: the map and page stay put — a swipe at an edge or between cards no longer slides the page."],
  },
  {
    version: "0.823.0",
    summary: [
      "Walks, runs, rucks, hikes and backpacking trips: climb and descent from the phone's barometer (app 0.598), checked against the map's terrain.",
      "Recent workouts: tap a tracked outing or trip day to see its elevation profile, high and low points, steepest stretch and climbing pace.",
    ],
  },
  {
    version: "0.822.0",
    summary: [
      "Family map: Follow zooms in close enough to see the buildings around them.",
      "While following, the map refreshes every 10 sec and their marker and the map glide smoothly instead of hopping.",
    ],
  },
  {
    version: "0.821.1",
    summary: ["Family map live: phones stay live only while the map is open (app 0.597), and anyone resting at Home or another quiet zone isn't woken at all."],
  },
  {
    version: "0.821.0",
    summary: ["Family map: opening the map tells phones sharing from the Kairos app (0.596) to go live for 10 minutes, so it shows where everyone is now."],
  },
  {
    version: "0.820.0",
    summary: [
      "Admin → Family map → Zones: “Track inside this zone” — on for a campus (walking paths around it), off to let phones rest their GPS there.",
      "For app 0.595: phones fetch the zones so they can rest at Home and wake when they leave.",
    ],
  },
  {
    version: "0.819.1",
    summary: ["Admin → Family map → Zones: the map now loads, bigger, on the left with the settings beside it."],
  },
  {
    version: "0.819.0",
    summary: [
      "Family map: phones can share their location from the Kairos app (app 0.594), no Home Assistant needed. Steps tell walking from driving.",
      "Admin → Family map → Zones: place each zone on the map, set its size and an optional Wi-Fi (on it counts as there).",
      "Admin → Family map → People: put someone on Family map without a Home Assistant entity; each person shows where their location comes from.",
    ],
  },
  {
    version: "0.818.5",
    summary: ["Tests: placeholder coordinates only."],
  },
  {
    version: "0.818.4",
    summary: ["Family map History: tap a stop to see where you moved while there (between buildings, round a park), when the phone reported it."],
  },
  {
    version: "0.818.3",
    summary: ["Family map: in a zone other than Home, each person shows where they actually are, not all stacked at the zone's centre."],
  },
  {
    version: "0.818.2",
    summary: ["Home: each book shows % of the way to its goal; once a goal date is missed, the pages left, in red. Pages a day is on the Reading page."],
  },
  {
    version: "0.818.1",
    summary: [
      "Reading: red only when a goal's date has passed short of it; otherwise pages a day just says what's needed.",
      "Reading: the bar shows how close you are to the goal's page.",
    ],
  },
  {
    version: "0.818.0",
    summary: [
      "Tracked walks: pressed Start late or Stop late? Kairos offers to add the minutes Home Assistant saw, or end the walk where you got back.",
      "Asked when you save the walk, and on the walk in the Family map; yes changes its time, distance and route.",
    ],
  },
  {
    version: "0.817.1",
    summary: ["Home: the Reading tile keeps to pages a day; how far behind is on the Reading page, so tiles stay even."],
  },
  {
    version: "0.817.0",
    summary: [
      "Reading: books with goals show pages a day to finish on time, catch-up included.",
      "Reading: red when behind steady reading for today, with how many pages (\"68 pages behind the Nov 30 goal\").",
      "Reading: the bar only grows as you read; a tick marks where on pace would be today.",
    ],
  },
  {
    version: "0.816.0",
    summary: [
      "Add readings: whole books in one tap.",
      "Add readings: a pace — chapters a day (different on some days) or finish by a date, on days you pick.",
      "Add readings: even the days out by verses, so short chapters share a day.",
    ],
  },
  {
    version: "0.815.5",
    summary: ["Recent workouts: a rotation day's second line is just the workout's name."],
  },
  {
    version: "0.815.4",
    summary: ["Recent workouts: rotation days read \"Arms rotation\", with the workout done in the line under it."],
  },
  {
    version: "0.815.3",
    summary: [
      "Workouts: a Core, Arms or Isometric day ahead shows the workout due then, not the one up now.",
      "Your plan: rotation days read \"Arms rotation\", with \"Up now: Dumbbell pump · 2 of 7\".",
    ],
  },
  {
    version: "0.815.2",
    summary: ["Family map: a slow walk the phone says was moving no longer shows as a stop."],
  },
  {
    version: "0.815.1",
    summary: [
      "Family map: no stops during a walk tracked from Workouts; a stop it overlapped is trimmed to the walk.",
      "Family map: each trip shows when it started and ended.",
    ],
  },
  {
    version: "0.815.0",
    summary: [
      "Timer button: set up on the timer's own screen, types as tiles, Start runs it at once.",
      "Warm-up timer: Get ready can be set before Start.",
    ],
  },
  {
    version: "0.814.1",
    summary: ["Home: the right column ends where the person cards do; the schedule scrolls inside it."],
  },
  {
    version: "0.814.0",
    summary: [
      "Cardio page: activities as icon buttons, most recent first; past five, More opens a menu over the page.",
      "Activities not done in the chart's 12 weeks move under More, Older.",
    ],
  },
  {
    version: "0.813.2",
    summary: ["Family map: a stop right at home counts as Home even when the phone didn't report the zone."],
  },
  {
    version: "0.813.1",
    summary: ["Workout day: Family WOD is always a button; Log another drops Something else."],
  },
  {
    version: "0.813.0",
    summary: [
      "One timer everywhere: Ring or Full color, a bar of rounds, now and next, and one settings sheet.",
      "Workout day: Train and Tools buttons, a Log another page, Routines and a free Timer.",
      "Tracked walks, runs and rucks show as Walk 2.1 mi on the home tile, the day and Recent.",
      "History map: out-and-back walks draw side by side; walks and runs get their own icons.",
      "All places: parents see who stopped at each unconfirmed spot.",
    ],
  },
  {
    version: "0.812.2",
    summary: ["Family map in the app: the menu swipe works anywhere off a map, History included."],
  },
  {
    version: "0.812.1",
    summary: [
      "Places: move the map to put the pin on the place; the zoom holds so sizes compare.",
      "Place type opens its own list. Home is now Home or small shop.",
      "A new spot starts as Shop or restaurant, and the circle is what gets saved.",
      "Unnamed spots pick up the name History already found.",
    ],
  },
  {
    version: "0.812.0",
    summary: [
      "History: a Filter for who and when, with any dates; it applies to All places too.",
      "A place shows its map with the area that counts, and a Place type in feet.",
      "Unnamed spots show the street nearby and a Name this place button.",
      "Everyone confirms places they stopped at; Admin can let someone confirm all.",
    ],
  },
  {
    version: "0.811.0",
    summary: ["Warm-ups: every step has an ⓘ with Watch how.", "Family map: the search page is called History."],
  },
  {
    version: "0.810.0",
    summary: ["Workouts tile: a day that had two workouts keeps its list after one is done or skipped; the finished one is green, a practice you didn't go to is greyed out."],
  },
  {
    version: "0.809.0",
    summary: [
      "Farmer hold is timed: no more yards on its target.",
      "Workouts tile: a started workout reads \"In progress\" under its name; a finished one turns green.",
    ],
  },
  {
    version: "0.808.0",
    summary: [
      "A practice or game you said you didn't go to is no longer one of the day's workouts.",
      "The Workout chip at the top counts the same workouts as the tile (plan plus practices and games).",
    ],
  },
  {
    version: "0.807.0",
    summary: ["Family goal votes: a vote shows the person in full colour with a check; everyone who hasn't voted for that idea is grey."],
  },
  {
    version: "0.806.0",
    summary: ["Workouts tile: a workout's details are in a smaller font."],
  },
  {
    version: "0.805.0",
    summary: ["Workouts tile: tiny bullets, and each workout's details sit under its own name."],
  },
  {
    version: "0.804.0",
    summary: [
      "The family goal badge says Vote for everyone.",
      "The + button sits left of the admin lock instead of on top of it.",
      "Area pages go Back to the person's page.",
    ],
  },
  {
    version: "0.803.0",
    summary: [
      "Home: the character is large in the right column, with the family goal as a small tile under it; tiles are bigger on a computer.",
      "Add a task is a round + in the corner: a pop-up with who, due date, repeat and a reminder, like the app.",
      "School: Get ahead is a button with a pop-up; every subject's next lesson on one list.",
      "Reading opens your own reading; workouts on the tile get small bullets.",
    ],
  },
  {
    version: "0.802.0",
    summary: [
      "Shared home: the family goal tile is one tap, shows how many kids finished their month, and carries a Vote badge until a goal wins.",
      "Today's schedule is one card with the date and small arrows; its header stays put and only the events scroll.",
      "The overdue total above the cards is gone, so the cards line up with the goal.",
    ],
  },
  {
    version: "0.801.0",
    summary: [
      "Shared home: person cards are all one size; a long day scrolls inside its card.",
      "The family goal is a small gold tile at the top of a right-hand column, over today's schedule, which scrolls on its own.",
    ],
  },
  {
    version: "0.800.0",
    summary: [
      "School, Chores, Bible, Tasks and Workouts open as their own pages from the home tiles, with the side menu, instead of pop-ups.",
      "Late work sits on the left, oldest first, and scrolls on its own when it's long; today, progress and extra work stay on the right.",
      "Bible and Tasks tiles: tap a line to check it off; tap the name to open the page.",
    ],
  },
  {
    version: "0.799.0",
    summary: [
      "Web home matches the app: a greeting card with the day's ring and a chip per area, tiles for each area, and the gold family goal.",
      "Bible and Tasks tiles check off right on the tile; Chores, School and Workouts open their lists; Reading opens Reading.",
      "Schedule and Add a task sit on the right on a wide screen.",
    ],
  },
  {
    version: "0.798.0",
    summary: ["Home (app 0.574): each of the day's workouts by name, done or not, and the kinds the plan covers."],
  },
  {
    version: "0.797.1",
    summary: ["Places: All places sits at the top, above the search."],
  },
  {
    version: "0.797.0",
    summary: [
      "Family map: one map-settings button holds full screen, everyone, traffic and map style; search stays on its own.",
      "Admin: Workouts, Chores, Family map and Bible reading are split into tabs. The exercise pool shows one type at a time, with search.",
      "Isometric: a new workout, Knees, hamstrings and shoulders. Knee to wall and arm lift-off holds switch sides each set.",
      "Places: a day that fails to write no longer holds up the days after it; the error shows on Admin → Family map.",
    ],
  },
  {
    version: "0.796.0",
    summary: [
      "Maps are fingers only: no zoom buttons or arrow pad.",
      "Admin: Game time is on the menu; Characters left it (it isn't admin). Pages inside a section go back to that section.",
      "Every main page's lock opens its own admin section, Ice time, Family map and Game time included.",
      "Movement library: hamstring press, arm lift-off, knee to wall and reverse Nordic holds.",
    ],
  },
  {
    version: "0.795.0",
    summary: [
      "Family map: a search button opens Places — find where anyone went by place, your name for it, or street, over any time.",
      "Places keeps every visit for good. Confirm a place once and every past and future visit uses it; name homes too.",
      "All places lists what's left to confirm, with sorting; \u201cWhich one?\u201d when a stop sits between two places.",
      "One map-style button cycles map, satellite and terrain.",
    ],
  },
  {
    version: "0.794.0",
    summary: [
      "Family map in the app: one finger moves the map.",
      "History: tap a stop to see the trip that leaves it, other trips faded; tap again for the whole day.",
      "History: the facts strip and day picker keep the same size every day.",
      "History: edit and remove sit on the right of a stop; remove asks first and keeps the route.",
    ],
  },
  {
    version: "0.793.0",
    summary: [
      "Family map history: name on the map, miles, top speed and stops in one strip with the day picker; only the timeline scrolls.",
      "A day spent in one place opens at neighbourhood zoom instead of all the way in.",
      "In the app, the Family map stays put and only the people list scrolls.",
      "Recurring tasks can't show up twice on a day either.",
    ],
  },
  {
    version: "0.792.0",
    summary: [
      "Bible readings and workouts no longer show up twice on a day.",
      "New area colors: Workouts deep crimson, Game time magenta, Ice time navy, Chores orange.",
    ],
  },
  {
    version: "0.791.0",
    summary: [
      "Workouts: every lift on a barbell or EZ bar has the plate calculator on each set instead of the remove X.",
      "Log with sets not done asks first: Log finishes the movement without them.",
    ],
  },
  {
    version: "0.790.0",
    summary: [
      "Family map: Tracks is one icon; tap it to pick whose tracks to show, tap again to hide them all. With everyone home the map opens a little further out.",
      "History: satellite and terrain are icons, a day with nothing recorded opens where the person was last seen, and a drive the phone was quiet for is shown as a drive.",
    ],
  },
  {
    version: "0.789.0",
    summary: ["Calendar times and names are smaller. Summary is gold, and the family goal card has a gold outline. Book reading's icon is Reading's color."],
  },
  {
    version: "0.788.0",
    summary: [
      "Work and backpacking events sit behind the day on the calendar, so other events go on top at full width.",
      "Work feed shifts show the feed's name; events show whose they are.",
    ],
  },
  {
    version: "0.787.0",
    summary: [
      "The Family WOD button shows only on a day that has one.",
      "Backpacking trips are planned on the calendar; the app's trip tile can end a trip early with Finished.",
    ],
  },
  {
    version: "0.786.0",
    summary: [
      "Workouts has two tabs: Progress (the charts) and Train (your plan and the buttons, in three groups).",
      "The plan card's buttons are one row with icons, and its week starts on Sunday.",
    ],
  },
  {
    version: "0.785.0",
    summary: ["Moving or cancelling one occurrence of a repeating event no longer asks about attendance, reminds or counts it on the original day."],
  },
  {
    version: "0.784.0",
    summary: ["The plan card has a header band saying Program (or Plan) with its name and week, and its actions are buttons."],
  },
  {
    version: "0.783.0",
    summary: ["5/3/1 runs 3-week cycles, and every other cycle ends with a 7th week: a deload or a training-max test, picked when it starts. A running 5/3/1 keeps its current cycle. A lift's page shows the program, week and cycle without the \"Today\" sets line."],
  },
  {
    version: "0.782.0",
    summary: ["\"Color\", not \"colour\", everywhere you see it."],
  },
  {
    version: "0.781.0",
    summary: ["Workouts on the web: Saved plans moved to the plan card, like the app; the other eight buttons sit four to a row."],
  },
  {
    version: "0.780.0",
    summary: ["Walks, runs, rucks and hikes tracked in the app get their elevation gain and loss, shown with the cardio entry (backpacking days too)."],
  },
  {
    version: "0.779.0",
    summary: ["Backpacking with the phone's GPS: the app's points go to Family map and are used where Home Assistant's overlap, so trip miles and routes are exact; without it the trip still goes by Home Assistant. Each trip day keeps its elevation gain and loss, and a summary (miles, time hiking, feet up and down) arrives when the trip is over. Family map cards are tinted by where people are: the zone's color with its Home Assistant icon, coral when in no zone; pick zone colors in Admin → Family map."],
  },
  {
    version: "0.778.0",
    summary: ["Backpacking: a new Backpacking event type. On the days of a trip (one event over several days, or a repeating one on back-to-back days) each day's hiking is read from Family map locations and logged as that day's workout; the first time you're seen hiking you're asked \"Hiking today?\", and a day you didn't answer is still logged. Long stops show as Camp and the hiking as a workout line on History; people on a trip have a backpack on their card. Family map: a Terrain button, and Kairos stops opening maps for the day at 300 map loads."],
  },
  {
    version: "0.777.0",
    summary: ["Workouts: a walk, run, ruck or hike tracked in the app is saved as its own cardio workout for the day (one of two with a planned workout), and its route shows on Family map History as a thin dashed line. Family map: a drive whose phone went quiet ends where it was last seen (and is drawn on roads); drives are drawn on roads a minute after they end; a drive still under way is drawn faded."],
  },
  {
    version: "0.776.0",
    summary: ["Family map History: the map stays put while the timeline scrolls, and the day's totals are one line. Smarter places: quick stops at zones and saved places (a drop-off) show up, chargers, ATMs and parking lots are passed over for the store you went to, and a phone that went quiet while moving shows where it was last seen instead of still driving."],
  },
  {
    version: "0.775.0",
    summary: ["Family map History: adding a stop is a small, soft + and pin on the dashed line between stops, in the person's color."],
  },
  {
    version: "0.774.0",
    summary: ["Calendar reminders: an event's reminders go to everyone on it, and each person can change or mute their own on any event (app 0.556); reminders on calendar subscriptions now go off; the bell picker is gone from the event form; default reminders are saved per person. Existing events keep exactly who got reminders before."],
  },
  {
    version: "0.773.0",
    summary: ["Optional news for those who turn it on in the app (0.555): money and suggested family workouts waiting for approval (parents), a family workout you're in, and each morning your turn on shared chores. Family map History: the add-stop button sits on the line between stops in the person's color."],
  },
  {
    version: "0.772.0",
    summary: ["Phones hear about changes right away (reminders reschedule, screens refresh); calendar reminders split into my events, family events and others' events I'm on; an optional alert when someone gives you a task; Family map drives follow the roads better (each stretch checked on its own)."],
  },
  {
    version: "0.771.0",
    summary: ["Notifications are each person's own, set in the app (0.553): calendar reminders (mine / set by others), task alerts, Family map arrive/leave, parents' safety alerts (speeding, no update, low battery) and quiet hours. Family map History: + between stops adds a stop by search along the trip or by dropping a pin."],
  },
  {
    version: "0.770.0",
    summary: ["Family map: one visit to a big store is one stop, not two; slow drives through parking lots draw smoother."],
  },
  {
    version: "0.769.0",
    summary: ["Family map: directions to anyone from their card (your own maps app in the app); fixing a day lives in History — rename a stop, remove one that wasn't a stop, or add one the phone missed by tapping the map (parents)."],
  },
  {
    version: "0.768.0",
    summary: ["Family map: \"Not right?\" lets you type the real place (a business, place or address), looks it up and keeps it — on the web and in the app; History and fix-it are icons on each person; Named places shows each name's address and a map link."],
  },
  {
    version: "0.767.0",
    summary: ["Family map: Home shows when you're home, saved addresses (like a rink) name the place by their address, and big stores are found from anywhere inside them."],
  },
  {
    version: "0.766.0",
    summary: ["Places is now called Family map."],
  },
  {
    version: "0.765.0",
    summary: ["Places: round icon buttons on the map (full screen, everyone, traffic, satellite) that don't overlap the tracks bar; no repeat bubble when a card is picked; \"Just the address\" only offered when it would change something."],
  },
  {
    version: "0.764.0",
    summary: ["Places: the lines to people fanned out from one spot are straight and crisp."],
  },
  {
    version: "0.763.0",
    summary: ["Places in the app: opening it no longer jumps to the browser behind a reverse proxy."],
  },
  {
    version: "0.762.0",
    summary: ["Places for the phone app: the app (0.550) shows the Places map and each person's day, signed in through the phone, and collects Kairos notifications."],
  },
  {
    version: "0.761.0",
    summary: ["Places: drives with long gaps between updates now follow the roads (Google Routes), off-road trips still show as recorded, and people inside a zone like Home are drawn at its centre so they group together."],
  },
  {
    version: "0.760.0",
    summary: ["Places: Home Assistant zones (like Home and Work) name places and can be used in notifications; better street addresses; a nicer fan-out for people in the same spot."],
  },
  {
    version: "0.759.0",
    summary: ["Places: car and walking icons, people in the same spot grouped (tap to fan out), selected stops tinted, and notification rules in Admin for arriving at or leaving a place (they reach phones with the next app update)."],
  },
  {
    version: "0.758.0",
    summary: ["Places: speed while driving, Follow someone, today's tracks per person on the roads, a History page for each person's day with replay, and \"Not right?\" to fix a place's name."],
  },
  {
    version: "0.757.0",
    summary: ["New Places page: everyone on one Google map, with where they are, since when, last update and battery. Full screen, traffic and fit everyone. Admin → Places shows Google usage."],
  },
  {
    version: "0.756.0",
    summary: ["Admin → Places: a Map ID box for the coming Places map, and fuller setup steps for phones, Home Assistant and Google."],
  },
  {
    version: "0.755.0",
    summary: ["Admin → Places: connect Home Assistant to send everyone's location to Kairos. Make a token, link each person's tracker, and see the last location received. Delete history by person and dates. The Places map comes next."],
  },
  {
    version: "0.754.0",
    summary: ["Endurance days: in Other days, pick Long steady (cardio and minutes), Intervals, or circuits to rotate through; they count toward the endurance heart. Finishers after the lifts: Core, Holds or Carries on each lift day. 5/3/1's What's next: a missed + set drops the max 10%, and a lift that felt too hard holds."],
  },
  {
    version: "0.753.0",
    summary: ["Rest days get a moon: on Workout days when you rested on a workout day, and in This week for a day that ended as a rest day. A missed day stays blank. Setup's Other days: picking Core, Arms, Isometric, Mobility, Stretching or Strength opens its own window to choose the workouts, routine or movements."],
  },
  {
    version: "0.752.0",
    summary: ["Plateau card on the plan card: when two or more main muscle groups have no new best in 4 weeks, try a program (with a preview), take a light week at 60%, swap the movements, or keep going. For your own plan and programs without training maxes."],
  },
  {
    version: "0.751.0",
    summary: ["A day always opens on its workouts, even with one. Finished workouts read Complete and sport events Logged · minutes; Did you go? waits until the event is over; a day to come shows no progress. Logging late shows only while the day is still open. Set a time left the day page: Usual workout time is on your profile."],
  },
  {
    version: "0.750.0",
    summary: ["With two programs on a day, each is its own workout: its own card in Today's workouts, its own progress, and Skip for just that one. The home card counts each program in its x of y."],
  },
  {
    version: "0.749.0",
    summary: ["Two programs can run at once: Add program on the plan card sets one up beside the first (its own days, lifts and weights; a third asks first). Each has its own What's next, Change movements and End, and ending one takes only its days."],
  },
  {
    version: "0.748.0",
    summary: ["Program setup asks about the other days: Rest, Skip, or add Core, Arms, Isometric, Mobility, Stretching, Cardio, Conditioning or a muscle group. Rest days carry over; a new program starts the other days fresh, the same program keeps them. Warm-up, Cardio and Finishers are their own steps, then the week to review.", "At the end of a cycle, What's next suggests each lift's raise from your + sets (or every ladder done) to keep or change: Continue, or New plan. The program's days wait for the choice. A continued program shows its cycle and what went up."],
  },
  {
    version: "0.747.0",
    summary: ["Workouts: the plan card shows your program or your own plan with the week at a glance, and Edit / Change / End. Edit opens Your plan, where a program's movements change too. The Edit plan button is gone; Saved plans takes its place.", "Every program setup looks and steps the same, and Odd squad now asks about warm-up, cardio and conditioning; each can be left out. Rotation is now Rolling plan."],
  },
  {
    version: "0.746.0",
    summary: ["Cardio names your sport (\"Hockey\") even for old games whose calendar event is gone, and lists more than one with commas (\"Hockey, Soccer\"), only the ones you did. Sport stays one green."],
  },
  {
    version: "0.745.0",
    summary: ["Cardio splits each week by type in its own color, with sport in green. Hike and Walk are new.", "Pick the sport on an event type or subscribed calendar; with none named it is just Sport, not Hockey.", "The home card shows \"1 of 2 workouts\" on days with more than one; a skipped one counts. Weekly training's Planned line counts planned parts and sport events, saved each day from now on."],
  },
  {
    version: "0.744.0",
    summary: ["Workouts as blocks: a sport event from the calendar is its own workout. With two or more on a day, Workouts lists them in time order and each opens its own page.", "Your workout has a time: a usual one per weekday, changeable for one day.", "Sport adds to Cardio. Weekly training counts workouts and parts by type, with Core and Isometric of their own; warm-ups no longer count."],
  },
  {
    version: "0.743.0",
    summary: ["Every movement in a conditioning workout, a Family WOD and the core, arms and holds lists now has its ⓘ with the how-to and Watch how."],
  },
  {
    version: "0.742.0",
    summary: ["Buttons, choice chips and fields are white everywhere, not see-through to the page, and the Next / Start bar at the foot of the program and builder pages no longer sits in a white box."],
  },
  {
    version: "0.741.0",
    summary: ["Summary weeks and months load in a fraction of the time, and pages that work out dates across many tasks are quicker everywhere."],
  },
  {
    version: "0.740.0",
    summary: ["Summary changes weeks faster: the family goal isn't worked out again for every week, and on the web it loads alongside the grid."],
  },
  {
    version: "0.739.0",
    summary: ["The side menu fits the screen without scrolling: rows close up a little on shorter screens, and the bottom is one row with your name, the version under it, switch and collapse."],
  },
  {
    version: "0.738.0",
    summary: ["The note now reads \"Hollow hold was removed because it is in another workout today.\" It's dropped whether or not the other workout is done yet."],
  },
  {
    version: "0.737.0",
    summary: ["A workout that leaves out a movement done on another workout today now says so plainly: \"Hollow hold was removed because it was already completed today.\""],
  },
  {
    version: "0.736.0",
    summary: ["A movement on two workouts the same day (Hollow hold in Core and in Isometric) stays on the first one only. The second card shows it as \"in Core\" and no longer takes the first card's sets or how it felt as its own."],
  },
  {
    version: "0.735.0",
    summary: ["Docs only: the roadmap starts with the one list of open work, and the README, API and architecture docs match the current app. No change to the app."],
  },
  {
    version: "0.734.0",
    summary: [
      "Odd squad: a missed rep repeats that week's ladders.",
      "Pull-ups, push-ups, dips and other bodyweight movements are charted by reps.",
      "The garage length can be set from a parent's phone.",
      "Admin → Calendar: mark a subscribed calendar as work shifts.",
    ],
  },
  {
    version: "0.733.0",
    summary: [
      "Summary, last in the menu: the family goal and a week or month completion grid. Parents see everyone, kids see themselves. Late work counts on the day it was finished.",
      "Characters is its own page now, without the family goal.",
      "Admin → Activity: every change a parent makes, kept 12 months. About → Export downloads everything as JSON.",
    ],
  },
  {
    version: "0.732.0",
    summary: [
      "Workouts: Odd squad, a 5-week program set up by blocks: a muscle group a day, then A main lift in ladders, B a 15-minute density pair, C a carry, hold or club finisher.",
      "Lift charts: estimated max from every set with the training max, a Top weight / Volume switch, a consistency row, and Holding or Last done in place of Flat. Sandbags and clubs chart reps, density or time.",
      "The Core day and its monthly test carry across program changes, wherever the Core day moves.",
    ],
  },
  {
    version: "0.731.0",
    summary: ["Workouts: on a day still to come, a movement opens read-only to show its planned sets and weights."],
  },
  {
    version: "0.730.0",
    summary: ["Bible: Start over moved off the reading pages — the family's to Admin → Bible, a person's to their plan's options."],
  },
  {
    version: "0.729.0",
    summary: [
      "Bible: an All books page, a card per section. Add readings is three steps: what, how (additional readings or insert into the plan), review.",
      "Start over asks whether to keep the plan or end it and start a new one.",
      "Combine a carry-on plan with the plan it continues; the generator's Carry on adds to the same plan.",
    ],
  },
  {
    version: "0.728.0",
    summary: ["Bible tracker: extras (added readings, Christmas and Easter days, \"+\" lines in a typed plan) no longer start a finished book again."],
  },
  {
    version: "0.727.0",
    summary: [
      "Bible tracker: books open in a window from a section or the Bible / OT / NT cards.",
      "Milestones roll up into bigger ones and show at most five.",
    ],
  },
  {
    version: "0.726.0",
    summary: [
      "Bible tracker: starting a finished book again shows its new time through.",
      "Start over sets every bar back to 0%; times read and milestones are kept.",
    ],
  },
  {
    version: "0.725.0",
    summary: ["Bible tracker bars show this time through the Bible: a finished testament or section stays full until the whole Bible is done."],
  },
  {
    version: "0.724.0",
    summary: [
      "Bible tracker: how many times each book, section, testament and the whole Bible has been read, with milestones and bests. Replaces eras.",
      "Manual checklist has Reset: what's marked stays counted, and the next mark starts a new timed reading.",
      "Added readings are extras: they count on the tracker, never toward the plan. Chapters-a-day plans always push back.",
    ],
  },
  {
    version: "0.723.0",
    summary: [
      "Bible reading eras: start a new pass at 0%, compare sections with an earlier era, and count full passes. Personal plans get them too.",
      "Add readings to a plan by picking chapters or typing passages: push the plan back, add to days, or some of each.",
      "Import a plan (dated, or passages with a start date and weekdays) and export one in the same format.",
    ],
  },
  {
    version: "0.722.0",
    summary: ["New Bible plans can even out days by verses, and a plan never schedules the same chapter twice."],
  },
  {
    version: "0.721.0",
    summary: ["Warm-ups put the rotator cuff work before any arm or upper-body step."],
  },
  {
    version: "0.720.0",
    summary: ["A sport's warm-up goes with the game: it no longer holds your workout open.", "Parents see who voted for each family reward in the app."],
  },
  {
    version: "0.719.0",
    summary: ["Invitations show a QR code that the app can scan, with this server's address, so a new phone sets up in one scan.", "The workout card says \"Remaining\" for what's left."],
  },
  {
    version: "0.718.0",
    summary: ["Today's workout is checked again under the new rule, so a day marked complete with a warm-up still to do reopens."],
  },
  {
    version: "0.717.0",
    summary: ["A movement with sets still to fill in no longer shows Logged on the day page."],
  },
  {
    version: "0.716.0",
    summary: ["A workout reads \"Complete for today!\" only when every part is done or skipped, warm-ups and cardio included; once started, the card shows what's left."],
  },
  {
    version: "0.715.0",
    summary: ["Workout charts (a lift, Core, Cardio, Conditioning) sit on cards instead of the page background."],
  },
  {
    version: "0.714.0",
    summary: ["Class approvals are gone. Semesters and new subjects are added in Admin \u2192 School, and a class doesn't need a semester (summer or break work)."],
  },
  {
    version: "0.713.0",
    summary: ["A missed chore stays on your list one extra day, marked overdue, after it comes due for someone else, so it can still be logged."],
  },
  {
    version: "0.712.0",
    summary: ["A warm-up switched for the day keeps Shoulder prep on weights days, and the Hockey tab shows the hockey warm-up again."],
  },
  {
    version: "0.711.0",
    summary: ["Switch on a day's warm-up now changes it for that day only; your plan and rotation stay as they are."],
  },
  {
    version: "0.710.0",
    summary: [
      "Appearance: choose a background (Classic, Stone, Mist, Linen, Sage, Lavender, Blush or Two-tone) separately from the color, with a new Graphite color.",
      "The web can follow the device's light or dark setting.",
    ],
  },
  {
    version: "0.709.0",
    summary: ["Housekeeping: the roadmap is up to date."],
  },
  {
    version: "0.708.0",
    summary: ["Working up to a bodyweight target (like 5 × 10 pull-ups): each set starts from what you did last time, and the target stays at the top."],
  },
  {
    version: "0.707.0",
    summary: ["Monthly tests show your last test, not your last workout: the plank, and the wall sit, dead hang and push-up hold."],
  },
  {
    version: "0.706.0",
    summary: [
      "Security: pages only run Kairos's own scripts now.",
      "The app shows the ROG logo on Game time (app 0.506).",
    ],
  },
  {
    version: "0.705.0",
    summary: ["Game time shows the ROG logo beside Xbox and Steam for time played on the ROG Ally."],
  },
  {
    version: "0.703.0",
    summary: [
      "Catch up also lists, locked, a class that's on schedule but set to finish after the school year.",
      "The app can show a paused class (app 0.505).",
    ],
  },
  {
    version: "0.702.0",
    summary: [
      "Pause a class for one student from Curriculum plans. A paused class has no schedule: the next lesson is always on their list, never late, and the one after shows up as soon as it's done (or pull it into today to do more).",
      "Resume lays out the rest from the next school day.",
    ],
  },
  {
    version: "0.701.0",
    summary: [
      "Catch up on Curriculum & schedule: re-baseline a student who's behind, or everyone at once. Their overdue lessons restart from the next school day, oldest first, for every class that still finishes on time.",
      "Curriculum plans show which classes are fit to term.",
    ],
  },
  {
    version: "0.700.0",
    summary: ["Updated to Next.js 16 under the hood."],
  },
  {
    version: "0.699.0",
    summary: [
      "Signing in is now required on the web, with a parent's account. A shared screen signs in once and then works for everyone.",
      "The admin PIN allows 3 tries every 15 minutes, and changing it locks admin on every other screen.",
      "Security fixes under the hood.",
    ],
  },
  {
    version: "0.698.0",
    summary: ["Security updates under the hood."],
  },
  {
    version: "0.697.0",
    summary: [
      "Switching characters keeps every bit of growth: work done before the switch stays with the one you switched away from.",
      "A character switched out partway through deepening carries on where it left off when it comes back.",
    ],
  },
  {
    version: "0.696.0",
    summary: [
      "Admin locks itself after a set time with no use: 5, 15 or 30 minutes, 1 or 4 hours (Admin → Settings → Device).",
      "Full-body lifts like cleans, thrusters and the Turkish get-up now show on the body map; burpees, slams and jump rope add to the heart.",
      "The Remaining sets −5 / +5 buttons are gone from logging a movement.",
      "An event that ends before it starts turns the end red, and Save waits until it's fixed.",
    ],
  },
  {
    version: "0.695.0",
    summary: [
      "About now checks every database update, including the workout ones added since October.",
    ],
  },
  {
    version: "0.694.0",
    summary: [
      "Extra lifts (not a program's main lift) only suggest more weight after you mark them Easy. Solid, Hard, or no answer keeps the same weight.",
      "Dumbbells and kettlebells step to the next size you own (Admin → equipment), never one you don't have.",
      "A lift's step size comes from the exercise itself, so a fly steps like a fly even in a leg-day slot.",
    ],
  },
  {
    version: "0.693.0",
    summary: [
      "Cardio and Conditioning pages get the chart pop-up: each pace dot, weekly bar and workout attempt shows its number and date on hover or tap.",
      "Conditioning's attempt dots now use conditioning's color.",
    ],
  },
  {
    version: "0.692.0",
    summary: [
      "Charts show a small pop-up beside a point as soon as you hover it (or tap it on a phone): lift charts, Compare and the plank test.",
    ],
  },
  {
    version: "0.691.0",
    summary: [
      "Edit plan and HIIT / CrossFit pages match the other full pages: white section cards, the plan's dates, pause and order together on one card, and filled movement chips.",
    ],
  },
  {
    version: "0.690.0",
    summary: [
      "Farmer, suitcase and overhead carries now show on the body map: grip (arms), core and shoulders.",
      "The heart rises and eases too: steady at about 120 hard minutes a week is yellow, and it warms as you do more than you used to.",
    ],
  },
  {
    version: "0.689.0",
    summary: [
      "Heat map colors are now earned by getting stronger over months and ease back when progress stalls, so the map rises and falls instead of filling up red.",
      "A muscle's own exercises drive its color: bench and rows count only a quarter toward arms.",
      "Tap a muscle to see how far it's come since you started.",
    ],
  },
  {
    version: "0.688.0",
    summary: [
      "Heat map: starting a program no longer reads as losing strength — its lighter, training-max weights are compared only with what you've done since it began.",
      "Heat map: older logs that kept just the top set still count those weeks as trained.",
      "Admin → Calendar → Vacations & pauses can pause one person (away at camp, say): their chores and workouts only.",
    ],
  },
  {
    version: "0.687.0",
    summary: [
      "Heat map: a shorter hold (wall sit, split squat hold) no longer counts as losing strength, so groups trained with holds stop going grey.",
      "The body map pop-ups say why a group is its color, under the week's sets.",
      "A page left open past midnight refreshes itself, so today is today.",
    ],
  },
  {
    version: "0.686.0",
    summary: [
      "One \u201c+ Additional\u201d button at the bottom of the day: Conditioning, Family WOD, Strength, Cardio, Sport, Mobility, Stretching, Isometrics or something else, each on its own page.",
      "Conditioning is one page with a Pick · Generator switch; Create new opens the HIIT/CrossFit builder.",
      "Weekly training: Cardio is sky blue, Conditioning magenta and Sport green, so none matches a muscle group.",
      "A workout plan can have an end date; after it, no more prompts.",
      "A sore spot keeps its muscle groups from cooling on the heat map while it heals.",
    ],
  },
  {
    version: "0.685.0",
    summary: [
      "Family WOD: one button — parents see New family WOD, everyone else Suggest one.",
      "Training maxes show on the program card but can't be changed there; they change at the end of a cycle.",
    ],
  },
  {
    version: "0.684.0",
    summary: [
      "Pause workouts: pick the first and last day on a calendar; the range highlights.",
      "Workouts menu: nine buttons like the app, Family WOD, Pause and Recent included.",
      "Workout days: bigger squares, and as many weeks as fit the width.",
      "Pop-ups for chores, school, money, games, tasks, calendar events and admin open full screen.",
    ],
  },
  {
    version: "0.683.0",
    summary: [
      "Workouts: a person's page and the windows inside it open full screen, so charts like Workout days fit without scrolling.",
      "Workout days: three or more groups show as pie slices, however many. Tap a day for the list.",
    ],
  },
  {
    version: "0.682.0",
    summary: [
      "Workout days: a day with three or more groups shows a small tile for each one.",
      "Conditioning: Build one is now Generator, and Write your own is Create new.",
    ],
  },
  {
    version: "0.681.0",
    summary: [
      "Tap a day on Workout days to see what each color was, with the movements.",
      "Family WOD: you're first in the list of people, and the day and workout sit on their own card.",
    ],
  },
  {
    version: "0.680.0",
    summary: [
      "Family WOD and Pause workouts open as full pages.",
      "A new family WOD starts with nobody in: tap who's doing it. Workout names show in full, with ⓘ for what each one is.",
      "Pause workouts takes an exact first and last day, so you can plan one ahead. Vacation is a reason now.",
    ],
  },
  {
    version: "0.679.0",
    summary: [
      "Family WOD: a parent picks a conditioning workout for a day and who's in. Anyone else can join, any time that day. It never counts as missed.",
      "Each family WOD has a board, Rx first; past ones stay on the Workouts page. Anyone can suggest one for a parent to approve.",
    ],
  },
  {
    version: "0.678.0",
    summary: [
      "Pause workouts from your Workouts menu when you're sick or injured, from today through a day you pick. End it early anytime.",
      "Paused days, and household pauses from Admin, get no workout prompts, never count as missed, show as rest, and don't cool the heat map.",
    ],
  },
  {
    version: "0.677.1",
    summary: ["Farmer, overhead kettlebell and plate pinch holds take the weight you held beside each time."],
  },
  {
    version: "0.677.0",
    summary: [
      "Game coming with a leg day: the card can also swap today with a later day this week that has no leg work and no game near it. The swap ends with the week, and Undo puts both days back.",
      "Sore spots now come only from a workout's band-aid (\u201cSomething hurt?\u201d). The map shows them with Better, and nothing when nothing hurts.",
    ],
  },
  {
    version: "0.676.1",
    summary: ["Medicine ball and slam ball moves (rotational throw, ball slam, wall ball and the rest) log the ball's weight with the reps."],
  },
  {
    version: "0.676.0",
    summary: [
      "A game today or tomorrow with leg work on the plan: the day offers lighter legs or swapping them out.",
      "A tournament (3 games in 4 days) offers a lighter few days of lifting.",
      "Lots of pressing and little pulling: the day offers to add a pull you've been doing.",
      "Skipping a third of planned workouts over 3 weeks: the day asks if the plan is too big, with Pick days to drop, Smaller program or Not now.",
      "Admin \u2192 Calendar: a sport event type can be set to Game, Practice or Other.",
    ],
  },
  {
    version: "0.675.0",
    summary: [
      "Mark a sore spot under the body map. It shows on the map until you tap Better.",
      "Answering \u201cSomething hurt?\u201d after a movement marks that spot too.",
      "When today loads a sore spot, the day page offers to work around it.",
      "Hurt in Adjust today can add a replacement for each move left out, from your own recent lifts. Neck is an area now.",
    ],
  },
  {
    version: "0.674.1",
    summary: [
      "Cardio's page adds Since best, Sessions and Last, like a lift's page.",
      "Conditioning's page ends with your recent sessions, and the Core page with your recent core days.",
    ],
  },
  {
    version: "0.674.0",
    summary: [
      "Cardio has its own card on Workouts: this week's minutes and each activity. Tap it for pace per session, distance per week and your best split or pace.",
      "Conditioning has its own card too: this month's sessions and time. Tap it for workouts you've done more than once, each attempt as a dot, with new bests.",
      "In the Endurance pop-up, tap Cardio or Conditioning to open its charts.",
    ],
  },
  {
    version: "0.673.1",
    summary: ["The Core page shows its chart first, then the tiles, like a lift's page."],
  },
  {
    version: "0.673.0",
    summary: [
      "Core is one card on Workouts: your core progress, its line, the plank test, core days this week and moves improving.",
      "Tap it for the Core page: the progress line with plank tests, and your moves grouped as Front, Sides and twist, and Leg raises and crunches.",
      "Tapping a muscle or the heart shows this week: exact sets or minutes, then a row per movement, or for sport, cardio and conditioning.",
      "Sport days are named by the sport, never the event.",
    ],
  },
  {
    version: "0.672.0",
    summary: [
      "Every ready-made warm-up move has an ⓘ with how to do it, the hockey warm-up included.",
      "The body map stays put when you switch to the heat map; the endurance heart sits between the two figures.",
      "Core is one card: the plank test first, then your most recent core movements. All of them are a tap away.",
      "Good mornings and back extensions are listed as Lower back, beside the deadlifts, and no longer show up as deadlift days.",
      "A past core rotation day shows the workout you did that day, and isn't marked overdue.",
      "Workouts done outside the plan show just their name; tap for what was in them.",
      "Weekly training: dates under the bars, and Strength, Conditioning, Cardio and Sport in their own colors.",
      "Lift rows give long names the room the small chart isn't using.",
    ],
  },
  {
    version: "0.671.0",
    summary: [
      "New Weekly training chart: each week split into lifting, conditioning, cardio and sport, with your planned days marked. Tap a week to see its days.",
      "Core shows each movement by hold time or reps, not weight. Tap one for its page.",
      "Deadlifts, RDLs, good mornings and back extensions all sit under Deadlift on the body map, with legs (and upper back for deadlifts) lightly shaded.",
      "Long exercise names wrap to a second line instead of being cut off.",
      "The sport warm-up says Hockey warm-up, is a white card, and can be skipped or ticked done.",
    ],
  },
  {
    version: "0.670.0",
    summary: [
      "Workouts: each lift is one row with a small trend line. Tap it for the lift's own page.",
      "A lift's page shows every session, light weeks shaded, sick or changed days marked, your record circled and your next planned set.",
      "New estimated max on each lift's page.",
      "Workout days and Weekly training sit side by side.",
      "The Routines button is just Routines; the small line under it was getting cut off.",
    ],
  },
  {
    version: "0.669.0",
    summary: [
      "Repeating tasks whose next date is more than a month away (every 90 days, yearly) show on the task list again.",
    ],
  },
  {
    version: "0.668.0",
    summary: [
      "Repeating tasks keep their due date: it's the first due date, and repeats count from it.",
      "Repeats: Daily, Weekly, Monthly, Yearly, or Custom for every 90 days and the like.",
      "Every 90 days now saves as 90 (it was cut to 52).",
    ],
  },
  {
    version: "0.667.0",
    summary: [
      "+ Conditioning is now + Additional: add conditioning, or a mobility or stretching routine or an isometric workout, to just that day.",
      "What you add is optional: it never counts against finishing the day. ✕ takes it off.",
    ],
  },
  {
    version: "0.666.0",
    summary: [
      "Changed a program and then ended it? Next time you pick it, start from your version or the default.",
    ],
  },
  {
    version: "0.665.0",
    summary: [
      "A late workout stays on today until every movement in it is logged or skipped.",
      "Companion lifts (anything but a program's main lifts) step up a set only when that set reached the top of its reps, or the movement felt Easy.",
      "Back from a movement never logs what you typed; it's kept for when you come back. Log still logs it.",
      "Warm-up ticks stay when you close and reopen the warm-up.",
      "Good mornings, back extensions and kettlebell swings show on the lower back in the heat map.",
    ],
  },
  {
    version: "0.664.0",
    summary: [
      "A new heat map: muscles warm up as you train them steadily and improve, cool off when missed, and only turn blue after about a month away or a real loss of strength. No ranges to pick. Tap a muscle to see why.",
      "A heart beside the body shows endurance, from hockey, rowing, running, rucking and conditioning, by minutes and how hard they felt.",
    ],
  },
  {
    version: "0.663.0",
    summary: [
      "Stretching: add it to a day like Mobility, one routine or a rotation. Seven ready-made routines, including goalie hips and front and middle splits; every hold is 30 seconds or more.",
      "A day without a program workout (a Core day beside 5/3/1) is titled by its own workout, not the program.",
    ],
  },
  {
    version: "0.662.0",
    summary: [
      "On a hockey day, the warm-up can be for your workout (as planned) or for hockey; switch it inside the warm-up. A hockey warm-up is there to open whenever the planned one isn't for hockey.",
    ],
  },
  {
    version: "0.661.0",
    summary: [
      "Isometric days: a rotation of timed holds like Core, on any day. Six ready-made workouts, or make your own.",
      "A monthly test on the first isometric day: max wall sit, dead hang and push-up hold.",
    ],
  },
  {
    version: "0.660.0",
    summary: ["The warm-up card on the day is back to its name and routine; tap it to see the moves."],
  },
  {
    version: "0.659.0",
    summary: [
      "Mobility: add it to a day like a Warm-up, as one routine or a weekly rotation. Seven ready-made routines, or make your own; tap ⓘ on a move for how to do it.",
    ],
  },
  {
    version: "0.658.0",
    summary: [
      "Go light is now Adjust today: Low energy, Short on time, Sick, or Hurt. Short on time fits a warm-up and your picks into 15, 30 or 45 minutes.",
      "The warm-up card lists every move, Shoulder prep included, and Shoulder prep changes from day to day.",
    ],
  },
  {
    version: "0.657.0",
    summary: ["After Yes on a game, How hard? is back; the check mark saves it and clears the card, with no Done step."],
  },
  {
    version: "0.656.0",
    summary: [
      "The week strip snaps to whole days.",
      "Saying you did a game from the calendar saves it straight away; set how hard it was from its card under Additional on the day.",
      "Event types can be marked \u201ctime varies\u201d (stick and puck, drop-in), so you can change how long you stayed.",
      "Go light has an Any option for time. Match the day shows what each warm-up holds, and the warm-up rotation looks like the core rotation.",
    ],
  },
  {
    version: "0.655.0",
    summary: [
      "Seven new warm-ups, one for each kind of day: squat and legs, deadlift and back, upper push, upper pull, core, arms and hockey legs.",
      "A warm-up can be one routine, match the day's lifts, or rotate through a list you pick.",
      "Shoulder prep is added to the warm-up on any day with weights, unless it already has rotator cuff work.",
    ],
  },
  {
    version: "0.654.0",
    summary: ["Go light: on a low-energy, sore, busy or sick day, answer a few questions and get a lighter version of today. It counts as done, and you can undo it."],
  },
  {
    version: "0.653.0",
    summary: ["The week strip scrolls a day or many at a time; the arrows still jump a week, and a reset button brings you back to today."],
  },
  {
    version: "0.652.0",
    summary: ["The week strip no longer shifts when the Today link appears."],
  },
  {
    version: "0.651.0",
    summary: [
      "Look ahead (and back) in the week: page the days with the arrows or a swipe, and open a coming day to see what's planned.",
      "Arms days: a rotation of arms workouts like Core days. Pick which are in it, or make your own.",
      "Rest days say Rest day.",
    ],
  },
  {
    version: "0.650.0",
    summary: [
      "Rest days say Rest day! on the Workouts card, whether the plan has them or you pressed Rest / skip.",
      "A skipped day shows as a grey dot in the week, and its workouts fade so nothing looks open. If you logged a game or another workout that day, it counts as done.",
    ],
  },
  {
    version: "0.649.0",
    summary: ["A game or an extra workout no longer marks the day's workouts complete while a planned workout is still open."],
  },
  {
    version: "0.648.0",
    summary: ["Dumbbell and kettlebell movements say in their ⓘ what weight to log: one bell's, even with one in each hand."],
  },
  {
    version: "0.647.0",
    summary: ["Hockey is now Ice time, with a skate icon."],
  },
  {
    version: "0.646.0",
    summary: ["A rest day in your plan just says Rest day: no Rest / skip and no + Conditioning. Anything you do log that day still shows."],
  },
  {
    version: "0.645.0",
    summary: ["The workout plan shows \u201cSaved\u201d after each change, with a Done button at the bottom."],
  },
  {
    version: "0.644.0",
    summary: [
      "The core rotation moves on at your next core day, not the day after, so a core day you logged no longer shows as late.",
      "The monthly plank test is its own card on the day, apart from the core workout.",
      "In the workout plan, Core reads like Warm-up: tap the workout's name to change the rotation.",
    ],
  },
  {
    version: "0.643.1",
    summary: ["The plank test shows under Core even when Core has weighted charts too."],
  },
  {
    version: "0.643.0",
    summary: ["Core's chart is now the plank test: your best and latest time with PFT points, and every test over time."],
  },
  {
    version: "0.642.0",
    summary: [
      "Times show and type as minutes and seconds (2:06), and the set boxes are narrower.",
      "One-side-at-a-time movements (side plank, suitcase carry) come in even sets, a side each.",
      "On a core day, the timer for a side plank has Switch: it keeps each side's time, pauses 1–3 seconds, and fills every set.",
    ],
  },
  {
    version: "0.641.0",
    summary: ["Public skate shows on the Hockey page, and adding one to the calendar doesn't file it as hockey."],
  },
  {
    version: "0.640.0",
    summary: [
      "Core day screen: each movement under its own heading, with Skip, Timer and Log once at the bottom and one \"how did it feel\" for the workout. The timer fills the next hold.",
      "Carries (suitcase, farmer, overhead) log weight and distance in yards.",
    ],
  },
  {
    version: "0.639.0",
    summary: [
      "A core day is one card on the day page. It opens every movement on one screen, each in its own section, with one Log.",
      "Weights is now called Strength.",
    ],
  },
  {
    version: "0.638.0",
    summary: [
      "Progress opens on today's muscle group, or the next one planned, instead of yesterday's. Core shows its hard sets and bests.",
      "Adding a warm-up lets you pick the routine right there, or make a new one.",
      "The home workout card names the main workout (a core day counts) and lists the rest once underneath, without the warm-up.",
    ],
  },
  {
    version: "0.637.0",
    summary: [
      "Core days: add Weights → Core to a day and pick core workouts for its rotation. Each week brings the next one, with its sets filled in; a missed week repeats it.",
      "Eight ready-made core workouts, with equipment or without, and you can make your own.",
      "On the first core day of the month, a max plank comes first, scored on the Marine Corps PFT.",
      "Timed holds now show target times to beat.",
    ],
  },
  {
    version: "0.636.0",
    summary: [
      "Workout days shows core days (and other days without weights) in their own color; the legend sits in two tidy rows.",
      "Planks and other holds count on the heat map. A plank's best shows its Marine Corps PFT points.",
      "New core movements: McGill curl-up, TRX Pallof press, back extension hold and overhead carry (add them from Admin).",
    ],
  },
  {
    version: "0.635.0",
    summary: [
      "The body map has a heat view: tap the flame to see how many hard sets each muscle gets a week, over 1 week to all time. Tap a muscle for its heavy sets and best lifts.",
    ],
  },
  {
    version: "0.634.0",
    summary: [
      "Progress shows everything you've lifted, whatever your plan is now: muscles you no longer program (like Arms) stay on the body map, in Workout days and in your records.",
    ],
  },
  {
    version: "0.633.0",
    summary: ["Companion lift suggestions are a little lighter: five sets of 10 come out about 55% of your estimated max."],
  },
  {
    version: "0.632.0",
    summary: [
      "Companion lifts suggest a weight for all their sets, not just one: five sets of 10 come out about 60% of your estimated max.",
      "Timer number choices show each font and color as it looks; the colors are neon.",
    ],
  },
  {
    version: "0.631.0",
    summary: [
      "Sets you haven't done yet stay on a lift after you leave it, so you can come back and finish.",
      "Log asks first when sets are left: Keep going or Finish for now.",
    ],
  },
  {
    version: "0.630.0",
    summary: ["Choose the workout timer's number font and color (Profile \u2192 Workout timer)."],
  },
  {
    version: "0.629.0",
    summary: [
      "Push-ups, pull-ups, dips and other bodyweight movements log reps only.",
      "The warm-up card's check fills in when it's done; tap the card to open the routine.",
      "The warm-up timer asks which side to start on.",
    ],
  },
  {
    version: "0.628.0",
    summary: [
      "Button outlines are thinner.",
      "The home workout card lists what else is on the day: conditioning, cardio, or a game on the calendar.",
    ],
  },
  {
    version: "0.627.0",
    summary: [
      "Recent workouts shows one entry per day, named by what you trained and the program it was part of, like \u201c5/3/1 \u00b7 Legs\u201d. A warm-up isn't listed as the workout.",
      "Past days keep the program they were part of, even after changing programs.",
      "Setting up the program you're already on keeps your week and anything else in your plan.",
      "Companion lifts keep their weight until you change it.",
      "A day with nothing planned no longer says \u201clogging late\u201d.",
      "Warm-up timer pauses: 0, 1, 2, 3, 5 or 10 seconds.",
      "Buttons on the workout pages share one style.",
    ],
  },
  {
    version: "0.626.0",
    summary: [
      "A program day's title is the program and its main lift, like the home card.",
      "Games from a subscribed calendar are named by the calendar on past days.",
      "Companion lifts suggest a weight that fits their reps, not your heaviest set.",
      "\u24d8 beside exercises in program setup, the plan editor and logging an additional workout.",
      "At the end of a cycle: Next cycle, with changes opens the setup on your plan as it is, and keeps everything else in your plan.",
      "Save, share or export is a proper button.",
    ],
  },
  {
    version: "0.625.0",
    summary: [
      "Rest / skip day and + Conditioning are proper buttons.",
      "+ Conditioning sits where Conditioning is in your section order.",
      "The day's title is your program's name (with the week under it), or the kind of workout.",
      "Past days name a game by its type, like \u201cHockey game \u00b7 Back\u201d.",
      "Timed warm-up steps have a Timer: a full-screen countdown with the exercise name, what's next, both sides, and a pause you choose between.",
      "Program setup finds more of your own movements, like a sandbag lunge.",
    ],
  },
  {
    version: "0.624.0",
    summary: [
      "Program setup offers companion exercises of the right kind, never your main lifts, plus ones from the library you can add. Days are listed in weekday order.",
      "Warm-ups has its own place on the Workouts page: look through, edit and create them.",
      "Rest / skip is on the day you're logging.",
      "Rotation is with the programs; save, share, export and import are one button at the foot of the plan.",
      "A parent's shared plan is shared right away.",
    ],
  },
  {
    version: "0.623.0",
    summary: [
      "A lift's sets are grouped: Warm-up, Main sets, then 5 × 10 or 5 × 5.",
      "Past days show what you logged, even when your plan has changed since, and only say \u201clogging late\u201d when nothing was logged.",
    ],
  },
  {
    version: "0.622.0",
    summary: [
      "Warm-ups can be a routine: steps with reps, or timed holds with a Start button. Tap the warm-up on the day to follow it, or just check it off.",
      "Pick a ready-made warm-up or write your own in the plan editor, and switch it from the day.",
      "Choose the warm-up when starting a program.",
      "The workout timer can be dark, light or match the app (Profile → Workout timer).",
    ],
  },
  {
    version: "0.621.0",
    summary: [
      "5/3/1 programs start each main lift with three warm-up sets (W), before the working sets.",
      "Program setup names each companion lift by type (Push, Pull, Hinge, Core) and shows Time for timed movements like planks.",
      "Program setup asks for your max, filled in from your best, with the training max under it.",
      "The Workouts page shows today's muscle groups first.",
      "Rowing totals read in metres.",
    ],
  },
  {
    version: "0.620.0",
    summary: [
      "New programs: 5/3/1, Boring But Big, 5/3/1 for Beginners and Wave loading. Strength waves is now 5/3/1.",
      "5/3/1 top sets are + sets: do as many good reps as you can.",
      "Starting a program goes step by step: days (two on one day is fine), lifts, warm-up, cardio and conditioning, then training maxes.",
      "Companion lifts can be swapped, removed or added, each with its own sets.",
      "My plans: save your plan and open it again later. Starting a program saves the plan it replaces.",
      "At the end of a cycle, choose how much each lift goes up, repeat, or switch program.",
      "Rowing a program plans shows as Rowing with the program's name.",
    ],
  },
  {
    version: "0.619.0",
    summary: [
      "Deadlifts have their own group, Deadlift, on the plan, the charts and the body map.",
      "On a 5/3/1 day each set shows its percentage, and the plates button shows what to load.",
      "Timed movements like planks log by time in programs, with a timer on the movement.",
      "Add a conditioning workout to any day.",
      "Program setup fills in your top weights, and finds pull-ups and deadlifts.",
      "The lighter-day suggestion only comes up after a muscle group felt too hard twice in a row.",
      "The Workout days chart shows every day you've logged.",
      "The home card shows the program and the day's main lift.",
    ],
  },
  {
    version: "0.618.1",
    summary: [
      "How did it feel is now a slider: slide to Easy, Solid, Hard or Too hard and tap the check to save it. The small bandage is for when something hurt.",
      "Cardio is one card: Concept2 and add are on it, and rows from Concept2 can't be deleted.",
    ],
  },
  {
    version: "0.618.0",
    summary: [
      "Export your workout plan and your own workouts to a file, with everything you've logged if you like, and import a file to replace your plan or add to it.",
      "Share your plan with the household. A parent approves it, then anyone can start from it under Household plans.",
    ],
  },
  {
    version: "0.617.0",
    summary: [
      "New: a library of conditioning workouts, from quick daily ones to benchmarks and hero workouts. An admin adds them from Workouts.",
      "Plan Conditioning as \"Pick on the day\", then pick one, build one from the equipment you have, or write your own that day.",
      "Workouts can have a Scaled version. Younger people start on Scaled, and results show which one was done.",
      "Once you have a month of conditioning, you're offered a monthly benchmark to track your progress.",
    ],
  },
  {
    version: "0.616.1",
    summary: [
      "Starting the timer on a workout you already logged today asks first, since the new result replaces it.",
      "Add cardio opens in its own window.",
    ],
  },
  {
    version: "0.616.0",
    summary: [
      "New: a timer for conditioning workouts. Start it from the workout on the day page; it counts you in, beeps and fills in your result.",
      "AMRAPs count rounds with +1 round, EMOMs and Tabatas call each interval, and for-time workouts stop with Done.",
      "Each conditioning workout shows your last result and the household best, and asks how it felt.",
      "New workout type: EMOM.",
    ],
  },
  {
    version: "0.615.1",
    summary: [
      "Cardio shows as a card with Add cardio and Skip on it.",
      "Warm-up and cardio never make a day late. You can still log cardio on an earlier day by picking the date.",
    ],
  },
  {
    version: "0.615.0",
    summary: [
      "New in the plan: Cardio (any row, run, ruck or jump rope fills it, Concept2 included) and Warm-up (done with a tap).",
      "Set the order of your workout day once for every day, or differently for one day.",
      "Pick how a lift is done in your plan: 3 × 5, 5 × 5, 3 × 8–12 or a 5/3/1 wave.",
      "Say how cardio and games felt: Easy, Solid, Hard or Too hard.",
    ],
  },
  {
    version: "0.614.1",
    summary: ["Recent workouts show the distance, time and pace of rows and runs, not just \"Logged\"."],
  },
  {
    version: "0.614.0",
    summary: [
      "Connect Concept2 on your profile and your rows show up in the day's Cardio on their own.",
      "A Concept2 row replaces rowing you entered by hand that day, with Undo.",
    ],
  },
  {
    version: "0.613.0",
    summary: [
      "Tap ⓘ beside a movement to see how it's done, with a link to watch it.",
      "Admins can add the starting movement library and list the household's equipment and weights.",
    ],
  },
  {
    version: "0.612.0",
    summary: [
      "Workouts suggest things now: the next weight, a lighter day, a swap around something that hurt. Nothing changes unless you say so.",
      "A set much heavier than your recent best gets a quick check.",
      "Start a workout program from the home page.",
    ],
  },
  {
    version: "0.611.1",
    summary: ["Logging a workout from the home page opens the new day page."],
  },
  {
    version: "0.611.0",
    summary: [
      "New: workout programs. Pick one, choose your days and lifts, and it writes your plan.",
      "Logging sets shows the program's target for each set.",
      "Light and test days show as open circles on the charts.",
    ],
  },
  {
    version: "0.610.0",
    summary: [
      "Logging sets shows your best weight for 1, 3, 5 and 10 reps, and marks a new best.",
      "Say how a lift felt, or that something hurt.",
      "Charts can show one rep range at a time. Tap a point to see the weight and reps.",
      "New: weekly training, with weeks trained in a row.",
    ],
  },
  {
    version: "0.609.0",
    summary: [
      "Planks, wall sits and other holds log time instead of weight.",
      "Admin → Exercise: set how each movement is logged. Plans using it follow.",
    ],
  },
  {
    version: "0.608.0",
    summary: [
      "Log a workout for another day with the date picker.",
      "The phone logs every set too (app 0.414.0).",
    ],
  },
  {
    version: "0.607.1",
    summary: ["Fixes the 0.607.0 build."],
  },
  {
    version: "0.607.0",
    summary: [
      "Log workout opens today's workout by section: warm-up, cardio, each muscle group, conditioning.",
      "Tap a movement to log every set. Last time's sets show in grey; tick a set to save it.",
      "The week strip shows each day's workout. Tap a missed day to log it late.",
    ],
  },
  {
    version: "0.606.0",
    summary: ["Admin → Workouts can download everyone's workouts, plans and logged sets as a file."],
  },
  {
    version: "0.605.1",
    summary: ["The paper plates picture on the grocery list is no longer cut off at the bottom."],
  },
  {
    version: "0.605.0",
    summary: ["Change your own password from your profile page (and in the app's Settings)."],
  },
  {
    version: "0.604.0",
    summary: ["The phone app's menu hides Hockey until it's set up, and Money when there's nothing in it, like the web."],
  },
  {
    version: "0.603.0",
    summary: [
      "Characters grow from every day, not just perfect ones: finish most of your list and it still grows most of a step.",
      "Today's growth shows straight away, in a lighter color.",
      "The bar's colors show what you did to grow your character.",
      "This month and the family goal count the same days of work.",
      "Rarer eggs come from finishing your list over the last two weeks, not from a streak.",
      "Team practices and games you confirm add to Life.",
      "New: How scoring works, on the Characters page.",
    ],
  },
  {
    version: "0.602.2",
    summary: [
      "The shared tablet keeps its own Hockey layout instead of changing the signed-in person's phone.",
    ],
  },
  {
    version: "0.602.1",
    summary: [
      "Fixed a newly hatched companion showing as a full adult after 0.602.0.",
    ],
  },
  {
    version: "0.602.0",
    summary: [
      "Fixed characters not growing after switching them in the gallery. Growth that was missed is added back to your current character.",
    ],
  },
  {
    version: "0.601.0",
    summary: [
      "Hockey sections collapse and expand. They start collapsed and stay how you leave them.",
      "Arrange puts the Hockey sections in your own order. Each person has their own.",
    ],
  },
  {
    version: "0.600.0",
    summary: [
      "New Hockey page: stick & puck, drop-in, parent & child and youth open hockey for the next 7 days, with sign-up counts.",
      "Add a session to the calendar in one tap, already named, timed and located.",
    ],
  },
  {
    version: "0.599.2",
    summary: ["Curtain-Call Curly's juvenile has its raised fist back, and Inkbelle's hatchling its full glove."],
  },
  {
    version: "0.599.1",
    summary: ["Old-Reel Rufus's hands are no longer cut off."],
  },
  {
    version: "0.599.0",
    summary: [
      "Cleaned stray lines off several characters: Curtain-Call Curly, Inkbelle, Newsreel Nettie, Old-Reel Rufus, Turbo Tusk, Pluck and Chillwing.",
    ],
  },
  {
    version: "0.598.0",
    summary: [
      "16 more shopping icons: naan, couscous, sandwich cookies, buttermilk, sprinkles, candy, party and foam cups, pens, gift cards and more.",
      "Men's and women's deodorant each have their own icon.",
    ],
  },
  {
    version: "0.597.0",
    summary: [
      "Fixed repeating events that showed as duplicates across several days. Existing ones correct themselves.",
      "Editing or deleting one night of an overnight event from its after-midnight part now changes that night instead of adding a copy.",
      "Editing a whole repeating series from a later date no longer removes its earlier dates.",
    ],
  },
  {
    version: "0.596.1",
    summary: ["Emoji shopping icons (apples, bread, anything you type in) get the same dark-mode tile."],
  },
  {
    version: "0.596.0",
    summary: [
      "Shopping icons sit on a small light tile in dark mode, so they look clean on a dark page.",
      "Store icons no longer have a white card and border.",
      "Removed the feminine care icon.",
    ],
  },
  {
    version: "0.595.0",
    summary: [
      "49 new shopping icons: baking (pecans, cacao, vanilla, yeast…), fruit and herbs, more cuts of meat, muffins, bagels and more.",
      "Green, yellow and Cosmic Crisp apples, lemon and lime juice, and powdered sugar each get their own icon.",
    ],
  },
  {
    version: "0.594.1",
    summary: ["The workout body map in light mode is a softer grey."],
  },
  {
    version: "0.594.0",
    summary: [
      "Groceries is now called Shopping.",
      "Warning and error boxes are readable in dark mode.",
      "The workout body map is easier to see: a dark figure in light mode, a light one in dark mode.",
      "Fixed the paper plates icon in dark mode and the missing ground sausage icon.",
    ],
  },
  {
    version: "0.593.0",
    summary: [
      "Workout log buttons look and act like the app's: \"logged\" for a moment, then \"edit\".",
      "The workouts card on a person's page says \"Complete for today!\" when today's workout is done.",
    ],
  },
  {
    version: "0.592.0",
    summary: [
      "A shopping trip ends at the end of the day it started: unbought items go back on the list.",
      "Marine Corps Birthday (Nov 10) is on the holiday list. It isn't a no-school day unless you mark it.",
    ],
  },
  {
    version: "0.591.0",
    summary: [
      "New event type: Anniversary — all day, every year, like Birthday.",
      "Birthday and anniversary names are no longer suggested when naming an event.",
    ],
  },
  {
    version: "0.590.0",
    summary: [
      "Fixed all-day events (birthdays, trips, vacations) also showing on the day before.",
      "A repeating event no longer has a second end date: each one lasts its day, and Ends under Repeats decides when the series stops.",
      "A Feb 29 birthday shows on Feb 28 in other years.",
    ],
  },
  {
    version: "0.589.0",
    summary: [
      "Type your birthday on the profile page, or pick it.",
      "Date pickers: click the month or the year to jump straight to it.",
    ],
  },
  {
    version: "0.588.1",
    summary: ["An all-day event spanning several days shows once on the Android widget, not on every day."],
  },
  {
    version: "0.588.0",
    summary: ["Adds what the new Android home-screen widget needs (app 0.398.0)."],
  },
  {
    version: "0.587.0",
    summary: ["Logging an additional weights workout now has a reps box beside the weight."],
  },
  {
    version: "0.586.1",
    summary: [
      "Workout days that were only partly logged before 0.586 no longer show as complete.",
    ],
  },
  {
    version: "0.586.0",
    summary: [
      "A workout day is complete only once every planned movement is logged or skipped.",
      "Skip now skips just that movement, not the whole day.",
      "Logged reps stay filled in when you come back to a workout.",
      "Rep counts are labelled \u201creps\u201d everywhere.",
    ],
  },
  {
    version: "0.585.0",
    summary: [
      "A companion brought back from the gallery keeps the stage it reached \u2014 it no longer restarts as a hatchling.",
    ],
  },
  {
    version: "0.584.1",
    summary: ["A name's shared-chore list now opens in the middle of the screen."],
  },
  {
    version: "0.584.0",
    summary: [
      "\u201cAvailable for\u201d now applies to always-open chores too.",
      "Shared chores have a Turn reminder list in admin \u2014 people left off can still do the chore but are never told it\u2019s their turn.",
      "Click a name in Shared chores to see what it counts.",
    ],
  },
  {
    version: "0.583.0",
    summary: [
      "One family-goal vote per person each month \u2014 voting for another idea moves your vote.",
      "The home page stops asking you to vote once you have.",
      "Parents are asked to pick the goal instead.",
    ],
  },
  {
    version: "0.582.0",
    summary: [
      "Companions can be your profile picture \u2014 chosen in the app's gallery.",
    ],
  },
  {
    version: "0.581.0",
    summary: [
      "Add event has an Import .ics button. Pick a calendar file \u2014 an invite saved from an email \u2014 and the form fills in the name, date and times, location and the description as the note. Choose whose calendar it goes on, the type and any reminders, then save.",
      "Times come in on the household\u2019s clock, whatever zone the file was written in, including Outlook\u2019s.",
      "A file holding a whole schedule doesn\u2019t import; it says how many events it has and points to subscribing to the calendar instead. A cancellation says so.",
      "A repeat carries over when it is a plain daily, weekly, monthly or yearly one. Anything fancier is left off, and the form says so, rather than being guessed at.",
    ],
  },
  {
    version: "0.580.0",
    summary: [
      "Events and medical appointments take a short note \u2014 flight numbers, a confirmation code, what to bring. The box sits in the empty space beside the All day switch, so the add and edit windows are the same size and shape they were.",
      "The note shows on the event when you click it, under the location.",
      "On the phone, a parent can now file an event under anyone else in the house. The Calendar picker lists My calendar, Family calendar, and each person \u2014 the same choice the web\u2019s Whose dropdown has always offered, which is what a child\u2019s appointment or practice needed.",
    ],
  },
  {
    version: "0.579.0",
    summary: [
      "Every movement on the Log workout page now carries its own Rest / skip, Calculator and Log buttons, under a rule of its own. Two movements added to a plan in one go look exactly like two added separately \u2014 how they got there no longer changes how they are logged.",
      "Logging one movement no longer touches the others on the same card: the bench press saves while the incline press stays open, and only the button you pressed says \u201cLogging\u2026\u201d.",
      "The button names what it is logging \u2014 Log weight, Log time \u2014 and switches to Edit for a movement already recorded today.",
    ],
  },
  {
    version: "0.578.0",
    summary: [
      "One bar on the companion card instead of two. The row of squares now fills with growth and breaks where each stage ends, so the squares tie straight to raising the creature. The colors still show what earned it.",
      "Dropped the \u201cgrowing\u201d caption \u2014 a bar that is filling says that already.",
      "Deepening keeps its own short rail, since it is a separate job from the growth the row is about.",
    ],
  },
  {
    version: "0.577.0",
    summary: [
      "A companion deepened before it was grown no longer holds an egg it never earned. It keeps the glow, but has to be raised to adult before there is anything to hatch \u2014 so it reads hatchling, juvenile, adult, then the egg.",
      "The growth bar shows its stage segments again. They were hidden because a shiny companion was being treated as finished regardless of how little it had grown.",
      "Deepening now gets a visibly shorter bar in its own right, rather than reusing the full-width growth one.",
      "The caption just says \u201cA new egg is ready!\u201d \u2014 it was describing how the egg was earned rather than what to do next.",
    ],
  },
  {
    version: "0.576.0",
    summary: [
      "A companion in the gallery can be brought back and made your active one again. Whoever was with you goes back to the gallery keeping everything it grew, and the returning one picks up exactly where it left off \u2014 then deepens normally once fully grown.",
      "Growth now survives a spell on the shelf. It is banked when a companion retires and resumed when it returns, so swapping back and forth neither loses progress nor invents it.",
    ],
  },
  {
    version: "0.575.0",
    summary: [
      "Fixes a companion deepened before it was grown being redrawn as an adult. 0.574.0 treated \u201cshiny\u201d as implying adult, so a shiny hatchling got an adult sprite it had never grown into. The stage now always comes from the growth actually done.",
      "The skill-blend XP bar is back \u2014 it was deliberate. Growth sits below it as one segment per stage with a gap between, so the stages read without a label.",
    ],
  },
  {
    version: "0.574.0",
    summary: [
      "Companions now run on one thing: growth. Raise it to fully grown, and that is when an egg appears \u2014 never before, so \u201ca new egg is ready\u201d can no longer show up under a hatchling.",
      "One bar on the card, with a tick where each stage begins. It used to show the skill-blend XP bar, which was neither growth nor eggs, with a separate egg meter underneath.",
      "Deepening is a phase you work through rather than an instant flourish. Choose it on a grown companion, keep working, and the glow tells you it is finished \u2014 which is also when the next egg arrives.",
      "The three-hatches-a-month cap is gone. Growth paces hatching on its own, and the second limiter only produced states nobody could explain.",
      "A hatchling can no longer become shiny. Companions already shiny keep their glow.",
    ],
  },
  {
    version: "0.573.0",
    summary: [
      "Do some extra work: adding a lesson now returns to the subject list and confirms what went in, instead of staying put.",
      "It also no longer skips an assignment. The list drops the item you just added AND the picker was stepping its own index past the one that moved up, so every add advanced twice.",
      "School work pulled into today keeps the date it was first scheduled for, and says \u201cahead of Oct 20\u201d (or \u201cmoved from\u201d) alongside its due date.",
      "Work you are behind on is tinted red on the card itself, not only grouped under an Overdue heading that scrolls away.",
    ],
  },
  {
    version: "0.572.0",
    summary: [
      "Fixes the 0.571.0 build failure: a field was read off a query that had not selected it.",
    ],
  },
  {
    version: "0.571.0",
    summary: [
      "Schoolwork completed on a person's card now marks its curriculum plan unit done. Only the admin school-work screen did that, so work finished on the card or the phone stayed \u201coverdue\u201d in the plan review forever.",
      "Migration 118 repairs the units already in that state, from the task rows that recorded the completion. It only ever sets done, never clears it.",
      "Fixed ten places in the school and exercise admin screens printing a raw escape (\u201cBoth semesters \\u00b7 180 items\u201d) instead of the character.",
    ],
  },
  {
    version: "0.570.0",
    summary: [
      "The movement history labels now start in one column and the values end in another, instead of each pair drifting to wherever its own value ended.",
      "\u201cMost recent\u201d is now \u201cLatest\u201d, matching the phone \u2014 which had been shortened to \u201cRecent\u201d to fit, so the two said different things for the same line.",
    ],
  },
  {
    version: "0.569.0",
    summary: [
      "The movement history moved to the right of the entry fields, on the same row, instead of sitting underneath them.",
      "Three fixed lines now, each answering a different question: Best weight is the heaviest ever lifted (weight only), Best reps is the MOST reps ever done with the weight they were done at \u2014 usually a lighter bar \u2014 and Most recent is the last session even when it is below both.",
      "A line with nothing behind it shows a dash rather than disappearing, so the block keeps its shape as you log.",
    ],
  },
  {
    version: "0.568.0",
    summary: [
      "Recent workouts now reads the same on both: the weekday above a 10/5 date, both hard left. The web said \u201cOct 7\u201d where the phone said 10/7 for the same workout.",
      "Under each movement on the log card: Best, Best reps and Last. Computed on the server and shared with the phone, so the two can't disagree about your record.",
      "The REPS tile no longer says \u201cnone logged yet\u201d while LAST, two tiles over, shows the same lift at \u00d72. It means reps AT the record, and the record predates reps being stored \u2014 it now falls back to the best rep count logged at any weight.",
    ],
  },
  {
    version: "0.567.0",
    summary: [
      "The weight and reps you just logged now stay in the boxes. They were being cleared on save, so a successful log looked like a failed one until you refreshed.",
      "Swap moved next to the movement name and picked up a swap icon, instead of sitting across the card.",
      "Reps moved to sit directly after the weight box rather than hard right. Both changes apply on the home page and the Workouts page \u2014 they share one row component.",
    ],
  },
  {
    version: "0.566.0",
    summary: [
      "Reps now save when you log a workout on the web. The box was being filled in and thrown away on the server, which is why the charts showed \u00d71, Recent workouts showed only a weight, and reopening the day left Reps empty.",
      "\u201cEdit weight\u201d now actually edits. It was creating a second session for the same day instead of updating the first.",
      "A swapped movement now keeps the slot it was swapped into, instead of losing it on save.",
      "All three came from the web having its own copy of the logging code, which had drifted from the one the phone uses. It now calls the same function, so there is only one.",
      "Reps logged on the web before this were never stored and can't be recovered \u2014 reopen the day and enter them, which will now update the entry in place.",
    ],
  },
  {
    version: "0.565.0",
    summary: [
      "The family goal no longer disappears when the month turns. A goal that was picked but never checked off carries forward and shows until a parent marks it done \u2014 September's is back, with its votes.",
      "The goal now shows on the home page for everyone, with this month's progress and, for a parent, a \u201cWe did it\u201d button once every kid has finished their month.",
      "A carried goal is judged on ITS month, not the current one. September's goal unlocks on September's clean days; October starting over doesn't move the finish line.",
      "Checking off a goal is now enforced on the server. Previously the button was hidden when the gate wasn't met, but the API would still grant it.",
    ],
  },
  {
    version: "0.564.0",
    summary: [
      "The same overdue fix now applies to workouts logged from the phone. The app posts to /api/v1/workouts/log, a different path from the web's, which had no completedOn \u2014 so a catch-up logged on a phone still landed on the due day.",
      "Needs app 0.374.0 to take effect. An older phone omits the field and behaves exactly as before.",
    ],
  },
  {
    version: "0.563.0",
    summary: [
      "An overdue workout now counts for the day it was due but shows as done on the day you actually did it \u2014 in the workout-days grid, the progress charts and Recent workouts.",
      "Before this, logging Monday's workout on Tuesday put Tuesday's weights on Monday's square and dated it 10/5. Adherence still reads the due day, so a missed Monday stays missed.",
    ],
  },
  {
    version: "0.562.0",
    summary: [
      "Log workout on the Workouts page now fills in today's weights and reps, the same as it does from the home page. That copy of the plan was never being handed the logged sets at all.",
      "Fixes \u201cLoading logged weights\\u2026\u201d showing the escape as raw text.",
    ],
  },
  {
    version: "0.561.0",
    summary: [
      "A logged movement keeps its normal row with the weight and reps filled in and the button reading \u201cEdit weight\u201d, instead of collapsing to a tick that hid the numbers.",
      "Compare orders each person's bars by date, so they read as that person's progression rather than a tidy staircase.",
    ],
  },
  {
    version: "0.560.0",
    summary: [
      "Today's logged weights and reps now fill in on the plan, and the button reads Edit. They were being fetched for every day EXCEPT today, which is the day you are most likely to be correcting.",
      "Compare stops at the heaviest lift \u2014 no solid or dotted line drawn above it.",
      "A day with three muscle groups splits into wedges, four into quadrants, five or more into bands.",
    ],
  },
  {
    version: "0.559.0",
    summary: [
      "Workout days reaches the current week. It was ending several days short, so this week never appeared.",
      "Reopening a logged day fills in the weight and the reps you recorded, and the button says Edit rather than offering to log it again.",
      "A day with three or more muscle groups splits into that many colors instead of showing only the first two.",
      "Compare no longer draws a second line above the top one when nothing rises past it.",
    ],
  },
  {
    version: "0.558.0",
    summary: [
      "Fixes two workouts with the same name on one day being ticked off together \u2014 logging one Back workout marked both, and the second could only be recorded through \u201clog a different workout\u201d.",
      "A logged row now names the movements you did rather than repeating the muscle group, so a Back card reads \u201cbent over row\u201d instead of \u201cBack, Back\u201d.",
      "Workouts logged today appear in Recent workouts. They were being excluded outright, which is why your phone showed them and the web did not.",
      "Opening Recent workouts starts at the top instead of wherever the previous screen was scrolled to.",
      "On Compare, \u00d71 is no longer written on every bar (a bar exists because a set was done), the rep count is lighter and tucked against the bar, and the top gridline is solid and labelled when it lands on a round load.",
    ],
  },
  {
    version: "0.556.0",
    summary: [
      "The dotted gridlines on every chart are dark enough to see now, and Compare draws them too, so a bar never tops out over blank space.",
      "A set with no rep count shows as \u00d71 rather than \u00d70 \u2014 the set happened, so zero was never the right word for it.",
      "The reset button on the body map is a reset icon instead of a calendar.",
    ],
  },
  {
    version: "0.555.0",
    summary: [
      "Compare reads in real gym numbers now \u2014 45, 95, 135, 185 down the side instead of quarters of the maximum \u2014 with wider bars, centred in the card.",
      "A muscle group with several movements has one \u201cAdditional charts\u201d at the foot of the group, holding one plot with a line per movement, instead of a link and a chart under every exercise.",
    ],
  },
  {
    version: "0.554.0",
    summary: [
      "Compare now draws a bar for every weight a person has lifted, not one bar each \u2014 so working up through 155, 175 and 185 shows as three bars climbing, with the reps written above each and the weights down the left.",
      "Bars are a fixed width and never stretch, the toggle is gone, and names sit centred under each person rather than being clipped.",
    ],
  },
  {
    version: "0.553.0",
    summary: [
      "Compare is a bar per person now instead of a scatter of sessions, with the reps written above each bar and a toggle between heaviest weight and most reps.",
      "The dots on a movement's chart take its muscle group's color, so the chart matches the body you tapped.",
      "\u201cBest weight at each rep count\u201d is now \u201cBest reps per weight\u201d.",
    ],
  },
  {
    version: "0.552.0",
    summary: [
      "Both bodies stay on screen now. A lift that only works the back leaves the front grey instead of taking the figure away.",
      "\u201cShow details\u201d is now \u201cAdditional charts\u201d, sits under each movement's numbers, and holds that movement's chart and nothing else.",
      "\u201cWhich lifts are moving\u201d is now \u201cLift progress\u201d. It and Workout days are always visible at the bottom, and both cover every movement rather than only the muscle you have selected.",
    ],
  },
  {
    version: "0.551.0",
    summary: ["Sends the phone what it needs to draw the body map: which region selects each movement, and which muscles it works."],
  },
  {
    version: "0.550.1",
    summary: [
      "Tapping a muscle now works on any day, not just the one you are training. The page was only being sent today's movements, so every other region had nothing behind it.",
      "Workout days now covers your whole plan rather than only today's muscle group.",
    ],
  },
  {
    version: "0.550.0",
    summary: [
      "Fixes the body map rendering as two black silhouettes \u2014 it was asking for colors by the wrong names, and nothing was being painted.",
      "The body now opens on everything today asks for, so a day that trains Core and Legs lights both. Tap a muscle to narrow to it, and the calendar button comes back to today.",
      "Each muscle group has its own fixed color now, the same one on the body, in the heading above its charts, and in the Workout days legend.",
    ],
  },
  {
    version: "0.549.0",
    summary: [
      "Progress now opens on a body. Tap a muscle to see just that group's lifts instead of every movement at once, and the figure shades what the lift works \u2014 strongly for the muscle it trains, faintly for the ones it also uses.",
      "Hip hinges are reached from the lower back and glutes rather than the thigh, so a deadlift is one tap from where you feel it.",
    ],
  },
  {
    version: "0.548.1",
    summary: ["Fixes the 0.548.0 build."],
  },
  {
    version: "0.548.0",
    summary: [
      "A movement can now sit in no muscle group at all. Pick \u201cNo group\u201d on it and it charts as its own progress block, named after itself \u2014 for lifts like the deadlift that are neither a back lift nor a leg lift.",
      "Ungrouped movements get their own color and their own name on the Workout days grid instead of sharing an \u201cOther\u201d.",
    ],
  },
  {
    version: "0.547.0",
    summary: [
      "Progress now reads your logged history rather than only your plan, so a rotation or no plan at all still shows what you have lifted. A weekly plan still leads with its own movements.",
      "The server works out which weekdays the attendance grid should draw \u2014 your plan's days, a rotation's working days, or the days you actually trained \u2014 so both clients agree.",
    ],
  },
  {
    version: "0.546.1",
    summary: [
      "A movement in a weights plan can now be logged as time or reps, not only as a weight \u2014 so a plank asks for a hold and sit-ups ask for a count instead of pounds.",
      "A held movement is logged as minutes and seconds rather than one \u201ctime\u201d box. A single box could not say whether 2 meant minutes or seconds, and the phone read it the other way round \u2014 the same plank logged on each differed sixtyfold.",
      "Added a movement involvement table: what each lift works beyond the group it is filed under, for shading the body map. The group you filed a movement under is still what decides its charts.",
    ],
  },
  {
    version: "0.545.0",
    summary: [
      "Progress is split into one block per muscle group, each with its own numbers and its own plot, so a Core + Legs day reads as two sections instead of hiding movements behind a picker.",
      "Six equal tiles per movement \u2014 record, reps at that record, 30-day change, time since best, sessions (with the date they start from) and your last session. Dates read \u201c29 Sep\u201d.",
      "\u201cDid you show up\u201d is now \u201cWorkout days\u201d: squares colored by muscle group, a row only for weekdays your plan uses, Sunday first, month labels across the top and bigger squares.",
      "The rep-count card now says why it is empty instead of disappearing \u2014 it fills in as reps get logged.",
    ],
  },
  {
    version: "0.544.0",
    summary: [
      "The attendance grid colors each day by the movement logged, so every workout reads on one grid, with a key naming each color. A day with two movements is split between them.",
    ],
  },
  {
    version: "0.543.0",
    summary: [
      "The lift section leads with the numbers \u2014 record, 30-day change, time since your best and session count, each in its own tile. No chart until you ask for one.",
      "The session plot moved under Show details, as the last card.",
      "Points on every weight chart are smaller.",
      "\u201cWhich lifts are moving\u201d uses a fixed scale, so one movement no longer fills the whole bar.",
      "The attendance grid has weekday and month labels, a legend and larger squares, and says what a filled square means.",
    ],
  },
  {
    version: "0.542.0",
    summary: [
      "The lift numbers and the Show details views now appear on each person's workout card on the exercise page, where the graph already was. In 0.541 they were only inside the personal menu, which is why they could not be found.",
      "Weight charts draw one point per session instead of a connecting line \u2014 a line claimed a lift on the days between sessions, which were days nobody trained.",
      "The Compare chart uses points too. It keeps its line-per-person shape; the lift detail cards do not apply there.",
    ],
  },
  {
    version: "0.541.0",
    summary: [
      "The logging page now uses the same three labelled buttons as the phone \u2014 Rest / skip, Calculator and Log weight \u2014 in the same square tiles.",
      "Swap sits in a fixed spot to the right of every movement, so it is in the same place whatever the movement is called.",
      "The weight box is smaller and the same size everywhere, its hint reads \u201cweight\u201d, and reps sit at the right edge.",
      "Behind the lift numbers there is a Show details link with three new views: best weight at each rep count, which lifts have moved in 90 days, and a 16-week grid of the days you logged a session.",
      "The swap list is in plain alphabetical order by muscle group, with each group named in bold.",
      "A muscle group is counted once in the day's workout summary, so two Core workouts no longer read \u201cCore \u00b7 Core \u00b7 Legs\u201d.",
      "Fixed a rep-count chip that printed a raw character code instead of a separator.",
    ],
  },
  {
    version: "0.540.1",
    summary: [
      "Each movement is named once now, right above its own entry fields, instead of twice \u2014 once under the muscle group and again over the fields.",
      "A muscle group is named once per card. Two chest workouts on the same day no longer read \u201cChest / Chest\u201d.",
      "One rule between movements instead of two stacked together.",
      "The workouts row on a person's board lists a muscle group once. Two Core workouts read \u201cCore \u00b7 Core \u00b7 Legs\u201d; it now reads \u201cCore \u00b7 Legs\u201d.",
    ],
  },
  {
    version: "0.539.0",
    summary: [
      "Swapping a movement now works on the web, not just the phone. Each movement in the day's plan has a Swap button; the weight you log goes under what you actually lifted, and the plan keeps the movement it always had.",
      "The swap list is grouped by muscle group with a heading for each, instead of one long alphabetical run \u2014 your movement's own group first, then the rest.",
      "Logging part of a plan no longer clears the rest of it. A log now replaces only the movements it covers, so splitting a plan across cards is safe.",
    ],
  },
  {
    version: "0.538.1",
    summary: [
      "Two workouts for the same muscle group now share one card \u2014 \u201cChest\u201d once at the top, then each workout with its own fields and buttons underneath. Different muscle groups still get their own card.",
      "A movement swapped for the day (front squat instead of back squat on the phone) now shows in the planned slot it replaced, with what you lifted, instead of leaving that row blank.",
      "The lift section now leads with what you are lifting now: each movement's record, how much it moved in the last 30 days, how long since that best, and your last five sessions \u2014 with the best weight at each rep count underneath. Every number is a real logged set.",
      "The lift chart now shows the same movements the phone does (the ones your plan tracks), so the two no longer disagree.",
      "\u201cLog a different workout\u201d is now \u201cLog an additional workout\u201d, matching the phone.",
    ],
  },
  {
    version: "0.537.1",
    summary: [
      "Fixes the \u201c\\u00d7\u201d showing as raw text next to the reps box, and the same thing in the \u201cLoading logged weights\u201d line.",
      "\u201cLog a different workout\u201d is now \u201cLog something else you did\u201d \u2014 it adds an extra workout to the day alongside your planned one; it never replaces it.",
    ],
  },
  {
    version: "0.537.0",
    summary: [
      "Logging a lift now takes an optional rep count next to the weight. The record is still the weight \u2014 reps ride along so that 185 \u00d7 5 and 185 \u00d7 12 stop looking identical, which is where most of the progress between weight jumps was hiding.",
      "Under the lift chart you now get the record for each movement (heaviest set and the reps it was done for) and the best weight you have actually lifted at each rep count. Real logged sets only, no estimates.",
    ],
  },
  {
    version: "0.536.0",
    summary: [
      "Each missed workout under Overdue now has a \u201cSkip this day\u201d button, so a day you are not going back to can be cleared from where it is shown. Previously the only way was to switch the date picker to that day.",
    ],
  },
  {
    version: "0.535.0",
    summary: [
      "The display name on a profile is now set by a parent only. Everyone can still change their own picture, color and birthday; the name field shows as read-only with a note to ask a parent, and the server ignores a name sent by anyone who isn't an admin.",
    ],
  },
  {
    version: "0.534.0",
    summary: [
      "Making a companion shiny (\u201cdeepen\u201d) still costs the egg but no longer uses up one of your three hatches for the month \u2014 so you can take it without giving up a new creature. It is also offered once this month's three are gone, which is when it is worth taking.",
      "A shiny companion now looks it: gold glow behind the creature, a gilded sprite and its name in gold, and it stays shiny in the gallery forever \u2014 gold frame, lit cell and a star \u2014 instead of being a star you had to go looking for.",
      "Deepening a companion that is already shiny is no longer possible; it used to consume the egg and change nothing.",
    ],
  },
  {
    version: "0.533.0",
    summary: [
      "The egg meter no longer rounds up to 100% before the egg is actually ready \u2014 it now holds at 99% until there is something to hatch, so \u201c100%\u201d always means the Hatch button is there.",
    ],
  },
  {
    version: "0.532.0",
    summary: [
      "A dashboard asked for a particular day now works out that day's reading-goal progress and, for admins, that day's ready Bible rewards \u2014 previously both were calculated for the server's today, so a page the phone cached for tomorrow carried today's numbers under tomorrow's date. Today's page is unchanged.",
    ],
  },
  {
    version: "0.531.0",
    summary: [
      "The phone can now hold a complete page for tomorrow: a dashboard requested for a specific day builds that day's schedule, chore badges and reading progress instead of only filling them in for today. Nothing changes on today's page.",
    ],
  },
  {
    version: "0.530.0",
    summary: [
      "Fixed 13 grocery icons that were showing the icon sheet's white card and its caption underneath the picture \u2014 sunscreen, sponges, plastic cutlery, paper plates, pain reliever, lotion, hand soap, light bulbs, batteries, allergy medicine, air freshener, first aid and dryer sheets are now just the object, like the rest of the set.",
    ],
  },
  {
    version: "0.529.0",
    summary: [
      "Grocery lines can carry a quantity. On the list, the number button beside an item sets a count from 1 to 99; the line then reads \u201cDistilled water \u00d7 10\u201d on the board, in the cart and on the phone. Leave it blank and the item looks exactly as it did before.",
    ],
  },
  {
    version: "0.528.0",
    summary: [
      "Adding an item now offers every item Kairos has a custom icon for \u2014 244 of them \u2014 not just the ones your household has bought before, so you can pick \u201cRotisserie chicken\u201d or \u201cBrussels sprouts\u201d instead of typing it (and it lands on the right icon). Anything already in your catalog wins, so nothing doubles up and there is nothing new for Re-sync catalog to merge.",
      "Better icon guesses for a few plain words: milk, soda, soup, spices, mayonnaise, frozen vegetables and stir-fry now get their colorful icon instead of an emoji or a box. Run Re-sync catalog once to update items already on your list.",
      "Admin: the \u201cRe-sync catalog\u201d button is now white, so it reads as a button against the grey page.",
    ],
  },
  {
    version: "0.527.0",
    summary: [
      "Added 30 more grocery icons: chocolate chips, coffee filters, k-cups, plums, pomegranate, cannoli, doritos, sunflower seeds, almonds/cashews/walnuts/pistachios, beef & turkey jerky, protein bar, granola, cornmeal, heavy cream, whipped cream (can & tub), sliced cheese, black olives, distilled water, motor/avocado oil, car oil & air filters, birthday candles, iceberg lettuce, and backpacking food. Chocolate chips and coffee filters now get their own icon instead of a chip bag / coffee bag.",
    ],
  },
  {
    version: "0.526.0",
    summary: [
      "Calendar: flipping the All-day switch now adjusts the dates/times sensibly — an all-day event turned timed gets a real time span instead of an invalid zero-length one, and a midnight-boundary timed event turned all-day no longer gains a day.",
    ],
  },
  {
    version: "0.525.0",
    summary: [
      "Web calendar: all-day events now have Starts and Ends date fields, so you can create and edit a multi-day all-day event (e.g. a vacation Sep 29 → Oct 2) on the web, matching the app. Dates are inclusive — a one-day event shows the same start and end.",
    ],
  },
  {
    version: "0.524.0",
    summary: [
      "All-day events: a one-day all-day event now shows the same start and end date (not the next day), and multi-day all-day events (e.g. a vacation) now save their full span instead of collapsing to one day. Changing an event’s end date no longer drags the start date with it.",
    ],
  },
  {
    version: "0.523.0",
    summary: [
      "Calendar editing now uses the event’s real start and end (day + time), so an overnight event like 10 PM → 1 AM opens as the whole event instead of a single day’s slice. Save is disabled while the end is before the start.",
    ],
  },
  {
    version: "0.522.0",
    summary: [
      "Calendar: an event ending at midnight now edits correctly as 12:00 AM the next day instead of showing 11:59 PM, and saving a title-only change no longer alters the end time. Editing an overnight/multi-day event keeps its real end date. The offending time turns red when the end is before the start.",
    ],
  },
  {
    version: "0.521.0",
    summary: [
      "Fixed store icons showing as raw text (like “kairos:warehouse-club”) instead of the picture on the shopping board, the store cart view, and the add-to-store picker.",
    ],
  },
  {
    version: "0.520.0",
    summary: [
      "Updated the bottled-water icon to a clean transparent version (no box around it).",
    ],
  },
  {
    version: "0.519.0",
    summary: [
      "Removed the white box/border around the bottled-water icon so it is transparent like every other icon.",
    ],
  },
  {
    version: "0.518.0",
    summary: [
      "Added 12 juice & drink icons: orange, apple, grape, and cranberry juice, lemonade, sweet tea, iced tea, kombucha, hot chocolate, chocolate milk, apple cider, and coconut water. Orange juice now shows a real orange-juice bottle.",
    ],
  },
  {
    version: "0.517.0",
    summary: [
      "Fixed store icons showing as a broken image — the icon value was being cut to 8 characters, which mangled the new icon names. Re-pick the icon for any affected store. The store icon picker now shows the icons much larger so they are easy to tell apart.",
    ],
  },
  {
    version: "0.516.0",
    summary: [
      "Retired the old black monochrome icons: juice, oil, soda, sauce, and other generic items now show a colorful emoji (orange juice is a juice box now). Run Re-sync catalog once to update items still showing the old icon.",
    ],
  },
  {
    version: "0.515.0",
    summary: [
      "Fixed the 12 store icons (they had the name baked into the picture) and added 29 new icons: drinks (milk carton, coffee, wine, beer, and spirits) and seafood (salmon, tuna, tilapia, shrimp, crab legs, lobster tail, scallops, and more). All searchable and auto-guessed.",
    ],
  },
  {
    version: "0.514.0",
    summary: [
      "Fixed six prepared-meal icons (fajitas, stir-fry, mac and cheese, frozen pizza, tacos, soup) that had a stray word baked into the bottom of the picture.",
    ],
  },
  {
    version: "0.513.0",
    summary: [
      "Store icons: pick from a set of colorful store icons (warehouse club, big-box, supermarket, pharmacy, farmers market, delivery, and more) in the store admin, and stores now show that icon everywhere instead of an emoji-only field. Assign e.g. Costco \u2192 warehouse club, Walmart \u2192 big-box.",
    ],
  },
  {
    version: "0.512.0",
    summary: [
      "Re-sync catalog now upgrades hand-picked items to the new colorful icons when one exists (e.g. feta, ravioli), instead of skipping every manually-set icon. Icons you deliberately set to a colorful icon are still left alone.",
    ],
  },
  {
    version: "0.511.0",
    summary: [
      "Added 173 colorful custom grocery icons (olive oil, ravioli, ziti, brisket, ribeye, cold cuts, italian bread, potato/onion varieties, cheeses, canned goods, prepared meals, household \u0026 personal care, and more). The list now auto-picks the specific icon for these items, and they\u2019re all in the icon search picker. 12 store icons are bundled for a stores update next.",
    ],
  },
  {
    version: "0.510.0",
    summary: [
      "Grocery icon picker is now a searchable pool of ~125 icons \u2014 type \u201cfeta\u201d, \u201cvitamin\u201d, \u201cjuice\u201d etc. to find one (the box searches now; you can still paste an emoji). Auto-guess also recognizes more items: feta and other cheeses, magnesium and other supplements, and sports drinks.",
    ],
  },
  {
    version: "0.509.0",
    summary: [
      "Workout plan editor now shows a Weekly / Rotation switch at the top so it\u2019s clear both can run at once \u2014 \u201cAdd a rotation\u201d when there isn\u2019t one, and \u201cStop rotation\u201d to turn it off (kept for later). No more \u201cuse a rotation instead\u201d wording that implied one-or-the-other.",
    ],
  },
  {
    version: "0.508.0",
    summary: [
      "A weekly plan and a rotation can now run at the same time \u2014 e.g. weights on the weekly plan and HIIT on the rotation, both on the same day. A rotation no longer replaces the weekly plan. Each can be paused independently (pause the weekly plan, or stop the rotation) and turned back on without losing it.",
    ],
  },
  {
    version: "0.507.0",
    summary: [
      "The Android weekly-plan editor can now set its start date too (matching the web), via a new plan-start endpoint.",
    ],
  },
  {
    version: "0.506.0",
    summary: [
      "Weekly workout plans can be given a future start date (on the web plan editor): pick a day and the plan won't prompt or count as overdue until then. Default is unchanged \u2014 active now. Handy for scheduling a revised plan to kick in next week.",
    ],
  },
  {
    version: "0.505.0",
    summary: [
      "You can now switch between a weekly plan and a rotation without losing either \u2014 stopping a rotation keeps it (and its cycle) saved, and switching back restores it, and your weekly plan is preserved the whole time. Added a \u201cUse a rotation instead\u201d switch on the web weekly-plan editor (it already had \u201cBack to weekly plan\u201d).",
    ],
  },
  {
    version: "0.504.0",
    summary: [
      "Fixes a false \"overdue workouts\" backlog after building or changing a weekly workout plan. Past days were being judged against the current plan's exercises, so a plan you set up recently made earlier days (already worked out under the old plan) look overdue. A day now only counts a workout that existed on that day. Clears itself on load \u2014 no history is affected.",
    ],
  },
  {
    version: "0.503.0",
    summary: [
      "The Android rotation editor can now set the cycle start date (defaulting to today), matching the web. Setting it to today is the clean way to start an edited plan fresh and clear any leftover overdue prompts.",
    ],
  },
  {
    version: "0.502.0",
    summary: [
      "Fixes a false \"overdue last week\" workout backlog after editing a rotation plan. Changing your rotation (adding, removing, reordering, or re-resting a slot) now starts the edited plan from today instead of re-scoring already-passed days under the new shape. To clear an existing false backlog, re-save the plan or set its start date to today.",
    ],
  },
  {
    version: "0.501.0",
    summary: [
      "Better grocery icons for the items emoji handled poorly: soda and juice are now bottles (not a fountain cup and a juice box), plus real product icons for yogurt, flour, sugar, spices, oil, sauces/condiments, cleaning spray, soap/shampoo, tissues, diapers, and pet food. These use bundled Material Design Icons (offline, no external service). Requires the Android app updated to 0.315+ to show them.",
    ],
  },
  {
    version: "0.500.0",
    summary: [
      "Smarter grocery icon matching: a multi-word item now takes the icon of its main word, so \"cherry tomatoes\" is a tomato (not a cherry) and \"apple juice\" is juice. Items the matcher isn't sure about are flagged \"needs review\" in the grocery admin so you can confirm or fix them; anything you set or confirm is kept and never re-guessed. Removed the separate lock control (setting an icon now locks it on its own) and fixed custom icons being cut off when chosen from the picker.",
    ],
  },
  {
    version: "0.499.0",
    summary: [
      "Home School and Chores cards now say \"Nothing due today\" when nothing is overdue or due today, instead of headlining the get-ahead backlog as a count (e.g. \"180 to get ahead\"), which was unclear and misleadingly large. Work-ahead items still show in the card's Get ahead section.",
    ],
  },
  {
    version: "0.498.0",
    summary: [
      "Grocery admin: pick an item\u2019s icon from a palette of the ones the app knows (custom images included, shown as images now instead of their \u201cic:\u2026\u201d code), and lock an icon so a catalog re-sync leaves it alone. Choosing an icon locks it automatically; the lock toggle on each row releases it back to re-sync.",
    ],
  },
  {
    version: "0.497.0",
    summary: [
      "Extends offline-create idempotency to calendar events and recurring tasks, the two creates that were still outside it. A calendar event created offline now carries a client id, is de-duplicated on a retried/lost-response create, and returns its id so the app reconciles it like every other item. A recurring task retried after a lost response no longer creates a second series. Also returns the existing row instead of erroring on a rare concurrent duplicate grocery add.",
    ],
  },
  {
    version: "0.496.0",
    summary: [
      "Server-side idempotency for offline creates. A create the app retries after its response was lost (the row was saved but the id never made it back to the device) is now recognized by the client id it carries and returns the existing item instead of making a duplicate. Covers books, groceries, money entries, tasks, and school work. No visible change; it closes the last duplicate-on-reconnect edge in the Android offline sync.",
    ],
  },
  {
    version: "0.495.0",
    summary: [
      "Create endpoints (add book, grocery, money entry, task, school work) now return the new item\u2019s id. No visible change on the web; it lets the Android app reconcile an item created offline to its real server id, so a follow-up action can\u2019t reference an id the server never had.",
    ],
  },
  {
    version: "0.494.0",
    summary: [
      "Calendar subscriptions: a \u201cForce this length on every event\u201d toggle in edit mode. Turn it on and set the length (e.g. 75) and every event from that feed uses it, overriding whatever end time the feed publishes \u2014 for league feeds that send a wrong or short game length. Saving re-syncs the feed so games update immediately.",
    ],
  },
  {
    version: "0.493.0",
    summary: [
      "Two fixes. (1) School dots now match everywhere: the card, progress page and admin overlay use the subject's color instead of a leftover per-class color, so a subject looks the same in the editor and on the cards. (2) Calendar subscriptions: in edit mode you can set a \u201cdefault event length\u201d per feed \u2014 feed events that publish only a start time (like 75-minute hockey games) get that length instead of the old fixed 60 minutes. Saving re-syncs the feed so existing games update right away.",
    ],
  },
  {
    version: "0.492.0",
    summary: [
      "Subject colors editor reworked to the model you wanted: the SUBJECT is the color group, and CLASS NAMES hang under it. Geometry + Pre-Algebra sit under Math and share its color. Press Edit, then drag a class onto another subject, \u2191 to give a class its own color, rename / add / recolor subjects; classes with no subject sit in an \u201cUnassigned\u201d bucket. Moving a class name moves it for every student who has it. Colors now live on the subject (the base-subject layer is retired) \u2014 a subject's color may look different than before since grouping changed; re-pick any you want in the editor.",
    ],
  },
  {
    version: "0.491.0",
    summary: [
      "The Subject colors editor is now organised by base subject. Base subjects are real, editable groups with a color, and each subject hangs under one (Science \u2192 Biology, Geology, Science; Math \u2192 Geometry, Pre-Algebra). It's read-only until you press Edit; then you can drag a subject onto another group, promote it to its own color, and rename / add / recolor groups \u2014 everything alphabetical. Colors flow to the school card, app home card, progress page and admin overlay. The migration builds the groups from your existing mapping.",
    ],
  },
  {
    version: "0.490.0",
    summary: [
      "Five more subject colors to choose from: light green, bright yellow, dark yellow, dark orange and brown. The warm ones sit near the holiday-marker amber, so they're kept distinct from it and placed last \u2014 auto-assignment still reaches the clearly-different cool colors first, and these are mainly there to pick in the Subject colors panel. (Bright yellow is faint on white, so use it sparingly.)",
    ],
  },
  {
    version: "0.488.0",
    summary: [
      "More variety in the subject-color palette \u2014 spread across more distinct hues instead of clustering in near-identical blues, greens and purples (and the pink that was quietly collapsing into cyan is gone). Still steers clear of red and the holiday/vacation ambers.",
    ],
  },
  {
    version: "0.487.0",
    summary: [
      "Admin can now edit subject colors. A \u201cSubject colors\u201d panel on the school structure page sets each subject's base subject (share one color with everything under it \u2014 Geometry + Pre-Algebra = Math) and, optionally, an exact color that breaks a subject out of its group. So Grammar / Writing / Handwriting can each get their own color while staying under Writing. Changes apply everywhere colors show.",
    ],
  },
  {
    version: "0.486.0",
    summary: [
      "School colors are now grouped by BASE SUBJECT. Different class names under the same base share a color \u2014 Geometry and Pre-Algebra are both Math, Geology/Biology/Science are all Science, etc. \u2014 and the same color is used everywhere it appears: the school card dots, the app home school card, the School progress page, and the admin year-calendar overlay. A subject with no base keeps its own color. Ships the base-subject mapping (Math, Science, Foreign Language, History, Writing); a way to edit it in the admin is coming next.",
    ],
  },
  {
    version: "0.484.0",
    summary: [
      "School subjects now have a consistent color. Each subject gets a fixed color from its place in the shared subject order, so the same subject is the same color for every student (a student missing a subject no longer shifts the others), and a subject added later just takes the next color. The School card dots and the admin year-calendar overlay both use it, so they finally match instead of the card showing grey.",
    ],
  },
  {
    version: "0.483.0",
    summary: [
      "Companions: the monthly egg limit is now 3 (was 2). When an egg is full but you've used up the month's hatches, the character now says the next egg can be hatched next month, instead of a full bar with no hatch button.",
    ],
  },
  {
    version: "0.481.0",
    summary: [
      "Reading goals now show on the home page. A \u201cBook reading\u201d section under Bible reading \u2014 on both the person page and the app home \u2014 lists each book with an active goal and a progress bar toward that goal's page, measured across the goal's segment (the previous goal's target up to this one's, or your position when the first goal was set). Once a goal's date passes without you reaching it, the bar and percentage go red. Adds the migration and moves reading off the character screen.",
    ],
  },
  {
    version: "0.478.0",
    summary: [
      "Added a settings endpoint for the reading-goal reminder lead (how far ahead the next reading goal surfaces on the reading button), so the app's Default reminders screen can read and set it. No visible change on the web.",
    ],
  },
  {
    version: "0.477.0",
    summary: [
      "The dashboard now reports a workout overdue count by the scheduled-workout rule (a scheduled workout whose exercises weren't logged), so the app's Workouts home button shows the right number \u2014 matching the log screen \u2014 instead of the task-status count that missed a lift you skipped on a day you logged something else.",
    ],
  },
  {
    version: "0.476.0",
    summary: [
      "The separator on the home Workouts button is now the same \u201c\u00b7\u201d character the School and Chores cards use, so its size and weight match them instead of being a heavier filled circle.",
    ],
  },
  {
    version: "0.475.0",
    summary: [
      "The home Workouts button now matches the School card: overdue first (in red), then today's workout names, separated by a small black dot \u2014 and the redundant \u201cWorkouts\u201d line beneath it (it's already the section header) is gone.",
    ],
  },
  {
    version: "0.474.0",
    summary: [
      "The home Workouts button now shows its \u201cN overdue\u201d count in red right away, without having to open it \u2014 the count is computed on the server and passed in, instead of only being fetched once the overlay opens.",
    ],
  },
  {
    version: "0.473.0",
    summary: [
      "The home page now has a single Workouts button instead of a row per workout. It lists today's workout name(s) with a dot between each (up to three, or two when something's overdue), plus \u201cN overdue\u201d in red, and opens the full log overlay \u2014 today's plan and the overdue section \u2014 on tap.",
    ],
  },
  {
    version: "0.472.0",
    summary: [
      "Overdue workouts now track the scheduled workout itself, not just \u201cdid you work out that day.\u201d If a day's workout task was completed by something else \u2014 a sport confirmation, an ad-hoc log \u2014 the scheduled workout still shows as overdue when its own exercises were never logged. Fixes a missed lift being hidden because a sport was logged the same day.",
    ],
  },
  {
    version: "0.471.0",
    summary: [
      "Overdue-workout fix, corrected. The backfill now runs whatever start day the caller passes \u2014 the dashboard was calling the generator with \u201ctoday,\u201d which skipped the backfill entirely \u2014 so a missed Monday now shows alongside a missed Tuesday. Also, workout cards no longer print the exercise name twice: the field label is dropped on single-exercise cards (the name is already in the card subtitle), which lines the log button up with the entry field.",
    ],
  },
  {
    version: "0.470.0",
    summary: [
      "Fixed overdue workouts. A scheduled day that passed without the app running the task generator that day never got its task, so it couldn't show as overdue \u2014 the generator now backfills the overdue window (guarded so a brand-new plan doesn't invent missed days), so multiple non-expired overdue workouts all show. Also, in \u201cLog a different workout\u201d the Type and Exercise pickers now sit on one row (Type narrow, Exercise wide) instead of stacked.",
    ],
  },
  {
    version: "0.469.0",
    summary: [
      "The home-screen \u201cLog workout\u201d overlay header now matches the workouts page: it reads \u201cLog workout\u201d with the date pill on the same line to the right, instead of the workout name over a \u201cLogging for\u2026\u201d line with the date in a separate field below.",
    ],
  },
  {
    version: "0.468.0",
    summary: [
      "Workout logging: the overdue section now reads \u201cOverdue workout\u201d or \u201cOverdue workouts\u201d depending on how many there are, and the redundant \u201c(today\u2019s max)\u201d next to each weight field is gone \u2014 the placeholder inside the box already says it.",
    ],
  },
  {
    version: "0.467.0",
    summary: [
      "Reading-goals server API (part 2). Books now carry their goals in the reading payload; adding or editing a book can create, update or remove goals, and an edit preserves a goal's completion. Saving progress auto-completes any goal whose page you've reached (and un-completes it if you page back). A new endpoint returns the reading action items \u2014 the current goal per book plus any already inside the reminder lead. No visible change yet; the app UI is next.",
    ],
  },
  {
    version: "0.466.0",
    summary: [
      "Groundwork for reading goals (part 1). Adds a reading-goal record to each book \u2014 reach a page by a date, optional and sequential \u2014 and a setting for how far ahead a goal surfaces as a reminder. Ships the database migration; no visible change yet. The fullscreen add/edit and the reading button follow in the app.",
    ],
  },
  {
    version: "0.465.0",
    summary: [
      "The app's family-goal API now sends the monthly clean-days model (each child's clean days, the month target, and the family progress bar), so the Android co-op screen can match the web instead of showing the old tier language. No visible change on the web.",
    ],
  },
  {
    version: "0.464.0",
    summary: [
      "Moved the \u201cdays to finish the month\u201d control off the family-goal screen \u2014 where a child could change it \u2014 onto the admin-only \u201cScoring & rewards\u201d page, next to the reset. Both real settings now sit behind admin auth in one place, and the page says so. The family-goal screen just shows the goal.",
    ],
  },
  {
    version: "0.463.0",
    summary: [
      "Simplified the scoring admin page and fixed its navigation. Removed the projection sliders and the reward-window-length setting: they only existed to help pick a season length, and the reward is now simply monthly, so they were redundant and confusing. The page \u2014 renamed \u201cScoring & rewards,\u201d including its menu card \u2014 now explains the two clocks plainly, says outright that it all runs on sensible defaults with nothing to set up, and keeps only the two real controls: a fresh-start reset and a read-only tuning snapshot. Its back button now returns to the admin menu instead of the home screen.",
    ],
  },
  {
    version: "0.462.0",
    summary: [
      "Clarified scoring, dropped the \u201cseason\u201d jargon (stage 3). The admin page is now \u201cScoring & rewards\u201d and spells out the two clocks in one place: levels, XP, streaks and companions are all-time and never reset, while the family reward runs this month and starts fresh on the 1st. The \u201cscores count from\u2026\u201d control moved off the setup page into that admin page, next to the reward-window length. And \u201cSeason \u00b7 Tier\u201d on the summary and person pages now reads \u201cThis month.\u201d",
    ],
  },
  {
    version: "0.461.0",
    summary: [
      "Egg rarity reworked (companion rework, part 3). Which creature you get is still random and never a duplicate, but the odds of a rarer one now rise with your current streak instead of a season tier, on a steeper curve \u2014 and rares and legendaries stay genuinely special even at a long streak, so pulling one is a moment. A pity rule guarantees a non-common after four commons in a row, so dry spells always break. The tell is visual, not text: the next-egg meter glows in the rarity color your streak is unlocking \u2014 slate, then blue, purple, gold \u2014 so a strong streak visibly makes the egg more promising.",
    ],
  },
  {
    version: "0.460.0",
    summary: [
      "Fixed the companion card on the home and summary screens clipping its contents: with the new next-egg meter added, the fixed-height card was too short, so it now grows to fit the creature, its stage, the XP bar and the egg meter.",
    ],
  },
  {
    version: "0.459.0",
    summary: [
      "Companions now hatch as babies and grow up (companion rework, part 2). A creature's stage \u2014 hatchling, juvenile, adult \u2014 is driven by clean days since it hatched (about a week per stage, a little faster with perfect weeks), so it's a real journey and fair whatever a child's load. The character gallery now shows each creature at the stage you've actually raised it to instead of always the adult; a shelved creature keeps the stage it reached.",
    ],
  },
  {
    version: "0.458.0",
    summary: [
      "Companions now show a \u201cNext egg\u201d meter under the active creature, so a new egg is something you watch fill and earn rather than something that appears out of nowhere. First piece of the companion rework.",
    ],
  },
  {
    version: "0.457.0",
    summary: [
      "Family goal, reworked (part 1): it is now a monthly, sticky goal instead of a live tier that flickered. A child \u201cfinishes their month\u201d by building up clean days \u2014 days where they completed everything assigned \u2014 which only ever counts up, never drops, and is fair whatever the load, since every child has daily chores and Bible to finish. The family bar climbs steadily toward everyone finishing and no longer swings from \u201c3 of 4\u201d to \u201c2 of 4\u201d on an off day. The admin control now sets \u201cdays to finish the month\u201d instead of a season tier.",
    ],
  },
  {
    version: "0.456.0",
    summary: [
      "Season planner: added a \u201cScoring snapshot\u201d button that dumps everyone's live scoring numbers \u2014 level and XP, this season's tier and completion, streaks, companion, and each person's weekly XP broken down by domain \u2014 as JSON to copy out for tuning. Also clarified the two season-length controls: the top slider is now \u201cPreview a length\u201d (a projection that sets nothing), and the box below is \u201cSet the season length\u201d (the one that actually applies).",
    ],
  },
  {
    version: "0.455.0",
    summary: [
      "School card fixes: an overdue assignment no longer shows its due date twice \u2014 the grey \u201cdue\u201d in the detail line is dropped when the red overdue \u201cdue\u201d is shown (the app already showed it once). And \u201cAdd assignment or test\u201d now opens as its own overlay on top of the School card, instead of an inline box that overlapped the card behind it.",
    ],
  },
  {
    version: "0.454.0",
    summary: [
      "School admin: the \u201c\u2039 School\u201d back link is now a colored button, not faint text. On the year calendar, a student's classes keep the same order no matter which student you're viewing (by subject setup order), and each class is guaranteed its own color \u2014 older classes that shared a color now get distinct, non-reserved colors per student on the overlay. And the \u201cafter class\u201d attendance prompt on a student's card now shows when it met (Today, Yesterday, the weekday, \u201clast week\u201d, or a date once it's a couple of weeks old), while a sport/subscribed-event prompt shows the date next to the day.",
    ],
  },
  {
    version: "0.453.0",
    summary: [
      "School admin: the \u201c\u2039 School\u201d back link (Curriculum, Year calendar, Classes and Work pages) is now a bordered pill button so it's easier to spot as a way back. And imported classes are now given a distinct color per student automatically \u2014 chosen to avoid that student's other class colors and to stay clear of the reserved calendar colors (past-term-end red, and holiday/vacation amber), so two of a student's classes no longer land on the same color.",
    ],
  },
  {
    version: "0.452.0",
    summary: [
      "Up-for-grabs chores can now be limited to who they're available for. New PoolEligibility table (migration 100) and an admin \"Available for\" picker per shared chore; no rows means everyone. The Chores-page roster now lists every eligible person (even those who've never done it, shown with no last-done), and the app home card only shows a shared chore to people it's available for, tells them if they've never done it, and flags whoever is furthest behind (never counts as furthest) so the app can badge \"your turn\".",
    ],
  },
  {
    version: "0.451.0",
    summary: [
      "Fix the app home-page up-for-grabs \"last done\" value: it now reports the viewing user's OWN most recent completion using the real completion time (completedAt), matching the chores-page table, instead of the household's most recent scheduled due date (which read too many days ago).",
    ],
  },
  {
    version: "0.450.0",
    summary: [
      "More chores data for the app: up-for-grabs home cards now include how long ago the chore was last done (any person) and its cadence; the Chores-page always-open section is now per-chore participation for the week (counted from actual completions, not the unused ChoreLog); and shared/always-open chores carry their icon so the app can show a badge. No web UI change.",
    ],
  },
  {
    version: "0.449.0",
    summary: [
      "Chores page (app): the shared-chore section is now \u201cUp for grabs\u201d and, on parent/admin phones, sits right under \u201cThis week\u201d above the weekly rotation. Each up-for-grabs chore lists everyone who has done it with how many times (last 90 days) and when they last did it, most-recent first \u2014 so whoever's overdue to pitch in sinks to the bottom. Always-open chores become a simple per-person weekly tally. No web UI change; this adds the data the app reads (per-chore participation + always-open weekly tally).",
    ],
  },
  {
    version: "0.448.0",
    summary: [
      "School page: completed assignments now show a green check in front of them, so you can see at a glance what a child has finished versus what is still due \u2014 even when they're not at 100%. (Home cards are unchanged.)",
    ],
  },
  {
    version: "0.447.0",
    summary: [
      "Fixed: editing a repeating event with \u201call events\u201d and changing the day or start date now actually moves the whole series (it was snapping back to the original day). \u201cThis and future\u201d already worked; this makes \u201call events\u201d match. Applies to both the web and the app.",
    ],
  },
  {
    version: "0.446.0",
    summary: [
      "Week/day view now keeps the hours where you left them when you page between weeks or days, instead of re-scrolling to each week's earliest event \u2014 so a recurring meeting stays at the same spot and you can flick through weeks to see when it moves. (All-day events still nudge the grid down as before.)",
    ],
  },
  {
    version: "0.445.0",
    summary: [
      "Event name field no longer auto-opens its dropdown when the form opens (the cursor no longer lands in it) \u2014 it opens when you click it, like the location field.",
    ],
  },
  {
    version: "0.444.0",
    summary: [
      "Moved the event-search control above the calendar as a small magnifying-glass icon just left of the week/day/month switcher (out of the sidebar).",
    ],
  },
  {
    version: "0.443.0",
    summary: [
      "Event search moved to the shared/tablet calendar (removed from the personal view). Search results are now clickable to edit the event (recurring events open at their first occurrence with the this/future/all scope), and each result has a delete that removes the whole series after a confirm.",
    ],
  },
  {
    version: "0.442.0",
    summary: [
      "Added a search icon (magnifying glass) to the calendar toolbar: it opens a full-screen event search that lists matching events grouped by year (agenda style), across all dates \u2014 handy for finding an event or checking whether one still exists.",
    ],
  },
  {
    version: "0.441.0",
    summary: [
      "The Whose, Type, Repeats, Ends and repeat-unit dropdowns on the event form \u2014 and Student, Type, Class type and Semester on the class form \u2014 now use the app\u2019s rounded styled dropdown (matching the name/address/date/time pickers) instead of the browser\u2019s square native menu.",
    ],
  },
  {
    version: "0.440.0",
    summary: [
      "Count-limited repeating events (\u201crepeat N times\u201d) now keep their total when edited with \u201cthis and future\u201d: the forward part gets the remaining count after the occurrences already past, instead of restarting the full count from the edit date (and the app no longer drops the count entirely).",
    ],
  },
  {
    version: "0.439.0",
    summary: [
      "Editing a repeating event no longer requires admin unlock \u2014 removed the \u201conly a parent can edit a repeating event or a birthday\u201d block that was stopping edits. Editing also can no longer blank an event\u2019s owner (\u201cWhose\u201d): if the form doesn\u2019t send one, the existing owner is kept.",
    ],
  },
  {
    version: "0.438.0",
    summary: [
      "\u201cAll events in the series\u201d now consolidates a series that had been split by earlier \u201cthis and future\u201d edits into one clean series anchored at its first occurrence, clearing moved/deleted occurrences \u2014 matching how \u201cthis and future\u201d already reconnects. All three edit scopes now behave consistently, and the recurrence end date stays correct.",
    ],
  },
  {
    version: "0.437.0",
    summary: [
      "Fixed the recurrence end date (\u201cEnds \u2192 On a date\u201d) showing a wrong, earlier date when editing a series that had been split by a \u201cthis and future\u201d edit. The edit form now shows the ongoing series\u2019 end date instead of an older split-off piece\u2019s capped date.",
    ],
  },
  {
    version: "0.436.0",
    summary: [
      "\u201cThis and future events\u201d now reconnects the whole series: it consolidates every split-off piece from the edit date forward into one series and restores occurrences that had been moved or deleted in that range, so a series with changes in the middle resets cleanly (previously it could leave the series disconnected). A warning on the edit form notes that later moved/deleted occurrences will be reset.",
    ],
  },
  {
    version: "0.435.0",
    summary: [
      "Weekly events: \u201cOn these days\u201d is now single-select and moves the start/end date to the day you pick, so the whole series (and future occurrences) actually shift to that weekday \u2014 fixing \u201cthis and future\u201d edits that change the day. A new \u201cAllow multiple days\u201d tickbox restores multi-day selection when you want it.",
    ],
  },
  {
    version: "0.434.0",
    summary: [
      "Fixed two repeating-event bugs. Deleting a whole series now removes every part of it, including pieces split off by earlier \u201cthis and future\u201d edits (previously only the matching-time occurrences were deleted). And a \u201cthis and future\u201d edit that moves the event to a different weekday now works \u2014 the series repeats on the new day instead of losing the moved occurrence.",
    ],
  },
  {
    version: "0.433.0",
    summary: [
      "Editing a repeating event now offers \u201cThis and future events\u201d alongside \u201cThis event only\u201d and \u201cAll events.\u201d It splits the series: occurrences before the one you edited stay exactly as they were, and this one and every later one take the change.",
    ],
  },
  {
    version: "0.432.0",
    summary: [
      "Calendar event names are now a combobox: type anything (it saves), and matching names you've used before appear below as you type. The list of names is remembered automatically from every event and can be tidied \u2014 fixed spelling, merged, normalized \u2014 on the new Admin \u2192 Event names page (alphabetical, web-only). Classes keep their subject dropdown, unchanged.",
    ],
  },
  {
    version: "0.431.0",
    summary: [
      "Removing a workout from a plan in the plan builder now asks for confirmation first. The class Subject field is now a styled dropdown (matching the Student picker) instead of the raw browser autocomplete list \u2014 you can still type a brand-new subject to create it.",
    ],
  },
  {
    version: "0.430.0",
    summary: [
      "Device-token rejection now returns split error codes (missing_bearer / invalid_token / device_revoked / device_expired) instead of a single unauthenticated, so the phone can tell a missing/racing credential (never drop enrollment) from a genuinely dead one, and logs show which. Login/reauth wrong-password and ingest keep unauthenticated. Additive \u2014 older apps treat unknown 401 codes as recoverable, so it is safe to deploy before the app updates.",
    ],
  },
  {
    version: "0.429.0",
    summary: [
      "Game-time ingest now stores a per-title platform (e.g. PC vs console) sent by the collector, so the PC/console split is queryable. Additive \u2014 existing rows stay null and older collectors are unaffected.",
    ],
  },
  {
    version: "0.428.0",
    summary: [
      "Web log workout now shows an Overdue section too (matching the phone): past days whose workout is still pending appear at the top with a light-red tint, each logging to its own day, on both the dashboard workout card and the Workouts page. Honours the same clearing rule, so aged-out workouts drop off.",
    ],
  },
  {
    version: "0.427.0",
    summary: [
      "Overdue workouts on the log page now honour the same clearing rule as the dashboard: a missed workout that has aged past the overdue window (its weekday came around again) no longer shows as overdue.",
    ],
  },
  {
    version: "0.426.0",
    summary: [
      "App workout log: the plan payload now includes overdue workout days (past days whose \u201cWorked out?\u201d prompt is still pending), each with its own scheduled plan, so the phone can show an Overdue section.",
    ],
  },
  {
    version: "0.425.0",
    summary: [
      "The workout card that opens from the dashboard now has the same Date picker as the Workouts page: pick an earlier day to log a back-dated workout, with that day's scheduled plan and any weights you already logged pre-filled.",
    ],
  },
  {
    version: "0.424.0",
    summary: [
      "Logging a workout for an earlier day now pre-fills the weights you already recorded for that day (like the phone) \u2014 pick a past date in Log workout and the plan comes back with those numbers filled in, ready to review or re-log.",
    ],
  },
  {
    version: "0.423.0",
    summary: [
      "Logging a workout for an earlier day now shows that day's scheduled plan with per-movement weight logging (like the phone), not just a \u201cmark done\u201d button \u2014 use the Date picker in Log workout to pick a past day.",
    ],
  },
  {
    version: "0.422.0",
    summary: [
      "The day's workout now lists every planned block \u2014 a Legs + Chest day reads \u201cLegs \u00b7 Chest\u201d on the phone's home workout row instead of just the first block.",
    ],
  },
  {
    version: "0.421.0",
    summary: [
      "School pace fix (root cause): \u201cfalling behind\u201d now treats a lesson as done when its task is complete \u2014 not just the plan's internal skip flag, which normal completions never set, so finished past lessons were being counted as behind.",
      "Student work: lessons marked done on upload (skipped units that have no task) now show as completed items, so every lesson appears. Added a \u201cHide complete\u201d toggle next to Edit completion.",
    ],
  },
  {
    version: "0.420.0",
    summary: [
      "Student work (formerly \u201cOpen work\u201d) now shows completed work too: inside each student's subject, completed work is listed first (green, \u201ccomplete\u201d), then late (orange), then upcoming. A pencil in the top right turns on a completion-edit mode whose only control is a checkbox to mark each item complete or reopen it \u2014 nothing else is editable there.",
    ],
  },
  {
    version: "0.419.0",
    summary: [
      "Year-calendar overlay, take two: past-term-end days now key off each class's term-end date, so scheduled days that land after the term end show red (previously only unscheduled overflow did, which was empty here), and the calendar extends to the last day a class actually occupies \u2014 so an overflow into June now renders June.",
    ],
  },
  {
    version: "0.418.0",
    summary: [
      "Year-calendar overlay: the calendar now extends past the term end to show a class's overflow days (they were being computed but had no month to render in), the overflow projection skips holidays and vacations rather than only weekends, and a reddish class color is shown in a substitute so red stays reserved for \u201cpast term end\u201d (now marked with a ring so it never blends into a red class).",
    ],
  },
  {
    version: "0.417.0",
    summary: [
      "School pace now reads from each unit's actual scheduled date: a class is \u201cfalling behind\u201d only if a unit dated before today is still undone, \u201cgetting ahead\u201d if a unit dated after today is done, and on schedule otherwise \u2014 so today's still-pending work no longer flags behind.",
      "Admin plan view (published plans): completed work is now listed first with a green \u201ccomplete\u201d marker, overdue units show in orange, and upcoming work is unchanged.",
    ],
  },
  {
    version: "0.416.0",
    summary: [
      "Category progress bars now read Bible reading, Chores, School, Workouts on both the dashboard and the phone. Fixed School missing from the phone's bars and score \u2014 it now counts there too, matching the web.",
    ],
  },
  {
    version: "0.415.0",
    summary: [
      "School pace fix: a class is no longer flagged \u201cfalling behind\u201d just because today's work isn't done yet \u2014 you have all day, so today counts as on schedule. Behind now means unfinished work from earlier days; \u201cgetting ahead\u201d shows when you\u2019ve done future work early; on schedule shows no tag.",
    ],
  },
  {
    version: "0.414.0",
    summary: [
      "Fix: Up for grabs and Always open chores now show on each person's Chores card on every device \u2014 they were only loading on personal (phone) devices, so they were missing when viewing a person's card on the shared dashboard. The card also opens when a person has only those (no assigned chores due today).",
    ],
  },
  {
    version: "0.413.0",
    summary: [
      "Chore badges: a chore can now carry a small glyph \u2014 grass or water \u2014 set in the Chores admin (on the master list or a pool chore). It shows after the Chores summary line on the day the chore is done: once for a one-time chore, \u00d7N for an always-open one done several times. Appears on both the web card and the phone.",
    ],
  },
  {
    version: "0.412.0",
    summary: [
      "Up for grabs and Always open now live on each person's Chores card instead of the home dashboard: a single \u201cDone\u201d on your card claims and completes a pool chore for you in one tap \u2014 no name-picker, no separate claim step \u2014 and Always open logs one completion for you with a running \u00d7N count.",
      "App API: added a chore \"claim-complete\" endpoint so the phone can one-tap an up-for-grabs chore the same way.",
      "Added grass and water chore-badge icons (green / blue) ahead of the completed-today badges.",
    ],
  },
  {
    version: "0.411.0",
    summary: [
      "Each person's Chores card now includes Always open and Up for grabs (ordered Overdue \u2192 Today \u2192 Always open \u2192 Up for grabs \u2192 Get ahead), and the card shows an up-for-grabs line \u2014 the chore name if one is available, otherwise \u201cUp for grabs chores are available\u201d.",
    ],
  },
  {
    version: "0.410.0",
    summary: [
      "App API: added a chore \"release\" endpoint (release a chore to the household pool), so the Android Chores screen can offer Release like the web. (No web change.)",
    ],
  },
  {
    version: "0.409.0",
    summary: [
      "App API: added a school \"add to today\" endpoint so the Android app\u0027s \u201cDo some extra work\u201d flow can pull an upcoming lesson into today and reschedule (matching the web). (No web change.)",
    ],
  },
  {
    version: "0.408.0",
    summary: [
      "App API: the dashboard now includes the person's school card (per-class progress, get-ahead, and the school-year end date), so the Android home School screen can show the full detail. (No web change.)",
    ],
  },
  {
    version: "0.407.0",
    summary: [
      "App API: the dashboard now includes each person's chore get-ahead work, so the Android home Chores card can offer upcoming chores to do early. (No web change.)",
    ],
  },
  {
    version: "0.406.0",
    summary: [
      "App API: the School endpoint now returns each child's live card data \u2014 per-class projected finish, ahead/behind pace, and catch-up, plus get-ahead work and the school-year end date \u2014 and its stats report progress against work due so far. (Backs the Android School cards; no web change.)",
    ],
  },
  {
    version: "0.405.0",
    summary: [
      "Chores now have a pop-up card like School: overdue (carried-over) chores at the top, then today's, then get-ahead \u2014 with \u201cComplete for today!\u201d in green once they're cleared. This declutters the home screen.",
      "Overdue items no longer pile into one \u201cCarried over\u201d list \u2014 an overdue Bible reading, task, or workout now sits under its own category, oldest first, above today's items.",
      "Fixed \u201cComplete for today!\u201d on the School card (it now goes by what's still pending, so finishing the day's work shows it).",
      "The add assignment/test button is now in the theme color.",
    ],
  },
  {
    version: "0.404.0",
    summary: [
      "Lessons that don't fit the semester now get real dates past the term end (spilling onto the next weekdays, shown in amber in the view-class list) instead of being dropped as \u201cwon't fit,\u201d matching the finish date on the home card. Republish a class to apply it.",
    ],
  },
  {
    version: "0.403.0",
    summary: [
      "Home category headers now use the side-menu icons (Bible reading, Chores, School, Workouts) and line up correctly; sections are ordered Bible reading, Chores, School, Workouts.",
      "The School button shows \u201cComplete for today!\u201d in green once the day\u0027s school work is done.",
      "The \u201cadd assignment or test\u201d button moved off the bottom of the home screen into the School overlay, top-right.",
      "Fixed a stray bullet that appeared next to the workout row.",
    ],
  },
  {
    version: "0.402.0",
    summary: [
      "Fixed a scheduling bug where republishing a class could leave lessons that no longer fit the term still carrying a date from a previous publish \u2014 so two students in the same class could show different \u201cwon\u2019t fit\u201d lists. Overflow lessons are now consistently cleared on every publish.",
      "The view-class screen now has a link back to Curriculum \u0026 schedule.",
    ],
  },
  {
    version: "0.401.0",
    summary: [
      "Projected finish dates on the School card are now computed from the real remaining schedule: the leftover work is laid out from today at the class's pace, and anything that won't fit the semester projects to a real later date \u2014 so a class that runs long shows when it will actually finish, and finishing work early pulls the date in.",
      "\u201cGetting ahead\u201d / \u201cfalling behind\u201d now compares completed work against where the plan expects you to be by today, not whether the class happens to end early \u2014 so a class that's simply scheduled to finish early no longer reads as \u201cahead.\u201d",
      "Fixed the catch-up tip math (it accounts for no-school days and only suggests a pace that actually lands on time).",
      "School page stats now show progress against work due so far, not the whole year: each person and subject reads completed-of-due-to-date (e.g. \u201c3 of 4 due so far\u201d), with overdue called out \u2014 so a freshly-loaded semester no longer looks like \u201c0 of 256.\u201d",
    ],
  },
  {
    version: "0.400.0",
    summary: [
      "The School page is decluttered: each person's card now shows just what's overdue, what's due today, and this week's classes that meet on the calendar \u2014 not every upcoming lesson. Items read subject-first. The progress/stats section is unchanged.",
    ],
  },
  {
    version: "0.399.0",
    summary: [
      "School card: each item now reads subject-first (class on top, lesson details below), the school-year end date is in the theme color, and each subject shows a \u201cfalling behind\u201d (orange) or \u201cgetting ahead!\u201d (green) tag once there's a real gap. For a class that won't finish in time, tap its projected finish date for a catch-up tip (e.g. \u201cdo 2 a day for the next 10 school days\u201d).",
      "Published plans can be unpublished to edit and republished without losing completed work \u2014 republishing moves dates on the existing assignments instead of recreating them.",
    ],
  },
  {
    version: "0.398.0",
    summary: [
      "School card polish: the school-year end date shows at the top, each subject shows its projected finish date (orange when it lands after the year ends), and \u201cGet ahead\u201d is now \u201cDo some extra work.\u201d Working ahead pulls a lesson into today (\u201cAdd to today\u201d) to tick off with the rest \u2014 tap the subject again to add another. School work can't be deleted from the home page (admin-only). The back-to-subjects control is clearer.",
      "Publishing a plan now returns you to Curriculum & schedule, and on that screen the import section sits above the build-a-class form.",
    ],
  },
  {
    version: "0.397.0",
    summary: [
      "The School section on the home page is now a pop-up card: tapping it opens an overlay with overdue, today, progress, and get-ahead all in one place, instead of expanding inline. It sits right below Bible reading and above Workouts, and the colored dots on the home page now match each section's side-menu icon color.",
    ],
  },
  {
    version: "0.396.0",
    summary: [
      "School admin tidied: the landing page uses the standard admin tiles with icons, and \u201cTerms & classes\u201d is now \u201cClasses & subjects.\u201d Setting up the year, the \u201cadd classes\u201d step now opens the upload/build screen, which shows the year calendar on top so you can see how a class lays out once imported.",
      "Open work is now collapsible \u2014 tap a student to see their subjects, expand a subject for its scheduled work. Lines are clean until you hit Edit; each subject also has a Compress schedule button to pull its remaining work earlier.",
    ],
  },
  {
    version: "0.395.0",
    summary: [
      "Build a class without a CSV: Curriculum & schedule has a form to set up a class \u2014 pick the student, term, days and start, then either generate numbered lessons (with a test every N) or type a list of items (prefix a line with TEST: for a quiz). It creates a draft you review and publish like any other.",
    ],
  },
  {
    version: "0.394.0",
    summary: [
      "Vacations vs. school work: when a vacation on the calendar overlaps the school year, School admin asks whether to shift school work off those days (the default) or keep school running through it \u2014 and remembers your choice. Also fixed all-day vacations counting one day too long in scheduling.",
    ],
  },
  {
    version: "0.393.0",
    summary: [
      "Planned break reminders: before a planned break arrives, School admin shows a reminder to confirm it. \u201cTaking it\u201d keeps the days off; \u201cNot taking it\u201d cancels the break and pulls school work into those days so the plans re-fit. A break already covered by a real vacation is skipped (no nagging).",
    ],
  },
  {
    version: "0.392.0",
    summary: [
      "Working ahead now compresses the schedule: when a student completes upcoming school work early, the rest of that class's remaining work slides earlier so it finishes sooner (and a class that was overflowing can re-fit). Overdue work never reshuffles the schedule \u2014 only getting ahead does.",
    ],
  },
  {
    version: "0.391.0",
    summary: [
      "School work is now one card on the home page instead of scattered through the day. It opens to show overdue and today's work, each subject's projected finish against a finish-by goal (the end of Spring), and the get-ahead flow \u2014 nudging you to work ahead to hit the goal.",
    ],
  },
  {
    version: "0.390.0",
    summary: [
      "School admin tidied up: instead of one long page, it's now a short hub with four areas \u2014 Set up school year, Terms & classes, Curriculum & schedule, and Open work \u2014 each on its own page.",
    ],
  },
  {
    version: "0.389.0",
    summary: [
      "Holidays off school: the Set up school year screen now lists the year's holidays with a checkbox for each \u2014 uncheck the ones that aren't school days off, and scheduling/the calendar respect it.",
      "Classes on the calendar: pick a student, then a class, to overlay that class's days on the year calendar in its own color, with any days past the term end shown in red.",
      "Date pickers on the school-year screen now match the rest of the app, and a planned break with no name saves fine (it just needs dates).",
    ],
  },
  {
    version: "0.388.0",
    summary: [
      "Year calendar reworked: semesters are stacked (Fall, then Spring, then Summer only if you add one) and months wrap to fit \u2014 no more sideways scrolling. Hovering a day shows the date as DD MMM YYYY, with the holiday or break name. The final day of the school year is marked green (\u201cFinal school day\u201d), and planned breaks show in their own tentative color, separate from holidays and vacations.",
      "Fixed a vacation showing one day too long on the calendar (an all-day end-date rounding issue).",
    ],
  },
  {
    version: "0.387.0",
    summary: [
      "Year calendar: the Set up school year screen now shows a month-by-month calendar of the whole year \u2014 semesters labeled across the top, small day squares with weekends shaded, and holidays and breaks marked \u2014 so you can see the windows before scheduling any classes.",
      "Fixed the version number shown on the About page and side menu (it was still reading an older release).",
    ],
  },
  {
    version: "0.386.0",
    summary: [
      "Set up your school year: a new setup screen (School admin \u2192 Set up school year) defines the Fall and Spring semesters, an optional Summer term, and planned breaks (spring break, a fall week off, estimated vacations), showing how many weeks each semester runs. Classes get scheduled into these windows, and school work skips the breaks. Re-open it any time to edit the dates or add another student's classes.",
      "Deleting a class now removes it completely \u2014 the class, its plan, and every assignment it generated \u2014 so nothing is left orphaned on a student's card.",
    ],
  },
  {
    version: "0.384.0",
    summary: [
      "Curriculum planner \u2014 finish by term end: a new option front-loads extra work early so a plan that wouldn\u2019t fit at one a day still finishes on time (turn it on from the review screen, or add a fit column to the CSV). The schedule recomputes live so you can see the doubled-up early days.",
      "Self-paced courses: quizzes/tests from a published class plan can now be done early through \u201cGet ahead in school\u201d, alongside the lessons.",
    ],
  },
  {
    version: "0.383.0",
    summary: [
      "Get ahead in school: when a student has finished the day, their dashboard offers a \u201cGet ahead in school\u201d card \u2014 pick a subject, see the next lesson coming up, and complete it early. Steps through upcoming work one item at a time, per subject.",
    ],
  },
  {
    version: "0.382.0",
    summary: [
      "Curriculum planner \u2014 start date: a class plan can now begin on a chosen day instead of always today. Set it on the review screen (with the schedule recomputing live) or add a startDate column to the CSV. Handy for \u201cpick up here tomorrow\u201d.",
    ],
  },
  {
    version: "0.381.0",
    summary: [
      "Curriculum planner \u2014 compile a term: Admin \u2192 School now has a Term schedule view that lays out a student\u2019s whole published term day by day across every subject, highlights days that are heavier than usual (and days with 2+ tests), and lets you move items to another day (tap an item then tap a day, or drag) and publish the rebalanced schedule to their card.",
      "Fixed some school-planner labels (overdue/\u201cwon\u2019t fit\u201d warnings, delete controls) that weren\u2019t showing in their intended red.",
    ],
  },
  {
    version: "0.380.0",
    summary: [
      "Curriculum planner \u2014 review & publish: open a draft class plan to reorder its lessons/tests (drag or arrows), skip ones already done, and tune per-day / weekdays / both-semesters while the schedule updates live. Publish generates the student\u2019s schoolwork on the scheduled dates. The plan schedule now also skips enabled holidays, not just vacation days.",
      "You can now upload a curriculum CSV file in admin \u2192 School instead of only pasting it.",
    ],
  },
  {
    version: "0.379.0",
    summary: [
      "Curriculum planner \u2014 CSV import: paste a class CSV in admin \u2192 School to create draft class plans, and see each one\u2019s spread across your terms (per-term item counts and projected finish). Review/reorder and publish are next.",
    ],
  },
  {
    version: "0.378.0",
    summary: [
      "Foundation for the curriculum planner: class-plan data model and the schedule builder (expands a class's lessons/tests and spreads them across school days). No screens yet \u2014 intake and review come next.",
    ],
  },
  {
    version: "0.377.0",
    summary: [
      "The calendar now loads instantly from stored data instead of waiting on external feed syncs \u2014 subscribed calendars refresh in the background.",
    ],
  },
  {
    version: "0.376.0",
    summary: [
      "Sport attendance prompts now stick around until answered: a practice nobody confirmed keeps its pending Yes/No prompt (up to a week) instead of vanishing after the day.",
    ],
  },
  {
    version: "0.375.0",
    summary: [
      "Sport attendance prompts now reach everyone on a subscribed team calendar (added kids included), and confirming a practice logs it for the event\u2019s real length instead of one minute.",
    ],
  },
  {
    version: "0.374.0",
    summary: [
      "Workout logging now serves every planned workout for a day (Core and Arms), and adds the ability to expire a missed workout. App screens for these follow.",
    ],
  },
  {
    version: "0.373.0",
    summary: [
      "Added a sorbet icon for grocery items like Island Way Sorbet.",
    ],
  },
  {
    version: "0.372.0",
    summary: [
      "Subscribed calendar events you\u2019re not on now show in grey (with custom colors), and newly added calendars are visible to everyone by default (opt-out) instead of hidden.",
    ],
  },
  {
    version: "0.371.0",
    summary: [
      "Sport attendance now asks everyone on the event (the owner and every added person), and subscribed sport calendars now get attendance prompts and icons too \u2014 not just the event owner.",
    ],
  },
  {
    version: "0.370.0",
    summary: [
      "Grocery items named \u201csorbet\u201d (e.g. Island Way Sorbet) now get a sorbet icon automatically.",
    ],
  },
  {
    version: "0.369.0",
    summary: [
      "Groundwork for self-service phone recovery: a new endpoint that verifies your password and emails a single-use setup code, so a phone can be re-added without an admin or home PC. The in-app flow comes next.",
    ],
  },
  {
    version: "0.368.0",
    summary: [
      "Game time page now shows a small Xbox or Steam icon by each person, based on which system they actually play on.",
    ],
  },
  {
    version: "0.367.0",
    summary: [
      "Game-time ingest now replaces each day\u2019s game breakdown so corrected totals from the collector fully overwrite stale data (no visible change on its own).",
    ],
  },
  {
    version: "0.366.0",
    summary: [
      "Tap a person\u2019s Game time card to open a zoomed-in view with a Sunday\u2013Saturday bar chart of their daily play, plus their stats and games.",
    ],
  },
  {
    version: "0.365.0",
    summary: [
      "Game time page: gamerscore now shows as an Xbox-green \u201cG\u201d badge and the wallet balance as a green wallet icon.",
    ],
  },
  {
    version: "0.364.0",
    summary: [
      "Game time page now spells out \u201cGamerscore\u201d and labels the \u201cMicrosoft balance\u201d instead of the terse \u201cG\u201d and a bare dollar amount.",
    ],
  },
  {
    version: "0.363.0",
    summary: [
      "Fixed a stray \u201c\\u2014\u201d showing instead of a dash in the Game time page\u2019s empty message.",
    ],
  },
  {
    version: "0.362.0",
    summary: [
      "Added the data feed the phone app\u2019s Game time screen needs (no visible web change).",
    ],
  },
  {
    version: "0.361.0",
    summary: [
      "Retired the old game-time limits and tokens (Game time is now automatic monitoring): removed the per-person quick-log card and the Game time admin screen, and gave the Game time page a proper empty state.",
    ],
  },
  {
    version: "0.360.0",
    summary: [
      "New Game time page: each person\u2019s time played today, this week, and this month, their top games, and their Xbox gamerscore / Game Pass / Microsoft balance \u2014 all pulled automatically. Added it back to the sidebar.",
    ],
  },
  {
    version: "0.359.0",
    summary: [
      "Groundwork for game-time monitoring: Kairos can now receive each person\u2019s daily play totals, game breakdown, and profile status (gamerscore, Game Pass, Microsoft balance) from the collector. Nothing visible yet \u2014 the screens come next.",
    ],
  },
  {
    version: "0.356.0",
    summary: [
      "Calendar event background pictures now load in the phone app (served over the app\u2019s authenticated connection).",
    ],
  },
  {
    version: "0.355.0",
    summary: [
      "On the month view, the little sidebar calendar no longer highlights every day of the month \u2014 the day highlight now only appears in week and day views, where it\u2019s useful. Today is still marked.",
    ],
  },
  {
    version: "0.354.0",
    summary: [
      "Event pictures now show in their natural wide 16:9 shape, so the full artwork is visible without any cropping or squishing.",
    ],
  },
  {
    version: "0.352.0",
    summary: [
      "Lightened the shading over the event details picture so the artwork\u2019s colors show through, with the buttons kept legible on top.",
    ],
  },
  {
    version: "0.351.0",
    summary: [
      "The event details popup got a visual refresh: the picture is larger and less cramped, the edit/close buttons sit on the image itself to give the artwork more room, and the popup is a little wider. Removed the small footnote lines from event details.",
    ],
  },
  {
    version: "0.350.0",
    summary: [
      "Family vacations and other calendar pauses no longer show up as red \u201cMedical / Dental\u201d events. Pauses now have their own type and color (and a vacation background), and any existing ones on your calendar are fixed automatically.",
    ],
  },
  {
    version: "0.349.0",
    summary: [
      "When you create a repeating event, the weekly \u201cOn these days\u201d selector now follows the start date \u2014 it highlights the weekday you actually start on and updates if you change the date, instead of sticking to a fixed default. Picking your own days still works and stops the auto-follow.",
    ],
  },
  {
    version: "0.347.0",
    summary: [
      "Removed the legacy login-proof token from the app login response now that every phone is on a current build \u2014 the login route (used by the phone unlock flow) still verifies the password and returns the person, just without the unused token. Web-only cleanup.",
    ],
  },
  {
    version: "0.346.0",
    summary: [
      "The tasks screen now shows one line per recurring task with its repeat schedule (e.g. \u201cEvery week \u00b7 Mon\u201d) instead of a separate row for every upcoming occurrence.",
      "Removed the check-off control from the tasks screen \u2014 tasks are ticked off from the home card or a person\u2019s own app; the tasks screen is now a clean overview.",
    ],
  },
  {
    version: "0.345.0",
    summary: [
      "Retiring a subscription now keeps everyone it was shared with (owner + extra members) as attendees on its events, so their names stay after the subscription is gone.",
      "Subscribed events shared with several people now blend everyone's profile colors on the calendar, matching how shared events look.",
      "Reminders on subscribed events are now per person \u2014 each phone keeps its own minutes instead of sharing one set.",
    ],
  },
  {
    version: "0.344.0",
    summary: [
      "Subscribed calendars can now be shared with several people \u2014 everyone's name shows on the feed's events in the agenda and detail views. Editing a subscription lets you change who it belongs to and who else it's shared with.",
      "Retire a finished subscription: once all its events are in the past, a Retire button turns them into regular calendar events (kept for good) and removes the subscription.",
      "Per-phone reminders on subscribed events, set from the app.",
      "New 12- / 24-hour time format setting under Calendar settings \u2014 in 24-hour mode the picker reads a typed 2315 as 11:15 PM.",
    ],
  },
  {
    version: "0.343.0",
    summary: [
      "Subscriptions admin: renamed \u201cShow it as\u201d to \u201cDisplay name\u201d, and corrected the sport-workout label to \u201cSends an attendance confirmation to count as a workout\u201d (it prompts now rather than auto-logging).",
    ],
  },
  {
    version: "0.342.0",
    summary: [
      "Event detail popup now shows the event location on the web (subscribed and other events), matching what the app already displayed.",
    ],
  },
  {
    version: "0.341.0",
    summary: [
      "Centered the shared-device sign-out / PIN dialog on screen \u2014 it was rendering trapped and distorted inside the sidebar.",
    ],
  },
  {
    version: "0.340.0",
    summary: [
      "Shared devices now show a \u201cFamily\u201d profile in the sidebar instead of the signed-in admin \u2014 with the family color and a new family picture set in Appearance \u2014 and signing out is gated behind the admin PIN. Tapping the Family profile opens a page listing each phone and the app version it\u2019s running.",
    ],
  },
  {
    version: "0.339.0",
    summary: [
      "Moved the Family calendar color setting out of Calendar settings and into Appearance, next to the theme and dark-mode options.",
    ],
  },
  {
    version: "0.338.0",
    summary: [
      "The class subject/semester approval queue is now available to the app too, so an admin can approve or merge proposals from their phone.",
    ],
  },
  {
    version: "0.337.0",
    summary: [
      "Subjects and semesters a family member adds now wait for admin approval \u2014 they work for that person right away but stay hidden from everyone else\u2019s pickers until an admin approves them (with a spelling/date check) or merges them into an existing one, from a new \u201cNeeds approval\u201d panel on the School admin page.",
    ],
  },
  {
    version: "0.336.0",
    summary: [
      "Class form: Semester now offers \u201c+ Add a new semester\u201d (name + dates) in place of the no-term option; custom reminders default to minutes; and converting an existing event reads \u201cConvert to a class event\u201d with clearer wording.",
    ],
  },
  {
    version: "0.335.0",
    summary: [
      "Calendar reminders: the \u201c1 day\u201d option is now \u201cCustom\u2026\u201d \u2014 enter any lead time (minutes, hours, days, or weeks) \u2014 on both the event and class overlays. Plus backend support for turning an existing event into a class (used by the app).",
    ],
  },
  {
    version: "0.334.0",
    summary: [
      "Backend groundwork for creating real classes from the app: endpoints that serve the class form\u2019s pickers (subjects, class types, semesters, students) and create a class through the same logic the web uses. No visible web change.",
    ],
  },
  {
    version: "0.333.0",
    summary: [
      "Removed the subscribed-event reminders/address editor from the web calendar \u2014 reminders on subscribed feeds are set from the app, and most feeds already include an address. And the schedule-pause form now needs both a start and end date before it can be submitted.",
    ],
  },
  {
    version: "0.332.0",
    summary: [
      "Groundwork for the app\u2019s duplicate-workout prompt: the workout log endpoints can now report when the same movement or plan is already logged that day, so the app (next release) can ask to update or cancel. Existing clients are unaffected.",
    ],
  },
  {
    version: "0.331.0",
    summary: [
      "The calendar date picker now closes whenever you click anywhere outside it \u2014 including on buttons and other controls \u2014 instead of sometimes staying open. Works on touch and mouse.",
    ],
  },
  {
    version: "0.330.0",
    summary: [
      "Logging a workout you already logged that day (the same movement) now shows what\u2019s already there and asks whether to update it or cancel, instead of silently adding a duplicate. A different movement still logs on its own \u2014 a day can hold several.",
    ],
  },
  {
    version: "0.329.0",
    summary: [
      "Fixed workouts disappearing. A day can hold several logged workouts, but the code that handles \u201crest day,\u201d \u201cmark done,\u201d and logging a scheduled/planned workout was grabbing the day\u2019s first session and overwriting it \u2014 so resting a day, or logging another workout into it, could silently overwrite or hide a workout you already logged (usually the oldest one). Those actions now only ever reuse the day\u2019s own bare/scheduled session and never touch a separately-logged workout, sport confirmation, or a rest marker. Un-marking a day likewise only clears an empty placeholder.",
    ],
  },
  {
    version: "0.328.0",
    summary: [
      "The app-styled date picker now replaces the browser\u2019s native date popup everywhere else it appears \u2014 School, Tasks, Money, Chores, Bible plans, Exercise logs, the profile birthday, and the calendar pause form \u2014 matching the event and class overlays.",
    ],
  },
  {
    version: "0.327.0",
    summary: [
      "Date fields in the event and class overlays now use a built-in calendar picker styled to match the app, in place of the browser\u2019s native date popup \u2014 same click-to-open with month navigation and Today/Clear.",
    ],
  },
  {
    version: "0.326.0",
    summary: [
      "Every event overlay now drops the \u201cWhose\u201d owner from the Share with list and updates it as you change the owner, matching how classes work. And every dropdown across the app now uses the same inset chevron \u2014 including the calendar Day/Week/Month view switcher, whose caret had been sitting at the far right.",
    ],
  },
  {
    version: "0.325.0",
    summary: [
      "Share with + Reminders now sit on one line on every event type (Event, Work shift, Birthday, Medical, custom) like the class overlay, instead of bunching into a narrow column. The Where field on all-day and birthday events is full width to match other types. Switching Type away from Birthday no longer leaves an event stuck as all-day/yearly. And the Type dropdown keeps your custom event types when you switch away from Class.",
    ],
  },
  {
    version: "0.324.0",
    summary: [
      "Subscribed (feed) events can now carry reminders and a manual address. Open a subscribed event to set \u201cRemind me\u201d and to add an address when the feed doesn\u2019t include one (useful for maps and navigation). Both persist across feed refreshes.",
    ],
  },
  {
    version: "0.323.0",
    summary: [
      "Subscribed calendars now have an Edit button (matching Addresses): feed names are read-only until you tap Edit, which reveals a pencil to rename each one and the remove button. Renaming stays inline.",
    ],
  },
  {
    version: "0.322.0",
    summary: [
      "Unified Share with + Reminders across every event type (event, work shift, birthday, medical, custom) to the class-style toggle buttons, with the notification bell showing only once a person is selected. Share with and Reminders now sit side by side, and the event overlay widened to match the class overlay.",
    ],
  },
  {
    version: "0.321.0",
    summary: [
      "Class form: Color is now a custom dropdown that shows a swatch beside each option, styled to match the other pill dropdowns (same shape, size, and caret); and the Where field moved below the Class type / Semester / Color row.",
    ],
  },
  {
    version: "0.320.0",
    summary: [
      "Class form reordered to match the new layout: Subject on top; Student and Type side by side; Shared with and Reminders on one line; Meets on; Start/End times with Runs-from/Runs-until all on a single line; Where; then Class type, Semester and Color across one line; homework last. The Type picker now lives in the form's Student row, and the class overlay is a little wider to fit the new rows.",
    ],
  },
  {
    version: "0.319.0",
    summary: [
      "Class form updates: Subject is now a type-or-pick combobox (the separate \"new subject\" box is gone); \"Type\" is renamed \"Class type\" and \"No type\" removed; the Color dropdown shows a swatch of the chosen color; a \"Where\" field was added for the class meeting; and the helper text under \"Meets on\" and the homework checkbox was removed. (Field reorder and one-line layout coming next.)",
    ],
  },
  {
    version: "0.318.0",
    summary: [
      "Every calendar-form dropdown now has the same caret, inset from the right, instead of the browser's default arrow that varied and sat at the field edge (Whose, Type, Repeats on events; Student, Subject, Class type, Semester, Color on classes).",
    ],
  },
  {
    version: "0.317.0",
    summary: [
      "Made the class overlay match the event overlay: fields are now the same pill shape (dropdowns, dates, and times align), and the kind selector moved from the header into an inline Type field at the top, like events. On the \"turn into a class\" overlay, removed the \"replaced, not duplicated\" note and made the banner red instead of blue.",
    ],
  },
  {
    version: "0.316.0",
    summary: [
      "Classes can now carry reminders like any other calendar event. The class form has a Reminders section and per-student notification bells (matching events); they're saved onto the class's meeting event, so the same notification pipeline delivers them. Editing a class preloads its existing reminders. Also removed the explanatory text from the class Shared-with section for consistency.",
    ],
  },
  {
    version: "0.315.0",
    summary: [
      "Made the event and class calendar overlays consistent and wider so they fit on screen: both are the same width with side-by-side sections. Removed the explanatory paragraphs under Share with and Reminders; the notification bells now show \"Notifications on/off for <name>\" on hover; the location placeholder is just \"Add location\". The class form now uses the same time picker as events and defaults its end time to one hour after the start.",
    ],
  },
  {
    version: "0.314.0",
    summary: [
      "Widened the add/edit event overlay and paired its tall sections side by side (Share with beside Reminders, Starts beside Ends) so the whole form fits on screen without the top and bottom getting clipped.",
    ],
  },
  {
    version: "0.313.0",
    summary: [
      "The lock icon now reliably lands on the current page's own admin section after the PIN \u2014 it does a full page load so the admin session is recognized (a soft navigation was bouncing back to the general admin hub) \u2014 and the Tasks page now maps to its admin section too.",
    ],
  },
  {
    version: "0.312.0",
    summary: [
      "Addresses is its own page again, reached by an Addresses card on the Calendar admin page rather than mixed in with the feeds. In the address list's Edit mode, each row now has a pencil to edit and a trash to delete, so editing is an obvious button instead of tapping the row.",
    ],
  },
  {
    version: "0.311.0",
    summary: [
      "Reorganized the admin menu to follow the sidebar order \u2014 Settings first, then Tasks, Calendar, Chores, Bible, School, Workouts, Groceries, Money, Game time, Characters, and About last. Device, appearance, email, household, and the season planner are grouped under a new Settings card; saved addresses now live inside the Calendar section.",
    ],
  },
  {
    version: "0.310.0",
    summary: [
      "Admin \u2192 Addresses now has an Edit button. The list is read-only until you tap Edit, which reveals the delete buttons (still confirm-before-delete) and lets you tap a row to edit its name, address, or maps setting.",
    ],
  },
  {
    version: "0.309.0",
    summary: [
      "Calendar events now show a saved place's friendly name instead of its raw address when the location matches your address book \u2014 in the compact chips on the web, and as name-over-address on the app's event card.",
      "Added a per-address \"open in maps by name\" setting (on for a business, off for a home). When on, opening the place from the app hands the name to your nav app for a better pin; when off it uses the address alone.",
    ],
  },
  {
    version: "0.308.0",
    summary: [
      "Simplified the address book to a single flat, searchable list \u2014 addresses are just a name and address now, no categories. The picker still shows every address on every event and filters as you type; the category column is dropped.",
    ],
  },
  {
    version: "0.307.0",
    summary: [
      "Dropped \"Birthday\" from the saved-address categories (birthdays rarely need an address); any that used it move to General.",
    ],
  },
  {
    version: "0.306.0",
    summary: [
      "Renamed the \"Appointment\" event type to the more general \"Event\" everywhere it shows (the add-event picker, the calendar filter, the detail label, and the address categories). The underlying type is unchanged, so existing events keep their color and behavior.",
    ],
  },
  {
    version: "0.305.0",
    summary: [
      "Admin \u2192 Addresses now has a \"Pending approval\" section: an address submitted from a member's phone shows there (with who sent it) to approve into the shared book or reject. Completes the saved-address feature.",
    ],
  },
  {
    version: "0.304.0",
    summary: [
      "Device API for the address book: GET /api/v1/addresses returns the approved book plus category options for the phone's location picker, and POST submits a new address \u2014 a parent/admin's lands approved, anyone else's lands pending for admin approval \u2014 with a duplicate check.",
    ],
  },
  {
    version: "0.303.0",
    summary: [
      "The calendar event \"Where\" field is now a saved-address picker: tap to browse your address book (grouped by category), or start typing to filter by name or address, then pick to fill in the full address. Typing a brand-new address offers to save it for next time, with a \"did you mean?\" check against what you already have.",
    ],
  },
  {
    version: "0.302.0",
    summary: [
      "Address categories now include the event types from the add-event picker (Appointment, Medical / Dental, Class, Work shift, Birthday), alongside General, your custom event types, and your calendars.",
    ],
  },
  {
    version: "0.301.0",
    summary: [
      "New Admin \u2192 Addresses: a shared address book. Add a place with a friendly name, full address, and a category (drawn from your event types and subscribed calendars). The intake pop-up has \"Save & add another\" for entering several at once and warns when an address looks like one you already saved; the list is grouped by category and editable. Calendar events will be able to pick from these next.",
    ],
  },
  {
    version: "0.300.0",
    summary: [
      "Corrected /api/v1/auth/login: it is not vestigial \u2014 the app's unlock flow re-verifies a locked phone's password through it \u2014 so it and its login-proof stay. Only the genuinely dead verifyLoginProof (used solely by the removed enrollment path) was dropped.",
      "Rewrote docs/API.md to document the current onboarding (/auth/join, /auth/join/check, /auth/forgot), /auth/login as the unlock password check, and the retired enrollment-code flow.",
    ],
  },
  {
    version: "0.299.0",
    summary: [
      "Retired the legacy enrollment-code path now that phones onboard with an invitation code (POST /auth/join): removed the /api/v1/auth/enroll endpoint, the EnrollmentCode table, and the code-issuing helpers. Managing enrolled phones \u2014 the admin \"Phone app\" panel \u2014 is unchanged.",
    ],
  },
  {
    version: "0.298.0",
    summary: [
      "Deleting a repeating task from Admin \u2192 Tasks now asks for confirmation first.",
      "Retired the web /join page and its redeem flow \u2014 onboarding is fully app-based (invitation code in the Kairos app). Invite and reset emails no longer carry the \"on a computer\" link.",
    ],
  },
  {
    version: "0.297.0",
    summary: [
      "Editing a recurring task now updates the series in place, so completed occurrences are preserved (kept to the last 2, per the recurring-history cap) instead of being cleared.",
    ],
  },
  {
    version: "0.296.0",
    summary: [
      "Task editing (backend): endpoints to fetch a task\u2019s editable form, update it (full edit, including converting between one-off and recurring), and delete it \u2014 a recurring occurrence resolves to its whole series, so editing or deleting affects the series. Parents/admins can act on any task; others only their own. App edit UI is next.",
    ],
  },
  {
    version: "0.295.0",
    summary: [
      "Task alerts (backend): a task \u2014 and a recurring template \u2014 can carry an alert time (minutes from midnight), recurring occurrences inherit it, and the upcoming feed returns each person\u2019s task alerts for the app to schedule. The phone-side time picker is the next step.",
    ],
  },
  {
    version: "0.294.0",
    summary: [
      "Recurring tasks can be created from the phone app: the task-add endpoint accepts a recurrence (frequency, interval, weekdays, ends) and builds a repeating template. The admin form and the app now share one recurring-task core.",
    ],
  },
  {
    version: "0.293.0",
    summary: [
      "Recurring tasks now carry a flag the app shows as a repeat icon in the task list, and recurring history stays light \u2014 only the last 2 completed occurrences per recurring task are kept; older ones are pruned.",
    ],
  },
  {
    version: "0.292.0",
    summary: [
      "The invitation code in emails now copies as exactly the 8 characters (dropped the display letter-spacing that a few email clients folded into the copied text).",
    ],
  },
  {
    version: "0.291.0",
    summary: [
      "Invitations are now a short 8-character code you can text, read aloud, or paste. Entering it in the app runs the full setup: create a password (new person), confirm it (add a phone), or set a new one (reset), then enrolls the device.",
      "Household admin: each person now has an \u201cAdd a phone\u201d action (a confirm-password code that doesn\u2019t reset other devices) next to \u201cReset password\u201d; the invite box shows the code prominently; and the old separate enrollment-code generator is gone (the device list and revoke stay).",
    ],
  },
  {
    version: "0.290.0",
    summary: [
      "Invite and reset emails no longer show a button that email apps silently disable (they strip app links). Instead they show the invite as copyable text with a clear \u201copen the app, paste this\u201d instruction, so it actually works.",
      "The invite link shown in Household admin is now the app link (kairos://\u2026), so you can text it to someone and it opens the app on tap \u2014 messaging apps allow app links even though email doesn\u2019t. It still carries only the token, never your server address.",
    ],
  },
  {
    version: "0.289.0",
    summary: [
      "Household admin: a person\u2019s email is locked until you tap Edit, so it can\u2019t be changed \u2014 or used for an invite \u2014 without saving.",
      "Self-service password reset (backend): a forgot-password request emails a single-use reset link to the address on file; the link sets a new password and enrolls the phone. Invites now carry a purpose, so a reset always sets a new password while a normal invite confirms an existing account.",
    ],
  },
  {
    version: "0.288.0",
    summary: [
      "Join endpoint returns a clearer error the app can show when a returning user\u2019s password doesn\u2019t match, instead of a session-expiry code.",
    ],
  },
  {
    version: "0.287.0",
    summary: [
      "One-link onboarding (backend): a public join endpoint lets the app set a new account\u2019s password (or confirm an existing one) and enroll the phone in one step, and invite emails now open the app. Your server address never leaves the household \u2014 the link carries only the invite. The phone-side flow is next.",
    ],
  },
  {
    version: "0.286.0",
    summary: [
      "The app now knows an event\u2019s reminder recipients, so a person can open an event, edit it, and turn off just their own reminder \u2014 without affecting anyone else\u2019s.",
    ],
  },
  {
    version: "0.285.0",
    summary: [
      "Recurring tasks: set up a repeating to-do (daily, weekly on chosen days, or monthly) that ends never, after a number of times, or on a date. It appears on the right days automatically.",
    ],
  },
  {
    version: "0.284.0",
    summary: [
      "Web event editor now sets reminders and who receives them. Each person has a bell \u2014 green means notified, a red slashed bell means not \u2014 off by default, so you choose exactly who\u2019s reminded. Editing an event shows its current reminders and recipients.",
    ],
  },
  {
    version: "0.283.0",
    summary: [
      "Groundwork for choosing who gets an event's reminders: each event now tracks its reminder recipients (the app sets these; per-person control on the web is next).",
    ],
  },
  {
    version: "0.282.0",
    summary: [
      "The \"Other\" calendar event type is now \"Medical / Dental\", selectable on the web, and these events are red for everyone by default.",
    ],
  },
  {
    version: "0.281.0",
    summary: [
      "The reminders feed the app reads now includes each event's location, so a calendar reminder can offer a \"Navigate\" action that opens the spot in your maps app.",
    ],
  },
  {
    version: "0.280.1",
    summary: [
      "Updated the email library (Nodemailer 7 \u2192 9) to a fully patched release, clearing several dependency advisories. Kairos was never exposed to them \u2014 it doesn't use the affected send options \u2014 but staying on a maintained, patched version is the right default. Email behavior is unchanged.",
    ],
  },
  {
    version: "0.280.0",
    summary: [
      "Security hardening (from a source review): subscribed calendar feeds are now fetched with SSRF protection \u2014 private, loopback and link-local addresses are refused, every redirect is re-checked, and the response size is capped.",
      "Mobile API throttling no longer relies on a spoofable forwarded-IP header alone: sign-in is also limited per account, enrollment per code, and re-auth per device; Cloudflare's real-client-IP header is preferred when present.",
      "Every /api/v1 route is verified at build time to authenticate (or be explicitly public), so a new route can't ship unguarded.",
      "Device last-seen timestamps are updated at most every 15 minutes instead of on every request.",
    ],
  },
  {
    version: "0.279.1",
    summary: [
      "Spelling: American forms throughout \u2014 \"color\" \u2192 \"color\", \"personalise\" \u2192 \"personalize\", \"behaviour\" \u2192 \"behavior\".",
    ],
  },
  {
    version: "0.278.1",
    summary: [
      "Added a device endpoint the app uses to schedule reminders: upcoming events (next ~30 days) that carry reminders, with recurring events expanded to their occurrences.",
    ],
  },
  {
    version: "0.277.0",
    summary: [
      "Groundwork for per-event reminders: events can now carry their own reminder times, and each event type can set a default reminder (the editors to set them come next).",
    ],
  },
  {
    version: "0.276.4",
    summary: [
      "Added a device endpoint (event types) that the phone app's notification settings use.",
    ],
  },
  {
    version: "0.276.3",
    summary: [
      "Added a device endpoint so the phone app can set a person's profile photo and its framing (same storage the web profile uses, so it shows everywhere).",
    ],
  },
  {
    version: "0.276.2",
    summary: [
      "Admin \u2192 Appearance: fixed the dark-mode toggle, which sat on the wrong side and slid out of frame.",
      "Added a device endpoint so the phone app can set a person's color (their ring, calendar, and everywhere it shows).",
    ],
  },
  {
    version: "0.276.1",
    summary: [
      "Admin \u2192 Appearance: a color theme (teal, olive drab, green, blue, purple, pink, orange, or red) and dark mode for the whole household's web view. The accent, sidebar, buttons, highlights and \u2014 in dark mode \u2014 the backgrounds and text all follow the choice. The phone app keeps its own per-device setting.",
    ],
  },
  {
    version: "0.275.0",
    summary: [
      "Admin \u2192 Tasks: a new admin page listing every one-off task across the household. Tap the pencil (top-left) to edit the whole list, then rename, re-date, reassign, or delete any task.",
      "Admin \u2192 School: assignments and tests can now be edited (title, type, subject or class, and due date), not just deleted \u2014 tap the pencil on any item.",
    ],
  },
  {
    version: "0.274.0",
    summary: [
      "Hid the Game time section from the sidebar (kept for a future enhancement).",
    ],
  },
  {
    version: "0.273.1",
    summary: [
      "Tasks (web): the pop-up's close (\u00d7) button now sits in the true top-right corner.",
    ],
  },
  {
    version: "0.273.0",
    summary: [
      "Tasks: parents and admins now see (and can assign to) everyone, including each other. On the web Tasks page, tapping a person opens their tasks in a pop-up, and assigning uses the same Add task button as the home dashboard.",
    ],
  },
  {
    version: "0.272.0",
    summary: [
      "Tasks: added a Tasks page to the web (sidebar) \u2014 a card per person; tap a card to see their open and completed tasks, tick them off, and assign a new one. New checkbox-style Tasks icon (distinct from Chores).",
    ],
  },
  {
    version: "0.271.0",
    summary: [
      "Tasks: added a device API for the app \u2014 GET /api/v1/tasks (assigned general tasks by person, open + complete) and POST /api/v1/tasks/add. Completing reuses the task endpoints. Tasks default their due date to today so they land on the home page.",
    ],
  },
  {
    version: "0.270.0",
    summary: [
      "School API: /api/v1/school now returns meId (so the app can tell your own work from a child's), and added POST /api/v1/school/rename.",
    ],
  },
  {
    version: "0.269.0",
    summary: [
      "School: added a device API for the app \u2014 GET /api/v1/school (classes, open work, and per-term progress, scoped a child to themselves and a parent to their kids) plus add/delete. Completing work reuses the task endpoints. The web School page is unchanged.",
    ],
  },
  {
    version: "0.268.0",
    summary: [
      "Family goal: added a device API so the app's Family goal card can open a full co-op screen \u2014 see children's progress, propose rewards, vote, and (for parents/admins) select/grant/remove. Shared cores; the web co-op page is unchanged.",
    ],
  },
  {
    version: "0.267.0",
    summary: [
      "Characters: added the final 8 sprites (Nibbles; the WW2 set \u2014 Victory Vip, Wingsley, Pluck; and the Imaginary set \u2014 Mozzle, Glimbit, Grobble, Zephra). The full 52-creature roster now has art.",
    ],
  },
  {
    version: "0.266.0",
    summary: [
      "Characters: added sprites for 18 more creatures (3 Modern, 8 '80s/'90s, and the 7 Vintage cartoons incl. two new ones \u2014 Eugene and Knox). Removed the placeholder Arcade Wyrmlet (the dragons cover it).",
    ],
  },
  {
    version: "0.265.0",
    summary: [
      "Characters: added the Dragon era with 7 dragons (Rosewyrm, Nightscale, Frostwyrm, Tidewyrm, Sunscale, Blazewyrm, Ferndrake) and their sprites, plus the dragon egg.",
    ],
  },
  {
    version: "0.264.0",
    summary: [
      "Characters: expanded the creature roster to the full 44 across Modern, '80s/'90s, Arcade, Vintage, WW2, and Imaginary (dropped the unused Dragon era, added Imaginary). Sprites can be added under /public/companions/<id>/ as they arrive.",
    ],
  },
  {
    version: "0.263.0",
    summary: [
      "Companion sprites: replaced the catch-all /api/v1/companions/[...] route (whose folder name broke file uploads and may have kept the app showing the egg) with a plain /api/v1/companion-sprite?p=\u2026 route. The old bracketed route folder should be deleted.",
    ],
  },
  {
    version: "0.262.0",
    summary: [
      "Companion sprite endpoint: tries more candidate public paths and logs where it looked when a sprite isn't found, to pin down why the app shows the egg fallback.",
    ],
  },
  {
    version: "0.261.0",
    summary: [
      "Characters API: /api/v1/characters now includes the season name and the segmented XP-bar cells; added /api/v1/characters/collection (the gallery, grouped by era, owned vs mystery). Made the companion sprite endpoint resolve /public robustly.",
    ],
  },
  {
    version: "0.260.0",
    summary: [
      "Characters API: the app's /api/v1/characters now also returns the family-goal status, and a new POST /api/v1/characters/hatch lets a device hatch its own ready egg (new creature or deepen). Extracted a shared hatch core; the web hatch button is unchanged.",
    ],
  },
  {
    version: "0.259.0",
    summary: [
      "Characters: added a device API for the app \u2014 GET /api/v1/characters returns the signed-in person's own character sheet (companion, level, season tier, stats, streak, mastery), and GET /api/v1/companions/* serves companion art to enrolled devices.",
    ],
  },
  {
    version: "0.258.0",
    summary: [
      "Internal: fixed the three long-standing type errors in the scheduled-workout query by giving the logged-set lookups explicit types (no behavior change).",
    ],
  },
  {
    version: "0.257.0",
    summary: [
      "Workouts admin: the HIIT/CrossFit instructions box now hints \"example: 100 thrusters\u2026\" instead of \"How the workout goes\u2026\".",
    ],
  },
  {
    version: "0.256.0",
    summary: [
      "Calendar: fixed the holiday color shown in the app's color picker (it was showing the family color, not the holiday color). Moved the Family calendar color picker into Admin \u2192 Calendar, and choosing a color now asks to confirm before saving (Cancel keeps the previous one).",
    ],
  },
  {
    version: "0.255.0",
    summary: [
      "Groceries (app): a device can now only remove a shopping item it added; parents and admins can remove anything. Enforced on the device remove endpoint. The web board is unchanged.",
    ],
  },
  {
    version: "0.254.0",
    summary: [
      "Groceries: napkins, paper towels, bottled water, and protein now show real picture icons. The saved/shopping lists and the admin catalog are sorted alphabetically. Re-run \"Re-sync catalog\" (or re-add) to refresh existing items to the new icons.",
    ],
  },
  {
    version: "0.253.0",
    summary: [
      "Grocery icons: items with no matching emoji now get a small drawn glyph instead of a generic box \u2014 napkins and bottled water are the first two. Re-run \"Re-sync catalog\" (or re-add) to refresh existing items to the new glyphs.",
    ],
  },
  {
    version: "0.252.0",
    summary: [
      "Groceries: adding an item now matches the catalog case-insensitively, so \"napkins\" and \"Napkins\" (or \"bottled water\" and \"Bottled Water\") are the same item \u2014 the first spelling wins. A new admin \"Re-sync catalog\" button merges any existing duplicates that differ only by case or spacing and refreshes every item's icon from its name. Napkins no longer guess a place-setting icon. Added a device route to move a saved item to a different store (for the app's item editor).",
    ],
  },
  {
    version: "0.251.1",
    summary: [
      "Grocery icons: a much bigger, better food pool for auto-guessed item icons, and fixes to some wrong guesses (napkins no longer show the toilet-paper roll). Icons are assigned on the server, so this improves both the web and the app.",
    ],
  },
  {
    version: "0.251.0",
    summary: [
      "Groceries is now reachable from the phone app: added the self-serve device API for the shared shopping list \u2014 read the whole board (stores, saved list, active trips, catalog, roster), add items (with the catalog's remembered store), start a store's shopping trip, tick items bought, and complete a trip. The grocery logic moved into a shared core so the web and the app run the exact same rules; store/catalog editing stays web-admin only.",
    ],
  },
  {
    version: "0.250.2",
    summary: [
      "Reading now works by the page you're on: enter what page (or chapter) you're up to and how far you've read is figured out from that for scoring \u2014 paging back and forth never double-counts, each page counts once. Mark finished completes the book to 100%. Bookmark was dropped as redundant with Shelve; the bookshelf is now To read / Read, and a shelved book shows where you left off so you resume there.",
    ],
  },
  {
    version: "0.250.1",
    summary: [
      "Reading now tracks a book's optional author and its size in pages and/or chapters (one required, both allowed). Set a book aside two ways: bookmark it to keep your place and resume later, or shelve it to save for later. A new bookshelf groups everything into To read / Bookmarked / Read, and moving a book back to the queue resumes from your last logged page. The web reading page is now a per-person card you open to see that person's books and shelf. Reading still feeds the Scholar stat. Adds the self-only /api/v1/books surface for the mobile app.",
    ],
  },
  {
    version: "0.249.0",
    summary: [
      "Mobile app: parent admins can now approve, unapprove, edit, and delete transactions and set starting funds from the phone (everything the web Money admin does except CSV import), and the home dashboard shows a reminder banner when money or Bible-reading rewards are waiting. Backed by new device-authed admin routes; the shared web tablet still keeps these behind the PIN.",
    ],
  },
  {
    version: "0.248.0",
    summary: [
      "Mobile app: added the Money section — a per-person ledger with running balances, add a deposit or payment, and (for parent admins) approve the month's Bible-reading rewards right from the phone. Backed by new device-authed API routes; no change to the web Money page.",
    ],
  },
  {
    version: "0.247.0",
    summary: [
      "Class meetings now show per-person attendance markers (attended / did not attend / unknown), the same as sport events — driven by each person's class check-in.",
    ],
  },
  {
    version: "0.246.0",
    summary: [
      "Event detail no longer shows a color dot next to attendee names, and multi-person names now left-align to a common start position.",
    ],
  },
  {
    version: "0.245.0",
    summary: [
      "Attendance markers now bottom-align to each name's baseline.",
    ],
  },
  {
    version: "0.244.0",
    summary: [
      "Attendance markers now sit bottom-aligned with each name.",
    ],
  },
  {
    version: "0.243.0",
    summary: [
      "Web calendar now shows per-person sport attendance too: one name per line with a green/red/grey person marker to the left, in the day schedule and event details.",
    ],
  },
  {
    version: "0.242.0",
    summary: [
      "Sport events now carry per-person attendance (attended / did not attend / unknown) for everyone on the event, shown as a marker beside each name.",
    ],
  },
  {
    version: "0.241.0",
    summary: [
      "Fixed \"did not attend\" so it actually shows (it now appears on the calendar and the home dashboard). Log-a-different-workout gained muscle-group data for the new step-by-step logging flow.",
    ],
  },
  {
    version: "0.240.0",
    summary: [
      "Answering \"No\" to a sport prompt now shows \"Did not attend\" on the event, with a red marker in the calendar detail and agenda.",
    ],
  },
  {
    version: "0.239.0",
    summary: [
      "Logging a one-off workout: HIIT/CrossFit now lists your named workouts (shared library incl. Hero, plus your own) and logs the chosen one as its type's result.",
    ],
  },
  {
    version: "0.238.0",
    summary: [
      "Logging a HIIT/CrossFit workout now asks for the one result its type calls for — a time for \"for time\", rounds for AMRAP, otherwise total reps — instead of not being loggable.",
    ],
  },
  {
    version: "0.237.0",
    summary: [
      "HIIT/CrossFit is now a choice when logging a one-off workout.",
    ],
  },
  {
    version: "0.236.0",
    summary: [
      "You can now rename or delete your custom workout exercises, and each personal workout's own custom exercises are listed for editing.",
    ],
  },
  {
    version: "0.235.0",
    summary: [
      "Personal workout builder now edits existing workouts too, pulls exercises from the HIIT/CrossFit pool only, and its time cap applies only to the workout types that use one.",
    ],
  },
  {
    version: "0.234.0",
    summary: [
      "Groundwork for personal workouts: you can create your own HIIT/CrossFit workouts, they show under a 'Personal' section when browsing, can be shared to another person (who gets their own copy), and you can add custom movements that appear only in your own menus. The app screens for this land next.",
    ],
  },
  {
    version: "0.226.0",
    summary: [
      "Confirming a sport event now counts it for the day the event happened, not the day you tapped 'Yes' \u2014 so a late Saturday game you confirm Sunday morning stays in Saturday's week instead of showing up in the new week.",
    ],
  },
  {
    version: "0.225.0",
    summary: [
      "Sporting-event 'did you do this?' prompts now only appear on the home dashboard after the event has actually finished, instead of showing all day for events that haven't happened yet.",
    ],
  },
  {
    version: "0.221.0",
    summary: [
      "Fixed calendar events showing a grey broken-image icon (and a washed-out color) on first load. Event background art now stays hidden until it actually loads, so events without art just show their color cleanly.",
    ],
  },
  {
    version: "0.207.0",
    summary: [
      "Your personal reading plan is no longer a separate button on your page. When you have a plan, the day's reading now shows right in the Bible reading section as 'Personal bible reading', ready to check off. Create or change your plan on the Bible reading page.",
    ],
  },
  {
    version: "0.205.0",
    summary: [
      "Tidied the personal Bible page: the 'Mark what you've read' section is now called 'Manual checklist', and the small helper notes under it and 'Your plan' have been removed.",
    ],
  },
  {
    version: "0.184.0",
    summary: [
      "Sport events from your calendars and subscribed feeds no longer count as a workout automatically \\u2014 they always ask whether you did it, and only count once you confirm.",
      "Sport events now land on the day they actually happened (an evening game no longer slips onto the next day), and \\\"this week\\\" is a clean Sunday\\u2013Saturday.",
      "Weight calculator: the barbell is drawn true to life \\u2014 a narrow shaft between the collars, then the sleeves running out to the ends \\u2014 and there's a new Olympic EZ-curl bar (19 lb).",
      "Chores weekly rotation: a green check appears beside each completed chore, and a chore that's past due and still not done shows in red.",
      "Renamed \\\"Dashboard\\\" to \\\"Home\\\" in the side menu.",
    ],
  },
  {
    version: "0.183.0",
    summary: [
      "On the personal calendar's week, day, 3-day, and agenda views, tap the month name to drop a small month calendar \\u2014 with a colored dot on each day that has something on it \\u2014 and jump straight to any date.",
      "Renamed the color options for clarity: the on/off is now \\\"Customise\\\", and how others' events look is a simple \\\"Custom\\\" or \\\"System\\\" choice.",
    ],
  },
  {
    version: "0.182.0",
    summary: [
      "Personalize colors now covers the rest of your calendar: pick your own color for each custom event type (like a sports schedule) and for each subscribed calendar.",
      "As before, each color has an Auto option to fall back to the shared default.",
    ],
  },
  {
    version: "0.181.0",
    summary: [
      "Your personal calendar can now be recolored to your taste: turn on Personalize colors in the options panel to set your own colors for appointments, class, work, birthdays, and holidays.",
      "Choose how other people's events look to you \\u2014 in their own colors, all in one grey, or exactly as the shared wall tablet shows them.",
      "You can also set your own color for the current-time line.",
      "Day view is cleaner: it no longer labels the column with your name (you already know it's you), and the top now shows just the month, with the weekday and date on the day itself.",
    ],
  },
  {
    version: "0.180.0",
    summary: [
      "When you're signed in on your own phone, the calendar is now your own: it opens to just your events, remembers how you like it, and stays separate from the shared wall tablet.",
      "Five ways to look at it \\u2014 Month, Week, 3 days, Day, and an Agenda list \\u2014 chosen from a new options panel on the right.",
      "That panel also lets you add other people, the whole family, school work, and any subscribed calendars to your view; whatever you tick is remembered for next time.",
      "It starts with just you and your school work showing, and the family turned off, so it's uncluttered until you add more.",
    ],
  },
  {
    version: "0.179.0",
    summary: [
      "On the household page, each person now has a Phone app panel to set up the mobile app on their phone.",
      "Generating an enrollment code shows it once as both a short code and a QR to scan; it expires in a few minutes and can only be used once.",
      "The same panel lists the phones already set up for that person, when each was last active, and lets you remove any of them \\u2014 removing one signs that phone out for good.",
      "Setting up a phone is separate from a web password: a person can have one, both, or neither.",
    ],
  },
  {
    version: "0.178.0",
    summary: [
      "Fixed: on the household page, typing an email and pressing Send invite now saves that address and emails the invite in one step, instead of quietly ignoring an unsaved address and only showing a link.",
      "When an invite can't be emailed, the page now says why \\u2014 no email set up, or the send failed \\u2014 rather than silently falling back to a link.",
      "Closed a confusing invite-link issue: once an invite has been used or has expired, opening its link now shows a clear \"already used or expired\" message instead of re-opening the password screen.",
      "Confirmed and hardened invite links: each is single-use, random and unguessable, stored only in scrambled form, expires after 7 days, and is invalidated the moment a password is created or a new link is issued.",
    ],
  },
  {
    version: "0.177.0",
    summary: [
      "Mobile groundwork: the phone app's identity model is settled \\u2014 each phone enrolls to one person and carries that person's identity, with no per-person password. The wall tablet stays a shared, no-login screen.",
      "Added the first pieces of the phone app's connection (`/api/v1`): a phone redeems a one-time code a parent generates to get signed in, can refresh or sign itself out, and can ask who it's signed in as. A version check is included so the server can ask an outdated app to update.",
      "Enrollment codes are short-lived and single-use, shown once as a short code (also QR-able); only a scrambled form is stored, never the code itself. A phone's saved credential is stored the same way and can be rotated or revoked at any time.",
      "This app connection does its own check on every request and is the only part of the site that can safely sit in front of the main sign-in wall \\u2014 nothing else changed about how the website is protected.",
      "The button for a parent to generate a code and see a person's phones is the next step; the connection and its safeguards land first.",
    ],
  },
  {
    version: "0.176.0",
    summary: [
      "Hardening: sign-in and admin cookies are now marked Secure when the site is served over HTTPS, so they can't leak over a plain connection. This is detected automatically; it can be forced on or off with COOKIE_SECURE if needed.",
      "Hardening: an expired admin unlock now takes effect immediately as you move around the admin area, instead of lingering until the next full page load. The unlock also now lasts four hours rather than eight.",
      "Hardening: uploaded profile photos are checked to be real images, not just files with an image name.",
      "Hardening: sign-in attempts are now rate-limited per source address as well as per account.",
      "Hardening: server actions can be restricted to known site addresses with ALLOWED_ORIGINS, and the mail library was updated to a patched release.",
    ],
  },
  {
    version: "0.175.0",
    summary: [
      "Fixed the sidebar not appearing until a manual refresh. The page frame (sidebar and top bar) is now always present and decides its own visibility as you move around, instead of being decided once on the server and getting stuck. This also fixes it going missing after closing the admin menu.",
      "Removed the Dashboard button from the create-password screen.",
      "Hardening: API routes are now protected by default \u2014 only the avatar-image route is public \u2014 so a new endpoint can't be left unprotected by accident.",
    ],
  },
  {
    version: "0.174.0",
    summary: [
      "Web now correctly defaults to the shared view; only phones and the app default to personal. The admin toggle still overrides per device.",
      "Auth verification pass: found and fixed two more places with the same refresh-needed bug as sign-in \u2014 accepting an invite, and signing out \u2014 so both now land you in the right place immediately. Locking admin now clears the admin bar right away too.",
    ],
  },
  {
    version: "0.173.0",
    summary: [
      "Signing in now lands you fully in the app \u2014 the sidebar and your personal view appear right away instead of only after a refresh (login now does a full navigation so the page frame reloads with your session).",
      "Phones and the app default to the personal view once signed in; the shared wall tablet (which doesn't sign in) stays on the whole-household view. An admin can still pin either mode per device.",
      "Removed the Dashboard button from the sign-in screen \u2014 it now shows only the login form.",
    ],
  },
  {
    version: "0.172.0",
    summary: [
      "Security fix: the sign-in gate is now enforced in middleware on every request. Previously it lived only in the page layout, which a client-side navigation could skip \u2014 so a link back to the dashboard from the login screen could open the site without signing in. Closed.",
      "Going public now uses two container variables \u2014 REQUIRE_LOGIN=true and SESSION_SECRET \u2014 which the gate reads to enforce on every navigation. The Device settings page now shows whether this edge enforcement is actually active, so the app can't give a false sense of being locked down.",
    ],
  },
  {
    version: "0.171.0",
    summary: [
      "Security hardening (F1): the admin area can no longer be left open by accident when the app is public. Requiring sign-in now can't be turned on until an admin PIN is set, and if an install is ever public without a PIN, admin fails closed (locked) instead of open. No change to a private LAN tablet with no PIN.",
    ],
  },
  {
    version: "0.170.0",
    summary: [
      "Security hardening (F2, part 2): the shared chore/task pool now checks ownership too. Once login is required, a person can claim and complete tasks and always-open chores only for themselves; an unclaimed pool item is still grabbable by anyone (you claim it for yourself first). Admins and the shared tablet are unchanged, as is today's open mode.",
    ],
  },
  {
    version: "0.169.0",
    summary: [
      "Security hardening (F2): personal actions \u2014 logging money, workouts, school work, game time, reading, and the like \u2014 now check ownership on the server, so once login is required a signed-in person can only act for themselves (an admin, and the shared tablet, still act for everyone). No change to how the shared wall tablet works today.",
    ],
  },
  {
    version: "0.168.0",
    summary: [
      "New weight calculator on the personal Workouts page. Tap the plates and they load onto a drawn barbell \u2014 bumpers, steel, and fractional plates in their real colors and to scale \u2014 with the total (bar included) shown big underneath. Each tap adds a pair, one per side, and you can pick a 45 or 15 lb bar",
      "(Saving your bar and plate set in personal settings is the next step \u2014 for now it opens with the full set and a 45 lb bar.)",
    ],
  },
  {
    version: "0.167.0",
    summary: [
      "Personal Workouts page reworked: it no longer jumps into logging. The weight graph sits at the top with larger, readable weight numbers on the side, and it defaults to today's lifting workout \u2014 or, if today isn't a lifting day, the next day that is",
      "If you have no logged lifts, the graph gives way to your week's workouts by count (ran 3\u00d7 \u00b7 4 mi, and so on). That weekly readout also sits under the graph when you do have lifts",
      "The person's avatar and name are gone from this page (it's already just you), and the edit-plan / log / rest / browse / recent actions sit below",
    ],
  },
  {
    version: "0.166.0",
    summary: [
      "Workouts personal view: on a signed-in personal device the Workouts page shows just you and opens straight into your workout detail \u2014 landing on a stacked list of today's workouts, each expanded and ready to log, with no grid to tap through",
      "The Dashboard icon now stays highlighted on the personal home (which lives at your own page), and tapping it takes you there",
      "Cleaned up the \u201clog a different workout\u201d section on the Workouts page to match the rest of the app",
    ],
  },
  {
    version: "0.165.0",
    summary: [
      "Personal home rewritten: on a signed-in personal device the home now opens straight onto your card contents instead of the little summary tile. Your completeness bars sit at the top, then your day's tasks, reminders (including your shopping-cart line), the up-for-grabs and always-open chores that were missing, and today's schedule",
      "The shared wall tablet home is unchanged",
    ],
  },
  {
    version: "0.164.0",
    summary: [
      "Character page shows just you on a personal device, and your character now lives here \u2014 the creature and its hatch controls moved off the home card onto this page",
      "Tidied the personal home: dropped the \u201cpersonal view \u2014 {name}\u201d tag and the red overdue banner (the overdue banner still shows on the shared tablet)",
    ],
  },
  {
    version: "0.163.0",
    summary: [
      "Personal view is now role-aware for School, Chores, Game time, and Money: a signed-in child sees only their own, while a parent sees themselves and the children too, so they can check what the kids have assigned. The shared wall tablet still shows everyone",
      "Money hides itself: on a personal device the Money tab (and page) disappears for someone who has no transactions",
    ],
  },
  {
    version: "0.162.0",
    summary: [
      "Personal view continued: on a signed-in personal device the School page shows only your classes, assignments, and tests, and the chores \u201cThis week\u201d and \u201cWeekly rotation\u201d show only you. Shared chores and the household counts are unchanged, and the shared wall tablet still shows everyone",
    ],
  },
  {
    version: "0.161.0",
    summary: [
      "Personal view, first pages: on a signed-in personal device the Reading and Game time pages now show just you. The shared wall tablet still shows everyone",
    ],
  },
  {
    version: "0.160.0",
    summary: [
      "Weights graph reads in real gym numbers now: common barbell loads (45, 95, 135, 185\u2026) are labeled on the side with lighter lines filling in between, starting at your lowest logged lift",
      "The graph is weights only \u2014 sport has come off it",
    ],
  },
  {
    version: "0.159.0",
    summary: [
      "Logging a workout is one tap fewer: opening a scheduled workout now shows the weight/time boxes straight away instead of a Complete-then-reveal step, and the button reads for what you\u2019re logging (\u201cLog weight\u201d, \u201cLog time\u201d\u2026)",
      "The weights graph now reads in real gym numbers \u2014 the left scale steps in plate-sized amounts (45, 90, 135\u2026) starting at your lowest logged lift, instead of odd values like 191 or 212. An unusual max just sits between lines; tap the dot for the exact weight",
      "Chores page now shows an \u201cAlways open\u201d section counting how many times each up-for-grabs chore has been done today and this week",
      "Tidied the person cards: removed the \u201cMissed\u201d section, the week calendar at the bottom, and some explanatory blurbs",
      "Renamed the Bible \u201cHow far we\u2019ve come\u201d heading to \u201cFamily reading\u201d",
    ],
  },
  {
    version: "0.158.0",
    summary: [
      "The shopping checklist now has its own page. Tapping a store’s trip (or the line on your dashboard card) opens a full, focused list to tick off — no longer sharing the screen with the add box and the other stores",
      "On the main groceries page you can now drag items to reorder them within a store, or drag one onto a different store to move it there — grab the handle on the left of each item",
      "Dropped the separate ‘Drop’ button — ‘Complete trip’ covers it: finish with nothing ticked and everything simply goes back to the list",
    ],
  },
  {
    version: "0.157.0",
    summary: [
      "Groceries now works in shopping trips, one per store. Tap Shop on a store, pick who’s going, and that store’s list becomes their trip — even on one outing, each store stays its own trip",
      "Whoever is shopping gets a line on their dashboard card (“Shopping Costco 3/8”) that opens their cart. The cart only opens on that person’s own device; on the shared hub and everyone else’s, the store just shows who’s shopping and their progress",
      "While shopping, the whole list stays put — checked items show as done rather than vanishing — until you tap Complete trip. Completing drops the purchased items and returns anything you didn’t get to the saved list for next time",
      "Anything added while a trip is live drops straight into that trip. A trip can also be dropped if the run doesn’t happen, which puts everything back and reopens the store for anyone",
    ],
  },
  {
    version: "0.156.0",
    summary: [
      "Adding a grocery item is simpler: no more store drop-down. Type or tap the item, and a small pop-up asks which store to buy it at — tap the store and it drops into that store’s list. The item’s usual store is offered first",
      "Fixing a misspelled (or re-iconed) item in the admin catalog now also corrects it on the list itself, not just for future adds",
      "Admin grocery edits now flash green for a moment to confirm the change saved",
      "On a personal device the person signed in is quietly logged as who asked for an item; on the shared hub items stay unassigned",
    ],
  },
  {
    version: "0.155.0",
    summary: [
      "Groceries redesigned into two clear steps. The main page is now the list: add what you need (start typing and past items pop up to tap, or add something new in one go), with everything grouped under the store you\u2019d buy it at",
      "Each store has its own \u201cShop\u201d button. Tapping it opens a focused, big-button checklist of just that store\u2019s items \u2014 made for holding a phone in the aisle. Tick something off and it leaves the list right away, with a running \u201c3 of 8\u201d progress and an Undo in the basket if you tap the wrong thing",
      "The admin area now lets you fully edit groceries: rename a store or item, change its icon, set which store an item belongs to by default, hide it, or delete it (a store can be deleted once its list is empty)",
    ],
  },
  {
    version: "0.154.0",
    summary: [
      "A photo\u2019s adjusted framing now shows everywhere it appears \u2014 the dashboard cards, the calendar people row, workouts, and the side menu \u2014 not just in some places",
      "Tapping your photo or name in the side menu now opens your profile, where you edit the picture and its framing (no need to go through your dashboard card). Signing out is still the separate icon",
    ],
  },
  {
    version: "0.153.0",
    summary: [
      "Profile photo positioning now lets you move the picture freely and zoom in or out, instead of only nudging it a little \u2014 much better for images (like transparent PNGs) that don\u2019t fill the whole circle. Drag to move, use the slider to zoom, Reset to re-centre",
      "Uploaded photos now sit on a faint tint of the person\u2019s color, so a picture with a see-through background still reads as a filled circle",
    ],
  },
  {
    version: "0.152.0",
    summary: [
      "Homework and other school work on the calendar now tell you which class they\u2019re for \u2014 hovering shows the class name (instead of just \u201cHomework\u201d), and the pop-up card names the class too",
    ],
  },
  {
    version: "0.151.0",
    summary: [
      "Profile photos can now be repositioned: on the profile page, tap \u201cAdjust position\u201d and drag the picture around inside the circle to choose what shows, then Apply. It applies everywhere that person\u2019s avatar appears, and can be nudged again any time \u2014 no re-cropping",
      "Calendar: fixed the lopsided gap on the left \u2014 the filters and month now sit the same distance from the side menu as they do from the calendar",
      "The version number now shows in small text at the bottom of the side menu when it\u2019s expanded",
    ],
  },
  {
    version: "0.150.0",
    summary: [
      "Bible reading: removed the extra date that sat above the cards \u2014 the date and \u201cToday\u201d are already on each card. And stepping through days no longer nudges the cards up and down when the \u201cBack to today\u201d button comes and goes",
      "Made the calendar\u2019s top spacing match the other pages",
    ],
  },
  {
    version: "0.149.0",
    summary: [
      "Cleaned up the top of every page on phones: content now starts in a consistent spot below the corner logo, so headings, buttons, and tables no longer sit underneath it, and pages don\u2019t jump around as you move between them",
      "The date in the top-right corner is now hidden on phones (where it wasn\u2019t helpful) and on Bible reading (where the reading cards already show it)",
      "Removed two more explanatory lines \u2014 the one under personal reading and the one on workouts",
      "The \u201cSchool work\u201d filter on the calendar now uses the app\u2019s green theme when on, instead of a stray blue",
    ],
  },
  {
    version: "0.148.0",
    summary: [
      "On phones, the sidebar now tucks away into the logo in the corner: tap the logo to roll it out over the page, tap it again to roll it back up \u2014 so a narrow screen isn\u2019t eaten by the menu. Tablet and desktop are unchanged",
      "School work on the calendar now takes the color of whoever it belongs to, instead of everything being blue, with the person\u2019s name shown small beside the item",
      "Made the day/week/month dropdown on the calendar a little smaller",
    ],
  },
  {
    version: "0.147.0",
    summary: [
      "Sign-out reworked: when the sidebar is open, a sign-out icon sits next to your name, and tapping it asks for confirmation in a small popup \u2014 no more leftover box stuck in the collapsed rail",
      "Calendar: the day/week/month dropdown is back over on the right",
      "Calendar week view now shows the month rather than a day range \u2014 \u201cAugust 2026\u201d, or \u201cAug \u2013 Sep 2026\u201d across two months, or \u201cDec 2026 \u2013 Jan 2027\u201d across a year \u2014 since the day numbers are already on the grid",
    ],
  },
  {
    version: "0.146.0",
    summary: [
      "Sidebar sign-in tidied up: your name now shows in dark, readable text, and the sign-out stays tucked inside the menu instead of spilling out over the page",
      "Removed more of the small grey explanation lines that were adding clutter \u2014 on the dashboard, chores, Bible reading, personal reading, school, and the characters page",
      "The characters page now shows what you\u2019re working toward next (\u201cNext up: Tier N\u201d) in plain language instead of a vague note",
      "Fixed the date overlapping the calendar\u2019s view control: the date now correctly hides on the calendar as you move around the app, and the day/week/month dropdown sits beside the month instead of jammed in the corner",
    ],
  },
  {
    version: "0.145.0",
    summary: [
      "The top navigation bar has moved to a collapsible menu down the left side. Collapsed, it\u2019s a thin strip of icons; open it and each icon gets its page name, with the logo and current page name at the top and the collapse control at the bottom. It opens over the page rather than pushing everything across",
      "The sign-in moved into the bottom of that side menu",
      "Cleared out the clutter: the small grey explanation line under each page title is gone everywhere, and \u201cToday\u201d is no longer shown as the dashboard\u2019s title. The date now sits quietly in the top-right corner instead",
      "Calendar controls reworked to match: Today, then the \u2039 \u203a step arrows (hover for \u201cPrevious/Next\u201d), then the month and year, with day/week/month now a dropdown over on the right \u2014 and the calendar itself sits higher up the page",
    ],
  },
  {
    version: "0.144.0",
    summary: [
      "Fixed editing a class from the calendar when classes are set to admin-only: tapping a class meeting no longer falls back to the appointment editor (which could have damaged the class). It now opens the class editor, asking for the admin PIN first when needed, then opens straight into it",
    ],
  },
  {
    version: "0.143.0",
    summary: [
      "Today now stands out at a glance: its column in week view and its cell in month view get a light tint, on top of the date still being circled",
      "You can now edit a class straight from the calendar \u2014 tapping a class meeting opens the same full form used to create one, so existing classes and new ones behave identically",
      "Older \u201cClass\u201d blocks that were never a real class can be upgraded in place: open one, fill in the details, and it becomes a proper class \u2014 the old block is replaced, not duplicated",
    ],
  },
  {
    version: "0.142.0",
    summary: [
      "You can now create a full class straight from the calendar: pick \u201cClass\u201d when adding an event and the overlay opens the same form as the admin page \u2014 subject from the pool (or add a new one), term, type, color, who it\u2019s shared with, and the homework prompt \u2014 with the meeting time filled in from the slot you picked",
      "A new admin setting under School decides who can add classes from the calendar: admin only (the default) or anyone, so older kids can add their own. The setting shows plainly which way it\u2019s set",
      "Fixed a shared class only showing under the owning student: a shared class now appears the same way under every student it\u2019s shared with, not just the owner",
      "Managing subjects, terms, and class types stays admin-only",
    ],
  },
  {
    version: "0.141.0",
    summary: [
      "Bible reading now has its own icon \u2014 a book with a cross \u2014 so it\u2019s no longer just a color apart from ordinary reading. It shows in the top navigation, on the admin Bible reading page, and on the Bible reading reward badges in the money area",
    ],
  },
  {
    version: "0.140.0",
    summary: [
      "Always-open chores are now tap-to-complete right on the home dashboard: tap whoever did it and it counts for them straight away \u2014 no more claiming it to a card first, and no more error when you tick it off",
      "The same person can do an always-open chore as many times a day as it happens (e.g. refilling water), and each one earns its points",
      "When setting up an always-open chore you can now have it step aside for a set number of minutes after it\u2019s done, then come back on its own \u2014 or leave that at 0 and it simply stays up all the time",
    ],
  },
  {
    version: "0.139.0",
    summary: [
      "Removed the separate \u201cthroughout the day\u201d chore \u2014 it did the same job as an \u201calways open\u201d shared chore, which already reopens the moment it\u2019s done, so you can do it as many times a day as it happens",
      "Make repeated chores like refilling water or taking out the garbage \u201calways open\u201d instead \u2014 tap to grab it on the home dashboard, and a fresh one is up again as soon as it\u2019s finished",
    ],
  },
  {
    version: "0.138.0",
    summary: [
      "Once you have a personal reading plan, that day\u2019s personal reading now sits right beside the family reading on your day \u2014 two check-offs together under Bible reading",
      "If you don\u2019t have a personal plan, nothing changes and nothing looks missing",
    ],
  },
  {
    version: "0.137.0",
    summary: [
      "Personal Bible reading plans: create your own dated plan \u2014 pick which books to read, a start date and a chapters-per-day pace, and it lays out the daily readings just for you",
      "Tick a day off and those chapters are marked read in your own record, which feeds your coverage stats and your Wisdom \u2014 no separate bookkeeping. Your plan sits alongside the free-form \u201cmark anything read\u201d tracker",
      "Personal plans are entirely yours and never affect the family reading or the family\u2019s figures",
    ],
  },
  {
    version: "0.136.0",
    summary: [
      "More than one Bible reading plan can be published at once. Publish a plan that starts when your current one ends, and the family reading rolls straight from one into the next with nothing to do on the changeover day",
      "Each day\u2019s reading comes from whichever published plan covers it, across the whole schedule \u2014 daily cards, prompts, and coverage all follow suit",
    ],
  },
  {
    version: "0.135.0",
    summary: [
      "Personal Bible reading now follows the device mode. On a personal device the Bible page has a Family Progress / Personal Progress switch \u2014 your own coverage and tracker live behind Personal Progress; a shared device stays family-only",
      "On any device, each person\u2019s dashboard card has a Personal Bible Reading button that logs that person\u2019s own reading \u2014 so on the shared tablet anyone can record their reading from their own card, the household way chores are logged",
    ],
  },
  {
    version: "0.134.0",
    summary: [
      "Personal Bible reading now follows the device mode. On a personal device, the Bible page has a Family Progress / Personal Progress switch \u2014 your own coverage and tracker live behind Personal Progress",
      "On a shared device the Bible page stays family-only. To log your own reading there, open your own dashboard card and use the new Personal Bible Reading button under Bible reading",
      "You can only see and log your own personal reading, never anyone else\u2019s",
    ],
  },
  {
    version: "0.133.0",
    summary: [
      "Personal Bible reading (part one): when you\u2019re signed in on your own account, the Bible page now shows your own coverage below the family\u2019s \u2014 the same Old/New Testament and by-group percentage bars, in your color",
      "Mark any chapters or whole books you\u2019ve read, in any order \u2014 your own record, kept separate from the family totals",
      "Personal reading nudges your Wisdom level up slightly (a couple of XP per chapter, capped at the whole Bible), with no reward attached",
      "Scheduled personal plans (your own dated reading program) are the next part",
    ],
  },
  {
    version: "0.132.0",
    summary: [
      "New Reading section for books read for pleasure: add a book with its length in pages or chapters, then log how much you read each day and watch the progress bar fill",
      "Leisure reading is deliberately low-key \u2014 it never goes overdue and never shows as a checklist item. It just nudges your Scholar level up a little; the more (and longer) you read, the more it adds, but only slightly",
      "Reading credit is capped at each book\u2019s length, and pages and chapters are balanced so both count fairly",
    ],
  },
  {
    version: "0.131.0",
    summary: [
      "Classes can run part of a term: the class form now has optional \u201cRuns from\u201d and \u201cRuns until\u201d dates. Leave them blank to use the whole semester, or set them to run a shorter window \u2014 e.g. a class that meets only the first half",
      "These dates also work without a term, for a class on any custom start-to-end span",
    ],
  },
  {
    version: "0.130.0",
    summary: [
      "Recurring classes now ask about the semester: when a class has meeting days, the form prompts you to tie it to a term so its meetings automatically stop at the term\u2019s end date (leave it off to repeat with no end)",
      "If there are no semesters yet, you can add one right there in the class form \u2014 no need to set it up separately first",
    ],
  },
  {
    version: "0.129.0",
    summary: [
      "Share an event with more than one person: every event\u2019s add/edit form now has a \u201cShare with\u201d picker at the bottom. Shared events show on each person\u2019s calendar and appear in everyone\u2019s colors \u2014 as split bands (one stripe per person) or a single blended color",
      "The blend mixes on the color wheel, so two colors meet at a vivid hue rather than turning brown",
      "Choose bands or blend under Admin \u2192 Calendar (bands by default). Editing an event now also updates who it\u2019s shared with",
    ],
  },
  {
    version: "0.128.0",
    summary: [
      "Log a workout for an earlier day, not just today: the Log screen now has a date picker (back up to 90 days). Pick a past day to record what was done, mark it done, or mark it a rest day \u2014 it clears that day\u2019s missed prompt just like logging on the day would have",
      "Logging for today is unchanged",
    ],
  },
  {
    version: "0.127.0",
    summary: [
      "Setting up a rotation now lives on your own workout card, not in admin \u2014 each person builds their own plan. Open your card, tap the plan, and choose Weekly plan or Rotation; the right builder opens from there",
      "If you already have a plan, tapping the plan goes straight to it (weekly or rotation) as before",
    ],
  },
  {
    version: "0.126.0",
    summary: [
      "New workout rotations: put a person on a repeating cycle of workouts (e.g. Chest, Legs, Push, over and over) instead of a fixed weekly plan \u2014 useful when the same workout comes round every few days and doesn\u2019t line up with the calendar",
      "Fixed rest days pause the cycle: mark weekends (or any days) always-off and the rotation holds its place, picking up where it left off on the next working day, so you never lose your spot over a weekend",
      "A rest day placed inside the rotation itself advances the cycle, so an \u201cevery 4th day off\u201d pattern works too. Each rotation workout carries its muscle group",
      "Set it up from a person\u2019s workout page (Who\u2019s tracking \u2192 tap a person): start a rotation, pick fixed rest days, set the start date, add and reorder the days, with a 10-day preview of what\u2019s coming",
    ],
  },
  {
    version: "0.125.0",
    summary: [
      "Fixed a phantom \u201clate\u201d workout: taking a rest day on a day with no workout planned no longer invents a workout prompt, and deleting a rest day no longer turns it into an overdue workout. Any stray late-workout prompts left by the old behavior are cleared automatically on the next load",
      "A rest day never affects scoring \u2014 it only excuses a workout that was actually planned that day",
    ],
  },
  {
    version: "0.124.0",
    summary: [
      "Editing a repeating event now asks up front \u2014 the moment you tap Edit \u2014 whether you mean just that one occurrence or the whole series, the same way deleting already does. Whichever you pick is pre-selected in the form and can still be changed before you save",
    ],
  },
  {
    version: "0.123.0",
    summary: [
      "New event form picks a start time and an end time directly, each from a clean drop-down of half-hour slots (with the current time highlighted) \u2014 no more choosing a length from a list. You can still type a time like \u201c4:15 PM\u201d for anything off the half-hour",
      "An event can now end on a later day than it starts, so something running past midnight can be entered in one go",
      "In the week view, when two appointments overlap on the same day, the longer one is now drawn on the left \u2014 so the bigger commitment reads first at a glance. The day view is unchanged",
    ],
  },
  {
    version: "0.122.0",
    summary: [
      "New \u201cthroughout the day\u201d chore \u2014 for things done many times a day like refilling water or taking out the garbage. It\u2019s always available and countable: on the home dashboard, tap a family face each time someone does it, as often as it happens",
      "The summary page shows who did each throughout-the-day chore today, with counts \u2014 so at a glance you can see everyone who pitched in",
      "Set it up with the new \u201cThroughout the day\u201d checkbox when you make a chore shared in Admin \u2192 Chores. These log on their own (a mistap has an \u201cundo\u201d) and don\u2019t clutter the scheduled-chore list",
    ],
  },
  {
    version: "0.121.0",
    summary: [
      "Shared chores can now be managed in Admin \u2192 Chores. \u201cOpen now\u201d puts a chore up for grabs immediately \u2014 and clears any stuck or abandoned claim, which fixes chores that got stuck reading \u201c<name> is on it\u201d after a pause",
      "\u201cMark done\u201d records who did a shared chore and on what date, which resets the countdown so it reopens on the right day. Use it to correct a chore that was finished during/after a vacation",
      "Together these give you full control over shared chores: force one open, or fix the completion date so the next round comes due correctly",
    ],
  },
  {
    version: "0.120.0",
    summary: [
      "Fixed \u201cup for grabs now\u201d on the Chores page \u2014 it was showing that even for shared chores someone had already claimed. Now it only says up for grabs when nobody has taken it; once claimed it reads \u201c<name> is on it,\u201d matching the dashboard where you actually grab it",
      "The Chores page now shows a tally of who has done the shared chores, by count \u2014 and the claim buttons stay on the home dashboard where they belong",
      "New \u201calways open\u201d shared chore (e.g. take out the garbage): perpetually up for grabs, with no schedule \u2014 the moment someone does it, a fresh one is available again. Set it with the \u201cAlways open\u201d checkbox when making a chore shared",
    ],
  },
  {
    version: "0.119.0",
    summary: [
      "Fixed \u201cUp for grabs\u201d on the Chores page \u2014 shared/released chores now show tap-to-claim buttons (pick who did it) right at the top, above the weekly rotation, instead of a read-only list you couldn\u2019t click. The cadence reference moved down to \u201cShared chore schedule\u201d",
      "Tap anyone\u2019s card on the Characters page to see exactly what they completed that day \u2014 with arrows to scroll back through previous days. Handy for checking who actually did what (and for spotting things like a rest day that shouldn\u2019t have counted)",
    ],
  },
  {
    version: "0.118.0",
    summary: [
      "Companions are now a real collection! Everyone starts as an egg that incubates from your XP \u2014 the first hatches quickly, then each takes a week or two of steady work, capped at 2 per season so the roster stays a long haul",
      "When an egg is ready, you choose: hatch a brand-new companion (always one you don\u2019t already own \u2014 no duplicates) or deepen the one you have (it turns shiny). How high you climbed your season nudges the odds toward rarer creatures",
      "Your active companion now evolves on its OWN tenure \u2014 the work you do while it\u2019s your buddy \u2014 not your all-time level, so raising each one feels earned. Retired companions are kept on your shelf",
      "The roster is corrected to its eras (Modern = common, \u201980s = uncommon, Arcade = rare) with 19 creatures so far. Reset now clears companions, so everyone genuinely starts over as an egg",
    ],
  },
  {
    version: "0.117.0",
    summary: [
      "Fixed the rest-day bug: logging a rest day was quietly marking the day\u2019s workout as done, which earned Strength XP and could make someone an \u201cAthlete\u201d with no real workouts. A rest day now counts for nothing \u2014 it\u2019s just a noted day off, no points, no effect on completion",
      "The roster grew from 3 to 19 creatures across the eras (foxes, cats, a frog, turtle, rabbit, owl, sheep, axolotl, hedgehogs, a penguin, red panda, hamster, husky, cardinal, and more), so starters are far more varied and there\u2019s a real pool ready for egg-hatching",
    ],
  },
  {
    version: "0.116.0",
    summary: [
      "Companion variety \u2014 everyone no longer starts with the same creature. There are now three (Sprout Pup, Coincroc, Emberkit), and each person gets a distinct starter. More creatures and the egg-hatching collection are coming next",
      "New pixel XP bar on the companion: a tight row of little squares showing progress into your level, colored by what you actually did (chores green, workouts orange, Bible gold, school indigo, life teal) and grouped into bands. It replaces the confusing \u201cevolves in N\u201d line",
      "Fixed the class bug where someone could show as \u201cAthlete\u201d with no workouts. A class now needs real activity in that area and a clear gap above the family average; otherwise you\u2019re an All-Rounder (or Newcomer with no activity yet)",
      "Clearer wording: the season strip now reads \u201cSeason tier 3/10\u201d so it\u2019s obviously the tier, not XP",
    ],
  },
  {
    version: "0.115.0",
    summary: [
      "Test scores \u2014 when a test is marked done, there's now an \u201cAdd score\u201d button on it. Enter the score out of a total (defaults to 100, so a plain percentage works), and it shows the result and percentage",
      "Scores feed the Scholar stat: a higher score pours more into School, so doing *well* on tests \u2014 not just finishing them \u2014 is what pushes School toward being your focus. It pairs with the new signature system, where an area only stands out when you go beyond the family norm",
      "Only tests take a score; homework, assignments and projects stay simple done/not-done",
    ],
  },
  {
    version: "0.114.0",
    summary: [
      "Your class and your companion\u2019s color now come from your \u201csignature\u201d \u2014 what you do *above* the family average in each area \u2014 instead of your raw totals. So work everyone does equally (like the daily Bible reading) no longer makes everyone the same class; it\u2019s the floor everyone stands on",
      "What sets you apart is rising above the norm: extra workouts, extra or heavier chores, reading past the plan. An area only becomes your focus if you do more of it than the family typically does",
      "Two people who do everything identically are now honestly All-Rounders (not both \u201cSage\u201d), and their different companions are what make them distinct \u2014 which is the point of the collection. Your per-area stat levels still climb from all your work, as before",
    ],
  },
  {
    version: "0.113.0",
    summary: [
      "Companions (first creature!) \u2014 everyone now has a companion that grows with them. It appears on your own page and on your character card, and evolves through three stages as your character levels up (hatchling \u2192 juvenile \u2192 adult)",
      "Its card glows with your personal color \u2014 a smooth blend of where your XP actually goes (chores, strength, wisdom, scholar, life), so no two people\u2019s look quite the same, and it shifts a little as your habits shift",
      "It has a gentle mood: bouncy when you\u2019re on a streak, napping when the streak\u2019s asleep \u2014 it always perks back up, never a punishment",
      "This is the mechanism built end-to-end against one creature (Coincroc, arcade-pixel era). The roster is a simple list, so more creatures \u2014 and the egg-hatching collection, shinies, and color-fingerprint keepsakes \u2014 drop in as the art arrives",
    ],
  },
  {
    version: "0.112.0",
    summary: [
      "Family goal (co-op) \u2014 a shared seasonal reward the kids earn together. From the Characters page, open Family goal to propose rewards, vote (tap your face on an idea), and watch the meter: it fills as each child reaches the participation tier, and unlocks only when every kid gets there. No one can be \u201cbehind\u201d a sibling",
      "A parent picks which idea becomes the season\u2019s reward and grants it once the whole meter is filled. The reward is a real-world family thing you honor \u2014 no money involved",
      "Admins set the participation floor (the season tier every child must reach) with a slider; tier 8 is a full season, so the default of 6 leaves headroom for the youngest. The Season planner shows what\u2019s reachable",
      "Clearer Setup toggles \u2014 Child/Parent and Member/Admin are now segmented controls showing both options with the current one highlighted, instead of a pill that silently flipped when tapped",
    ],
  },
  {
    version: "0.111.0",
    summary: [
      "Account types \u2014 each person is now a Child or a Parent, kept separate from the admin permission. Not every parent needs to be an admin, and a child is never one. Existing admins became parents automatically; everyone else starts as a child, and you can flip anyone in Setup",
      "Setup shows a Child/Parent toggle next to each person, and the \u201cAdd person\u201d form lets you pick the type. Making someone an admin makes them a parent too",
      "This is the groundwork for the kid-focused features coming next \u2014 the family co-op reward and its participation gate will measure the children",
    ],
  },
  {
    version: "0.110.0",
    summary: [
      "Season planner (Admin \u2192 Season planner) \u2014 a projection of how fast everyone would level at the workload you\u2019ve actually loaded into Kairos. It reads the real schedule (chores, workouts, Bible, and this week\u2019s school) and shows each person\u2019s earnable XP per week and where their level lands over 4, 6, 8 and 13 weeks",
      "What-if knobs: a completion-rate slider (it\u2019s a ceiling assuming everything gets done, so dial it down for a realistic band) and a season-length slider. It recommends a length that gets even your slowest-levelling kid to a satisfying level",
      "Season length is now configurable \u2014 keep the calendar month, or run fixed multi-week seasons (up to 26 weeks) if a lighter workload needs longer to reach a full ladder. Only the season tier ladder is affected; character levels and stats are never touched",
      "School is flagged as an estimate in the projection, since it changes week to week; chores, workouts and Bible are the steady backbone",
    ],
  },
  {
    version: "0.109.0",
    summary: [
      "Seasons \u2014 the scoreboard becomes an RPG. The Summary is now \u201cCharacters\u201d: each person has their own character card, and no one is ranked against anyone. You level up yourself, not past your siblings",
      "Character level and per-category stats (Chores, Strength, Wisdom, Scholar, Life) climb from doing your work and never drop. Your stat spread gives you a class \u2014 Athlete, Scholar, Sage, Homesteader, or All-Rounder \u2014 so everyone becomes a different character",
      "Each month is a season: a 10-tier ladder that refills fresh. Doing all of your own work completes your season (reachable by everyone, whatever their load); the top couple of tiers come from getting ahead and grabbing shared chores \u2014 so going above and beyond reads as a higher tier, never an odd over-100% score",
      "Streaks, perfect weeks, streak milestones and a new personal best (\u201cbest week yet\u201d) live on each card, plus playful mastery titles you earn by repetition \u2014 \u201cMaster of Dishes \u00d780\u201d. The head-to-head \u201cmonthly winner\u201d is retired",
      "Your own page now shows your level, class, season tier and streak at a glance",
      "Admin \u2192 Setup: \u201cReset\u201d now wipes character levels and stats too, alongside scores, streaks, badges and the season \u2014 a true \u201cnew game\u201d for clearing a testing period. The money ledger, schedules and assignments stay untouched",
    ],
  },
  {
    version: "0.108.0",
    summary: [
      "Scoring rework, part three \u2014 initiative bonuses. On your own page, a \u201cGet ahead\u201d list now offers upcoming chores you can knock out early for a small bonus. You\u2019re only offered ones you\u2019re next up for, so you can\u2019t jump ahead of someone whose turn comes first",
      "Getting a chore done before its due date earns a slight, effort-scaled bump (a heavier chore is worth a touch more), flat no matter how early. The chore still counts toward its own week \u2014 the bonus is on top, in the week you actually did it",
      "Grabbing a shared, up-for-grabs chore quickly earns a promptness bonus: full the day it\u2019s available (or before), half a day later, nothing after that. Sooner is better",
      "The Summary board shows each person\u2019s bonus points, and they\u2019re the tiebreak that separates a family sitting at 100% \u2014 same fairness score, whoever showed the most initiative leads",
      "Reset now also clears streaks and badges. It was keeping them across a reset; since a testing period leaves inflated streaks and badges behind, \u201cReset from today\u201d now starts scores, streaks and badges over together. The money ledger, schedules and assignments are still untouched",
    ],
  },
  {
    version: "0.107.0",
    summary: [
      "Scoring rework, part two \u2014 streaks. Each person now has a single \u201cperfect day\u201d streak across everything they\u2019re assigned (chores, workouts, Bible, school, tasks). It only breaks when something actually expires unfinished; being late but catching up never breaks it, and a rest day with nothing due is neutral. A flame with the day count shows on the Summary board and on each person\u2019s own page",
      "Monthly winners \u2014 the Summary now crowns the winner of a finished month (with a trophy, and co-winners on a tie). Page back with the arrows to see past months; the live month still shows who\u2019s currently leading",
      "Badges \u2014 a new \u201cStreaks & badges\u201d shelf: perfect weeks, perfect months, monthly wins, and streak milestones at 7, 30 and 100 days",
      "Streaks, badges and past winners are worked out from what actually happened, all the way back \u2014 so a scoring reset freshens the live board without ever clearing them",
      "Past months on the Summary now read from full history too, so paging back always shows what really happened that month regardless of where the current scoring window starts",
    ],
  },
  {
    version: "0.106.0",
    summary: [
      "Scoring rework, part one \u2014 the scoreboard is now a fair \u201cwhat you finished vs. what you were handed\u201d score instead of a raw count. Everyone can reach 100%, so being given more or harder work can\u2019t sink you; heavier chores (by their effort weight) simply count for more of your own total",
      "The Summary page now shows a month-in-progress leader (the month\u2019s winner is crowned at month end), a this-week board with a per-category breakdown (Chores, Workouts, Bible, School, Tasks), and back/forward arrows to look at past months",
      "School now counts toward scores \u2014 with no school work assigned it changes nothing, but assignments and tests will start to matter as the term begins. Workouts, Bible reading and school stay flat (the point is doing them); only chores, and any admin-weighted one-off task, carry effort",
      "Admin \u2192 Setup: the \u201ccount scores from\u201d date box is replaced by a single \u201cReset from today\u201d button (with a confirm). It starts everyone even from today and clears the overdue-chore backlog, while leaving every schedule, assignment, workout, streak, badge, reward and the money ledger untouched \u2014 a clean family reset after testing or an unplanned break",
    ],
  },
  {
    version: "0.105.0",
    summary: [
      "Adding a payment now has a \u201cFrequently used\u201d drop-down above the details, filled from the payments you make most often \u2014 pick one instead of retyping it",
      "Money transaction rows now show the year, so older lines read clearly when scrolling back",
      "You can now add assignments and tests straight from the School page, not just the dashboard card and admin",
    ],
  },
  {
    version: "0.104.0",
    summary: [
      "Calendar feeds can now be marked \u201cCounts as a sport workout\u201d in Admin \u2192 Calendar. Every event from that feed auto-logs a sport workout on its day for the feed\u2019s owner and ticks that day\u2019s exercise \u2014 handy for a hockey or game schedule",
      "Deleting a repeating event now asks whether to remove just that occurrence, this and all future events, or the whole series",
      "The event delete confirmation no longer opens off the bottom of the screen for events near the bottom of the window \u2014 the popup repositions to stay in view",
      "Locking or closing admin from the Money page now returns you to the Money page instead of the home screen",
    ],
  },
  {
    version: "0.103.0",
    summary: [
      "Money page side menu now shows each person\u2019s balance to the right of their name",
      "The lock on the Money page now opens straight into Admin \u2192 Money, and locking admin there returns you to the Money page (both previously went to the wrong place)",
      "CSV import: the file picker is now a clear \u201cChoose file\u201d button that shows the chosen filename, instead of plain clickable text",
    ],
  },
  {
    version: "0.102.0",
    summary: [
      "Money part three \u2014 import a person\u2019s history from a CSV. In Admin \u2192 Money \u2192 Import CSV, pick who it\u2019s for and paste or upload an export from Actual",
      "Kairos reads Date and Amount (a single signed amount, or Outflow/Inflow), plus optional Payee and Notes; the Account column and blank columns are ignored. Negative amounts become payments, positive ones deposits",
      "Every row lands in a review grid first: dates, amounts, details, and a category drop-down on deposits are all editable, and a payee that doesn\u2019t match a Kairos category is kept as details with the category set to Other. Imported rows are saved already approved",
      "Reconcile as you go: enter the expected ending balance and, if the import doesn\u2019t land there, add a one-line adjustment so the balance matches exactly",
    ],
  },
  {
    version: "0.101.0",
    summary: [
      "Money part two \u2014 automated Bible-reading rewards. In Admin \u2192 Money, tick who earns money for finishing a month\u2019s reading and set each person\u2019s amount, plus a household group bonus and a grace period",
      "When someone finishes every Bible reading due in a month, an approval appears on each admin\u2019s dashboard card and in Admin \u2192 Money. Approve it and an auto-approved reward lands on their ledger. If everyone who\u2019s ticked finishes within the grace period after the month ends, one \u201cApprove all + bonus\u201d grants base plus bonus to all of them at once",
      "Bible reading never pauses, so a vacation doesn\u2019t shrink what a month needs; rewards can still be granted late (up to six months back), just without the group bonus once the grace window has passed",
      "Setting starting funds moved to Admin \u2192 Money (admin-only) and is now approved automatically",
    ],
  },
  {
    version: "0.100.0",
    summary: [
      "New Money section (first of three parts): a personal ledger for whoever keeps one \u2014 birthday money, gifts, earnings. Names of people with money run down the left; pick one to see their running balance and transactions. Balances count every transaction the moment it's entered, so approving is a verification mark, not what moves the number",
      "Add a deposit (birthday, gift, holiday, earnings, Bible reading, other \u2014 with optional notes) or a payment (a note and an amount). Deposits show green, payments show red with a minus and no dollar sign. Set a \u201cstarting funds\u201d baseline for anyone new to the ledger",
      "The search icon filters a person's rows live by category, note, or amount. Every entry files as pending and lands on each admin's dashboard card to approve; Admin \u2192 Money has the approval queue (with Approve all), plus edit and delete for any row",
      "Still to come: automated Bible-reading rewards, then per-person CSV import from Actual",
    ],
  },
  {
    version: "0.99.2",
    summary: [
      "Background image support for calendar items \u2014 events, birthdays and holidays can show a background image (behind the block on the calendar and as a banner in the detail popup), chosen by kind/holiday with a dark scrim so text stays readable",
      "It\u2019s wired and ready but ships with no art: drop JPGs into public/event-bg/ (see the README there for the exact filenames) and they appear. Missing images just show the item\u2019s color, so nothing breaks in the meantime",
    ],
  },
  {
    version: "0.99.1",
    summary: [
      "The event detail popup now works in month view too \u2014 click a chip to open it (edit, duplicate, delete, class due-items) instead of jumping to the day",
      "Holidays are now listed in the order they occur through the year within each category, and the shared holiday color is editable in Admin \u2192 Calendar \u2192 Holidays",
      "Trimmed the suggested extra holidays to Cinco de Mayo, Palm Sunday and Patriot Day",
    ],
  },
  {
    version: "0.99.0",
    summary: [
      "Built-in US & Texas holidays \u2014 no subscription needed. They\u2019re computed for every year (so they never stop at year\u2019s end) and show as all-day items in a shared color. Turn exactly the ones you want on or off in Admin \u2192 Calendar \u2192 Holidays, grouped by Federal / Texas / Religious / Observance / Seasonal",
      "The full list is on by default; a few fitting extras (Cinco de Mayo, Ash Wednesday, Palm Sunday, LBJ Day, Cesar Chavez Day, Patriot Day, Tax Day, Grandparents Day) are available to toggle on",
    ],
  },
  {
    version: "0.98.0",
    summary: [
      "Clicking a calendar event now opens a detail popup beside it (on whichever side has room), replacing right-click and long-press. It shows the category, who it belongs to, the time and how it repeats, with edit, duplicate, delete and close buttons",
      "Delete now asks to confirm inside the popup instead of removing right away. Duplicate opens the new-event form pre-filled from the event",
      "A class meeting\u2019s popup lists the work due that day \u2014 who has something and what it is, by name",
      "Subscribed (read-only) calendar events, birthdays and school-work markers open as read-only detail, without edit or delete",
    ],
  },
  {
    version: "0.97.0",
    summary: [
      "Post-class prompt: after a class meeting ends, each student gets a quick check on their dashboard \u2014 did you attend, and was work assigned? If so, name it, pick a type and due date, and it\u2019s added as school work linked to the class. Attendance and work are asked separately (you can miss class and still have work). It\u2019s on by default per class, with an off switch in Admin \u2192 School for classes that never have homework, and it waits until the class has actually ended",
      "The assignment form\u2019s Subject field now picks from your subject pool (with an \u201cOther\u201d option for one-offs), instead of a plain text box",
      "Clearer wording on the \u201cshow only on the due date\u201d option when adding work, so it\u2019s obvious what checking it does",
    ],
  },
  {
    version: "0.96.0",
    summary: [
      "School work on the calendar now uses a small icon per type \u2014 a lined page for homework, a clipboard for assignments, a checked page for tests, a folder for projects",
      "Work due on a day its class meets now rides the class\u2019s calendar block as a badge: one icon per student with something due, so a class plus two students\u2019 homework stays one block instead of three. Each icon drops off as that student finishes. Work with no class (or due on a non-meeting day) still shows as its own marker. All behind the \u201cSchool work\u201d filter",
    ],
  },
  {
    version: "0.95.0",
    summary: [
      "School work on the calendar: a new \u201cSchool work\u201d filter (in the calendar sidebar) drops every pending assignment, test, homework and project onto the calendar by due date, in one shared color, so a parent can see at a glance how loaded a day is. It\u2019s off by default, keeping the scheduling grid clean until you want the overload view",
      "Assignments can now carry an optional due time \u2014 with one, the item sits as a timed block at that time; without one, it\u2019s an all-day chip",
      "Fixed: a student who shares a class (but isn\u2019t its owner) can now file work under it, matching the shared-class picker added in 0.93.0",
    ],
  },
  {
    version: "0.94.1",
    summary: [
      "The lock button on the School page now jumps straight to the School admin section, not the general admin page",
      "The \u201cstart a new semester\u201d reminder now also rides each admin\u2019s dashboard card, not just the Admin \u2192 School banner. It\u2019s shared: whichever admin sets up the term (or taps \u201cLater\u201d) clears it for both",
    ],
  },
  {
    version: "0.94.0",
    summary: [
      "Semester rollover: once a term has ended and nothing newer is set up, Admin \u2192 School shows a \u201cstart a new semester\u201d prompt \u2014 name the new term, set its dates (pre-filled to follow the last one), and tick which classes to carry over. Reused classes come back with the same subject, type, color, students and weekly meeting, re-anchored to the new term",
      "The reminder can be snoozed with \u201cRemind me later,\u201d and how often it comes back is adjustable (default every 7 days)",
    ],
  },
  {
    version: "0.93.0",
    summary: [
      "Classes now have real membership: the owner and everyone it\u2019s shared with are members, and any member can file their own assignments and tests under a shared class \u2014 not just the class owner. Shared classes now appear on each member\u2019s card on the School page",
      "A class can be shared even if it has no meeting time (a co-op or independent work with several students), from the \u201cShared with\u201d picker in Admin \u2192 School. Existing shared classes were carried over automatically",
    ],
  },
  {
    version: "0.92.0",
    summary: [
      "Classes now take their name from a reusable Subject pool, managed in Admin \u2192 School like the chore master list \u2014 pick a subject when adding a class, or type a new one and it\u2019s added to the pool. Renaming a subject renames every class using it. Existing class names and subjects were seeded into the pool automatically",
      "Classes can be given a Type (Homeschool, Church, Dual credit\u2026), also a managed pool in Admin \u2192 School and seeded with those three to start. It\u2019s a label for now, shown on the class line \u2014 the groundwork for the term-rollover and post-class prompts coming next",
    ],
  },
  {
    version: "0.91.0",
    summary: [
      "School work now comes in two flavours. By default an assignment or project is a \u201cwindow\u201d: it shows on the dashboard and School tab every day from its start date until it\u2019s checked off, so a week-long project stays put as a reminder. Tick \u201cDue on a specific date (e.g. a test)\u201d and it only appears on the due date",
      "Window work has a start date \u2014 defaults to today, or set it ahead for work assigned early (known now, starts later). Overdue school work keeps showing until it\u2019s done either way",
    ],
  },
  {
    version: "0.90.0",
    summary: [
      "A class meeting can be shared between students. When a class has a meeting time, a \u201cShared with\u201d picker lets you add other students, and the class shows as one block on everyone\u2019s calendar rather than a separate event per kid",
    ],
  },
  {
    version: "0.89.0",
    summary: [
      "Classes can be edited in place now, instead of delete-and-re-add. Hit Edit on a class to change its name, term, color, or meeting schedule \u2014 the class\u2019s calendar block is updated, created, or removed to match (e.g. clearing the meeting days turns it into independent work and removes the calendar event)",
    ],
  },
  {
    version: "0.88.0",
    summary: [
      "School, phase 3: a read-only progress view on the School page. Per student it shows completed-of-total, how many were on time, and anything overdue, broken down by class \u2014 scoped to a term you pick (it defaults to the term you\u2019re in) or all time. Tracked, not scored",
    ],
  },
  {
    version: "0.87.0",
    summary: [
      "School, phase 2b: assignments and tests can be filed under a class. When adding one, pick the class (or leave it as a free-text subject as before). On the School page each person\u2019s work is grouped by class, with anything unfiled under \u201cOther work\u201d",
    ],
  },
  {
    version: "0.86.0",
    summary: [
      "School, phase 2a: terms and classes. In Admin \u2192 School you can set up terms (a name and date range) and add classes per student. Give a class weekdays and a time and it becomes a recurring class block on the calendar automatically, running to the end of its term",
      "Classes show on the School page under each student, and independent (no-time) classes are supported too \u2014 just leave the meeting days blank",
    ],
  },
  {
    version: "0.85.0",
    summary: [
      "School is now a real section: a School icon in the top navigation opens a shared page showing everyone\u2019s open assignments and tests, with late ones flagged. Tap a person to jump to their day",
      "The School admin tile is live \u2014 it opened nothing before because it was still marked \u201cnot built yet.\u201d It now goes to the School admin page",
    ],
  },
  {
    version: "0.84.0",
    summary: [
      "School, phase one: assignments and tests. A student can add their own from their day (\u201cAdd assignment or test\u201d), and a parent can add for anyone from the new Admin \u2192 School page. Each has a subject, a type (homework / assignment / test / project), and a due date",
      "School work shows on the daily page and as a School line on the dashboard card, but is tracked-only for now \u2014 it stays out of the score until scoring is reworked. Timed classes still live on the calendar",
    ],
  },
  {
    version: "0.83.0",
    summary: [
      "Runs can be logged in meters as well as miles — handy for track work (400s, 800s). Pick Distance or Meters when logging a run",
      "Named (HIIT/CrossFit) workouts now have an Instructions field. Type out how the workout goes when building it in admin, and Browse shows those instructions instead of the raw movement list",
      "Browse workouts now splits into two tabs — Workouts and Hero WODs — so you can jump straight to the benchmarks",
    ],
  },
  {
    version: "0.82.0",
    summary: [
      "Named (HIIT/CrossFit) workouts can now be fully edited from Admin \u2192 Workouts \u2014 name, type, cap/pyramid, movements, and the Hero WOD flag \u2014 not just deleted. Hit Edit on any workout to load it into the builder",
      "In the log picker, named workouts are grouped as Personal, Shared, and Hero WOD (Hero WODs now have their own section). The HIIT category now reads \u201cHIIT/CrossFit\u201d when choosing a type",
    ],
  },
  {
    version: "0.81.0",
    summary: [
      "Named workouts can be flagged as a Hero WOD (the CrossFit benchmarks named for the fallen, like Kalsu). Set it with a checkbox when building a workout in Admin \u2192 Workouts, or toggle it on an existing one from the list. Flagged workouts show a Hero WOD badge in Browse",
    ],
  },
  {
    version: "0.80.0",
    summary: [
      "New \u201cBrowse workouts\u201d button on a person\u2019s workout card. It lists the named workouts \u2014 HIIT and other multi-part sessions, with their type and movements \u2014 from the shared library plus that person\u2019s own. Simple single movements like push-ups aren\u2019t listed",
    ],
  },
  {
    version: "0.79.0",
    summary: [
      "Tapping a workout on someone\u2019s dashboard now opens the full log pop-up \u2014 the same one as the Workouts page \u2014 instead of a plain checkbox. You can complete the day\u2019s scheduled workout with its tracked metrics, or log a one-off run, game, or lift",
      "A workout carried over from an earlier day logs against that day: tapping yesterday\u2019s missed workout opens it as yesterday\u2019s, so it\u2019s recorded on the day it belonged to and clears off the card",
    ],
  },
  {
    version: "0.78.1",
    summary: [
      "Bible reading is now fully excluded from vacation pauses. A leftover piece of the pause was still keeping reading off the board during a break; reading now always shows and counts as usual, pause or not",
    ],
  },
  {
    version: "0.78.0",
    summary: [
      "A vacation pause now fully clears the main dashboard: past-due chores that were sitting on a person\u2019s card during a break are cleared away too, not just the days still ahead. Each person\u2019s card shows a \u201cPaused for <trip>\u201d note while you\u2019re away, and their page shows a matching banner. Bible reading keeps going through a break",
    ],
  },
  {
    version: "0.77.0",
    summary: [
      "A vacation pause now covers every kind of chore, not just the scheduled weekday ones. \u201cDo anytime\u201d chores and shared (pool) chores step aside for the break too \u2014 nothing shows as due while you\u2019re away, and they pick back up the day after the pause ends",
      "The Chores page shows a note at the top while a pause is on, so it\u2019s clear why the board is quiet \u2014 the same idea as the paused note on the workout cards",
    ],
  },
  {
    version: "0.76.0",
    summary: [
      "A vacation pause now pauses workouts too. For every day a pause covers, nobody gets a workout prompt \u2014 the plan steps aside and nothing shows as due or overdue \u2014 and workouts resume the day after the break ends. You can still log a session during a break if you want it on the record; it just won\u2019t be asked of you",
    ],
  },
  {
    version: "0.75.0",
    summary: [
      "A workout on the dashboard now shows the name of the day\u2019s workout from the plan (e.g. \u201cLeg day\u201d) instead of a plain \u201cWorkout\u201d, with \u201cWorkouts\u201d still underneath as the category. Days set up with only a single scheduled exercise, and no named plan, keep the plain label",
      "Missed workouts now expire like chores do. Set how long one stays overdue in Admin \u2192 Workouts \u2014 anywhere from the day after it was due up to \u201cUntil next due\u201d, which keeps it until the same weekday\u2019s workout comes round again. Defaults to \u201cUntil next due\u201d. An expired workout greys out, stops counting, and drops off \u201cCarried over\u201d",
    ],
  },
  {
    version: "0.74.0",
    summary: [
      "A weekly event can now repeat on several days of the week \u2014 pick \u201cWeekly\u201d and tap the days (e.g. Monday and Wednesday for a twice-a-week practice). It defaults to the day the event starts on",
      "Removed \u201cOther\u201d from the event type list; if you ever need it, add it as a custom type in Admin \u2192 Calendar",
    ],
  },
  {
    version: "0.73.0",
    summary: [
      "A subscribed calendar can now belong to the whole family instead of one person \u2014 pick \u201cFamily (shared)\u201d when adding a feed, and its events show for everyone in the family color (good for a town or school-wide calendar). Feeds owned by a person still take that person's color",
      "When adding an event, custom types (like a hockey game or a dentist appointment) now sit in the same Type list as the built-in ones instead of under a separate \u201cCustom\u201d heading",
    ],
  },
  {
    version: "0.72.0",
    summary: [
      "The person/family filter now applies to the day view too: it shows a column only for each selected person, and the columns resize to fill the space \u2014 so you can line two people up side by side to compare their days",
      "An event shared by several people (a workout, a shared appointment) now appears in each of their columns, so deselecting one person still leaves it in the other's \u2014 dropping a person removes their copy without hiding the whole event",
      "An event that runs past midnight is now split across the two days instead of being cut off at midnight, so the tail end shows on the next day",
    ],
  },
  {
    version: "0.71.0",
    summary: [
      "Day view now shows a column for each person side by side, headed by their name pill, so you can see everyone's day at once",
      "All-day events (like a vacation) span across the top of all the columns, and shared \u201cFamily\u201d timed events span across every person's column",
      "Tapping a spot in someone's column and adding a new appointment fills in that person as the owner",
    ],
  },
  {
    version: "0.70.0",
    summary: [
      "The calendar has a new side panel: a \u201cNew event\u201d button, a small month calendar you can page through and tap to jump around, and the person/family filters \u2014 which frees up the schedule to show more hours",
      "Clicking the grid now selects the half-hour block you clicked inside (a click at 2:46 gives 2:30\u20133:00), and dragging lengthens it in 15-minute steps without moving the start",
      "Removed the \u201cwhole family's schedule\u201d line at the top",
    ],
  },
  {
    version: "0.69.0",
    summary: [
      "Right-clicking a time block you dragged now keeps that block instead of snapping back to the default length",
      "Grid taps and clicks now snap to the hour or half-hour (:00 / :30) instead of quarter-hours",
      "Vacations & pauses moved from Admin → Chores to Admin → Calendar, where scheduling lives",
    ],
  },
  {
    version: "0.68.0",
    summary: [
      "Adding an event is simpler: tap or click an empty spot and a block of time highlights (30 min by default, set it in Admin → Calendar), then right-click or long-press it and choose \u201cNew appointment.\u201d On a mouse you can drag to make the block longer",
      "All-day events (birthdays, vacations) can now be right-clicked or long-pressed to edit, copy, or delete",
      "Fixed a vacation longer than a week vanishing from the middle weeks — a multi-day event now shows across every week it covers",
      "Fixed this week opening in the afternoon: the current time line stays in view and is what the grid snaps back to",
      "Fixed a long-press highlighting the menu text; hour lines are darker so they read under the day shading; and events have a little more room on the right",
    ],
  },
  {
    version: "0.67.0",
    summary: [
      "New events are now started with a double-click (or double-tap) and drag, so a single click is free to pick an event and no stray selection line flashes on a plain click",
      "On a shaded day, today is drawn a little darker so the current day still stands out during a vacation",
      "Jumping to another week now opens at the morning instead of the afternoon, so you see the start of the day first",
      "Past vacations drop off the Admin → Chores list once they're over (they stay on the calendar); day, week, and month views are now the same height with a bit more room for hours; and the calendar filters are smaller with the divider and \u201cShow\u201d label removed",
    ],
  },
  {
    version: "0.66.0",
    summary: [
      "New in Admin → Chores: pause the household for a vacation or break. Give it a name and a date range and no chores are due for those days — they start again the day after it ends",
      "A pause drops a shaded multi-day event on the calendar so the break is visible, and its days don't count against anyone's score",
      "Multi-day all-day events now show across every day they span, not just the first",
    ],
  },
  {
    version: "0.65.0",
    summary: [
      "Fixed: tapping or clicking an empty spot on the calendar no longer creates an event. A new event now starts only when you drag across a time range (the tap just clears any highlighted event)",
      "Editing a repeating event with \u201call events in the series\u201d chosen now lets you change how it repeats and when it ends, or stop it repeating altogether",
    ],
  },
  {
    version: "0.64.0",
    summary: [
      "A repeating event can now end after a set number of times, not just on a date: the add-event form's \u201cEnds\u201d option offers Never, On a date, or After a number of times",
    ],
  },
  {
    version: "0.63.0",
    summary: [
      "Calendar events can now be edited: long-press (tablet) or right-click (computer) an event and choose Edit to change its name, who it's for, type, time, duration, and details",
      "For a repeating event, editing asks whether to change just that one occurrence or the whole series \u2014 changing one leaves the rest of the series alone",
      "The Edit option replaces the \u201ccoming soon\u201d placeholder in the event menu",
    ],
  },
  {
    version: "0.62.0",
    summary: [
      "Day shading is now decided per event instead of by one global switch: the add-event form has a \u201cShade this day\u201d box for all-day events, and each person\u2019s profile has a \u201cshade this birthday\u201d toggle \u2014 so you can shade immediate family birthdays every year and leave extended family unshaded",
      "When more than one all-day event on the same day is set to shade, the day splits into side-by-side color bands \u2014 so two shared birthdays can both show, or you can shade just one, or neither",
      "The old global all-day shading switch in Admin \u2192 Calendar has been removed in favour of this per-event control",
    ],
  },
  {
    version: "0.61.0",
    summary: [
      "Birthdays now shade their day too, and there's a new switch in Admin \u2192 Calendar to turn the all-day shading on or off \u2014 when on, any all-day event (a vacation, a birthday, a day off) tints its whole day column in a light wash of its color",
      "Adding an event now has a Duration picker (15 min up to 3 hours, or a custom end time) instead of only an end time",
      "Custom event types can be given a default length in Admin \u2192 Calendar (e.g. hockey practice = 90 min), and picking that type when adding an event fills the duration in automatically",
    ],
  },
  {
    version: "0.60.0",
    summary: [
      "Calendar events are now interactive: a tap highlights an event, and a long-press (on the tablet) or a right-click (on a computer) opens an action menu",
      "The menu can Copy an event \u2014 it opens the add-event form already filled in as a duplicate, so you drop it on whatever day or time you want \u2014 or Delete it; an Edit option is coming in the next update",
      "On the tablet the calendar now scrolls with two fingers, which leaves a single finger free to pick an event instead of accidentally scrolling",
    ],
  },
  {
    version: "0.59.0",
    summary: [
      "Calendar day/week grid now follows the clock as intended: in the afternoon it opens scrolled to the current time instead of always parking at the morning \u2014 the fix that was silently not firing before",
      "A shared all-day \"Family\" event (like a vacation) now tints its whole day column with a light wash of the family color, with the event pill still pinned at the top; birthdays don't trigger the wash",
    ],
  },
  {
    version: "0.58.0",
    summary: [
      "A sport-workout event can now include several people: when the event type is a sport workout, the form shows a \"who's going?\" picker, and each person checked gets their own \"did you do it?\" prompt",
      "Each person answers independently per occurrence \u2014 one completing and another declining never affect each other or future days",
      "Leaving the picker empty keeps the old behavior: just the person the event is for is asked",
    ],
  },
  {
    version: "0.57.0",
    summary: [
      "Sport calendar events no longer auto-log a workout \u2014 instead the person gets a \"did you do it?\" prompt on their dashboard card. Yes logs the workout; No is remembered for that day only",
      "Each occurrence is its own prompt per person: on a recurring practice, one person confirming and another declining don't affect each other, and a decline never carries to future days",
      "Calendar page: removed the redundant day/schedule list that repeated below the calendar grid",
    ],
  },
  {
    version: "0.56.0",
    summary: [
      "Calendar: drag across the day or week grid to pick a time range \\u2014 it highlights as you go, and letting go opens the new-event form pre-filled with that start and end (mouse/trackpad; a tap still adds an event on touch)",
      "Calendar: the person filter avatars moved to the bottom, below the calendar",
      "Calendar page now shows only calendar items \\u2014 the to-do / chore lists were removed (chores live on the Chores page)",
      "Dashboard: open and up-for-grabs chores now sit directly under the person cards instead of at the bottom",
    ],
  },
  {
    version: "0.55.0",
    summary: [
      "Once sign-in is required, the shared-screen actions (checking off tasks, logging workouts, adding groceries and events, and the like) now need a signed-in session too \\u2014 no change when sign-in is off",
      "Names are now treated case-insensitively when adding people, matching how login already works, so \\\"Alex\\\" and \\\"alex\\\" can't both exist",
    ],
  },
  {
    version: "0.54.0",
    summary: [
      "Device modes: Admin \\u2192 Device sets this screen to Shared (the whole household, for the wall tablet) or Personal (just the signed-in person, for a phone). Remembered per device",
      "Require sign-in: a switch in Admin \\u2192 Device that makes every page need a personal login \\u2014 off by default, and it can't be turned on until at least one person has a login",
      "Personal mode shows only your card and hides the household add-task and open-chores sections",
      "Once sign-in is required, editing a profile is limited to that person or an admin (open as before when it isn't)",
    ],
  },
  {
    version: "0.53.1",
    summary: [
      "Replaced the example values in the SMTP settings fields with generic placeholders (no real addresses or hosts in the public code)",
    ],
  },
  {
    version: "0.53.0",
    summary: [
      "Invites can now be emailed: set a person's email in Household \\u2192 Accounts and sending an invite also emails them the link (the copy link stays as a backup)",
      "New Admin \\u2192 Email page to configure an SMTP server (Proton Bridge: STARTTLS, accept self-signed cert, TLS 1.2), with a \\\"Send test email\\\" button that reports the real error",
      "Any SMTP field can instead be set as a container environment variable, which overrides the GUI \\u2014 the page lists which ones are",
      "Sign-in now accepts a name or an email; email is optional (kids without one still sign in by name)",
    ],
  },
  {
    version: "0.52.1",
    summary: [
      "Fixed the Copy button on an invite link doing nothing over plain-HTTP LAN access (the browser only exposes one-click copy on HTTPS) \\u2014 it now falls back so it works either way",
      "The invite link is also a tap-to-select field now, so it can always be copied by hand if a locked-down browser blocks automatic copy",
    ],
  },
  {
    version: "0.52.0",
    summary: [
      "Personal accounts: a parent can give someone a login for their own phone from Household \\u2192 Accounts \\u2014 send a one-time invite link and they set their own password",
      "No self-signup: an account only works after a parent invites it; re-sending an invite is also how a password is reset, and Disable turns a login off",
      "Sign in at /login; a small badge in the bottom-left shows who's signed in, with sign-out. The shared tablet still needs no login and nothing is gated behind it yet",
      "Hardening: repeated wrong admin PIN or password attempts are now rate-limited",
    ],
  },
  {
    version: "0.51.0",
    summary: [
      "Sport calendar events can count as workouts: flag an event type as a sport workout in Admin \u2192 Calendar",
      "An event of that type (a one-off or a recurring practice) auto-logs a SPORT workout for that person on the day \u2014 delete it like any workout if they skipped",
    ],
  },
  {
    version: "0.50.0",
    summary: [
      "Day view is now a time grid like the week, with tap-to-add and the same scrolling",
      "A now-line tracks the current time on the day and week grids (color set in Admin \u2192 Calendar)",
      "Grids open on the morning's earliest event and follow the clock into the afternoon so evening events come into view; scroll freely and it eases back after a configurable pause",
    ],
  },
  {
    version: "0.49.0",
    summary: [
      "Adding a calendar event is now a pop-up over the calendar, opened from a + at the top",
      "Tap a day/time slot in the week grid to start an event there, with the day and time pre-filled (still editable)",
      "Custom event types can be renamed and recolored from Admin \u2192 Calendar",
    ],
  },
  {
    version: "0.48.0",
    summary: [
      "New HIIT type: Tabata (20s on / 10s off × 8)",
      "Building a HIIT workout: drag movements up and down to reorder, and the input adapts to the movement — a run asks for distance, a barbell/kettlebell/dumbbell movement asks for reps and weight, everything else asks for reps",
      "Exercise pool items can now be renamed — tap the pencil",
    ],
  },
  {
    version: "0.47.0",
    summary: [
      "Share your own HIIT/CrossFit workout: pick it when logging and tap \"Share with the family\" \u2014 it goes to a parent to approve",
      "Admin \u2192 Workouts shows pending share requests to approve (adds it to the shared pool for everyone) or dismiss",
      "Each person's own HIIT workouts now appear under their name in admin, where you can rename, share, or delete them",
    ],
  },
  {
    version: "0.46.0",
    summary: [
      "Weekly plan: add a named HIIT/CrossFit workout to a day (pick from yours or the shared pool); it carries week to week",
      "On that day it shows up in Today's plan to complete \u2014 log its result and it's done, just like a scheduled lift",
    ],
  },
  {
    version: "0.45.0",
    summary: [
      "Logging a HIIT/CrossFit workout now starts with a workout dropdown \u2014 pick a named workout (yours or shared) and just log its result",
      "\"+ New workout\" sits on top of that dropdown: build one on the fly and it's saved into your own workout pool as you log it",
    ],
  },
  {
    version: "0.44.0",
    summary: [
      "HIIT/CrossFit workout builder in Admin \u2192 Workouts: build named workouts (like \"Cindy\") from your HIIT movement pool",
      "Six workout types \u2014 For time, For reps, AMRAP, Stations, Timed stations, Pyramid \u2014 each with the right config (time cap, seconds per station, pyramid range) and per-movement reps",
      "This is phase 1; next these named workouts become pickable by name when logging and planning",
    ],
  },
  {
    version: "0.43.0",
    summary: [
      "Calendar: \"Kind\" is now \"Type\", and parents can add custom event types from Admin \u2192 Calendar (e.g. Hockey game, Medical appointment), each with its own color",
      "Events given a custom type show in that type's color on the calendar",
      "The Family calendar color now accepts any custom color, not just the presets",
    ],
  },
  {
    version: "0.42.0",
    summary: [
      "HIIT / CrossFit builder: from \"Log something else\", pick HIIT to name a workout, choose a type (AMRAP / for time / max sets), pull movements from the HIIT pool, and log one result",
      "Results read back naturally — \"AMRAP · 12 rounds\", \"For time · 8:32\", \"Max sets · 60\" — in today's list and history",
    ],
  },
  {
    version: "0.41.0",
    summary: [
      "Plans can now include a rest day: pick \"Rest day\" from the category dropdown to schedule a weekday as rest (no workout prompt is created for it)",
      "The opened person card is a little wider and now matches the layout of the tile — same avatar and a matching row of Plan / Log / Rest actions, so the icons line up as it zooms open",
    ],
  },
  {
    version: "0.40.0",
    summary: [
      "The opened person card now shows their progress graph up top, above the plan/log/rest buttons — a bigger version of the tile",
      "That graph is now pool-based (it reflects logged workouts) and, when a plan is scheduled today, focuses on today's movements",
    ],
  },
  {
    version: "0.39.0",
    summary: [
      "Weights units are now set per muscle group in the pool (lb or kg each), replacing the single global measurement system",
      "Fixed the one-off \"Log something else\" button staying greyed out — it now works the moment you've picked an exercise and entered a result",
      "Logging a planned lift now labels the field \"today's max\" so it's clear what the number is",
      "Progress charts: the legend shows just each person's name and color; hover a point to see the value and date",
      "Admin: the pool creation form says \"Muscle group\", each group has a lb/kg switch, and opening a person now shows just their logged workouts (with a count on the list) instead of the empty exercise/plan sections",
    ],
  },
  {
    version: "0.38.0",
    summary: [
      "New Compare section on the Workouts page: pick a pool movement and see a line per person of their best-per-day, so the same lift finally charts across everyone",
      "Tap a name in the chart legend to hide or show that person's line",
      "Only movements someone has actually logged appear in the picker",
    ],
  },
  {
    version: "0.37.0",
    summary: [
      "One \"Log workout\" button per person now opens a single sheet: today's scheduled workouts sit at the top, each completed by filling in only the metrics it tracks",
      "Retired the \"Mark done\" toggle and the gear/\"add a lift\" panel — completing a real workout (or logging a one-off) is what marks the day done",
      "\"Log something else\" for one-off pool logging lives in the same sheet, so there's no longer a confusing split between logging weights and logging a workout",
    ],
  },
  {
    version: "0.36.0",
    summary: [
      "Planning a workout now pulls from the shared pool instead of free-typing: pick a category, choose the movements, and mark which ones to log a number for",
      "Weights plans pick a muscle group first; run/row/ruck days need no movements — the day itself is the workout",
      "Each planned movement carries a per-exercise \"log a metric?\" setting, ready for one-tap completion next",
    ],
  },
  {
    version: "0.35.0",
    summary: [
      "Logging a workout now pulls the exercise from the shared pool — pick a type, then choose the movement (Sport → Hockey practice, weights grouped by muscle)",
      "Logged sets are recorded against the pool movement, so the same exercise can line up across people for comparison later",
    ],
  },
  {
    version: "0.34.0",
    summary: [
      "New shared exercise pool: admins build one household-wide library of movements on the Workouts page, with weights grouped by muscle (Chest, Back, Legs…)",
      "Groundwork for picking exercises from the pool when planning and for comparing the same movement across people",
    ],
  },
  {
    version: "0.33.0",
    summary: [
      "Admin can open a person from the Workouts page to see and delete their exercises, weekly plan, and logged workouts — for clearing out test or mistaken records",
    ],
  },
  {
    version: "0.32.0",
    summary: [
      "Delete a workout you logged by mistake — today's from the day's list, and older ones from a new Recent workouts list on each person's card",
    ],
  },
  {
    version: "0.31.0",
    summary: [
      "Log more than one workout a day — a lift and a run, hockey and a ride; each shows in the day's list and can be removed",
      "Adding a workout now picks the metric from the type: running is distance, rowing is meters, rucking is distance with an optional load",
      "New Rucking workout type; a workout's name defaults to its type if you leave it blank",
    ],
  },
  {
    version: "0.30.0",
    summary: [
      "Custom workouts from a card: name a one-off (HIIT, a run, a game…), pick what to record — reps, time, distance, meters, or weight — and log today's result",
      "Reuses a workout of the same name so repeats don't pile up; optionally add it to your progress graph",
    ],
  },
  {
    version: "0.29.0",
    summary: [
      "Workout cards now preview just the action icons (no labels), softly out of focus",
      "Tapping a card zooms it open, growing and pulling into focus from where it was tapped",
    ],
  },
  {
    version: "0.28.0",
    summary: [
      "Workout cards preview Create plan / Log / Rest icons; tap the card to open a larger version where they're active",
      "Admin sub-pages: Close admin and Lock admin now sit together on the right",
    ],
  },
  {
    version: "0.27.2",
    summary: [
      "Logo now shows on the PIN overlay too, and is the favicon / installable app icon",
      "Admin sub-pages: \"Dashboard\" replaced by \"Close admin\" (leaves without locking)",
    ],
  },
  {
    version: "0.27.1",
    summary: [
      "Kairos logo in the top-left of every page and on the unlock screen",
    ],
  },
  {
    version: "0.27.0",
    summary: [
      "Add calendar events for the whole Family, not just a person",
      "Family events always show, in the Family color, like birthdays",
    ],
  },
  {
    version: "0.26.0",
    summary: [
      "Birthdays now always show on the calendar, whatever the filter",
      "Birthdays read \"<name>'s Birthday\" (no age) and use the Family color",
      "The calendar's \"Everyone\" filter is now \"Family\", with its own color",
      "Set the Family color in the Household admin page",
    ],
  },
  {
    version: "0.25.2",
    summary: [
      "Admin-change dialog now has an on-screen number pad and accepts Enter",
    ],
  },
  {
    version: "0.25.1",
    summary: [
      "Changing who is an admin now asks to confirm and, if a PIN is set, to enter it",
      "The last admin can't be demoted or removed \u2014 there's always at least one",
    ],
  },
  {
    version: "0.25.0",
    summary: [
      "One shared admin PIN instead of a PIN per parent (your current PIN is kept)",
      "Admin is now a per-person toggle on the household page; the first person is the admin",
      "Turn the PIN on or off, or change it, from the household page (off needs the current PIN)",
      "With no PIN set, admin is simply open (single-adult homes)",
    ],
  },
  {
    version: "0.24.4",
    summary: [
      "Fixed the PIN overlay lingering and reappearing after unlocking",
      "Lock admin now returns to the matching dashboard (chore admin \u2192 chores, etc.)",
    ],
  },
  {
    version: "0.24.3",
    summary: [
      "Bottom-right lock now shows open when admin is unlocked, closed when locked",
      "Locked with a PIN, it opens the PIN pad as an overlay (with Cancel); unlocked, it goes straight in",
      "Every admin sub-page now has a Lock admin button up top; \"Admin\" is now \"Admin Menu\"",
      "With no PIN set, admin is open (optional PIN)",
    ],
  },
  {
    version: "0.24.2",
    summary: [
      "Admin lock moved to a small icon in the bottom-right of every page",
      "It jumps straight to that page's admin section; top edit buttons removed",
      "PIN pad now accepts a real keyboard as well as taps",
      "Renamed \"Shared chores\" to \"Up for grabs\"; catch-up list moved to the bottom",
    ],
  },
  {
    version: "0.24.1",
    summary: [
      "Anytime chores now appear on the person cards and in the effort table",
      "Effort table counts an anytime chore as a per-week share of its effort",
      "One master lock to lock or unlock every chore's effort at once",
      "Calendar events keep each person's color when filtering (never grey)",
    ],
  },
  {
    version: "0.24.0",
    summary: [
      "New \"Do anytime\" chore: sits on the list all period, done any day, late only at the end",
      "Its \"how often\" sets the period — weekly, every other week, every N weeks — then it resets",
      "Collaborative, shared, and anytime chores are now picked from the master list, not typed in",
    ],
  },
  {
    version: "0.23.0",
    summary: [
      "The calendar avatar (circle + name tag) now used on the dashboard cards",
      "Dashboard cards show the name only in the avatar, and bounce on hover",
      "Workouts cards now share the dashboard card layout and avatars",
      "Everyone filter shows a little person per family member instead of a symbol",
    ],
  },
  {
    version: "0.22.4",
    summary: [
      "Avatars now use one fixed circle whether a photo, icon, or letter — no more shifting when a photo is added",
      "Calendar name tags stay locked in place regardless of avatar type",
      "Profile page no longer jumps when you pick an image",
    ],
  },
  {
    version: "0.22.3",
    summary: [
      "Calendar filters compacted, and every name tag now sits low like the photo ones so more of each circle shows",
    ],
  },
  {
    version: "0.22.2",
    summary: [
      "Calendar filter names shifted right again — text starts at the circle center, spacing kept even",
    ],
  },
  {
    version: "0.22.1",
    summary: ["Fixed a build error in the calendar's people filter"],
  },
  {
    version: "0.22.0",
    summary: [
      "Calendar filters: select several people at once, or none",
      "Unselected people go grayscale so the chosen ones stand out",
      "Caption now names whose schedules are shown (or none)",
      "Even spacing — every filter is the same size regardless of name length",
    ],
  },
  {
    version: "0.21.2",
    summary: [
      "Calendar filter name tags shifted right, aligned to the circle center",
    ],
  },
  {
    version: "0.21.1",
    summary: [
      "Calendar filters: all circles the same size, all name tags aligned",
    ],
  },
  {
    version: "0.21.0",
    summary: [
      "Tapping a workout card now asks: log the plan, log new, or rest/skip",
      "No plan yet? The card leads with creating one first",
      "Cards show what each person is doing today; rest/skip won't count later",
      "Calendar name tags line up with the circle; fixed the gear icon",
    ],
  },
  {
    version: "0.20.0",
    summary: [
      "Workouts laid out like the dashboard; tap a card to open a full view",
      "Build a weekly workout plan — name workouts per day, copy a day across",
      "Chore effort is now a 1-5 scale and can be locked so it isn't nudged",
      "Calendar name tags moved back to the bottom-right",
    ],
  },
  {
    version: "0.19.3",
    summary: [
      "Fixed profile icons not saving — they now stick and show everywhere",
      "Calendar badges: name pill sits in front, dark with white text",
      "Everyone badge now uses the stylized \u2200 (\"for all\") mark",
    ],
  },
  {
    version: "0.19.2",
    summary: [
      "Calendar person filters redesigned — a bigger photo with a small name tag",
      "Filters bounce on hover; \"Everyone\" now sits last and matches the style",
    ],
  },
  {
    version: "0.19.1",
    summary: [
      "Shared chores now have an effort weight too, set and edited like the rest",
    ],
  },
  {
    version: "0.19.0",
    summary: [
      "Chores carry an admin-only effort weight (easy / average / hard)",
      "New effort-balance table shows each person's load by day and week",
      "Highest load each day and for the week is highlighted, to even things out",
      "Renamed \"Who has what\" to \"Assigned chores\"",
    ],
  },
  {
    version: "0.18.0",
    summary: [
      "Workouts reworked into a personal training log",
      "Define your own lifts, schedule them by weekday, pause or end a plan",
      "\"Worked out today?\" is binary on the dashboard; logging completes it",
      "Weightlifting progress graph — a colored line per lift you can toggle",
      "Admin sets the measurement system; per-exercise units override it",
    ],
  },
  {
    version: "0.17.1",
    summary: [
      "Collaborative chores can start on a date you pick",
      "Renamed Exercise to Workouts",
      "Calendar: bigger profile circles, tidier pills tinted to each person",
      "About moved to the end of the admin panel",
    ],
  },
  {
    version: "0.17.0",
    summary: [
      "Collaborative chores: share one chore across several people",
      "Frequency for collaborative chores — weekly, every other week, every N weeks",
      "Rename a chore in place with the pencil on the master list",
      "Fixed the singular wording when only one chore is unassigned",
    ],
  },
  {
    version: "0.16.1",
    summary: [
      "Fixed the crash when dragging chore cards",
      "Cards now shift out of the way live as you drag, not just on drop",
    ],
  },
  {
    version: "0.16.0",
    summary: [
      "Admin chores: drag person cards to reorder the household",
      "Move a chore to another person or day from a card, via a pop-up",
      "Reordered the page — assign first, cards next, master list at the bottom",
    ],
  },
  {
    version: "0.15.0",
    summary: [
      "Exercise: build routines of movements and assign them per person by weekday",
      "Daily workouts show on the dashboard and count like any other category",
      "Log the sets, reps, and weight you actually did, with a last-time hint",
      "Admin: routines, movements with targets, and a weekday assignment grid",
    ],
  },
  {
    version: "0.14.2",
    summary: [
      "Clearer shopping-cart icon for Groceries",
      "Buttons show the pointer cursor again on desktop",
    ],
  },
  {
    version: "0.14.1",
    summary: [
      "Family reading progress moved to its own page, colored by genre",
      "Editing chapters is now a pop-up you save or cancel — no more auto-save",
      "Books are shaded dark when complete, lighter when part way through",
    ],
  },
  {
    version: "0.14.0",
    summary: [
      "Groceries: a shared shopping list, filtered by store (Costco, grocery…)",
      "The list learns — common items surface as quick picks with icons",
      "Assign items to a person and check them off into the cart",
      "Admin: manage stores and the remembered catalog",
    ],
  },
  {
    version: "0.13.1",
    summary: [
      "Check off reading by chapter, not just whole books — open a book to tick chapters",
      "Plan progress fills the check-off in automatically as the days pass",
      "Reading cards label each day by its real date again, fixed as you scroll",
      "Admin is reached from an admin person's card; the header gear is gone",
    ],
  },
  {
    version: "0.13.0",
    summary: [
      "Renamed to Kairos",
      "Plan generator: chapters-per-weekday, and a reorderable reading list",
      "Extra one-off readings (Christmas, Easter) that don't count towards coverage",
      "Mark books already read so the coverage percentage reflects where you are",
      "Whole-Bible badge; reading cards label days relative to the one in focus",
      "Fixed: normal pages no longer show admin controls",
    ],
  },
  {
    version: "0.12.0",
    summary: [
      "Bible plan generator: pick books and a pace, dates worked out",
      "Reading deck centres today by layout, not by scrolling",
      "Shared pages opened from admin offer a way back to it",
    ],
  },
  {
    version: "0.11.1",
    summary: ["Architecture notes added"],
  },
  {
    version: "0.11.0",
    summary: [
      "Bible reading shown as a deck of day cards",
      "Calendar feeds moved to the admin area",
      "Top bar no longer wraps on narrow screens",
    ],
  },
  {
    version: "0.10.0",
    summary: [
      "Shared navigation bar on every page, fixed width and position",
      "Calendar header rules and half-hour lines",
      "About page with version and migration check",
    ],
  },
  {
    version: "0.9.0",
    summary: [
      "Bible reading: plan import, draft and publish, coverage statistics",
      "Unlock page moved out of the guarded admin routes",
      "Roadmap added",
    ],
  },
  {
    version: "0.8.0",
    summary: [
      "Game time: daily allowance, weekly tokens, admin limits",
      "Task categories removed; one navigation control per page",
    ],
  },
  {
    version: "0.7.0",
    summary: [
      "Admin area behind a numeric PIN, guarded at the route level",
      "Chores split into a read-only overview and a locked editor",
      "Event recurrence and birthdays as events",
    ],
  },
];
