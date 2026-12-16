import {
  MAX_LIVES,
  PACKS,
  STARTING_LIVES,
  levelBonus,
  levelTimeLimit,
  pickLevelWords,
  roundScore,
  scrambleLetters,
  splitLetters,
  type PackId,
  type Rng,
  type WordEntry,
} from "@/data/shabd-khel";

export type Screen = "menu" | "playing" | "levelComplete" | "gameOver";
export type RoundStatus = "solving" | "solved" | "missed";

export const WRONG_ATTEMPT_PENALTY = 4;

export interface Tile {
  id: string;
  char: string;
}

export interface Round {
  word: WordEntry;
  letters: string[];
  tiles: Tile[];
  slots: (Tile | null)[];
  locked: boolean[];
  hintsUsed: number;
}

export interface GameState {
  pack: PackId;
  screen: Screen;
  level: number;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  solved: number;
  skipped: number;
  attempts: number;
  words: WordEntry[];
  index: number;
  round: Round | null;
  timeLimit: number;
  timeLeft: number;
  status: RoundStatus;
  lastGain: number;
  levelBonus: number;
  message: string;
  /** Bumped on every wrong attempt so the board can shake again. */
  shake: number;
  usedWords: string[];
}

export type GameAction =
  | { type: "START"; pack: PackId; rng: Rng }
  | { type: "SET_PACK"; pack: PackId }
  | { type: "SELECT_TILE"; tileId: string }
  | { type: "PULL_SLOT"; slotIndex: number }
  | { type: "CLEAR" }
  | { type: "HINT" }
  | { type: "SKIP" }
  | { type: "TICK" }
  | { type: "ADVANCE"; rng: Rng }
  | { type: "NEXT_LEVEL"; rng: Rng }
  | { type: "MENU" };

export function createRound(word: WordEntry, rng: Rng = Math.random): Round {
  const letters = splitLetters(word.answer);
  const scrambled = scrambleLetters(letters, rng);
  return {
    word,
    letters,
    tiles: scrambled.map((char, index) => ({ id: `tile-${index}-${char}`, char })),
    slots: letters.map(() => null),
    locked: letters.map(() => false),
    hintsUsed: 0,
  };
}

export function createInitialState(pack: PackId = "marathi"): GameState {
  return {
    pack,
    screen: "menu",
    level: 1,
    score: 0,
    lives: STARTING_LIVES,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    skipped: 0,
    attempts: 0,
    words: [],
    index: 0,
    round: null,
    timeLimit: levelTimeLimit(1),
    timeLeft: levelTimeLimit(1),
    status: "solving",
    lastGain: 0,
    levelBonus: 0,
    message: "",
    shake: 0,
    usedWords: [],
  };
}

export function startRun(pack: PackId, rng: Rng = Math.random): GameState {
  const words = pickLevelWords(PACKS[pack], 1, [], rng);
  const first = words[0]!;
  const timeLimit = levelTimeLimit(1);
  return {
    ...createInitialState(pack),
    screen: "playing",
    words,
    index: 0,
    round: createRound(first, rng),
    timeLimit,
    timeLeft: timeLimit,
    usedWords: words.map((word) => word.answer),
    message: "Tap the letters in the right order.",
  };
}

function miss(state: GameState, reason: "timeout" | "skip"): GameState {
  const { round } = state;
  if (!round) return state;

  const lives = state.lives - 1;
  const answer = round.word.answer;
  return {
    ...state,
    lives,
    streak: 0,
    timeLeft: 0,
    status: "missed",
    skipped: reason === "skip" ? state.skipped + 1 : state.skipped,
    screen: lives <= 0 ? "gameOver" : "playing",
    message:
      reason === "timeout"
        ? `Time's up! The word was ${answer}.`
        : `Skipped — the word was ${answer}.`,
  };
}

function evaluate(state: GameState, round: Round): GameState {
  const attempt = round.slots.map((tile) => tile?.char ?? "").join("");

  if (attempt === round.word.answer) {
    const gain = roundScore({
      letters: round.letters.length,
      timeLeft: state.timeLeft,
      streak: state.streak,
      hintsUsed: round.hintsUsed,
      level: state.level,
    });
    const streak = state.streak + 1;
    return {
      ...state,
      round,
      status: "solved",
      score: state.score + gain,
      streak,
      bestStreak: Math.max(state.bestStreak, streak),
      solved: state.solved + 1,
      lastGain: gain,
      message: `Correct! +${gain} points`,
    };
  }

  // Wrong order: hand the unlocked letters back and shave a few seconds off.
  const returned = round.slots.filter(
    (tile, index): tile is Tile => tile !== null && !round.locked[index],
  );
  const slots = round.slots.map((tile, index) => (round.locked[index] ? tile : null));
  const shuffled: Round = { ...round, slots, tiles: [...round.tiles, ...returned] };
  const timeLeft = Math.max(0, state.timeLeft - WRONG_ATTEMPT_PENALTY);
  const penalised: GameState = {
    ...state,
    round: shuffled,
    timeLeft,
    streak: 0,
    attempts: state.attempts + 1,
    shake: state.shake + 1,
    message: "Not quite — try again.",
  };

  return timeLeft === 0 ? miss(penalised, "timeout") : penalised;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START":
      return startRun(action.pack, action.rng);

    case "SET_PACK":
      return state.screen === "playing" ? state : createInitialState(action.pack);

    case "MENU":
      return createInitialState(state.pack);

    case "SELECT_TILE": {
      if (state.screen !== "playing" || state.status !== "solving" || !state.round) return state;
      const tile = state.round.tiles.find((item) => item.id === action.tileId);
      const slotIndex = state.round.slots.findIndex((slot) => slot === null);
      if (!tile || slotIndex === -1) return state;

      const slots = [...state.round.slots];
      slots[slotIndex] = tile;
      const nextRound: Round = {
        ...state.round,
        slots,
        tiles: state.round.tiles.filter((item) => item.id !== tile.id),
      };

      if (slots.every(Boolean)) return evaluate(state, nextRound);
      return { ...state, round: nextRound, message: "" };
    }

    case "PULL_SLOT": {
      if (state.screen !== "playing" || state.status !== "solving" || !state.round) return state;
      const tile = state.round.slots[action.slotIndex];
      if (!tile || state.round.locked[action.slotIndex]) return state;

      const slots = [...state.round.slots];
      slots[action.slotIndex] = null;
      return {
        ...state,
        round: { ...state.round, slots, tiles: [...state.round.tiles, tile] },
        message: "",
      };
    }

    case "CLEAR": {
      if (state.screen !== "playing" || state.status !== "solving" || !state.round) return state;
      const { round } = state;
      const returned = round.slots.filter(
        (tile, index): tile is Tile => tile !== null && !round.locked[index],
      );
      if (returned.length === 0) return state;

      return {
        ...state,
        round: {
          ...round,
          slots: round.slots.map((tile, index) => (round.locked[index] ? tile : null)),
          tiles: [...round.tiles, ...returned],
        },
        message: "",
      };
    }

    case "HINT": {
      if (state.screen !== "playing" || state.status !== "solving" || !state.round) return state;
      const { round } = state;
      const slotIndex = round.slots.findIndex((slot) => slot === null);
      if (slotIndex === -1) return state;

      const needed = round.letters[slotIndex]!;
      const tileIndex = round.tiles.findIndex((tile) => tile.char === needed);
      if (tileIndex === -1) return state;

      const tile = round.tiles[tileIndex]!;
      const slots = [...round.slots];
      slots[slotIndex] = tile;
      const locked = [...round.locked];
      locked[slotIndex] = true;
      const nextRound: Round = {
        ...round,
        slots,
        tiles: round.tiles.filter((_, index) => index !== tileIndex),
        locked,
        hintsUsed: round.hintsUsed + 1,
      };
      const withHint: GameState = {
        ...state,
        round: nextRound,
        message: "Hint used (−30 points).",
      };

      return slots.every(Boolean) ? evaluate(withHint, nextRound) : withHint;
    }

    case "SKIP":
      if (state.screen !== "playing" || state.status !== "solving") return state;
      return miss(state, "skip");

    case "TICK": {
      if (state.screen !== "playing" || state.status !== "solving") return state;
      if (state.timeLeft <= 1) return miss(state, "timeout");
      return { ...state, timeLeft: state.timeLeft - 1 };
    }

    case "ADVANCE": {
      if (state.screen !== "playing" || state.status === "solving" || !state.round) return state;

      if (state.index + 1 >= state.words.length) {
        const bonus = levelBonus(state.level, state.lives);
        return {
          ...state,
          screen: "levelComplete",
          score: state.score + bonus,
          levelBonus: bonus,
          message: "",
        };
      }

      const index = state.index + 1;
      return {
        ...state,
        index,
        round: createRound(state.words[index]!, action.rng),
        status: "solving",
        timeLeft: state.timeLimit,
        lastGain: 0,
        levelBonus: 0,
        message: "",
      };
    }

    case "NEXT_LEVEL": {
      if (state.screen !== "levelComplete") return state;

      const level = state.level + 1;
      const timeLimit = levelTimeLimit(level);
      const words = pickLevelWords(PACKS[state.pack], level, state.usedWords, action.rng);
      const usedWords = Array.from(
        new Set([...state.usedWords, ...words.map((word) => word.answer)]),
      );

      return {
        ...state,
        screen: "playing",
        level,
        lives: Math.min(MAX_LIVES, state.lives + 1),
        words,
        index: 0,
        round: createRound(words[0]!, action.rng),
        timeLimit,
        timeLeft: timeLimit,
        status: "solving",
        lastGain: 0,
        levelBonus: 0,
        shake: 0,
        usedWords,
        message: `Level ${level} — here we go!`,
      };
    }

    default:
      return state;
  }
}

export interface BestScore {
  score: number;
  level: number;
}

export type BestScores = Record<PackId, BestScore>;

export const EMPTY_BEST: BestScores = {
  marathi: { score: 0, level: 0 },
  english: { score: 0, level: 0 },
};

export function mergeBest(
  best: BestScores,
  pack: PackId,
  score: number,
  level: number,
): BestScores {
  const current = best[pack];
  if (score <= current.score && level <= current.level) return best;
  return {
    ...best,
    [pack]: {
      score: Math.max(current.score, score),
      level: Math.max(current.level, level),
    },
  };
}
