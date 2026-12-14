export type SectionId =
  | "home"
  | "explore"
  | "details"
  | "guide"
  | "checklist"
  | "saved"
  | "about";

const VALID_SECTIONS: SectionId[] = [
  "home",
  "explore",
  "details",
  "guide",
  "checklist",
  "saved",
  "about",
];

type NavigationListener = (section: SectionId) => void;

let currentSection: SectionId = "home";
const listeners: NavigationListener[] = [];

export function getCurrentSection(): SectionId {
  return currentSection;
}

export function onSectionChange(listener: NavigationListener): void {
  listeners.push(listener);
}

export function navigateTo(section: SectionId, updateHash = true): void {
  currentSection = section;

  const sections = document.querySelectorAll<HTMLElement>(".page-section");
  sections.forEach((el) => {
    const isTarget = el.dataset.section === section;
    el.classList.toggle("active", isTarget);
  });

  const navButtons = document.querySelectorAll<HTMLElement>(".nav-link[data-nav]");
  navButtons.forEach((btn) => {
    const navTarget = btn.dataset.nav;
    const isActive =
      navTarget === section ||
      (section === "details" && navTarget === "explore");
    btn.classList.toggle("active", isActive);
  });

  const navLinks = document.getElementById("nav-links");
  const navToggle = document.getElementById("nav-toggle");
  if (navLinks && navToggle) {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (updateHash && window.location.hash !== `#${section}`) {
    window.history.pushState(null, "", `#${section}`);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
  listeners.forEach((cb) => cb(section));
}

export function initNavigation(): void {
  const navTriggers = document.querySelectorAll<HTMLElement>("[data-nav]");
  navTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const target = trigger.dataset.nav as SectionId | undefined;
      if (target && VALID_SECTIONS.includes(target)) {
        navigateTo(target);
      }
    });
  });

  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const applyHash = (): void => {
    const hash = window.location.hash.replace(/^#/, "") as SectionId;
    if (VALID_SECTIONS.includes(hash) && hash !== "details") {
      navigateTo(hash, false);
    }
  };

  window.addEventListener("popstate", applyHash);
  applyHash();
}
