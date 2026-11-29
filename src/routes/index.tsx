import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import animeNature1 from "@/assets/anime-nature-1.jpg";
import animeNature2 from "@/assets/anime-nature-2.jpg";
import animeNature3 from "@/assets/anime-nature-3.jpg";
import { TiltedCard } from "@/components/TiltedCard";
import { THOUGHTS } from "@/data/thoughts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Suvichar — Thoughts from Marathi Literature" },
      {
        name: "description",
        content:
          "A serene space for timeless thoughts from Marathi literature, inspired by Sane Guruji.",
      },
      { property: "og:title", content: "Suvichar — Thoughts from Marathi Literature" },
      {
        property: "og:description",
        content:
          "A serene space for timeless thoughts from Marathi literature, inspired by Sane Guruji.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const CARD_BACKDROPS = [
  {
    src: animeNature1,
    alt: "Soothing anime sunrise landscape over misty hills and a calm river",
  },
  {
    src: animeNature2,
    alt: "Peaceful anime twilight lake with wildflowers and glowing fireflies",
  },
  {
    src: animeNature3,
    alt: "Tranquil anime sunlit lotus pond in a misty forest clearing",
  },
] as const;

function Index() {
  const [index, setIndex] = useState(0);
  const [isEnglish, setIsEnglish] = useState(false);

  const thought = THOUGHTS[index] ?? THOUGHTS[0];
  const backdrop = CARD_BACKDROPS[index % CARD_BACKDROPS.length] ?? CARD_BACKDROPS[0];

  function handleCardClick() {
    if (!isEnglish) {
      setIsEnglish(true);
      return;
    }
    setIsEnglish(false);
    setIndex((prev) => (prev + 1) % THOUGHTS.length);
  }

  if (!thought) return null;

  const counter = `${String(index + 1).padStart(2, "0")} / ${String(THOUGHTS.length).padStart(2, "0")}`;

  return (
    <main className="flex h-dvh w-screen flex-col items-center justify-between overflow-hidden bg-background px-5 py-7 text-foreground sm:px-10 sm:py-9">
      <header className="flex items-baseline gap-2.5">
        <h1 className="font-display text-2xl font-medium tracking-wide text-foreground sm:text-3xl">
          Suvichar
        </h1>
        <span className="font-devanagari text-sm text-muted-foreground">सुविचार</span>
      </header>

      <section
        aria-label="Marathi literary thought"
        className="flex w-full max-w-[min(820px,92vw)] flex-1 items-center justify-center py-4"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={thought.id}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.985 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <TiltedCard
              imageSrc={backdrop.src}
              imageAlt={backdrop.alt}
              onClick={handleCardClick}
              ariaLabel={
                isEnglish
                  ? `${thought.english} — ${thought.author}. Click for next thought.`
                  : `${thought.marathi} — ${thought.authorMarathi}. Click to translate to English.`
              }
            >
              <AnimatePresence mode="wait">
                {isEnglish ? (
                  <motion.div
                    key="en"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: "easeOut" }}
                    className="flex max-w-2xl flex-col items-center"
                  >
                    <p className="font-display text-xl leading-relaxed italic text-hero-foreground sm:text-3xl md:text-4xl">
                      “{thought.english}”
                    </p>
                    <p className="mt-5 text-xs tracking-[0.18em] uppercase text-hero-muted sm:mt-6 sm:text-sm">
                      {thought.author} · {thought.source}
                    </p>
                    <span className="mt-4 text-[11px] tracking-widest uppercase text-hero-muted/75 sm:mt-6">
                      Click for next thought
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="mr"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: "easeOut" }}
                    className="flex max-w-2xl flex-col items-center"
                  >
                    <p className="font-devanagari text-xl leading-relaxed font-medium text-hero-foreground sm:text-3xl md:text-4xl">
                      {thought.marathi}
                    </p>
                    <p className="mt-5 font-devanagari text-sm text-hero-muted sm:mt-6 sm:text-base">
                      — {thought.authorMarathi}
                    </p>
                    <span className="mt-4 text-[11px] tracking-widest uppercase text-hero-muted/75 sm:mt-6">
                      Click to translate
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </TiltedCard>
          </motion.div>
        </AnimatePresence>
      </section>

      <footer className="flex items-center gap-3 text-xs tracking-widest uppercase text-muted-foreground">
        <span>Inspired by Sane Guruji</span>
        <span aria-hidden="true">·</span>
        <span>{counter}</span>
      </footer>
    </main>
  );
}
