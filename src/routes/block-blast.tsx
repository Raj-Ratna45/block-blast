import { createFileRoute } from "@tanstack/react-router";

import { BlockBlast } from "@/components/game/BlockBlast";

export const Route = createFileRoute("/block-blast")({
  head: () => ({
    meta: [
      { title: "Block Blast — Block Puzzle" },
      {
        name: "description",
        content: "Drag blocks onto the grid and clear rows and columns.",
      },
      { property: "og:title", content: "Block Blast — Block Puzzle" },
      {
        property: "og:description",
        content: "Drag blocks onto the grid and clear rows and columns.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlockBlastPage,
});

function BlockBlastPage() {
  return <BlockBlast />;
}
