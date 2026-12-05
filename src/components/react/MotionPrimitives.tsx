import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

export function ParallaxFrame({
  children,
  className = "",
  offset = 24,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const y = useTransform(smooth, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`parallax-frame ${className}`.trim()}>
      <motion.div
        className="parallax-inner"
        style={prefersReduced ? undefined : { y }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface FadeUpProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function FadeUp({ children, className = "", delay = 0 }: FadeUpProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={prefersReduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        opacity: { duration: 0.45, delay },
        y: { type: "spring", stiffness: 230, damping: 26, delay },
      }}
    >
      {children}
    </motion.div>
  );
}
