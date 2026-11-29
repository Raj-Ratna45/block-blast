import type { ReactNode } from "react";
import { motion } from "motion/react";

interface FlipCardProps {
  flipped: boolean;
  onClick: () => void;
  ariaLabel: string;
  front: ReactNode;
  back: ReactNode;
}

export function FlipCard({ flipped, onClick, ariaLabel, front, back }: FlipCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={flipped}
      className="group relative block aspect-video w-full cursor-pointer select-none [perspective:1200px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 170, damping: 24, mass: 1 }}
        className="relative size-full [transform-style:preserve-3d]"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 py-6 text-center [backface-visibility:hidden] sm:px-10">
          {front}
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 py-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)] sm:px-10">
          {back}
        </div>
      </motion.div>
    </button>
  );
}
