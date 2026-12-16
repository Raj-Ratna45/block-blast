import { describe, expect, it } from "vitest";

import {
  PACKS,
  letterCount,
  pickLevelWords,
  roundScore,
  scrambleLetters,
  splitLetters,
  type Rng,
} from "@/data/shabd-khel";
import {
  WRONG_ATTEMPT_PENALTY,
  createInitialState,
  gameReducer,
  startRun,
  type GameState,
} from "@/components/game/engine";

/** Small deterministic PRNG so shuffles never make a test flaky. */
function seeded(seed: number): Rng {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function solveCurrent(state: GameState): GameState {
  if (!state.round) throw new Error("no round in progress");
  const letters = state.round.letters;
  let current = state;
  for (const letter of letters) {
    const tile = current.round?.tiles.find((item) => item.char === letter);
    if (!tile) throw new Error(`missing tile for ${letter}`);
    current = gameReducer(current, { type: "SELECT_TILE", tileId: tile.id });
  }
  return current;
}

describe("letter splitting", () => {
  it("keeps Devanagari conjuncts together", () => {
    const letters = splitLetters("सूर्य");
    expect(letters.join("")).toBe("सूर्य");
    expect(letters).toHaveLength(2);
    expect(letters.length).toBeLessThan(Array.from("सूर्य").length);
  });

  it("splits English words into single characters", () => {
    expect(splitLetters("MANGO")).toEqual(["M", "A", "N", "G", "O"]);
  });

  it("preserves the exact word for every entry in both packs", () => {
    for (const pack of Object.values(PACKS)) {
      for (const entry of pack.words) {
        expect(splitLetters(entry.answer).join("")).toBe(entry.answer);
        expect(letterCount(entry.answer)).toBeGreaterThan(1);
      }
    }
  });
});

describe("scrambling", () => {
  it("keeps every letter and avoids the original order", () => {
    const original = ["S", "U", "V", "I", "C", "H", "A", "R"];
    const scrambled = scrambleLetters(original, seeded(7));
    expect([...scrambled].sort()).toEqual([...original].sort());
    expect(scrambled.join("")).not.toBe(original.join(""));
  });
});

describe("word selection", () => {
  it("picks a level of unique words inside the level bounds", () => {
    for (const pack of Object.values(PACKS)) {
      const words = pickLevelWords(pack, 1, [], seeded(11));
      expect(words).toHaveLength(8);
      expect(new Set(words.map((word) => word.answer)).size).toBe(8);
      const { max } = pack.bounds(1);
      for (const word of words) {
        expect(letterCount(word.answer)).toBeLessThanOrEqual(max);
      }
    }
  });

  it("does not repeat words already used this run when the pool allows it", () => {
    const pack = PACKS.marathi;
    const used = pack.words.slice(0, 12).map((word) => word.answer);
    const words = pickLevelWords(pack, 2, used, seeded(5));
    for (const word of words) {
      expect(used).not.toContain(word.answer);
    }
  });
});

describe("scoring", () => {
  it("rewards speed and streaks and charges for hints", () => {
    const base = { letters: 4, timeLeft: 30, streak: 0, hintsUsed: 0, level: 1 };
    expect(roundScore({ ...base, streak: 3 })).toBeGreaterThan(roundScore(base));
    expect(roundScore({ ...base, timeLeft: 10 })).toBeGreaterThan(
      roundScore({ ...base, timeLeft: 5 }),
    );
    expect(roundScore({ ...base, hintsUsed: 1 })).toBeLessThan(roundScore(base));
    expect(roundScore({ ...base, level: 4 })).toBeGreaterThan(roundScore(base));
  });
});

describe("game flow", () => {
  it("starts a run with lives, a timer and eight words", () => {
    const state = startRun("english", seeded(1));
    expect(state.screen).toBe("playing");
    expect(state.lives).toBe(3);
    expect(state.words).toHaveLength(8);
    expect(state.timeLeft).toBe(state.timeLimit);
    expect(state.round?.slots).toHaveLength(letterCount(state.round!.word.answer));
  });

  it("solves a word when the letters are placed in order", () => {
    const started = startRun("english", seeded(2));
    const solved = solveCurrent(started);

    expect(solved.status).toBe("solved");
    expect(solved.score).toBeGreaterThan(0);
    expect(solved.solved).toBe(1);
    expect(solved.streak).toBe(1);
    expect(solved.round?.tiles).toHaveLength(0);
  });

  it("penalises a wrong order with time instead of a life", () => {
    const started = startRun("english", seeded(3));
    const round = started.round!;
    const reversed = [...round.letters].reverse();
    const wrong =
      reversed.join("") === round.word.answer
        ? [...round.letters.slice(1), round.letters[0]!]
        : reversed;

    let current = started;
    for (const letter of wrong) {
      const tile = current.round!.tiles.find((item) => item.char === letter)!;
      current = gameReducer(current, { type: "SELECT_TILE", tileId: tile.id });
    }

    expect(current.status).toBe("solving");
    expect(current.lives).toBe(started.lives);
    expect(current.timeLeft).toBe(started.timeLeft - WRONG_ATTEMPT_PENALTY);
    expect(current.streak).toBe(0);
    expect(current.shake).toBe(1);
  });

  it("loses a life and reveals the word when the timer runs out", () => {
    let state = startRun("marathi", seeded(4));
    const { timeLeft } = state;
    for (let tick = 0; tick < timeLeft; tick += 1) {
      state = gameReducer(state, { type: "TICK" });
    }

    expect(state.lives).toBe(2);
    expect(state.status).toBe("missed");
    expect(state.message).toContain(state.round!.word.answer);
    expect(state.screen).toBe("playing");
  });

  it("ends the run after the last life is spent", () => {
    let state = startRun("english", seeded(6));
    state = gameReducer(state, { type: "SKIP" });
    state = gameReducer(state, { type: "ADVANCE", rng: seeded(7) });
    state = gameReducer(state, { type: "SKIP" });
    state = gameReducer(state, { type: "ADVANCE", rng: seeded(8) });
    state = gameReducer(state, { type: "SKIP" });

    expect(state.lives).toBe(0);
    expect(state.screen).toBe("gameOver");
  });

  it("clears a level after eight solved words and unlocks the next one", () => {
    let state = startRun("marathi", seeded(9));
    for (let index = 0; index < 8; index += 1) {
      state = solveCurrent(state);
      expect(state.status).toBe("solved");
      state = gameReducer(state, { type: "ADVANCE", rng: seeded(index + 20) });
    }

    expect(state.screen).toBe("levelComplete");
    expect(state.levelBonus).toBeGreaterThan(0);

    const next = gameReducer(state, { type: "NEXT_LEVEL", rng: seeded(30) });
    expect(next.screen).toBe("playing");
    expect(next.level).toBe(2);
    expect(next.lives).toBe(4);
    expect(next.words).toHaveLength(8);
    expect(next.index).toBe(0);
    expect(next.timeLimit).toBeLessThan(state.timeLimit);
    expect(next.usedWords.length).toBeGreaterThan(state.words.length);
  });

  it("reveals a correct letter on hint and locks the slot", () => {
    const started = startRun("english", seeded(10));
    const hinted = gameReducer(started, { type: "HINT" });
    const round = hinted.round!;

    expect(round.hintsUsed).toBe(1);
    expect(round.locked[0]).toBe(true);
    expect(round.slots[0]?.char).toBe(round.letters[0]);
    expect(hinted.timeLeft).toBe(started.timeLeft);

    const pulled = gameReducer(hinted, { type: "PULL_SLOT", slotIndex: 0 });
    expect(pulled.round?.slots[0]?.char).toBe(round.letters[0]);
  });
});

describe("initial state", () => {
  it("opens on the menu without a round in progress", () => {
    const state = createInitialState("english");
    expect(state.screen).toBe("menu");
    expect(state.round).toBeNull();
    expect(state.pack).toBe("english");
  });

  it("switches language only outside a run", () => {
    const menu = createInitialState("marathi");
    expect(gameReducer(menu, { type: "SET_PACK", pack: "english" }).pack).toBe("english");

    const playing = startRun("marathi", seeded(12));
    expect(gameReducer(playing, { type: "SET_PACK", pack: "english" }).pack).toBe("marathi");
  });
});
