"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LEADS, clockText } from "@/lib/workouts/timer";
import {
  pyramidDone,
  pyramidSeconds,
  pyramidSteps,
  type PyramidMove,
} from "@/lib/workouts/pyramid";
import { readPref, writePref } from "./conditioning-timer";
import {
  SecondChips,
  TimerFace,
  useTimerCues,
  useTimerSettings,
  type TimerButton,
  type TimerState,
} from "./timer-kit";

/** The reset between holds and the rest between sets, in seconds (v0.888). */
export const PYRAMID_RESETS = [3, 5, 10] as const;
export const PYRAMID_ROUND_RESTS = [15, 30, 45, 60] as const;
const K = "kairos.pyramid.";

type Phase = "idle" | "lead" | "run" | "paused" | "done";

/**
 * The guided pyramid (v0.888), the McGill Big 3 way, one movement at a time
 * (v0.890): each open set's holds counted down — a hold, a short reset, the
 * next hold, sides as the movement goes — then a rest before the next set.
 * It starts at the first open set. Stop any time: the holds finished fill the
 * sets, the rest stay open.
 */
export function PyramidTimer({
  title,
  moves,
  hold,
  onDone,
  onClose,
}: {
  title: string;
  moves: PyramidMove[];
  hold: number;
  /** Reps done per movement, per round (null: not reached). */
  onDone: (done: (number | null)[][]) => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useTimerSettings();
  const cues = useTimerCues(settings);
  const [reset, setReset] = useState(5);
  const [roundRest, setRoundRest] = useState(30);
  useEffect(() => {
    const r = Number(readPref(`${K}reset`, "5"));
    const rr = Number(readPref(`${K}round`, "30"));
    if ((PYRAMID_RESETS as readonly number[]).includes(r)) setReset(r);
    if ((PYRAMID_ROUND_RESTS as readonly number[]).includes(rr))
      setRoundRest(rr);
  }, []);
  const steps = useMemo(
    () =>
      pyramidSteps(moves, {
        hold,
        reset,
        roundRest,
        rightFirst: settings.rightFirst,
      }),
    [moves, hold, reset, roundRest, settings.rightFirst],
  );
  const holdsTotal = steps.filter((s) => s.kind === "hold").length;

  const [phase, setPhase] = useState<Phase>("idle");
  const [at, setAt] = useState(0);
  const [now, setNow] = useState(0);
  const ends = useRef(0);
  const left = useRef(0);
  const lastTick = useRef(-1);

  useEffect(() => {
    if (phase !== "run" && phase !== "lead") return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [phase]);
  const remaining =
    phase === "run" || phase === "lead"
      ? Math.max(0, Math.ceil((ends.current - now) / 1000))
      : phase === "paused"
        ? Math.ceil(left.current / 1000)
        : 0;

  const finish = (finished: number) => {
    setPhase("done");
    cues.finish();
    onDone(pyramidDone(moves, steps, finished));
  };
  const enter = (i: number) => {
    if (i >= steps.length) return finish(steps.length);
    const s = steps[i];
    if (s.kind === "hold") cues.work();
    else cues.rest();
    setAt(i);
    ends.current = Date.now() + s.seconds * 1000;
    lastTick.current = -1;
    setNow(Date.now());
    setPhase("run");
  };
  useEffect(() => {
    if (phase !== "run" && phase !== "lead") return;
    if (remaining === 0) {
      if (phase === "lead") enter(0);
      else enter(at + 1);
    } else if (remaining <= 3 && remaining !== lastTick.current) {
      lastTick.current = remaining;
      cues.tick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, phase]);

  const begin = () => {
    cues.unlock();
    if (settings.lead > 0) {
      ends.current = Date.now() + settings.lead * 1000;
      lastTick.current = -1;
      setNow(Date.now());
      setPhase("lead");
    } else enter(0);
  };
  const pause = () => {
    left.current = Math.max(0, ends.current - Date.now());
    setPhase("paused");
  };
  const resume = () => {
    ends.current = Date.now() + left.current;
    setNow(Date.now());
    setPhase("run");
  };
  // Stopped: the holds before this step count; one under way doesn't.
  const stop = () => finish(phase === "idle" || phase === "lead" ? 0 : at);

  const step = phase === "run" || phase === "paused" ? steps[at] : null;
  const holdStep = step?.kind === "hold" ? step : null;
  const nextHold = steps
    .slice(step ? at + (step.kind === "hold" ? 1 : 0) : 0)
    .find((s) => s.kind === "hold");
  // What's now or next: its movement, set and side, in few words (v0.890).
  const cur = (holdStep ?? nextHold) as Extract<(typeof steps)[number], { kind: "hold" }> | undefined;
  const holdsDone = steps
    .slice(0, step ? at : phase === "done" ? steps.length : 0)
    .filter((s) => s.kind === "hold").length;
  const sideText = (s: Extract<(typeof steps)[number], { kind: "hold" }>) =>
    s.side ? `${s.side}${moves[s.move].side === "alternate" ? " bent" : ""} · ` : "";
  const describe = (s: (typeof steps)[number] | undefined, withMove: boolean) =>
    s?.kind === "hold" ? `${withMove ? `${moves[s.move].name} · ` : ""}${sideText(s)}${s.rep} of ${s.of}` : null;

  const word =
    phase === "idle"
      ? "Ready"
      : phase === "lead"
        ? "Get ready"
        : phase === "done"
          ? "Done"
          : phase === "paused"
            ? "Paused"
            : holdStep
              ? "Hold"
              : step?.kind === "rest" && step.between === "sets"
                ? "Rest"
                : step?.kind === "rest" && step.between === "sides"
                  ? "Switch sides"
                  : "Reset";
  const state: TimerState =
    phase === "idle"
      ? "idle"
      : phase === "done"
        ? "done"
        : phase === "paused"
          ? "paused"
          : phase === "lead"
            ? "ready"
            : holdStep
              ? "work"
              : "rest";
  const wait = phase === "lead" ? settings.lead : (step?.seconds ?? 0);
  const buttons: TimerButton[] =
    phase === "idle"
      ? [{ label: "Start", filled: true, onClick: begin }]
      : phase === "done"
        ? [{ label: "Close", filled: true, onClick: onClose }]
        : [
            { label: "Stop", onClick: stop },
            phase === "paused"
              ? { label: "Resume", filled: true, grow: 1.4, onClick: resume }
              : {
                  label: "Pause",
                  filled: true,
                  grow: 1.4,
                  disabled: phase === "lead",
                  onClick: pause,
                },
            {
              label: "Skip",
              disabled: phase === "lead",
              onClick: () => enter(at + 1),
            },
          ];

  const caption =
    phase === "done"
      ? `${holdsDone} of ${holdsTotal} holds`
      : cur
        ? `Set ${cur.round + 1} of ${moves[cur.move].rungs.length} · ${cur.of} holds`
        : title;

  return (
    <TimerFace
      label={`${title} timer`}
      caption={caption}
      heading={cur ? moves[cur.move].name : title}
      clock={clockText(phase === "idle" ? hold : remaining)}
      state={state}
      word={word}
      progress={
        phase === "idle" || phase === "done"
          ? null
          : wait > 0
            ? remaining / wait
            : 0
      }
      bar={[holdsDone, holdsTotal]}
      now={describe(holdStep ?? undefined, false)}
      next={describe(
        nextHold && nextHold !== holdStep ? nextHold : undefined,
        !!nextHold && nextHold.kind === "hold" && nextHold.move !== cur?.move,
      )}
      buttons={buttons}
      onBack={() => (phase === "idle" || phase === "done" ? onClose() : stop())}
    >
      {(ink) =>
        phase === "idle" ? (
          <>
            <p className="tabular mb-3 text-sm" style={{ color: ink.soft }}>
              {hold} s holds · about {Math.round(pyramidSeconds(steps) / 60)}{" "}
              min
            </p>
            <span className="text-sm" style={{ color: ink.soft }}>
              Get ready
            </span>
            <SecondChips
              options={LEADS}
              value={settings.lead}
              ink={ink}
              onPick={(v) => setSettings({ lead: v })}
            />
            <span className="mt-3 text-sm" style={{ color: ink.soft }}>
              Reset between holds
            </span>
            <SecondChips
              options={PYRAMID_RESETS}
              value={reset}
              ink={ink}
              onPick={(v) => {
                setReset(v);
                writePref(`${K}reset`, String(v));
              }}
            />
            <span className="mt-3 text-sm" style={{ color: ink.soft }}>
              Rest between sets
            </span>
            <SecondChips
              options={PYRAMID_ROUND_RESTS}
              value={roundRest}
              ink={ink}
              onPick={(v) => {
                setRoundRest(v);
                writePref(`${K}round`, String(v));
              }}
            />
          </>
        ) : null
      }
    </TimerFace>
  );
}
