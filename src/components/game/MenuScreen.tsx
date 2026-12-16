import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, Check, Play, Sparkles, Trophy } from "lucide-react";
import { PACKS, PACK_IDS, type PackId } from "@/data/shabd-khel";
import { cn } from "@/lib/utils";
import type { BestScores } from "@/components/game/engine";
import { ParchmentBackground } from "@/components/game/ParchmentBackground";

interface MenuScreenProps {
  pack: PackId;
  best: BestScores;
  onPackChange: (pack: PackId) => void;
  onStart: () => void;
}

export function MenuScreen({ pack, best, onPackChange, onStart }: MenuScreenProps) {
  const current = best[pack];

  return (
    <main className="relative flex min-h-dvh flex-col items-center px-4 py-8 sm:px-8 sm:py-12">
      <ParchmentBackground />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-7"
      >
        <header className="text-center">
          <p className="text-[10px] font-semibold tracking-[0.4em] uppercase text-ink-muted">
            Suvichar presents
          </p>
          <h1 className="mt-3 font-title text-4xl font-semibold tracking-wide text-foreground sm:text-5xl">
            Shabd Khel
          </h1>
          <p className="mt-1 font-devanagari text-lg text-ink-muted">शब्द खेळ</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            Unscramble the letters and rebuild the word before the timer runs out. One clue, two
            languages, endless levels.
          </p>
        </header>

        <section aria-labelledby="pick-language" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2
              id="pick-language"
              className="text-[11px] font-semibold tracking-[0.22em] uppercase text-ink-muted"
            >
              Choose your words
            </h2>
            <span className="text-[11px] text-muted-foreground">You can change this later</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PACK_IDS.map((id) => {
              const config = PACKS[id];
              const active = pack === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPackChange(id)}
                  className={cn(
                    "group relative flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                    active
                      ? "border-accent/70 bg-card/90 shadow-soft ring-1 ring-accent/30"
                      : "border-border/80 bg-card/55 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-card/80",
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-title text-2xl text-foreground",
                        id === "marathi" && "font-devanagari",
                      )}
                    >
                      {config.nativeLabel}
                    </span>
                    <span
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full border",
                        active
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border text-transparent",
                      )}
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-ink-muted">
                    {config.label} words
                  </span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {config.description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Your best score"
          className="grid grid-cols-2 gap-3 rounded-lg border border-border/70 bg-card/60 px-4 py-3"
        >
          <div className="flex items-center gap-2.5">
            <Trophy className="size-4 text-accent" />
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-muted-foreground">
                Best score
              </p>
              <p className="font-title text-lg font-semibold tabular-nums text-foreground">
                {current.score > 0 ? current.score.toLocaleString("en-IN") : "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-l border-border/70 pl-4">
            <Sparkles className="size-4 text-accent" />
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-muted-foreground">
                Best level
              </p>
              <p className="font-title text-lg font-semibold tabular-nums text-foreground">
                {current.level > 0 ? current.level : "—"}
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onStart}
            className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold tracking-wide text-primary-foreground shadow-soft transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <Play className="size-4" />
            Start game
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <details className="group rounded-lg border border-border/70 bg-card/50 px-4 py-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink select-none">
              How to play
              <span className="text-xs text-muted-foreground group-open:hidden">Show</span>
              <span className="hidden text-xs text-muted-foreground group-open:inline">Hide</span>
            </summary>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li>
                <span className="font-semibold text-ink">1.</span> Read the clue — it never gives
                the whole word away.
              </li>
              <li>
                <span className="font-semibold text-ink">2.</span> Tap letters to fill the empty
                slots. Tap a filled slot to send the letter back.
              </li>
              <li>
                <span className="font-semibold text-ink">3.</span> A full row is checked instantly.
                Correct answers earn points for speed and streaks.
              </li>
              <li>
                <span className="font-semibold text-ink">4.</span> A wrong order costs 4 seconds. A
                timeout or skip costs one life. Finish 8 words to unlock the next level.
              </li>
              <li>
                <span className="font-semibold text-ink">5.</span> Stuck? Use a hint — it places one
                correct letter for 30 points.
              </li>
            </ol>
          </details>
        </div>

        <Link
          to="/"
          className="mx-auto text-[11px] tracking-[0.16em] uppercase text-ink-muted underline decoration-ink-muted/40 underline-offset-4 transition hover:text-ink"
        >
          ← Back to Suvichar quotes
        </Link>
      </motion.div>
    </main>
  );
}
