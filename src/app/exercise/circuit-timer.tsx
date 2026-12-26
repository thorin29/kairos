"use client";

import { useEffect, useRef, useState } from "react";
import { LEADS, clockText } from "@/lib/workouts/timer";
import { SecondChips, TimerFace, useTimerCues, useTimerSettings, type TimerButton, type TimerState } from "./timer-kit";

type Phase = "idle" | "lead" | "work" | "rest" | "done";

/**
 * A circuit on the clock (USMC HITT, v0.902): each exercise for `work`
 * seconds, `rest` seconds to move to the next, round after round. Stop or
 * the end reports the rounds finished.
 */
export function CircuitTimer({
  title,
  names,
  work,
  rest,
  rounds,
  onDone,
  onClose,
}: {
  title: string;
  names: string[];
  work: number;
  rest: number;
  rounds: number;
  onDone: (rounds: number) => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useTimerSettings();
  const cues = useTimerCues(settings);
  const lead = settings.lead;
  const [phase, setPhase] = useState<Phase>("idle");
  const [item, setItem] = useState(0);
  const [round, setRound] = useState(0);
  const [now, setNow] = useState(0);
  const ends = useRef(0);
  const lastTick = useRef(-1);
  const reported = useRef(false);

  useEffect(() => {
    if (phase !== "work" && phase !== "lead" && phase !== "rest") return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [phase]);
  const left = phase === "idle" ? work : phase === "done" ? 0 : Math.max(0, Math.ceil((ends.current - now) / 1000));

  const go = (p: Phase, secs: number) => {
    ends.current = Date.now() + secs * 1000;
    setNow(Date.now());
    lastTick.current = -1;
    setPhase(p);
  };
  const finish = (done: number) => {
    setPhase("done");
    if (!reported.current) {
      reported.current = true;
      onDone(done);
    }
  };

  useEffect(() => {
    if (phase === "idle" || phase === "done") return;
    if (left > 0) {
      if (left <= 3 && left !== lastTick.current) cues.tick();
      lastTick.current = left;
      return;
    }
    if (phase === "lead" || phase === "rest") {
      cues.work();
      return go("work", work);
    }
    // This exercise's time is up.
    const lastItem = item + 1 >= names.length;
    if (lastItem && round + 1 >= rounds) {
      cues.finish();
      return finish(rounds);
    }
    cues.rest();
    if (lastItem) {
      setItem(0);
      setRound(round + 1);
    } else setItem(item + 1);
    go("rest", Math.max(1, rest));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  const begin = () => {
    cues.unlock();
    if (lead > 0) go("lead", lead);
    else {
      cues.work();
      go("work", work);
    }
  };
  const state: TimerState = phase === "idle" ? "idle" : phase === "done" ? "done" : phase === "work" ? "work" : phase === "rest" ? "rest" : "ready";
  const word = phase === "idle" ? "Ready" : phase === "lead" ? "Get ready" : phase === "rest" ? "Move" : phase === "done" ? "Done" : "Work";
  const span = phase === "rest" ? rest : phase === "lead" ? lead : work;
  const buttons: TimerButton[] =
    phase === "idle"
      ? [{ label: "Start", filled: true, onClick: begin }]
      : phase === "done"
        ? [{ label: "Close", filled: true, onClick: onClose }]
        : [{ label: "Stop", filled: true, onClick: () => finish(round) }];

  return (
    <TimerFace
      label={`${title} timer`}
      caption={`Round ${Math.min(round + 1, rounds)} of ${rounds}`}
      heading={title}
      clock={clockText(left)}
      state={state}
      word={word}
      progress={phase === "idle" || phase === "done" ? null : span > 0 ? left / span : 0}
      bar={[phase === "done" ? names.length : item, names.length]}
      now={phase === "work" ? names[item] : null}
      next={phase === "rest" || phase === "lead" ? names[item] : phase === "work" ? (names[item + 1] ?? (round + 1 < rounds ? names[0] : null)) : null}
      buttons={buttons}
      onBack={onClose}
    >
      {(ink) =>
        phase === "idle" ? (
          <>
            <p className="text-sm" style={{ color: ink.soft }}>
              {`${names.length} exercises · ${work} s each, ${rest} s between · ${rounds} ${rounds === 1 ? "round" : "rounds"}`}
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
