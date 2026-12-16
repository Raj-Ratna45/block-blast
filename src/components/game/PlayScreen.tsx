import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Flame, Heart, Lightbulb, SkipForward, Trash2 } from "lucide-react";
import { CATEGORIES, PACKS } from "@/data/shabd-khel";
import { cn } from "@/lib/utils";
import type { GameState } from "@/components/game/engine";
import { ParchmentBackground } from "@/components/game/ParchmentBackground";

interface PlayScreenProps {
  state: GameState;
  onSelectTile: (tileId: string) => void;
  onPullSlot: (slotIndex: number) => void;
  onClear: () => void;
  onHint: () => void;
  onSkip: () => void;
  onQuit: () => void;
}

export function PlayScreen({
  state,
  onSelectTile,
  onPullSlot,
  onClear,
  onHint,
  onSkip,
  onQuit,
}: PlayScreenProps) {
  const round = state.round;
  if (!round) return null;

  const config = PACKS[state.pack];
  const active = state.status === "solving";
  const solved = state.status === "solved";
  const missed = state.status === "missed";
  const urgent = state.timeLeft <= 10;
  const progress = Math.max(0, Math.min(100, (state.timeLeft / state.timeLimit) * 100));
  const filled = round.slots.filter(Boolean).length;
  const removable = round.slots.filter((tile, index) => tile && !round.locked[index]).length;
  const letterLang = state.pack === "marathi" ? "mr" : "en";

  return (
    <main className="relative flex min-h-dvh flex-col px-4 py-4 sm:px-8 sm:py-6">
      <ParchmentBackground />

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onQuit}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-accent hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft className="size-3.5" />
            Menu
          </button>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-primary-foreground">
              Level {state.level}
            </span>
            <div className="text-right leading-tight">
              <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
                Score
              </p>
              <p className="font-title text-lg font-semibold tabular-nums text-foreground">
                {state.score.toLocaleString("en-IN")}
              </p>
            </div>
            <Lives lives={state.lives} />
          </div>
        </header>

        <section aria-label="Round progress" className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase text-ink-muted">
            <span>
              Word {state.index + 1} of {state.words.length}
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className={cn("size-3", state.streak > 0 ? "text-accent" : "text-border")} />
              {state.streak > 0 ? `${state.streak} in a row` : "No streak yet"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-1 gap-1.5" aria-hidden="true">
              {state.words.map((word, index) => (
                <span
                  key={`${word.answer}-${index}`}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    index < state.index
                      ? "bg-ink/50"
                      : index === state.index
                        ? state.status === "solved"
                          ? "bg-accent"
                          : "bg-primary/70"
                        : "bg-border/80",
                  )}
                />
              ))}
            </div>
            <span
              className={cn(
                "w-9 text-right text-xs font-semibold tabular-nums",
                urgent && active ? "text-destructive" : "text-ink-muted",
              )}
              aria-label={`${state.timeLeft} seconds left`}
            >
              {state.timeLeft}s
            </span>
          </div>

          <div className="h-1 overflow-hidden rounded-full bg-border/60" aria-hidden="true">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "linear" }}
              className={cn("h-full rounded-full", urgent ? "bg-destructive" : "bg-accent")}
            />
          </div>
        </section>

        <section
          aria-label="Clue"
          className="rounded-xl border border-border/70 bg-card/85 px-5 py-4 text-center shadow-soft backdrop-blur-sm"
        >
          <p className="text-[10px] font-semibold tracking-[0.28em] uppercase text-accent">
            {CATEGORIES[round.word.category]}
          </p>
          <p className="mt-2 font-display text-xl leading-snug text-ink italic sm:text-2xl">
            “{round.word.clue}”
          </p>
          <p className="mt-2 text-[11px] tracking-[0.12em] uppercase text-muted-foreground">
            {round.letters.length} letters · {config.label} word
          </p>
        </section>

        <motion.div
          key={`shake-${state.shake}`}
          initial={false}
          animate={state.shake > 0 ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-1 flex-col justify-center gap-6 py-2"
        >
          <div
            role="group"
            aria-label="Your answer"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {round.slots.map((tile, index) => (
              <button
                key={`slot-${index}`}
                type="button"
                onClick={() => onPullSlot(index)}
                disabled={!tile || round.locked[index] || !active}
                lang={letterLang}
                aria-label={tile ? `${tile.char}, tap to remove` : `Empty slot ${index + 1}`}
                className={cn(
                  "flex h-14 min-w-11 items-center justify-center rounded-md border px-2 text-2xl transition sm:h-16 sm:min-w-14",
                  config.tileClassName,
                  tile
                    ? "border-accent/60 bg-card text-ink shadow-soft"
                    : "border-dashed border-border/90 bg-card/40 text-transparent",
                  round.locked[index] && "border-accent bg-accent/15",
                  solved && "border-accent bg-accent/20",
                  missed && tile && "border-destructive/60 bg-destructive/10",
                )}
              >
                {tile?.char ?? "·"}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Letters to place"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            <AnimatePresence initial={false}>
              {round.tiles.map((tile) => (
                <motion.button
                  key={tile.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.18 }}
                  disabled={!active}
                  onClick={() => onSelectTile(tile.id)}
                  lang={letterLang}
                  aria-label={`Add letter ${tile.char}`}
                  className={cn(
                    "flex h-14 min-w-11 items-center justify-center rounded-md border border-border bg-card px-3 text-xl text-ink shadow-soft transition hover:-translate-y-0.5 hover:border-accent hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default disabled:opacity-60 sm:h-16 sm:min-w-14 sm:text-2xl",
                    config.tileClassName,
                  )}
                >
                  {tile.char}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="min-h-6 text-center" role="status" aria-live="polite">
          {solved ? (
            <p className="text-sm font-semibold text-accent">✓ {state.message}</p>
          ) : missed ? (
            <p className="text-sm font-medium text-destructive">{state.message}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {state.message ||
                (filled === 0
                  ? "Tap the letters in order to build the word."
                  : "Keep going — the row checks itself when it is full.")}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pb-1">
          <button
            type="button"
            onClick={onClear}
            disabled={!active || removable === 0}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-card/80 hover:text-ink disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Trash2 className="size-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={onHint}
            disabled={!active}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card/70 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-accent hover:bg-card disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Lightbulb className="size-3.5 text-accent" />
            Hint
            <span className="text-[10px] font-normal text-muted-foreground">−30</span>
          </button>
          <button
            type="button"
            onClick={onSkip}
            disabled={!active}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <SkipForward className="size-3.5" />
            Skip <span className="text-[10px]">−1 life</span>
          </button>
        </div>
      </div>
    </main>
  );
}

function Lives({ lives }: { lives: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${lives} lives remaining`}>
      {[0, 1, 2, 3, 4].map((slot) =>
        slot < lives ? (
          <Heart key={slot} className="size-4 fill-destructive text-destructive" />
        ) : (
          <Heart key={slot} className="size-4 text-border" />
        ),
      )}
    </div>
  );
}
