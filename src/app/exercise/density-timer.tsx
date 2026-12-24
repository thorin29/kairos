"use client";

import { useEffect, useRef, useState } from "react";
import { LEADS, clockText } from "@/lib/workouts/timer";
import { SecondChips, TimerFace, useTimerCues, useTimerSettings, type TimerButton, type TimerState } from "./timer-kit";

type Phase = "idle" | "lead" | "run" | "paused" | "done";

/**
 * Odd squad's density pair (v0.894): the block's minutes counted down. Each
 * Round done logs a set of 5 of each movement (the next open set, at its
 * target), ticked; when time's up the rounds are what's logged.
 */
export function DensityTimer({
  minutes,
  names,
  onRound,
  onClose,
}: {
  minutes: number;
  names: string[];
  onRound: () => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useTimerSettings();
  const cues = useTimerCues(settings);
  const [phase, setPhase] = useState<Phase>("idle");
  const [rounds, setRounds] = useState(0);
  const [now, setNow] = useState(0);
  const ends = useRef(0);
  const left = useRef(0);
  const lastTick = useRef(-1);
  const total = minutes * 60;

  useEffect(() => {
    if (phase !== "run" && phase !== "lead") return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [phase]);
  const remaining =
    phase === "run" || phase === "lead"
      ? Math.max(0, Math.ceil((ends.current - now) / 1000))
      : phase === "paused"
        ? Math.ceil(left.current / 1000)
        : phase === "done"
          ? 0
          : total;

  useEffect(() => {
    if ((phase === "run" || phase === "lead") && remaining === 0) {
      if (phase === "lead") {
        cues.work();
        ends.current = Date.now() + total * 1000;
        setNow(Date.now());
        setPhase("run");
      } else {
        cues.finish();
        setPhase("done");
      }
    } else if (phase === "lead" && remaining <= 3 && remaining !== lastTick.current) {
      lastTick.current = remaining;
      cues.tick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, phase]);

  const begin = () => {
    cues.unlock();
    ends.current = Date.now() + (settings.lead > 0 ? settings.lead : total) * 1000;
    setNow(Date.now());
    if (settings.lead > 0) setPhase("lead");
    else {
      cues.work();
      setPhase("run");
    }
  };
  const round = () => {
    onRound();
    setRounds((n) => n + 1);
    cues.rest();
  };

  const state: TimerState =
    phase === "idle" ? "idle" : phase === "done" ? "done" : phase === "paused" ? "paused" : phase === "lead" ? "ready" : "work";
  const buttons: TimerButton[] =
    phase === "idle"
      ? [{ label: "Start", filled: true, onClick: begin }]
      : phase === "done"
        ? [{ label: "Close", filled: true, onClick: onClose }]
        : [
            { label: "Stop", onClick: () => setPhase("done") },
            { label: "Round done", filled: true, grow: 1.6, disabled: phase !== "run", onClick: round },
            phase === "paused"
              ? {
                  label: "Resume",
                  onClick: () => {
                    ends.current = Date.now() + left.current;
                    setNow(Date.now());
                    setPhase("run");
                  },
                }
              : {
                  label: "Pause",
                  disabled: phase !== "run",
                  onClick: () => {
                    left.current = Math.max(0, ends.current - Date.now());
                    setPhase("paused");
                  },
                },
          ];

  return (
    <TimerFace
      label="Density pair timer"
      caption={phase === "done" ? `${rounds} ${rounds === 1 ? "round" : "rounds"} logged` : `${minutes} min · sets of 5`}
      heading={names.join(" + ")}
      clock={clockText(remaining)}
      state={state}
      word={phase === "idle" ? "Ready" : phase === "lead" ? "Get ready" : phase === "done" ? "Done" : phase === "paused" ? "Paused" : `Round ${rounds + 1}`}
      progress={phase === "run" || phase === "paused" ? remaining / total : null}
      bar={null}
      now={phase === "run" ? `5 of each, then Round done` : null}
      next={rounds > 0 && phase !== "done" ? `${rounds} ${rounds === 1 ? "round" : "rounds"} logged` : null}
      buttons={buttons}
      onBack={() => (phase === "run" || phase === "paused" || phase === "lead" ? setPhase("done") : onClose())}
    >
      {(ink) =>
        phase === "idle" ? (
          <>
            <span className="text-sm" style={{ color: ink.soft }}>
              Get ready
            </span>
            <SecondChips options={LEADS} value={settings.lead} ink={ink} onPick={(v) => setSettings({ lead: v })} />
          </>
        ) : null
      }
    </TimerFace>
  );
}
