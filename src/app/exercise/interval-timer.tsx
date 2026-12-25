"use client";

import { useEffect, useRef, useState } from "react";
import { LEADS, clockText } from "@/lib/workouts/timer";
import { SecondChips, TimerFace, useTimerCues, useTimerSettings, type TimerButton, type TimerState } from "./timer-kit";

export type IntervalMove = { name: string; sets: number; reps: number; every: number };

type Phase = "idle" | "lead" | "run" | "rest" | "done";

/** The rest between one clocked movement and the next (S&S: a minute). */
const REST = 60;

/**
 * Sets on a clock (Simple & Sinister, v0.901): each set starts on the clock,
 * one every `every` seconds (10 swings every 30 s, a get-up every minute),
 * hands switching each set; a minute's rest, then the next movement. Each
 * set is logged and ticked at its target as its time runs out (onSet), so
 * stopping early keeps what was done.
 */
export function IntervalTimer({
  title,
  moves,
  onSet,
  onClose,
}: {
  title: string;
  /** The movements in order, each with its open sets. */
  moves: IntervalMove[];
  /** A set of moves[i] done: log its next open set. */
  onSet: (i: number) => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useTimerSettings();
  const cues = useTimerCues(settings);
  const lead = settings.lead;
  const [phase, setPhase] = useState<Phase>("idle");
  const [move, setMove] = useState(0);
  const [set, setSet] = useState(0);
  const [now, setNow] = useState(0);
  const ends = useRef(0);
  const lastTick = useRef(-1);
  const cur = moves[move];

  useEffect(() => {
    if (phase !== "run" && phase !== "lead" && phase !== "rest") return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [phase]);
  const left = phase === "idle" ? (cur?.every ?? 0) : phase === "done" ? 0 : Math.max(0, Math.ceil((ends.current - now) / 1000));

  const startSet = (m: number, s: number) => {
    cues.work();
    setMove(m);
    setSet(s);
    ends.current = Date.now() + moves[m].every * 1000;
    setNow(Date.now());
    lastTick.current = -1;
    setPhase("run");
  };

  useEffect(() => {
    if (phase === "idle" || phase === "done") return;
    if (left > 0) {
      if (left <= 3 && left !== lastTick.current) cues.tick();
      lastTick.current = left;
      return;
    }
    if (phase === "lead" || phase === "rest") return startSet(move, phase === "rest" ? 0 : set);
    // This set's time is up: it's done.
    onSet(move);
    if (set + 1 < cur.sets) return startSet(move, set + 1);
    if (move + 1 < moves.length) {
      cues.rest();
      setMove(move + 1);
      setSet(0);
      ends.current = Date.now() + REST * 1000;
      setNow(Date.now());
      lastTick.current = -1;
      setPhase("rest");
      return;
    }
    cues.finish();
    setPhase("done");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  const begin = () => {
    cues.unlock();
    if (lead > 0) {
      ends.current = Date.now() + lead * 1000;
      setNow(Date.now());
      lastTick.current = -1;
      setPhase("lead");
    } else startSet(0, 0);
  };

  const hand = (s: number) => ((s % 2 === 0) === settings.rightFirst ? "Right" : "Left");
  const what = (m: number, s: number) => `${moves[m].name} · ${moves[m].reps > 1 ? `${moves[m].reps} ` : ""}${hand(s)}`;
  const state: TimerState = phase === "idle" ? "idle" : phase === "done" ? "done" : phase === "run" ? "work" : phase === "rest" ? "rest" : "ready";
  const word = phase === "idle" ? "Ready" : phase === "lead" ? "Get ready" : phase === "rest" ? "Rest" : phase === "done" ? "Done" : hand(set);
  const nextIs =
    phase === "run" ? (set + 1 < cur.sets ? what(move, set + 1) : move + 1 < moves.length ? `Rest, then ${moves[move + 1].name}` : null) : phase === "rest" || phase === "lead" ? what(move, 0) : null;
  const buttons: TimerButton[] =
    phase === "idle"
      ? [{ label: "Start", filled: true, onClick: begin }]
      : phase === "done"
        ? [{ label: "Close", filled: true, onClick: onClose }]
        : [{ label: "Stop", filled: true, onClick: () => setPhase("done") }];
  const span = phase === "rest" ? REST : phase === "lead" ? lead : (cur?.every ?? 1);

  return (
    <TimerFace
      label={`${title} timer`}
      caption={cur ? `${cur.name} · set ${Math.min(set + 1, cur.sets)} of ${cur.sets}` : title}
      heading={title}
      clock={clockText(left)}
      state={state}
      word={word}
      progress={phase === "idle" || phase === "done" ? null : span > 0 ? left / span : 0}
      bar={cur && cur.sets > 1 ? [phase === "done" ? cur.sets : set, cur.sets] : null}
      now={phase === "run" ? what(move, set) : null}
      next={nextIs}
      buttons={buttons}
      onBack={onClose}
    >
      {(ink) =>
        phase === "idle" ? (
          <>
            <p className="text-sm" style={{ color: ink.soft }}>
              {moves.map((m) => `${m.sets} × ${m.reps} ${m.name}, one every ${m.every} s`).join(", then ")}. A minute&rsquo;s rest
              between.
            </p>
            <span className="mt-3 text-sm" style={{ color: ink.soft }}>
              Get ready
            </span>
            <SecondChips options={LEADS} value={settings.lead} ink={ink} onPick={(v) => setSettings({ lead: v })} />
          </>
        ) : null
      }
    </TimerFace>
  );
}
