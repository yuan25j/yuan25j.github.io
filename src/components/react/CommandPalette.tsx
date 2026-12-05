import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  FolderKanban,
  Home,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { persistTheme } from "../../scripts/theme";

export interface CommandEntry {
  id: string;
  label: string;
  subtitle: string;
  group: "Pages" | "Experience" | "Projects" | "Actions";
  href?: string;
  external?: boolean;
  action?: "copy-email" | "toggle-theme" | "print";
  keywords?: string;
}

interface CommandPaletteProps {
  entries: CommandEntry[];
  email: string;
}

function EntryIcon({ entry, copied }: { entry: CommandEntry; copied: boolean }) {
  const props = { size: 16, strokeWidth: 1.8, "aria-hidden": true as const };
  if (entry.action === "copy-email") {
    return copied ? <Check {...props} /> : <Copy {...props} />;
  }
  if (entry.action === "toggle-theme") {
    return <Sparkles {...props} />;
  }
  if (entry.href === "/") return <Home {...props} />;
  if (entry.href === "/work/") return <Briefcase {...props} />;
  if (entry.href === "/projects/") return <FolderKanban {...props} />;
  if (entry.href === "/about/") return <User {...props} />;
  if (entry.href === "/resume/") return <FileText {...props} />;
  if (entry.href?.includes("github.com")) return <Code2 {...props} />;
  if (entry.href?.includes("linkedin.com")) return <ExternalLink {...props} />;
  if (entry.group === "Experience") return <Briefcase {...props} />;
  if (entry.group === "Projects") return <FolderKanban {...props} />;
  return <ArrowUpRight {...props} />;
}

export default function CommandPalette({ entries, email }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [themeLabel, setThemeLabel] = useState("Switch theme");
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const prefersReduced = useReducedMotion();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => {
      const hay = `${entry.label} ${entry.subtitle} ${entry.group} ${entry.keywords ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [entries, query]);

  const grouped = useMemo(() => {
    const order: CommandEntry["group"][] = ["Pages", "Experience", "Projects", "Actions"];
    const map = new Map<CommandEntry["group"], { entry: CommandEntry; flatIndex: number }[]>();
    let flatIndex = 0;
    for (const group of order) {
      const matches = filtered.filter((item) => item.group === group);
      if (matches.length) {
        map.set(
          group,
          matches.map((entry) => ({ entry, flatIndex: flatIndex++ })),
        );
      }
    }
    return Array.from(map.entries());
  }, [filtered]);

  const flatEntries = useMemo(
    () => grouped.flatMap(([, items]) => items.map((x) => x.entry)),
    [grouped],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const syncThemeLabel = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      setThemeLabel(dark ? "Switch to light theme" : "Switch to dark theme");
    };
    syncThemeLabel();

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const handleOpenEvent = () => {
      syncThemeLabel();
      setOpen(true);
    };

    const handleRouteSwap = () => setOpen(false);

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("portfolio:open-command", handleOpenEvent);
    document.addEventListener("astro:before-swap", handleRouteSwap);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("portfolio:open-command", handleOpenEvent);
      document.removeEventListener("astro:before-swap", handleRouteSwap);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const runAction = async (entry: CommandEntry) => {
    if (entry.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const input = document.createElement("textarea");
        input.value = email;
        input.style.position = "fixed";
        input.style.left = "-9999px";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      return;
    }

    if (entry.action === "toggle-theme") {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      persistTheme(next);
      setThemeLabel(next === "dark" ? "Switch to light theme" : "Switch to dark theme");
      setOpen(false);
      return;
    }

    if (entry.action === "print") {
      setOpen(false);
      window.setTimeout(() => window.print(), 120);
      return;
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!flatEntries.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatEntries.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatEntries.length) % flatEntries.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = itemRefs.current[activeIndex];
      target?.click();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cmd-dialog-title"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <motion.div
            className="cmd-panel glass-panel"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            <div className="cmd-search-row">
              <Search size={17} className="cmd-search-icon" aria-hidden="true" />
              <label id="cmd-dialog-title" htmlFor="cmd-search-input" className="sr-only">
                Search portfolio navigation, case studies, and actions
              </label>
              <input
                ref={inputRef}
                id="cmd-search-input"
                className="cmd-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to pages, case studies, or actions…"
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-controls="cmd-listbox"
                aria-expanded="true"
                aria-activedescendant={flatEntries[activeIndex]?.id}
              />
              <kbd className="cmd-esc" onClick={() => setOpen(false)}>
                ESC
              </kbd>
            </div>

            <div className="cmd-results" id="cmd-listbox" role="listbox">
              {grouped.length === 0 ? (
                <p className="cmd-empty" role="status">
                  No results matching “{query}”.
                </p>
              ) : (
                grouped.map(([groupName, groupItems]) => (
                  <div key={groupName} className="cmd-group">
                    <div className="cmd-group-label">{groupName}</div>
                    {groupItems.map(({ entry, flatIndex }) => {
                      const isSelected = flatIndex === activeIndex;
                      const subtitle =
                        entry.action === "copy-email"
                          ? copied
                            ? "Copied to clipboard"
                            : email
                          : entry.action === "toggle-theme"
                            ? themeLabel
                            : entry.subtitle;

                      const content = (
                        <>
                          {isSelected && (
                            <motion.span
                              layoutId="cmd-active-bg"
                              className="cmd-active-bg"
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            />
                          )}
                          <span className="cmd-item-left">
                            <span className="cmd-item-icon">
                              {entry.action === "toggle-theme" ? (
                                themeLabel.includes("light") ? (
                                  <Sun size={16} strokeWidth={1.8} aria-hidden="true" />
                                ) : (
                                  <Moon size={16} strokeWidth={1.8} aria-hidden="true" />
                                )
                              ) : (
                                <EntryIcon entry={entry} copied={copied} />
                              )}
                            </span>
                            <span className="cmd-item-label">{entry.label}</span>
                          </span>
                          <span className="cmd-item-sub">{subtitle}</span>
                        </>
                      );

                      if (entry.href) {
                        return (
                          <a
                            key={entry.id}
                            id={entry.id}
                            ref={(el) => {
                              itemRefs.current[flatIndex] = el;
                            }}
                            href={entry.href}
                            target={entry.external ? "_blank" : undefined}
                            rel={entry.external ? "noreferrer" : undefined}
                            role="option"
                            aria-selected={isSelected}
                            className={`cmd-item ${isSelected ? "is-selected" : ""}`}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={() => setOpen(false)}
                          >
                            {content}
                          </a>
                        );
                      }

                      return (
                        <button
                          key={entry.id}
                          id={entry.id}
                          type="button"
                          ref={(el) => {
                            itemRefs.current[flatIndex] = el;
                          }}
                          role="option"
                          aria-selected={isSelected}
                          className={`cmd-item ${isSelected ? "is-selected" : ""}`}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => void runAction(entry)}
                        >
                          {content}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="cmd-footer">
              <span>
                <kbd>↑</kbd> <kbd>↓</kbd> Navigate
              </span>
              <span>
                <kbd>↵</kbd> Open
              </span>
              <span>
                <kbd>⌘K</kbd> Toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
