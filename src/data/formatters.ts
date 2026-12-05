import type { CollectionEntry } from "astro:content";
import type { ExperienceItem } from "../components/react/StickyExperience";
import type { ProjectSummaryItem } from "../components/react/ProjectsBento";

const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function serializeWork(entries: CollectionEntry<"work">[]): ExperienceItem[] {
  return entries.map((entry) => {
    const normalized = entry.data.company.toLowerCase();
    const logoKey: ExperienceItem["logoKey"] = normalized.includes("wells")
      ? "wells-fargo"
      : normalized.includes("truist")
        ? "truist"
        : "carolina-housing";

    const logoSrc =
      logoKey === "wells-fargo"
        ? "/logos/wells-fargo.svg"
        : logoKey === "truist"
          ? "/logos/truist.png"
          : "/logos/carolina-housing.png";

    const dateRange = `${monthYear.format(entry.data.startDate)} — ${
      entry.data.endDate === "Present" ? "Present" : monthYear.format(entry.data.endDate)
    }`;

    return {
      id: entry.id,
      title: entry.data.title,
      company: entry.data.company,
      dateRange,
      isCurrent: entry.data.endDate === "Present",
      location: entry.data.location,
      summary: entry.data.summary,
      highlights: entry.data.highlights,
      skills: entry.data.skills,
      logoSrc,
      logoKey,
    };
  });
}

export function serializeProjects(entries: CollectionEntry<"projects">[]): ProjectSummaryItem[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    category: entry.data.category,
    skills: entry.data.skills,
    year: entry.data.date.getUTCFullYear(),
    featured: entry.data.featured,
  }));
}
