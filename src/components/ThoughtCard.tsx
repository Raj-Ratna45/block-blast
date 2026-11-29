import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Thought } from "@/data/thoughts";

interface ThoughtCardProps {
  thought: Thought;
}

export function ThoughtCard({ thought }: ThoughtCardProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const text = `${thought.marathi}\n"${thought.english}" — ${thought.author}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card p-7 shadow-soft transition-colors duration-300 hover:border-accent/45 sm:p-8">
      <blockquote className="m-0">
        <button
          type="button"
          onClick={() => setShowTranslation((prev) => !prev)}
          aria-expanded={showTranslation}
          className="w-full cursor-pointer rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
        >
          <span className="block font-devanagari text-xl leading-relaxed font-medium text-foreground transition-colors group-hover:text-primary sm:text-2xl">
            {thought.marathi}
          </span>
          {showTranslation ? (
            <span className="mt-4 block font-display text-lg leading-relaxed italic text-muted-foreground animate-in fade-in duration-300 sm:text-xl">
              “{thought.english}”
            </span>
          ) : (
            <span className="mt-3 block text-xs tracking-wide text-muted-foreground/75 transition-colors group-hover:text-accent">
              Tap to read in English
            </span>
          )}
        </button>
      </blockquote>

      <footer className="mt-7 flex items-end justify-between gap-4 border-t border-border/70 pt-4">
        <div>
          <p className="text-sm font-medium text-foreground">
            {thought.author}{" "}
            <span className="font-devanagari font-normal text-muted-foreground">
              · {thought.authorMarathi}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{thought.source}</p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy thought by ${thought.author}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
        >
          {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </footer>
    </article>
  );
}