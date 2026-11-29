import type { ReactNode } from "react";
import { motion } from "motion/react";

interface FlipCardProps {
  flipped: boolean;
  imageSrc: string;
  imageAlt: string;
  onClick: () => void;
  ariaLabel: string;
  front: ReactNode;
  back: ReactNode;
}

export function FlipCard({
  flipped,
  imageSrc,
  imageAlt,
  onClick,
  ariaLabel,
  front,
  back,
}: FlipCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={flipped}
      className="group relative block aspect-video w-full cursor-pointer select-none rounded-2xl [perspective:1200px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 170, damping: 24, mass: 1 }}
        className="relative size-full rounded-2xl [transform-style:preserve-3d]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-2xl shadow-card [backface-visibility:hidden]">
          <img
            src={imageSrc}
            alt={imageAlt}
            width={1600}
            height={912}
            className="absolute inset-0 size-full scale-105 object-cover object-center blur-[2px] transition-transform duration-700 will-change-transform group-hover:scale-[1.08]"
          />
          <div className="card-scrim absolute inset-0" aria-hidden="true" />
          <div
            className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-hero-foreground/20"
            aria-hidden="true"
          />
          <div className="relative z-10 flex size-full flex-col items-center justify-center px-7 py-6 text-center sm:px-14 sm:py-10">
            {front}
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden rounded-2xl shadow-card [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <img
            src={imageSrc}
            alt=""
            aria-hidden="true"
            width={1600}
            height={912}
            className="absolute inset-0 size-full scale-105 object-cover object-center blur-[2px]"
          />
          <div className="card-scrim-back absolute inset-0" aria-hidden="true" />
          <div
            className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-hero-foreground/20"
            aria-hidden="true"
          />
          <div className="relative z-10 flex size-full flex-col items-center justify-center px-7 py-6 text-center sm:px-14 sm:py-10">
            {back}
          </div>
        </div>
      </motion.div>
    </button>
  );
}