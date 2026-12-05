import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

interface KineticHeroTitleProps {
  firstLine?: string;
  secondLine?: string;
}

export default function KineticHeroTitle({
  firstLine = "JOHN",
  secondLine = "YUAN.",
}: KineticHeroTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
  });

  const topShift = useTransform(smoothProgress, [0, 1], [0, -28]);
  const bottomShift = useTransform(smoothProgress, [0, 1], [0, 34]);
  const scale = useTransform(smoothProgress, [0, 1], [1, 0.96]);

  return (
    <div ref={ref} className="kinetic-hero-wrap">
      <h1 className="kinetic-title" aria-label={`${firstLine} ${secondLine}`}>
        <motion.span
          className="kinetic-mask"
          style={prefersReduced ? undefined : { x: topShift, scale }}
        >
          <motion.span
            className="kinetic-line kinetic-line-primary"
            initial={prefersReduced ? false : { y: "108%", opacity: 0.1 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 165,
              damping: 22,
              delay: 0.05,
            }}
          >
            {firstLine}
          </motion.span>
        </motion.span>

        <motion.span
          className="kinetic-mask"
          style={prefersReduced ? undefined : { x: bottomShift, scale }}
        >
          <motion.span
            className="kinetic-line kinetic-line-accent"
            initial={prefersReduced ? false : { y: "108%", opacity: 0.1 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 165,
              damping: 22,
              delay: 0.15,
            }}
          >
            {secondLine}
          </motion.span>
        </motion.span>
      </h1>
    </div>
  );
}
