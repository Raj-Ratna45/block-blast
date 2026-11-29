import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import konkanDawn from "@/assets/konkan-dawn.jpg";
import saneGurujiDesk from "@/assets/sane-guruji-desk.jpg";
import { ThoughtCard } from "@/components/ThoughtCard";
import { AUTHORS, THOUGHTS, type AuthorId } from "@/data/thoughts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Suvichar — Thoughts from Marathi Literature" },
      {
        name: "description",
        content:
          "A serene space for timeless thoughts from Marathi literature, inspired by the gentle humanism of Sane Guruji.",
      },
      { property: "og:title", content: "Suvichar — Thoughts from Marathi Literature" },
      {
        property: "og:description",
        content:
          "A serene space for timeless thoughts from Marathi literature, inspired by the gentle humanism of Sane Guruji.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURED_SANE_GURUJI = THOUGHTS.filter((t) => t.authorId === "sane-guruji" && t.featured);
const SANE_GURUJI_HIGHLIGHTS = THOUGHTS.filter((t) => t.authorId === "sane-guruji").slice(0, 3);

function Index() {
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [showHeroTranslation, setShowHeroTranslation] = useState(false);
  const [openHighlights, setOpenHighlights] = useState<Record<string, boolean>>({});
  const [selectedAuthor, setSelectedAuthor] = useState<AuthorId | "all">("all");

  const currentFeatured = FEATURED_SANE_GURUJI[featuredIndex] ?? THOUGHTS[0];
  const visibleThoughts =
    selectedAuthor === "all"
      ? THOUGHTS
      : THOUGHTS.filter((thought) => thought.authorId === selectedAuthor);

  function handleNextReflection() {
    setFeaturedIndex((prev) => (prev + 1) % FEATURED_SANE_GURUJI.length);
    setShowHeroTranslation(false);
  }

  function toggleHighlight(id: string) {
    setOpenHighlights((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden">
        <img
          src={konkanDawn}
          alt="Early morning sunlight over misty Sahyadri hills viewed from a quiet wooden veranda"
          width={1600}
          height={960}
          className="absolute inset-0 size-full object-cover object-center"
        />
        <div className="hero-scrim absolute inset-0" aria-hidden="true" />

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
          <a href="#" className="flex items-baseline gap-2.5 text-hero-foreground">
            <span className="font-display text-2xl font-medium tracking-wide sm:text-3xl">
              Suvichar
            </span>
            <span className="font-devanagari text-sm text-hero-muted">सुविचार</span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-6 text-sm text-hero-muted">
            <a href="#sane-guruji" className="transition-colors hover:text-hero-foreground">
              Sane Guruji
            </a>
            <a href="#collection" className="transition-colors hover:text-hero-foreground">
              Collection
            </a>
          </nav>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-12 pb-16 sm:px-10 sm:pb-24">
          <p className="text-xs tracking-[0.22em] uppercase text-hero-muted">
            Marathi Literary Reflections
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.06] font-normal tracking-tight text-hero-foreground sm:text-6xl lg:text-7xl">
            Quiet words to carry through the day
          </h1>

          {currentFeatured && (
            <div className="mt-10 max-w-2xl border-l-2 border-accent pl-5 sm:mt-12 sm:pl-7">
              <button
                type="button"
                onClick={() => setShowHeroTranslation((prev) => !prev)}
                aria-expanded={showHeroTranslation}
                className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 rounded-sm"
              >
                <p className="font-devanagari text-2xl leading-relaxed font-medium text-hero-foreground sm:text-3xl">
                  {currentFeatured.marathi}
                </p>
                {showHeroTranslation ? (
                  <p className="mt-3 font-display text-xl leading-relaxed italic text-hero-muted animate-in fade-in duration-300 sm:text-2xl">
                    “{currentFeatured.english}”
                  </p>
                ) : (
                  <p className="mt-2.5 text-xs tracking-wide text-hero-muted/80">
                    Click thought for English translation
                  </p>
                )}
              </button>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-hero-muted">
                  — {currentFeatured.author} ({currentFeatured.source})
                </p>
                <button
                  type="button"
                  onClick={handleNextReflection}
                  className="inline-flex items-center gap-2 rounded-full border border-hero-muted/40 px-4 py-2 text-xs tracking-wide text-hero-foreground transition-colors hover:border-hero-foreground hover:bg-hero-foreground/10"
                >
                  <span>Next reflection</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="sane-guruji" className="bg-surface-band py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <img
              src={saneGurujiDesk}
              alt="A sunlit wooden writing desk with an open notebook, fountain pen, brass cup, and white jasmine blossoms"
              width={1024}
              height={768}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-xl object-cover shadow-soft"
            />
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
              Inspired by Sane Guruji
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Pandurang Sadashiv Sane (1899–1950) wrote with an unhurried tenderness that shaped
              generations of Marathi readers. Through{" "}
              <span className="italic text-foreground">Shyamchi Aai</span> and his lifelong devotion
              to empathy, he reminded us that gentleness is a quiet form of strength.
            </p>

            <div className="mt-8 space-y-6 border-t border-border pt-7">
              {SANE_GURUJI_HIGHLIGHTS.map((item) => {
                const isOpen = Boolean(openHighlights[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHighlight(item.id)}
                    aria-expanded={isOpen}
                    className="block w-full cursor-pointer text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  >
                    <p className="font-devanagari text-lg leading-relaxed font-medium text-foreground">
                      {item.marathi}
                    </p>
                    {isOpen ? (
                      <p className="mt-1 font-display text-lg italic text-muted-foreground animate-in fade-in duration-300">
                        “{item.english}”
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground/75">
                        Click for English translation
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="collection" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
              Voices of Marathi Literature
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              Read through the complete collection or linger with a single writer. Click any thought
              to reveal its English translation.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter thoughts by Marathi author"
            className="mt-8 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedAuthor === "all"}
              onClick={() => setSelectedAuthor("all")}
              className={
                selectedAuthor === "all"
                  ? "rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground transition-colors"
                  : "rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
              }
            >
              All Writers
            </button>
            {AUTHORS.map((author) => {
              const active = selectedAuthor === author.id;
              return (
                <button
                  key={author.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedAuthor(author.id)}
                  className={
                    active
                      ? "rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground transition-colors"
                      : "rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
                  }
                >
                  {author.name}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {visibleThoughts.map((thought) => (
              <ThoughtCard key={thought.id} thought={thought} />
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-surface-band/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-10">
          <p className="font-display text-lg text-foreground">
            Suvichar <span className="font-devanagari text-sm text-muted-foreground">· सुविचार</span>
          </p>
          <p>In quiet gratitude to Sane Guruji and the voices of Marathi literature.</p>
        </div>
      </footer>
    </div>
  );
}
