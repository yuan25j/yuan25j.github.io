import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import BentoCard from "./BentoCard";

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  dateRange: string;
  isCurrent: boolean;
  location?: string;
  summary: string;
  highlights: string[];
  skills: string[];
  logoSrc: string;
  logoKey: "wells-fargo" | "truist" | "carolina-housing";
}

interface StickyExperienceProps {
  entries: ExperienceItem[];
  compact?: boolean;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

export default function StickyExperience({
  entries,
  compact = false,
  eyebrow = "Experience",
  heading = "Where I've engineered systems.",
  subheading = "Scroll through roles across enterprise data platforms, cloud products, and student technology leadership.",
  ctaHref,
  ctaLabel,
}: StickyExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.72", "end 0.45"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (observed) => {
        for (const entry of observed) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.expIndex);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        }
      },
      { rootMargin: "-26% 0px -48% 0px", threshold: 0.1 },
    );

    cardRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [entries.length]);

  const active = entries[activeIndex] ?? entries[0];

  return (
    <div ref={containerRef} className="sticky-exp-layout">
      <aside className="sticky-exp-rail">
        <div className="sticky-exp-sticky">
          <div className="sticky-exp-head">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="sticky-exp-title">{heading}</h2>
            <p className="muted sticky-exp-sub">{subheading}</p>
          </div>

          <div className="sticky-exp-tracker glass-panel">
            <div className="sticky-tracker-top">
              <span className="mono-meta">ACTIVE ROLE</span>
              <span className="mono-counter">
                {String(activeIndex + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
              </span>
            </div>

            <div className="sticky-progress-track" aria-hidden="true">
              <motion.div
                className="sticky-progress-fill"
                style={
                  prefersReduced
                    ? { scaleX: (activeIndex + 1) / Math.max(entries.length, 1) }
                    : { scaleX: smoothProgress }
                }
              />
            </div>

            {active && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  className="sticky-active-card"
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                >
                  <div className="sticky-active-brand">
                    <span className="company-logo" data-company={active.logoKey}>
                      <img src={active.logoSrc} alt={`${active.company} logo`} loading="lazy" />
                    </span>
                    <div>
                      <span className="sticky-active-company">{active.company}</span>
                      <span className="sticky-active-dates">{active.dateRange}</span>
                    </div>
                  </div>
                  <strong className="sticky-active-role">{active.title}</strong>
                  <a className="inline-arrow-link" href={`/work/${active.id}/`}>
                    <span>Inspect role</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </motion.div>
              </AnimatePresence>
            )}

            <div className="sticky-step-dots" aria-hidden="true">
              {entries.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={-1}
                  className={`sticky-step-dot ${idx === activeIndex ? "is-active" : ""}`}
                  onClick={() =>
                    cardRefs.current[idx]?.scrollIntoView({
                      behavior: prefersReduced ? "auto" : "smooth",
                      block: "center",
                    })
                  }
                  aria-label={`Jump to ${item.company}`}
                />
              ))}
            </div>
          </div>

          {ctaHref && ctaLabel && (
            <a className="inline-arrow-link sticky-cta" href={ctaHref}>
              <span>{ctaLabel}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </aside>

      <div className="sticky-exp-cards">
        {entries.map((entry, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={entry.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              data-exp-index={index}
              className="sticky-exp-card-slot"
            >
              <BentoCard
                href={`/work/${entry.id}/`}
                ariaLabel={`${entry.title} at ${entry.company}`}
                delay={Math.min(index * 0.06, 0.24)}
                className={`exp-bento-card ${isActive ? "is-active-role" : ""}`}
              >
                <div className="exp-card-top">
                  <div className="exp-card-brand">
                    <span className="company-logo" data-company={entry.logoKey}>
                      <img src={entry.logoSrc} alt={`${entry.company} logo`} loading="lazy" />
                    </span>
                    <div>
                      <p className="exp-company-name">{entry.company}</p>
                      <p className="mono-meta exp-dates">
                        {entry.dateRange}
                        {entry.location ? ` · ${entry.location}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="exp-card-badges">
                    {entry.isCurrent && <span className="live-badge">Current</span>}
                    <span className="card-arrow-circle" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </div>

                <h3 className="exp-role-title">{entry.title}</h3>
                <p className="exp-summary">{entry.summary}</p>

                {!compact && entry.highlights.length > 0 && (
                  <ul className="exp-highlights">
                    {entry.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}

                <div className="chip-row">
                  {entry.skills.slice(0, compact ? 5 : 8).map((skill) => (
                    <span key={skill} className="tech-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </BentoCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}
