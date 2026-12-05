import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  Briefcase,
  Command,
  FileText,
  FolderKanban,
  Home,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { persistTheme, resolveTheme, type ThemeName } from "../../scripts/theme";

interface DockRoute {
  href: string;
  label: string;
  key: "home" | "work" | "projects" | "about" | "resume";
}

const ROUTES: DockRoute[] = [
  { href: "/", label: "Home", key: "home" },
  { href: "/work/", label: "Work", key: "work" },
  { href: "/projects/", label: "Projects", key: "projects" },
  { href: "/about/", label: "About", key: "about" },
  { href: "/resume/", label: "Résumé", key: "resume" },
];

function RouteIcon({ kind }: { kind: DockRoute["key"] }) {
  const props = { size: 18, strokeWidth: 1.85, "aria-hidden": true as const };
  switch (kind) {
    case "home":
      return <Home {...props} />;
    case "work":
      return <Briefcase {...props} />;
    case "projects":
      return <FolderKanban {...props} />;
    case "about":
      return <User {...props} />;
    case "resume":
      return <FileText {...props} />;
  }
}

function isRouteActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "";
  return pathname.startsWith(href);
}

interface DockItemProps {
  mouseX: MotionValue<number>;
  magnify: boolean;
  label: string;
  shortcut?: string;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  dataAttr?: Record<string, string>;
  children: React.ReactNode;
}

function DockItem({
  mouseX,
  magnify,
  label,
  shortcut,
  active = false,
  href,
  onClick,
  className = "",
  ariaLabel,
  dataAttr,
  children,
}: DockItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    if (!magnify || !Number.isFinite(val)) return 180;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return 180;
    return val - (bounds.left + bounds.width / 2);
  });

  const widthSync = useTransform(distance, [-120, 0, 120], [42, 58, 42]);
  const width = useSpring(widthSync, {
    mass: 0.14,
    stiffness: 240,
    damping: 18,
  });

  const iconScaleSync = useTransform(distance, [-120, 0, 120], [1, 1.24, 1]);
  const iconScale = useSpring(iconScaleSync, {
    mass: 0.14,
    stiffness: 240,
    damping: 18,
  });

  const sharedClass = `dock-item ${active ? "is-active" : ""} ${className}`.trim();

  const innerContent = (
    <>
      {active && (
        <motion.span
          layoutId="dock-active-pill"
          className="dock-active-pill"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <motion.span
        className="dock-icon"
        style={magnify ? { scale: iconScale } : undefined}
      >
        {children}
      </motion.span>
      <span className="sr-only">{label}</span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      className="dock-slot"
      style={magnify ? { width } : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {hovered && magnify && (
          <motion.div
            role="tooltip"
            className="dock-tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <span>{label}</span>
            {shortcut && <kbd>{shortcut}</kbd>}
          </motion.div>
        )}
      </AnimatePresence>

      {href ? (
        <motion.a
          href={href}
          className={sharedClass}
          aria-current={active ? "page" : undefined}
          aria-label={ariaLabel ?? label}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 450, damping: 24 }}
          {...dataAttr}
        >
          {innerContent}
        </motion.a>
      ) : (
        <motion.button
          type="button"
          className={sharedClass}
          onClick={onClick}
          aria-label={ariaLabel ?? label}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 450, damping: 24 }}
          {...dataAttr}
        >
          {innerContent}
        </motion.button>
      )}

      {active && <span className="dock-dot" aria-hidden="true" />}
    </motion.div>
  );
}

interface FloatingDockProps {
  initialPath: string;
}

export default function FloatingDock({ initialPath }: FloatingDockProps) {
  const [pathname, setPathname] = useState(initialPath);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [finePointer, setFinePointer] = useState(false);
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(Infinity);

  useEffect(() => {
    const syncPath = () => setPathname(window.location.pathname);
    syncPath();

    const syncTheme = () => {
      const attr = document.documentElement.dataset.theme;
      setTheme(attr === "light" || attr === "dark" ? attr : resolveTheme());
    };
    syncTheme();

    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updatePointer = () => setFinePointer(mq.matches);
    updatePointer();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    document.addEventListener("astro:page-load", syncPath);
    document.addEventListener("astro:after-swap", syncPath);
    window.addEventListener("popstate", syncPath);
    mq.addEventListener("change", updatePointer);

    return () => {
      observer.disconnect();
      document.removeEventListener("astro:page-load", syncPath);
      document.removeEventListener("astro:after-swap", syncPath);
      window.removeEventListener("popstate", syncPath);
      mq.removeEventListener("change", updatePointer);
    };
  }, []);

  const toggleTheme = () => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const next: ThemeName = current === "dark" ? "light" : "dark";
    persistTheme(next);
    setTheme(next);
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent("portfolio:open-command"));
  };

  const magnify = finePointer && !prefersReduced;

  return (
    <div className="floating-dock-wrap" data-floating-dock>
      <motion.nav
        aria-label="Primary navigation"
        className="floating-dock glass-dock"
        onMouseMove={(e) => {
          if (magnify) mouseX.set(e.clientX);
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        initial={false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 26, delay: 0.08 }}
      >
        <div className="dock-group">
          {ROUTES.map((route) => (
            <DockItem
              key={route.href}
              mouseX={mouseX}
              magnify={magnify}
              label={route.label}
              href={route.href}
              active={isRouteActive(pathname, route.href)}
            >
              <RouteIcon kind={route.key} />
            </DockItem>
          ))}
        </div>

        <span className="dock-divider" aria-hidden="true" />

        <div className="dock-group">
          <DockItem
            mouseX={mouseX}
            magnify={magnify}
            label="Command"
            shortcut="⌘K"
            ariaLabel="Open command palette"
            onClick={openCommandPalette}
            dataAttr={{ "data-command-open": "true" }}
          >
            <Command size={17} strokeWidth={1.85} aria-hidden="true" />
          </DockItem>

          <DockItem
            mouseX={mouseX}
            magnify={magnify}
            label={theme === "dark" ? "Light mode" : "Dark mode"}
            ariaLabel="Switch color theme"
            className="theme-toggle"
            onClick={toggleTheme}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "dark" ? (
                <motion.span
                  key="sun"
                  initial={prefersReduced ? false : { rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { rotate: 45, opacity: 0, scale: 0.7 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  className="dock-theme-glyph"
                >
                  <Sun size={17} strokeWidth={1.85} aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={prefersReduced ? false : { rotate: 45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { rotate: -45, opacity: 0, scale: 0.7 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  className="dock-theme-glyph"
                >
                  <Moon size={17} strokeWidth={1.85} aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </DockItem>
        </div>
      </motion.nav>
    </div>
  );
}
