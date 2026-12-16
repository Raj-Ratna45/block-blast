import {
  Coins,
  HelpCircle,
  LogOut,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

import {
  playClear,
  playGameOver,
  playPlace,
  playRotate,
  preloadClearSound,
  setSfxMuted,
} from "@/lib/sfx";
import { resumeMusic, setMusicDucked, setMusicMuted, startMusic, stopMusic } from "@/lib/music";
import { GUEST_EMAIL, clearSession, readSession, type Session } from "@/lib/block-blast-auth";
import { BlockBlastAuth } from "./BlockBlastAuth";
import { LeafSprig } from "./LeafSprig";
import {
  SIZE,
  anyMove,
  canPlace,
  emptyBoard,
  place,
  randomPiece,
  rotatePiece,
  shapeSize,
  type Board,
  type ClearedCell,
  type Piece,
} from "@/lib/block-puzzle";

const BEST_KEY = "block-blast-best";
const MUTE_KEY = "block-blast-muted";
/** Rerolls the player can spend on the tray during one game. */
const MAX_REPLACES = 5;

/** Keep the HUD, board and tray on one screen, even on short laptop/phone viewports. */
const FRAME_WIDTH = "min(440px, calc(100dvh - 274px))";

type Drag = {
  idx: number;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  offX: number;
  offY: number;
  cell: number;
  gap: number;
  target: [number, number] | null;
  moved: boolean;
};

type Burst = ClearedCell & { key: string };
type Combo = { id: number; word: string; detail: string };
type Metrics = { left: number; top: number; pitch: number; cell: number };

const newTray = (): (Piece | null)[] => [randomPiece(), randomPiece(), randomPiece()];

/** A pointer that stays this close to where it went down counts as a tap. */
const TAP_SLOP = 8;

/** Cell size that keeps every piece, even a rotated 5-long bar, inside a tray slot. */
function trayCell(piece: Piece): number {
  const { rows, cols } = shapeSize(piece.shape);
  const gap = 2;
  const box = 80;
  const fit = (n: number) => Math.floor((box - (n - 1) * gap) / n);
  return Math.max(9, Math.min(22, fit(cols), fit(rows)));
}

function readBest(): number {
  try {
    const stored = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(stored) ? stored : 0;
  } catch {
    return 0;
  }
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Measure a real cell instead of dividing the board width: the grid has
 * padding and gaps, so width / SIZE would drift by up to ~8px per column.
 */
function readMetrics(el: HTMLDivElement | null): Metrics | null {
  const first = el?.children[0];
  if (!(first instanceof HTMLElement)) return null;
  const a = first.getBoundingClientRect();
  const second = el?.children[1];
  const b = second instanceof HTMLElement ? second.getBoundingClientRect() : null;
  const pitch = b ? b.left - a.left : a.width;
  return { left: a.left, top: a.top, pitch: pitch > 0 ? pitch : a.width, cell: a.width };
}

function targetFor(
  el: HTMLDivElement | null,
  drag: Drag,
  board: Board,
  tray: readonly (Piece | null)[],
): [number, number] | null {
  const metrics = readMetrics(el);
  const piece = tray[drag.idx];
  if (!metrics || !piece) return null;
  const r = Math.round((drag.y - drag.offY - metrics.top) / metrics.pitch);
  const c = Math.round((drag.x - drag.offX - metrics.left) / metrics.pitch);
  return canPlace(board, piece.shape, r, c) ? [r, c] : null;
}

export function BlockBlast() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [tray, setTray] = useState<(Piece | null)[]>([null, null, null]);
  const [spins, setSpins] = useState<[number, number, number]>([0, 0, 0]);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [streak, setStreak] = useState(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [combo, setCombo] = useState<Combo | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [shake, setShake] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [sfxMuted, setSfxMutedState] = useState(false);
  const [replacesLeft, setReplacesLeft] = useState(MAX_REPLACES);
  const [session, setSession] = useState<Session | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const comboTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const comboSeq = useRef(0);
  const burstSeq = useRef(0);

  const over = tray.some((piece) => piece !== null) && !anyMove(board, tray);

  // Live snapshot for the window-level pointer handlers, which are attached once.
  const latest = useRef({ board, tray, score, best, streak, drag, over });
  useEffect(() => {
    latest.current = { board, tray, score, best, streak, drag, over };
  });

  useEffect(() => {
    setTray(newTray());
    setBest(readBest());
    const storedMuted = readMuted();
    setSfxMutedState(storedMuted);
    setSfxMuted(storedMuted);
    setMusicMuted(storedMuted);
    setSession(readSession());
  }, []);

  useEffect(() => {
    if (!session || over || sfxMuted) {
      stopMusic();
      return;
    }
    startMusic();
    return stopMusic;
  }, [session, over, sfxMuted]);

  useEffect(() => {
    if (session) preloadClearSound();
  }, [session]);

  useEffect(() => {
    setMusicDucked(menuOpen);
  }, [menuOpen]);

  // Mobile browsers start the AudioContext suspended until a real tap.
  useEffect(() => {
    if (!session) return;
    window.addEventListener("pointerdown", resumeMusic);
    return () => window.removeEventListener("pointerdown", resumeMusic);
  }, [session]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (helpOpen) setHelpOpen(false);
      else setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, helpOpen]);

  useEffect(
    () => () => {
      if (comboTimer.current) clearTimeout(comboTimer.current);
      if (burstTimer.current) clearTimeout(burstTimer.current);
      if (shakeTimer.current) clearTimeout(shakeTimer.current);
    },
    [],
  );

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const snapshot = latest.current;
      const current = snapshot.drag;
      if (!current || current.pointerId !== event.pointerId) return;
      const next: Drag = {
        ...current,
        x: event.clientX,
        y: event.clientY,
        moved:
          current.moved ||
          Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > TAP_SLOP,
      };
      next.target = targetFor(boardRef.current, next, snapshot.board, snapshot.tray);
      setDrag(next);
    };

    const finish = (event: PointerEvent) => {
      const snapshot = latest.current;
      const current = snapshot.drag;
      if (!current || current.pointerId !== event.pointerId) return;

      // Consume the drag immediately so a stray second pointerup cannot
      // place the same piece twice.
      latest.current = { ...snapshot, drag: null };
      setDrag(null);

      if (snapshot.over) return;
      const piece = snapshot.tray[current.idx];
      if (!piece) return;

      // A tap (no drag) turns the piece a quarter turn in its tray slot.
      if (!current.moved) {
        setTray((prev) =>
          prev.map((item, i) => (i === current.idx && item ? rotatePiece(item) : item)),
        );
        setSpins((prev) => {
          const next: [number, number, number] = [...prev];
          const slot = current.idx as 0 | 1 | 2;
          next[slot] = next[slot] + 1;
          return next;
        });
        playRotate();
        return;
      }

      const spot = targetFor(
        boardRef.current,
        { ...current, x: event.clientX, y: event.clientY },
        snapshot.board,
        snapshot.tray,
      );
      if (!spot) return;

      const result = place(snapshot.board, piece, spot[0], spot[1]);
      setBoard(result.board);
      playPlace(piece.shape.length);

      const nextStreak = result.lines > 0 ? snapshot.streak + 1 : 0;
      setStreak(nextStreak);

      const streakBonus = result.lines > 0 && nextStreak > 1 ? (nextStreak - 1) * 10 : 0;
      const gained = result.points + streakBonus;
      const nextScore = snapshot.score + gained;
      setScore(nextScore);
      if (nextScore > snapshot.best) {
        setBest(nextScore);
        try {
          localStorage.setItem(BEST_KEY, String(nextScore));
        } catch {
          /* storage can be unavailable in private mode */
        }
      }

      if (result.cleared.length > 0) {
        playClear(result.lines);
        burstSeq.current += 1;
        const stamp = burstSeq.current;
        setBursts(result.cleared.map((cell, i) => ({ ...cell, key: `${stamp}-${i}` })));
        setShake(result.lines > 1);
        if (burstTimer.current) clearTimeout(burstTimer.current);
        burstTimer.current = setTimeout(() => setBursts([]), 620);
        if (shakeTimer.current) clearTimeout(shakeTimer.current);
        shakeTimer.current = setTimeout(() => setShake(false), 620);
      }

      if (result.lines > 0) {
        const word =
          result.lines >= 4
            ? "INSANE!"
            : result.lines === 3
              ? "AMAZING!"
              : result.lines === 2
                ? "GREAT!"
                : nextStreak > 1
                  ? "NICE!"
                  : "GOOD!";
        const detail = `+${gained}${nextStreak > 1 ? ` · Streak x${nextStreak}` : ""}`;
        comboSeq.current += 1;
        setCombo({ id: comboSeq.current, word, detail });
        if (comboTimer.current) clearTimeout(comboTimer.current);
        comboTimer.current = setTimeout(() => setCombo(null), 1100);
      }

      const nextTray = snapshot.tray.map((item, i) => (i === current.idx ? null : item));
      const settled = nextTray.every((item) => item === null) ? newTray() : nextTray;
      setTray(settled);
      if (settled.some((item) => item !== null) && !anyMove(result.board, settled)) {
        playGameOver();
      }
    };

    const cancel = (event: PointerEvent) => {
      const current = latest.current.drag;
      if (current && current.pointerId === event.pointerId) {
        latest.current = { ...latest.current, drag: null };
        setDrag(null);
      }
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>, idx: number) => {
    if (menuOpen || over || drag) return;
    const piece = tray[idx];
    const metrics = readMetrics(boardRef.current);
    if (!piece || !metrics) return;

    event.preventDefault();
    const { rows, cols } = shapeSize(piece.shape);
    setDrag({
      idx,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offX: (cols * metrics.pitch) / 2,
      offY: (rows * metrics.pitch) / 2,
      cell: metrics.cell,
      gap: Math.max(0, metrics.pitch - metrics.cell),
      target: null,
      moved: false,
    });
  };

  const restart = () => {
    if (comboTimer.current) clearTimeout(comboTimer.current);
    if (burstTimer.current) clearTimeout(burstTimer.current);
    if (shakeTimer.current) clearTimeout(shakeTimer.current);
    setBoard(emptyBoard());
    setTray(newTray());
    setSpins([0, 0, 0]);
    setScore(0);
    setStreak(0);
    setCombo(null);
    setBursts([]);
    setShake(false);
    setDrag(null);
    setHelpOpen(false);
    setMenuOpen(false);
    setReplacesLeft(MAX_REPLACES);
  };

  /** Reroll the tray, up to five times per game. */
  const replaceBlocks = () => {
    if (replacesLeft <= 0) return;
    setDrag(null);
    setTray(newTray());
    setSpins([0, 0, 0]);
    setReplacesLeft((left) => left - 1);
    playRotate();
  };

  /** Every sign-in starts a new run, even when the same player logs back in. */
  const handleAuthed = (next: Session) => {
    restart();
    if (next.email === GUEST_EMAIL) {
      setBest(0);
      try {
        localStorage.removeItem(BEST_KEY);
      } catch {
        /* storage can be unavailable in private mode */
      }
    }
    setSession(next);
  };

  const openMenu = () => {
    setDrag(null);
    setHelpOpen(false);
    setMenuOpen(true);
  };

  const toggleSound = () => {
    const next = !sfxMuted;
    setSfxMutedState(next);
    setSfxMuted(next);
    setMusicMuted(next);
    if (!next) preloadClearSound();
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      /* storage can be unavailable in private mode */
    }
  };

  const logOut = () => {
    clearSession();
    setMenuOpen(false);
    setHelpOpen(false);
    setSession(null);
  };

  const dragPiece = drag ? (tray[drag.idx] ?? null) : null;
  const ghost = new Set<string>();
  if (drag?.target && dragPiece) {
    for (const [dr, dc] of dragPiece.shape) {
      ghost.add(`${drag.target[0] + dr},${drag.target[1] + dc}`);
    }
  }

  if (!session) return <BlockBlastAuth onAuthed={handleAuthed} />;

  return (
    <main className="relative flex min-h-dvh touch-none select-none flex-col items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_-10%,#1f7a5c_0%,#0d4436_48%,#04201a_100%)] px-3 py-3 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -left-14 size-64 rounded-full bg-[#083328]/70 blur-2xl" />
        <div className="absolute -top-24 -right-16 size-72 rounded-full bg-[#083328]/60 blur-2xl" />
        <div className="absolute -bottom-28 -left-20 size-72 rounded-full bg-[#083328]/70 blur-2xl" />
        <div className="absolute -right-24 -bottom-20 size-64 rounded-full bg-[#083328]/60 blur-2xl" />
      </div>

      <div
        className="game-shell relative my-auto flex w-full flex-col rounded-[30px] p-2.5"
        style={{ maxWidth: FRAME_WIDTH }}
      >
        <LeafSprig className="pointer-events-none absolute -top-4 -left-5 z-0 w-24 rotate-[8deg]" />
        <LeafSprig className="pointer-events-none absolute -top-4 -right-5 z-0 w-24 -scale-x-100 rotate-[8deg]" />
        <LeafSprig className="pointer-events-none absolute -bottom-4 -left-5 z-0 w-20 -scale-y-100 rotate-[8deg]" />
        <LeafSprig className="pointer-events-none absolute -right-5 -bottom-4 z-0 w-20 -scale-100 rotate-[8deg]" />

        <div className="jungle-panel relative z-10 flex items-stretch gap-2 rounded-2xl p-2">
          <div className="flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#7b3bc4] to-[#43167c] px-3 py-1.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-3px_0_rgba(0,0,0,0.35)] ring-[3px] ring-[#e6b93f]">
            <Coins
              className="size-7 shrink-0 text-amber-300 drop-shadow-[0_1px_0_rgba(0,0,0,0.6)]"
              aria-hidden="true"
            />
            <div className="text-center leading-none">
              <div
                className="text-2xl font-black text-white [text-shadow:0_2px_0_rgba(0,0,0,0.45)]"
                data-testid="best"
              >
                {best}
              </div>
              <div className="mt-1 text-[10px] font-black tracking-[0.16em] text-[#ffe012] [text-shadow:0_1px_0_rgba(0,0,0,0.5)]">
                BEST
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#8a4f1d] to-[#4d2a0a] px-3 py-1.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.25),inset_0_-3px_0_rgba(0,0,0,0.35)] ring-[3px] ring-[#e6b93f]">
            <div
              className="text-2xl font-black text-white [text-shadow:0_2px_0_rgba(0,0,0,0.45)]"
              data-testid="score"
              aria-live="polite"
            >
              {score}
            </div>
            <div className="mt-1 text-[10px] font-black tracking-[0.16em] text-[#ffe012] [text-shadow:0_1px_0_rgba(0,0,0,0.5)]">
              SCORE
            </div>
          </div>

          <button
            type="button"
            onClick={openMenu}
            aria-label="Pause"
            title="Pause"
            className="grid w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-[#ffc45a] via-[#ff9a2e] to-[#ef6f0a] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),inset_0_-4px_0_rgba(0,0,0,0.25),0_3px_0_#a84f06] ring-[3px] ring-[#e6b93f] transition active:translate-y-px active:shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_0_0_#0000]"
          >
            <Pause
              className="size-6 text-white drop-shadow"
              fill="currentColor"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="relative mt-3 w-full">
          {streak > 1 && (
            <div className="absolute -top-6 right-1 animate-pulse text-sm font-bold text-[#ffb84d]">
              🔥 Streak x{streak}
            </div>
          )}

          <div
            ref={boardRef}
            data-testid="board"
            className={`jungle-board grid aspect-square w-full gap-1 rounded-2xl p-[7px] ${
              shake ? "animate-shake" : ""
            }`}
            style={{
              gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))`,
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                const isGhost = cell === null && ghost.has(`${r},${c}`);
                const gem = cell ?? (isGhost ? (dragPiece?.color ?? "#ffffff") : null);
                const style = gem ? ({ "--gem": gem } as CSSProperties) : {};
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`rounded-[20%] ${
                      cell !== null
                        ? "candy-tile"
                        : isGhost
                          ? "candy-tile candy-ghost"
                          : "jungle-cell"
                    }`}
                    style={style}
                  />
                );
              }),
            )}
          </div>

          <div
            className="pointer-events-none absolute inset-0 grid gap-1 p-[7px]"
            style={{
              gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))`,
            }}
          >
            {bursts.map((burst) => (
              <div
                key={burst.key}
                className="animate-burst rounded-[20%]"
                style={{
                  gridRow: burst.r + 1,
                  gridColumn: burst.c + 1,
                  background: "rgba(255, 255, 255, 0.88)",
                  boxShadow: `0 0 20px ${burst.color}, 0 0 36px ${burst.color}`,
                }}
              />
            ))}
          </div>

          {combo && (
            <div
              key={combo.id}
              role="status"
              className="pointer-events-none absolute inset-0 flex animate-pop flex-col items-center justify-center"
            >
              <div className="text-5xl font-black italic text-[#ffe066] [text-shadow:0_4px_0_#ff5d8f,0_0_30px_#ff5d8f]">
                {combo.word}
              </div>
              <div className="mt-1 text-xl font-bold">{combo.detail}</div>
            </div>
          )}

          {over && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/75 backdrop-blur-sm">
              <h2 className="text-3xl font-black">Game Over</h2>
              <div className="mt-1 text-white/70">Score: {score}</div>
              <button
                onClick={restart}
                className="mt-5 rounded-full bg-gradient-to-b from-[#ffb347] to-[#f97316] px-6 py-3 font-bold text-white shadow-[0_12px_30px_-14px_#f97316] hover:brightness-110"
              >
                Play again
              </button>
            </div>
          )}
        </div>

        <div className="jungle-panel relative mt-3 rounded-2xl p-2">
          <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] gap-2">
            {tray.map((piece, i) => (
              <div
                key={i}
                data-testid="tray-slot"
                className={`jungle-slot flex h-24 items-center justify-center rounded-xl ${
                  over ? "opacity-40" : ""
                }`}
              >
                {piece && !(drag?.idx === i && drag.moved) && (
                  <div key={`${i}-${spins[i]}`} data-testid="tray-piece" className="tray-turn">
                    <PieceView
                      piece={piece}
                      cell={trayCell(piece)}
                      onPointerDown={(event) => startDrag(event, i)}
                    />
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={replaceBlocks}
              disabled={replacesLeft <= 0}
              aria-label={`Replace blocks (${replacesLeft} left)`}
              title={
                replacesLeft > 0
                  ? `Reroll all three blocks (${replacesLeft} of ${MAX_REPLACES} left)`
                  : "No replacements left this game"
              }
              data-testid="replace-blocks"
              className="relative flex h-24 w-14 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#ffc45a] via-[#ff9a2e] to-[#ef6f0a] text-[9px] font-black tracking-wide text-white uppercase shadow-[inset_0_2px_0_rgba(255,255,255,0.55),inset_0_-4px_0_rgba(0,0,0,0.25),0_3px_0_#a84f06] ring-[3px] ring-[#e6b93f] transition enabled:active:translate-y-px disabled:opacity-40 disabled:saturate-50"
            >
              <span
                data-testid="replace-count"
                className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-gradient-to-b from-[#9a5be0] to-[#5b2196] text-[10px] normal-case text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_0_#3f106e] ring-2 ring-[#e6b93f]"
              >
                {replacesLeft}
              </span>
              <RefreshCw size={20} strokeWidth={2.6} aria-hidden="true" />
              <span>{replacesLeft > 0 ? "Replace" : "Used"}</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pause menu"
            className="absolute inset-0 z-40 flex items-center justify-center rounded-[30px] bg-[#04201a]/90 px-4 backdrop-blur-md"
          >
            <div className="menu-card relative w-full max-w-[320px] rounded-[22px] px-4 pt-[52px] pb-4">
              <div className="menu-plaque absolute -top-3 left-1/2 flex h-11 w-[58%] -translate-x-1/2 items-center justify-center rounded-xl">
                <h2 className="text-xl font-black tracking-wide text-[#fff3d8] [text-shadow:0_2px_0_#4d2a08]">
                  Menu
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                title="Close"
                className="absolute -top-3 -right-2 grid size-10 place-items-center rounded-full bg-gradient-to-b from-[#ff8177] to-[#d9241b] text-white ring-2 ring-[#7e120c] shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_3px_0_#8f1a11] transition active:translate-y-0.5"
              >
                <X size={20} strokeWidth={3} aria-hidden="true" />
              </button>

              <div className="menu-chip mt-3 flex items-start justify-around gap-1 rounded-xl px-2 py-2.5">
                <div className="flex w-20 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-extrabold tracking-wide text-[#5a3510]">
                    Sound
                  </span>
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label="Sound"
                    aria-pressed={!sfxMuted}
                    title={sfxMuted ? "Sound off" : "Sound on"}
                    data-off={sfxMuted}
                    className="menu-orb grid size-12 place-items-center rounded-full"
                  >
                    {sfxMuted ? (
                      <VolumeX size={22} strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <Volume2 size={22} strokeWidth={2.5} aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex w-20 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-extrabold tracking-wide text-[#5a3510]">
                    Help
                  </span>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(true)}
                    aria-label="Help"
                    title="How to play"
                    className="menu-orb menu-orb-help grid size-12 place-items-center rounded-full"
                  >
                    <HelpCircle size={22} strokeWidth={2.6} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="menu-pill flex items-center justify-center gap-2 rounded-full py-3 text-lg font-extrabold"
                >
                  <Play size={18} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
                  Resume
                </button>

                <button
                  type="button"
                  onClick={restart}
                  className="menu-pill flex items-center justify-center gap-2 rounded-full py-3 text-lg font-extrabold"
                >
                  <RotateCcw size={18} strokeWidth={2.6} aria-hidden="true" />
                  Restart
                </button>

                <button
                  type="button"
                  onClick={logOut}
                  className="menu-pill menu-pill-danger flex items-center justify-center gap-2 rounded-full py-3 text-lg font-extrabold"
                >
                  <LogOut size={18} strokeWidth={2.6} aria-hidden="true" />
                  Quit
                </button>
              </div>
            </div>

            {helpOpen && (
              <div className="absolute inset-0 z-50 flex items-center justify-center rounded-[30px] bg-[#04201a]/92 px-4 backdrop-blur-md">
                <div className="menu-card relative w-full max-w-[300px] rounded-[22px] px-4 pt-[46px] pb-4">
                  <div className="menu-plaque absolute -top-3 left-1/2 flex h-10 w-[70%] -translate-x-1/2 items-center justify-center rounded-xl">
                    <h3 className="text-lg font-black tracking-wide text-[#fff3d8] [text-shadow:0_2px_0_#4d2a08]">
                      How to play
                    </h3>
                  </div>
                  <ul className="mt-1 space-y-2 px-1 text-[13px] font-bold leading-snug text-[#5a3a12]">
                    <li>Drag a block from the tray onto the board.</li>
                    <li>Fill a whole row or column to clear it and score.</li>
                    <li>The game ends when no block fits anywhere.</li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="menu-pill mt-4 flex w-full items-center justify-center rounded-full py-2.5 font-extrabold"
                  >
                    Got it
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {drag && drag.moved && dragPiece && (
        <div
          className="pointer-events-none fixed z-50"
          style={{ left: drag.x - drag.offX, top: drag.y - drag.offY }}
        >
          <PieceView piece={dragPiece} cell={drag.cell} gap={drag.gap} glow />
        </div>
      )}
    </main>
  );
}

function PieceView({
  piece,
  cell,
  gap = 2,
  glow = false,
  onPointerDown,
}: {
  piece: Piece;
  cell: number;
  gap?: number;
  glow?: boolean;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void;
}) {
  const { rows, cols } = shapeSize(piece.shape);
  return (
    <div
      onPointerDown={onPointerDown}
      className={`${onPointerDown ? "cursor-grab touch-none active:cursor-grabbing" : ""} ${
        glow ? "candy-glow" : ""
      }`}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gridTemplateRows: `repeat(${rows}, ${cell}px)`,
        gap,
      }}
    >
      {piece.shape.map(([r, c]) => (
        <div
          key={`${r}-${c}`}
          className="candy-tile"
          style={
            {
              gridRow: r + 1,
              gridColumn: c + 1,
              borderRadius: Math.max(3, Math.round(cell * 0.2)),
              "--gem": piece.color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
