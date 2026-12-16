import { createFileRoute } from "@tanstack/react-router";
import { MotionConfig } from "motion/react";
import { ShabdKhel } from "@/components/game/ShabdKhel";

export const Route = createFileRoute("/game")({
  head: () => ({
    meta: [
      { title: "Shabd Khel — Word Scramble | Suvichar" },
      {
        name: "description",
        content:
          "A calm word-scramble game with Marathi and English word packs, clues, hints and endless levels.",
      },
      { property: "og:title", content: "Shabd Khel — Word Scramble | Suvichar" },
      {
        property: "og:description",
        content:
          "Unscramble Marathi or English words before the timer runs out. Play a level between thoughts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GamePage,
});

function GamePage() {
  return (
    <MotionConfig reducedMotion="user">
      <ShabdKhel />
    </MotionConfig>
  );
}
