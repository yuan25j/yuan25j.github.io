import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  ariaLabel?: string;
  delay?: number;
  tilt?: boolean;
  interactive?: boolean;
  spotlight?: boolean;
  reveal?: boolean;
}

export default function BentoCard({
  children,
  className = "",
  href,
  ariaLabel,
  delay = 0,
  tilt = true,
  interactive = Boolean(href),
  spotlight = true,
  reveal = true,
}: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24, mass: 0.5 });

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${pointerX}px ${pointerY}px, var(--spotlight-color), transparent 68%)`;

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    pointerX.set(x);
    pointerY.set(y);

    if (tilt) {
      const rx = ((0.5 - y / rect.height) * 6);
      const ry = ((x / rect.width - 0.5) * 6);
      rotateXRaw.set(rx);
      rotateYRaw.set(ry);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  const cardInner = (
    <>
      {spotlight && !prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="bento-spotlight"
          style={{ background: spotlightBg }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.22 }}
        />
      )}
      <div className="bento-card-content">{children}</div>
    </>
  );

  const motionProps = {
    initial: prefersReduced || !reveal ? false : { opacity: 0, y: 24 },
    whileInView: reveal ? { opacity: 1, y: 0 } : undefined,
    viewport: reveal ? { once: true, amount: 0.12 as const } : undefined,
    whileHover: !prefersReduced && interactive ? { y: -3 } : undefined,
    whileTap: !prefersReduced && interactive ? { scale: 0.985 } : undefined,
    transition: {
      opacity: { duration: 0.5, delay },
      y: { type: "spring" as const, stiffness: 240, damping: 26, delay },
      scale: { type: "spring" as const, stiffness: 420, damping: 26 },
    },
    style:
      !prefersReduced && tilt
        ? {
            rotateX,
            rotateY,
            transformPerspective: 960,
          }
        : undefined,
    onMouseEnter: () => setHovered(true),
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };

  const baseClass = `bento-tile glass-panel ${interactive ? "is-interactive" : ""} ${className}`.trim();

  if (href) {
    return (
      <div ref={ref} className={`bento-slot ${className}`.trim()}>
        <motion.a
          href={href}
          aria-label={ariaLabel}
          className={baseClass.replace(className, "").trim() + " bento-tile-fill"}
          {...motionProps}
        >
          {cardInner}
        </motion.a>
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={baseClass} {...motionProps}>
      {cardInner}
    </motion.div>
  );
}
