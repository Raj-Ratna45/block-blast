import parchmentTemplate from "@/assets/parchment-template.jpg";

/**
 * Shared parchment backdrop used by the quote screen and the word game.
 * Fixed and non-interactive so it never affects layout or focus order.
 */
export function ParchmentBackground() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${parchmentTemplate})`,
          filter: "brightness(1.16) saturate(0.72)",
        }}
      />
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[oklch(0.98_0.012_86)]/40" />
    </>
  );
}
