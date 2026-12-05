let cleanup: AbortController | undefined;
let revealObserver: IntersectionObserver | undefined;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function setupReveals() {
  const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
  revealObserver?.disconnect();
  const reveal = (element: Element) => {
    element.classList.add("is-visible");
    if (element.matches("[data-graphic]")) element.classList.add("is-drawn");
    element.querySelectorAll("[data-graphic]").forEach((graphic) => graphic.classList.add("is-drawn"));
  };

  if (reducedMotion() || !("IntersectionObserver" in window)) {
    elements.forEach(reveal);
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        revealObserver?.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  elements.forEach((element) => revealObserver?.observe(element));
}

function setupPointerSurfaces(signal: AbortSignal) {
  if (reducedMotion() || !finePointer()) return;

  document.querySelectorAll<HTMLElement>("[data-pointer-surface]").forEach((surface) => {
    surface.addEventListener(
      "pointermove",
      (event) => {
        const rect = surface.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        surface.style.setProperty("--pointer-x", `${x}px`);
        surface.style.setProperty("--pointer-y", `${y}px`);
      },
      { signal },
    );
  });
}

function setupCommandTriggers(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>("[data-command-open]").forEach((trigger) => {
    if (trigger.closest("[data-floating-dock]")) return;
    trigger.addEventListener(
      "click",
      () => window.dispatchEvent(new CustomEvent("portfolio:open-command")),
      { signal },
    );
  });
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    input.remove();
    return ok;
  }
}

async function copyEmail(trigger: HTMLElement) {
  const address = trigger.dataset.email ?? trigger.getAttribute("href")?.replace(/^mailto:/i, "") ?? "";
  const status = trigger.querySelector<HTMLElement>("[data-copy-status]") ?? trigger;
  const idle = status.dataset.idleLabel ?? trigger.dataset.idleLabel ?? status.textContent ?? address;

  const copied = await writeClipboard(address);
  if (!copied) return false;
  status.textContent = "Copied";
  window.setTimeout(() => {
    status.textContent = idle;
  }, 1500);
  return true;
}

function setupEmailActions(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>("[data-copy-email]").forEach((trigger) => {
    if (trigger.dataset.reactManaged === "true") return;
    trigger.addEventListener(
      "click",
      async (event) => {
        event.preventDefault();
        const copied = await copyEmail(trigger);
        if (copied) return;
        const href = trigger.getAttribute("href") ?? (trigger.dataset.email ? `mailto:${trigger.dataset.email}` : "");
        if (href) window.location.assign(href);
      },
      { signal },
    );
  });
}

export function initInteractions() {
  cleanup?.abort();
  cleanup = new AbortController();
  setupReveals();
  setupPointerSurfaces(cleanup.signal);
  setupCommandTriggers(cleanup.signal);
  setupEmailActions(cleanup.signal);
}
