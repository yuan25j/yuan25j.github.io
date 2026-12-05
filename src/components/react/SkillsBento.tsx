import { motion, useReducedMotion } from "motion/react";
import { Cloud, Code2, Database, Layers, Server } from "lucide-react";
import BentoCard from "./BentoCard";

interface SkillGroup {
  name: string;
  tagline: string;
  span: string;
  icon: "languages" | "data" | "frontend" | "backend" | "cloud";
  items: string[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    name: "Languages",
    tagline: "Core production fluency",
    span: "bento-span-5",
    icon: "languages",
    items: ["Python", "Java", "SQL", "TypeScript", "JavaScript"],
  },
  {
    name: "Data & Governance",
    tagline: "High-volume pipelines & quality",
    span: "bento-span-7",
    icon: "data",
    items: ["ETL Workflows", "Data Governance", "SQL Server", "Data Quality", "Batch Processing"],
  },
  {
    name: "Frontend Craft",
    tagline: "Interactive web applications",
    span: "bento-span-4",
    icon: "frontend",
    items: ["React", "Angular", "TypeScript", "CSS Grid", "RxJS"],
  },
  {
    name: "Backend & Build",
    tagline: "APIs, services & build tooling",
    span: "bento-span-4",
    icon: "backend",
    items: ["FastAPI", "Java Services", "Gradle", "Maven", "REST APIs"],
  },
  {
    name: "Cloud & Delivery",
    tagline: "Serverless & automated pipelines",
    span: "bento-span-4",
    icon: "cloud",
    items: ["AWS Lambda", "DynamoDB", "CloudFormation", "CI/CD", "Agile"],
  },
];

function GroupIcon({ kind }: { kind: SkillGroup["icon"] }) {
  const props = { size: 18, strokeWidth: 1.8, "aria-hidden": true as const };
  switch (kind) {
    case "languages":
      return <Code2 {...props} />;
    case "data":
      return <Database {...props} />;
    case "frontend":
      return <Layers {...props} />;
    case "backend":
      return <Server {...props} />;
    case "cloud":
      return <Cloud {...props} />;
  }
}

export default function SkillsBento() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="bento-grid skills-bento-grid">
      {SKILL_GROUPS.map((group, index) => (
        <BentoCard
          key={group.name}
          className={`skill-bento-tile ${group.span}`}
          delay={index * 0.05}
          interactive={false}
          tilt
        >
          <div className="skill-tile-head">
            <span className="skill-icon-badge">
              <GroupIcon kind={group.icon} />
            </span>
            <span className="mono-meta">0{index + 1}</span>
          </div>
          <h3>{group.name}</h3>
          <p className="muted skill-tagline">{group.tagline}</p>
          <div className="chip-row">
            {group.items.map((item) => (
              <motion.span
                key={item}
                className="tech-chip interactive-chip"
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.04 }}
                transition={{ type: "spring", stiffness: 420, damping: 22 }}
              >
                {item}
              </motion.span>
            ))}
          </div>
        </BentoCard>
      ))}
    </div>
  );
}
