import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import BentoCard from "./BentoCard";

export interface ProjectSummaryItem {
  id: string;
  title: string;
  description: string;
  category: "software" | "research";
  skills: string[];
  year: number;
  featured: boolean;
}

function getVariant(id: string) {
  if (id.includes("travel")) return "travel";
  if (id.includes("course-scheduler")) return "scheduler";
  if (id.includes("equipment")) return "equipment";
  if (id.includes("registration")) return "registration";
  if (id.includes("akari")) return "akari";
  if (id.includes("weather")) return "weather";
  if (id.includes("fingerprinting")) return "fingerprint";
  if (id.includes("llm-vs")) return "comparison";
  if (id.includes("rag-")) return "rag";
  return "result";
}

const TITLES: Record<string, string> = {
  travel: "Itinerary",
  scheduler: "Week view",
  equipment: "Inventory",
  registration: "Check-in",
  akari: "Puzzle",
  weather: "Chapel Hill",
  fingerprint: "Attribution",
  comparison: "Scores",
  rag: "Headline",
  result: "Result",
};

function MiniPreview({ id }: { id: string }) {
  const variant = getVariant(id);

  return (
    <div className="product-preview compact" data-variant={variant}>
      <div className="product-chrome">
        <span />
        <span />
        <span />
        <strong>{TITLES[variant]}</strong>
      </div>
      <div className="product-screen">
        {variant === "travel" && (
          <div className="preview-split">
            <ol className="preview-days">
              <li>
                <i className="pin stay" />
                <span>Stay</span>
                <b>Hotel</b>
              </li>
              <li>
                <i className="pin day-a" />
                <span>Day 1</span>
                <b>Rim walk</b>
              </li>
              <li>
                <i className="pin day-b" />
                <span>Day 2</span>
                <b>Harbor dinner</b>
              </li>
            </ol>
            <div className="preview-map" aria-hidden="true">
              <i className="pin stay" style={{ ["--x" as string]: "22%", ["--y" as string]: "28%" }} />
              <i className="pin day-a" style={{ ["--x" as string]: "58%", ["--y" as string]: "46%" }} />
              <i className="pin day-b" style={{ ["--x" as string]: "74%", ["--y" as string]: "68%" }} />
            </div>
          </div>
        )}

        {variant === "scheduler" && (
          <div className="preview-week" aria-hidden="true">
            <div>
              <span>Mon</span>
              <b style={{ ["--row" as string]: 1, ["--span" as string]: 2 }}>COMP 110</b>
            </div>
            <div>
              <span>Tue</span>
              <b className="soft" style={{ ["--row" as string]: 2, ["--span" as string]: 2 }}>
                COMP 210
              </b>
            </div>
            <div>
              <span>Wed</span>
              <b style={{ ["--row" as string]: 1, ["--span" as string]: 1 }}>COMP 283</b>
            </div>
            <div>
              <span>Thu</span>
              <b className="soft" style={{ ["--row" as string]: 3, ["--span" as string]: 2 }}>
                COMP 411
              </b>
            </div>
            <div>
              <span>Fri</span>
            </div>
          </div>
        )}

        {variant === "equipment" && (
          <ul className="preview-rows">
            <li>
              <b>Canon R6</b>
              <span className="state ready">Available</span>
            </li>
            <li>
              <b>Projector</b>
              <span className="state loan">On loan</span>
            </li>
            <li>
              <b>Tripod kit</b>
              <span className="state ready">Available</span>
            </li>
          </ul>
        )}

        {variant === "registration" && (
          <ul className="preview-rows">
            <li>
              <b>Alex Kim</b>
              <span>Checked in · 9:14 AM</span>
            </li>
            <li>
              <b>Jordan Lee</b>
              <span>Checked in · 9:22 AM</span>
            </li>
            <li>
              <b>Sam Patel</b>
              <span>Waiting</span>
            </li>
          </ul>
        )}

        {variant === "akari" && (
          <div className="preview-akari" aria-hidden="true">
            <i />
            <i className="bulb" />
            <i className="block" />
            <i />
            <i className="block" />
            <i />
            <i />
            <i className="bulb" />
            <i />
            <i />
            <i className="block" />
            <i />
            <i className="bulb" />
            <i className="block" />
            <i />
            <i />
          </div>
        )}

        {variant === "weather" && (
          <div className="preview-weather">
            <span>Chapel Hill</span>
            <strong>72°</strong>
            <span>Clear · light wind</span>
          </div>
        )}

        {variant === "fingerprint" && (
          <div className="preview-result">
            <p>Generated text with a stable phrasing pattern across samples.</p>
            <b>Source model · identified</b>
          </div>
        )}

        {variant === "comparison" && (
          <div className="preview-bars" aria-hidden="true">
            <div>
              <span>LLM</span>
              <i style={{ ["--score" as string]: "91%" }} />
              <b>0.91</b>
            </div>
            <div>
              <span>ML</span>
              <i className="soft" style={{ ["--score" as string]: "74%" }} />
              <b>0.74</b>
            </div>
          </div>
        )}

        {variant === "rag" && (
          <div className="preview-rag">
            <p>Source note on the retrieved article.</p>
            <b>Headline grounded in that source</b>
          </div>
        )}

        {variant === "result" && (
          <div className="preview-result">
            <p>A short result from the project, shown in the product frame.</p>
            <b>Case study</b>
          </div>
        )}
      </div>
    </div>
  );
}

interface ProjectsBentoProps {
  projects: ProjectSummaryItem[];
  showFilters?: boolean;
}

type FilterKey = "all" | "software" | "research";

export default function ProjectsBento({
  projects,
  showFilters = true,
}: ProjectsBentoProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const prefersReduced = useReducedMotion();

  const softwareCount = projects.filter((p) => p.category === "software").length;
  const researchCount = projects.filter((p) => p.category === "research").length;

  const visible =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter);

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "All", count: projects.length },
    { key: "software", label: "Software", count: softwareCount },
    { key: "research", label: "Research", count: researchCount },
  ];

  const getSpanClass = (index: number) => {
    if (filter !== "all") {
      return index % 3 === 0 ? "bento-span-7" : index % 3 === 1 ? "bento-span-5" : "bento-span-6";
    }
    const pattern = [
      "bento-span-7",
      "bento-span-5",
      "bento-span-5",
      "bento-span-7",
      "bento-span-6",
      "bento-span-6",
    ];
    return pattern[index % pattern.length];
  };

  return (
    <div className="projects-bento-root">
      {showFilters && (
        <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-pill ${active ? "is-active" : ""}`}
                onClick={() => setFilter(tab.key)}
              >
                {active && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    className="filter-pill-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="filter-pill-text">
                  {tab.label}
                  <small>{tab.count}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <motion.div
        layout={!prefersReduced}
        className="bento-grid projects-bento-grid"
      >
        <AnimatePresence mode="popLayout">
          {visible.map((project, index) => (
            <motion.div
              key={project.id}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className={`project-bento-cell ${getSpanClass(index)}`}
            >
              <BentoCard
                href={`/projects/${project.id}/`}
                ariaLabel={`View ${project.title} case study`}
                delay={Math.min(index * 0.05, 0.2)}
                className="project-bento-card"
              >
                <div className="project-bento-meta">
                  <span className="mono-meta">
                    {String(index + 1).padStart(2, "0")} · {project.category.toUpperCase()}
                  </span>
                  <span className="card-arrow-circle" aria-hidden="true">
                    <ArrowUpRight size={15} />
                  </span>
                </div>

                <div className="project-bento-preview">
                  <MiniPreview id={project.id} />
                </div>

                <div className="project-bento-copy">
                  <h3>{project.title}</h3>
                  <p className="muted">{project.description}</p>
                </div>

                <div className="chip-row project-bento-chips">
                  {project.skills.slice(0, 4).map((skill) => (
                    <span key={skill} className="tech-chip">
                      {skill}
                    </span>
                  ))}
                  <span className="mono-meta project-year">{project.year}</span>
                </div>
              </BentoCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
