import { motion } from "motion/react";
import { ArrowRight, Crown, RotateCcw, Sparkles, Trophy } from "lucide-react";
import type { BestScore, GameState } from "@/components/game/engine";
import { ParchmentBackground } from "@/components/game/ParchmentBackground";
import { MAX_LIVES } from "@/data/shabd-khel";
import { cn } from "@/lib/utils";

interface OverScreenProps {
  state: GameState;
  best: BestScore;
  isNewBest: boolean;
  onNext: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export function OverScreen({ state, best, isNewBest, onNext, onRestart, onMenu }: OverScreenProps) {
  const cleared = state.screen === "levelComplete";

  return (
    <main className="relative flex min-h-dvh flex-col items-center px-4 py-10 sm:px-8">
      <ParchmentBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <span
            className={cn(
              "flex size-14 items-center justify-center rounded-full border",
              cleared
                ? "border-accent/50 bg-accent/15 text-accent"
                : "border-destructive/40 bg-destructive/10 text-destructive",
            )}
          >
            {cleared ? <Trophy className="size-6" /> : <Sparkles className="size-6" />}
          </span>
          <p className="text-[10px] font-semibold tracking-[0.32em] uppercase text-ink-muted">
            {cleared ? `Level ${state.level} cleared` : "Game over"}
          </p>
          <h1 className="font-title text-3xl font-semibold tracking-wide text-foreground sm:text-4xl">
            {cleared ? "Beautifully done" : "Out of lives"}
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {cleared
              ? `All ${state.words.length} words solved. Level ${state.level + 1} is unlocked${state.lives < MAX_LIVES ? " and you earned a life back." : "."}`
              : "The timer got the better of this run. Start fresh with three lives and a clean board."}
          </p>
        </div>

        <section
          aria-label="Run summary"
          className="rounded-xl border border-border/70 bg-card/85 px-5 py-5 shadow-soft backdrop-blur-sm"
        >
          <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-muted-foreground">
            Total score
          </p>
          <p className="mt-1 font-title text-5xl font-semibold tabular-nums text-foreground">
            {state.score.toLocaleString("en-IN")}
          </p>

          {isNewBest && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-accent">
              <Crown className="size-3" />
              New personal best
            </p>
          )}

          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border/70 pt-4">
            <SummaryStat label="Words" value={state.solved} />
            <SummaryStat label="Level" value={state.level} />
            <SummaryStat label="Best streak" value={state.bestStreak} />
          </dl>

          {cleared && (
            <p className="mt-4 rounded-md bg-secondary/60 px-3 py-2 text-xs text-ink-muted">
              Level bonus{" "}
              <span className="font-semibold text-accent">
                +{state.levelBonus.toLocaleString("en-IN")}
              </span>{" "}
              · {state.lives < MAX_LIVES ? "one extra life earned" : "lives already full"}
            </p>
          )}

          {!cleared && (
            <p className="mt-4 text-xs text-muted-foreground">
              Personal best for this language:{" "}
              <span className="font-semibold text-ink">
                {best.score.toLocaleString("en-IN")} points
              </span>
            </p>
          )}
        </section>

        <div className="flex flex-col gap-2.5">
          {cleared ? (
            <button
              type="button"
              onClick={onNext}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold tracking-wide text-primary-foreground shadow-soft transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              Next level
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold tracking-wide text-primary-foreground shadow-soft transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              <RotateCcw className="size-4" />
              Play again
            </button>
          )}

          <button
            type="button"
            onClick={onMenu}
            className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-card/70 text-sm font-medium text-ink transition hover:border-accent hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Menu &amp; language
          </button>
        </div>
      </motion.div>
    </main>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[9px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 font-title text-xl font-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}
