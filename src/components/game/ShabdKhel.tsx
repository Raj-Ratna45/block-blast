import { useEffect, useReducer, useRef, useState } from "react";
import {
  EMPTY_BEST,
  createInitialState,
  gameReducer,
  mergeBest,
  type BestScore,
  type BestScores,
} from "@/components/game/engine";
import { MenuScreen } from "@/components/game/MenuScreen";
import { OverScreen } from "@/components/game/OverScreen";
import { PlayScreen } from "@/components/game/PlayScreen";
import type { PackId } from "@/data/shabd-khel";

const STORAGE_KEY = "shabd-khel:v1";
const FEEDBACK_PAUSE_MS = 1600;

interface Persisted {
  pack: PackId;
  best: BestScores;
}

function sanitiseBest(value: unknown): BestScore {
  if (typeof value !== "object" || value === null) return { score: 0, level: 0 };
  const entry = value as Record<string, unknown>;
  const score = Number(entry["score"]);
  const level = Number(entry["level"]);
  return {
    score: Number.isFinite(score) && score > 0 ? Math.floor(score) : 0,
    level: Number.isFinite(level) && level > 0 ? Math.floor(level) : 0,
  };
}

function readPersisted(): Persisted | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    const bestRaw = record["best"];
    const bestRecord = (typeof bestRaw === "object" && bestRaw !== null ? bestRaw : {}) as Record<
      string,
      unknown
    >;

    return {
      pack: record["pack"] === "english" ? "english" : "marathi",
      best: {
        marathi: sanitiseBest(bestRecord["marathi"]),
        english: sanitiseBest(bestRecord["english"]),
      },
    };
  } catch {
    return null;
  }
}

export function ShabdKhel() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState("marathi"));
  const [best, setBest] = useState<BestScores>(EMPTY_BEST);
  const [ready, setReady] = useState(false);
  const baseline = useRef(0);

  // Restore the last language choice and personal bests after hydration.
  useEffect(() => {
    const saved = readPersisted();
    if (saved) {
      setBest(saved.best);
      dispatch({ type: "SET_PACK", pack: saved.pack });
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ pack: state.pack, best }));
    } catch {
      // Private mode or a full quota: the game still plays, it just forgets.
    }
  }, [ready, state.pack, best]);

  // Countdown for the current word.
  useEffect(() => {
    if (state.screen !== "playing" || state.status !== "solving") return;
    const timer = window.setInterval(() => dispatch({ type: "TICK" }), 1000);
    return () => window.clearInterval(timer);
  }, [state.screen, state.status, state.index, state.round?.word.answer]);

  // Let the player read the result before the next word appears.
  useEffect(() => {
    if (state.screen !== "playing" || state.status === "solving") return;
    const timer = window.setTimeout(
      () => dispatch({ type: "ADVANCE", rng: Math.random }),
      FEEDBACK_PAUSE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state.screen, state.status, state.index, state.round?.word.answer]);

  // Keep the best score for the active language up to date.
  useEffect(() => {
    if (state.screen === "menu") return;
    setBest((previous) => mergeBest(previous, state.pack, state.score, state.level));
  }, [state.screen, state.pack, state.score, state.level]);

  function handleStart() {
    baseline.current = best[state.pack].score;
    dispatch({ type: "START", pack: state.pack, rng: Math.random });
  }

  if (state.screen === "menu") {
    return (
      <MenuScreen
        pack={state.pack}
        best={best}
        onPackChange={(pack) => dispatch({ type: "SET_PACK", pack })}
        onStart={handleStart}
      />
    );
  }

  if (state.screen === "playing") {
    return (
      <PlayScreen
        state={state}
        onSelectTile={(tileId) => dispatch({ type: "SELECT_TILE", tileId })}
        onPullSlot={(slotIndex) => dispatch({ type: "PULL_SLOT", slotIndex })}
        onClear={() => dispatch({ type: "CLEAR" })}
        onHint={() => dispatch({ type: "HINT" })}
        onSkip={() => dispatch({ type: "SKIP" })}
        onQuit={() => dispatch({ type: "MENU" })}
      />
    );
  }

  return (
    <OverScreen
      state={state}
      best={best[state.pack]}
      isNewBest={state.screen === "gameOver" && state.score > 0 && state.score > baseline.current}
      onNext={() => dispatch({ type: "NEXT_LEVEL", rng: Math.random })}
      onRestart={handleStart}
      onMenu={() => dispatch({ type: "MENU" })}
    />
  );
}
