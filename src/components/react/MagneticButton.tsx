import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

interface MagneticButtonProps {
  label: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  copyEmail?: string;
  external?: boolean;
  showArrow?: boolean;
  className?: string;
}

export default function MagneticButton({
  label,
  href,
  variant = "primary",
  copyEmail,
  external = false,
  showArrow = true,
  className = "",
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.35 });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
    rawX.set(dx);
    rawY.set(dy);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const handleCopy = async (event: React.MouseEvent) => {
    if (!copyEmail) return;
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(copyEmail);
    } catch {
      const input = document.createElement("textarea");
      input.value = copyEmail;
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const classes = `mag-btn mag-btn-${variant} ${className}`.trim();

  if (copyEmail) {
    return (
      <motion.div
        ref={ref}
        className="mag-btn-wrap"
        style={prefersReduced ? undefined : { x, y }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <motion.a
          href={`mailto:${copyEmail}`}
          className={classes}
          data-copy-email=""
          data-email={copyEmail}
          data-react-managed="true"
          onClick={handleCopy}
          whileHover={prefersReduced ? undefined : { scale: 1.02 }}
          whileTap={prefersReduced ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
        >
          <span>{copied ? "Copied" : label}</span>
          {copied ? (
            <Check size={15} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Copy size={14} strokeWidth={2} aria-hidden="true" />
          )}
        </motion.a>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className="mag-btn-wrap"
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className={classes}
        whileHover={prefersReduced ? undefined : { scale: 1.02 }}
        whileTap={prefersReduced ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
      >
        <span>{label}</span>
        {showArrow && <ArrowUpRight size={16} strokeWidth={2.1} aria-hidden="true" />}
      </motion.a>
    </motion.div>
  );
}
