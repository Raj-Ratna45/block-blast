import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, type SpringOptions } from "motion/react";

const SPRING_CONFIG: SpringOptions = {
  damping: 30,
  stiffness: 100,
  mass: 2,
};

interface TiltedCardProps {
  imageSrc: string;
  imageAlt: string;
  onClick: () => void;
  ariaLabel: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  children: ReactNode;
}

export function TiltedCard({
  imageSrc,
  imageAlt,
  onClick,
  ariaLabel,
  rotateAmplitude = 10,
  scaleOnHover = 1.03,
  children,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);

  const rotateX = useSpring(useMotionValue(0), SPRING_CONFIG);
  const rotateY = useSpring(useMotionValue(0), SPRING_CONFIG);
  const scale = useSpring(1, SPRING_CONFIG);

  function handleMouseMove(event: React.MouseEvent<HTMLButtonElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const offsetX = event.clientX - rect.left - rect.width / 2;
    const offsetY = event.clientY - rect.top - rect.height / 2;

    rotateX.set((offsetY / (rect.height / 2)) * -rotateAmplitude);
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude);
  }

  function handleMouseEnter() {
    scale.set(scaleOnHover);
  }

  function handleMouseLeave() {
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      className="group relative block aspect-video w-full cursor-pointer select-none [perspective:1000px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-2xl"
    >
      <motion.div
        style={{ rotateX, rotateY, scale }}
        className="relative size-full overflow-hidden rounded-2xl shadow-card [transform-style:preserve-3d]"
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          width={1600}
          height={912}
          className="absolute inset-0 size-full scale-110 object-cover object-center blur-[6px] transition-transform duration-700 will-change-transform group-hover:scale-[1.13]"
        />
        <div className="card-scrim absolute inset-0" aria-hidden="true" />
        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-hero-foreground/15" aria-hidden="true" />

        <div className="relative z-10 flex size-full flex-col items-center justify-center px-7 py-6 text-center sm:px-14 sm:py-10 [transform:translateZ(30px)]">
          {children}
        </div>
      </motion.div>
    </button>
  );
}