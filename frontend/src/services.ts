import { CategorySummary, GovernmentService } from "./api";
import { isBookmarked, removeBookmark, toggleBookmark } from "./bookmarks";

export interface ServiceViewCallbacks {
  onOpenDetails: (serviceId: string) => void;
  onOpenGuide: (serviceId: string) => void;
  onOpenChecklist: (serviceId: string) => void;
  onSelectCategory: (category: string) => void;
  onBookmarkUpdated: () => void;
}

export function createServiceCard(
  service: GovernmentService,
  callbacks: ServiceViewCallbacks
): HTMLElement {
  const card = document.createElement("article");
  card.className = "service-card";

  const top = document.createElement("div");
  const topMeta = document.createElement("div");
  topMeta.className = "service-card-top";

  const catPill = document.createElement("span");
  catPill.className = "category-pill";
  catPill.textContent = service.category;
  topMeta.appendChild(catPill);

  if (service.popular) {
    const popPill = document.createElement("span");
    popPill.className = "popular-pill";
    popPill.textContent = "Popular";
    topMeta.appendChild(popPill);
  }

  const title = document.createElement("h3");
  title.textContent = service.name;

  const summary = document.createElement("p");
  summary.textContent = service.summary;

  const authority = document.createElement("div");
  authority.className = "service-authority";
  authority.textContent = service.authority;

  top.appendChild(topMeta);
  top.appendChild(title);
  top.appendChild(summary);
  top.appendChild(authority);

  const actions = document.createElement("div");
  actions.className = "service-card-actions";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "btn btn-primary btn-sm";
  detailsBtn.textContent = "View Details";
  detailsBtn.addEventListener("click", () => callbacks.onOpenDetails(service.id));

  const bookmarked = isBookmarked(service.id);
  const bookmarkBtn = document.createElement("button");
  bookmarkBtn.type = "button";
  bookmarkBtn.className = `btn btn-outline btn-sm${bookmarked ? " btn-icon-active" : ""}`;
  bookmarkBtn.textContent = bookmarked ? "Saved" : "Bookmark";
  bookmarkBtn.addEventListener("click", () => {
    toggleBookmark(service.id);
    callbacks.onBookmarkUpdated();
  });

  actions.appendChild(detailsBtn);
  actions.appendChild(bookmarkBtn);

  card.appendChild(top);
  card.appendChild(actions);
  return card;
}

export function renderHomeSection(
  services: GovernmentService[],
  categories: CategorySummary[],
  callbacks: ServiceViewCallbacks
): void {
  const totalServicesEl = document.getElementById("stat-total-services");
  const totalCategoriesEl = document.getElementById("stat-total-categories");
  if (totalServicesEl) {
    totalServicesEl.textContent = String(services.length);
  }
  if (totalCategoriesEl) {
    totalCategoriesEl.textContent = String(categories.length);
  }

  const popularGrid = document.getElementById("home-popular-grid");
  if (popularGrid) {
    popularGrid.innerHTML = "";
    const popularServices = services.filter((s) => s.popular).slice(0, 6);
    popularServices.forEach((service) => {
      popularGrid.appendChild(createServiceCard(service, callbacks));
    });
  }

  const categoriesGrid = document.getElementById("home-categories-grid");
  if (categoriesGrid) {
    categoriesGrid.innerHTML = "";
    categories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-card";

      const nameEl = document.createElement("h3");
      nameEl.textContent = category.name;

      const countEl = document.createElement("span");
      countEl.textContent = `${category.count} ${category.count === 1 ? "service" : "services"}`;

      btn.appendChild(nameEl);
      btn.appendChild(countEl);
      btn.addEventListener("click", () => callbacks.onSelectCategory(category.name));
      categoriesGrid.appendChild(btn);
    });
  }
}

export function renderCategoryFilters(
  categories: CategorySummary[],
  activeCategory: string,
  onFilterSelect: (category: string) => void
): void {
  const container = document.getElementById("explore-category-filters");
  if (!container) {
    return;
  }
  container.innerHTML = "";

  const options = ["All", ...categories.map((c) => c.name)];
  options.forEach((categoryName) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = categoryName.toLowerCase() === activeCategory.toLowerCase();
    btn.className = `filter-pill${isActive ? " active" : ""}`;
    btn.textContent = categoryName;
    btn.addEventListener("click", () => onFilterSelect(categoryName));
    container.appendChild(btn);
  });
}

export function renderExploreGrid(
  services: GovernmentService[],
  activeCategory: string,
  searchQuery: string,
  callbacks: ServiceViewCallbacks,
  onResetFilters: () => void
): void {
  const meta = document.getElementById("explore-results-meta");
  const grid = document.getElementById("explore-services-grid");
  if (!grid || !meta) {
    return;
  }

  const parts: string[] = [`Showing ${services.length} service${services.length === 1 ? "" : "s"}`];
  if (activeCategory !== "All") {
    parts.push(`in ${activeCategory}`);
  }
  if (searchQuery.trim()) {
    parts.push(`matching "${searchQuery.trim()}"`);
  }
  meta.textContent = parts.join(" ");

  grid.innerHTML = "";
  if (services.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const h3 = document.createElement("h3");
    h3.textContent = "No matching services found";

    const p = document.createElement("p");
    p.textContent = "Try a different keyword or reset the active category filter.";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-primary";
    resetBtn.textContent = "Reset Filters";
    resetBtn.addEventListener("click", onResetFilters);

    empty.appendChild(h3);
    empty.appendChild(p);
    empty.appendChild(resetBtn);
    grid.appendChild(empty);
    return;
  }

  services.forEach((service) => {
    grid.appendChild(createServiceCard(service, callbacks));
  });
}

export function renderServiceDetails(
  service: GovernmentService,
  callbacks: ServiceViewCallbacks
): void {
  const container = document.getElementById("service-details-container");
  if (!container) {
    return;
  }

  container.innerHTML = "";
  const shell = document.createElement("div");
  shell.className = "details-shell";

  const header = document.createElement("div");
  header.className = "details-header";

  const titleWrap = document.createElement("div");
  const pill = document.createElement("span");
  pill.className = "category-pill";
  pill.textContent = service.category;

  const h1 = document.createElement("h1");
  h1.textContent = service.name;

  const auth = document.createElement("p");
  auth.className = "service-authority";
  auth.textContent = `Issuing Authority: ${service.authority}`;

  titleWrap.appendChild(pill);
  titleWrap.appendChild(h1);
  titleWrap.appendChild(auth);

  const actions = document.createElement("div");
  actions.className = "details-header-actions";

  const bookmarked = isBookmarked(service.id);
  const bookmarkBtn = document.createElement("button");
  bookmarkBtn.type = "button";
  bookmarkBtn.className = `btn btn-outline${bookmarked ? " btn-icon-active" : ""}`;
  bookmarkBtn.textContent = bookmarked ? "Saved in Bookmarks" : "Save Service";
  bookmarkBtn.addEventListener("click", () => {
    toggleBookmark(service.id);
    callbacks.onBookmarkUpdated();
    renderServiceDetails(service, callbacks);
  });

  const guideBtn = document.createElement("button");
  guideBtn.type = "button";
  guideBtn.className = "btn btn-secondary";
  guideBtn.textContent = "Open Application Guide";
  guideBtn.addEventListener("click", () => callbacks.onOpenGuide(service.id));

  const checklistBtn = document.createElement("button");
  checklistBtn.type = "button";
  checklistBtn.className = "btn btn-primary";
  checklistBtn.textContent = "Open Document Checklist";
  checklistBtn.addEventListener("click", () => callbacks.onOpenChecklist(service.id));

  actions.appendChild(bookmarkBtn);
  actions.appendChild(guideBtn);
  actions.appendChild(checklistBtn);

  header.appendChild(titleWrap);
  header.appendChild(actions);
  shell.appendChild(header);

  const grid = document.createElement("div");
  grid.className = "details-grid";

  const overviewPanel = document.createElement("section");
  overviewPanel.className = "detail-panel full-span";
  const overviewTitle = document.createElement("h2");
  overviewTitle.textContent = "Overview";
  const overviewText = document.createElement("p");
  overviewText.textContent = service.description;
  overviewPanel.appendChild(overviewTitle);
  overviewPanel.appendChild(overviewText);
  grid.appendChild(overviewPanel);

  const eligibilityPanel = document.createElement("section");
  eligibilityPanel.className = "detail-panel";
  const eligTitle = document.createElement("h2");
  eligTitle.textContent = "Eligibility Criteria";
  const eligList = document.createElement("ul");
  eligList.className = "clean-list";
  service.eligibility.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    eligList.appendChild(li);
  });
  eligibilityPanel.appendChild(eligTitle);
  eligibilityPanel.appendChild(eligList);
  grid.appendChild(eligibilityPanel);

  const docsPanel = document.createElement("section");
  docsPanel.className = "detail-panel";
  const docsTitle = document.createElement("h2");
  docsTitle.textContent = "Required Documents";
  const docsList = document.createElement("ul");
  docsList.className = "clean-list";
  service.documents.forEach((doc) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${doc.name}${doc.required ? "" : " (Optional/If applicable)"}: `;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(doc.description));
    docsList.appendChild(li);
  });
  docsPanel.appendChild(docsTitle);
  docsPanel.appendChild(docsList);
  grid.appendChild(docsPanel);

  const stepsPanel = document.createElement("section");
  stepsPanel.className = "detail-panel";
  const stepsTitle = document.createElement("h2");
  stepsTitle.textContent = "Application Steps Summary";
  const stepsList = document.createElement("ol");
  stepsList.className = "clean-list";
  service.steps.forEach((step) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${step.title}: `;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(step.description));
    stepsList.appendChild(li);
  });
  stepsPanel.appendChild(stepsTitle);
  stepsPanel.appendChild(stepsList);
  grid.appendChild(stepsPanel);

  const feesPanel = document.createElement("section");
  feesPanel.className = "detail-panel";
  const feesTitle = document.createElement("h2");
  feesTitle.textContent = "Fees & Processing Time";
  const feeList = document.createElement("div");
  feeList.className = "fee-list";

  service.fees.forEach((fee) => {
    const row = document.createElement("div");
    row.className = "fee-row";

    const left = document.createElement("div");
    const label = document.createElement("div");
    label.className = "fee-label";
    label.textContent = fee.label;
    left.appendChild(label);

    if (fee.note) {
      const note = document.createElement("div");
      note.className = "fee-note";
      note.textContent = fee.note;
      left.appendChild(note);
    }

    const right = document.createElement("div");
    right.className = "fee-right";

    const amount = document.createElement("span");
    amount.className = "fee-amount";
    amount.textContent = fee.amount;

    const statusBadge = document.createElement("span");
    statusBadge.className = fee.verified ? "badge-verified" : "badge-unverified";
    statusBadge.textContent = fee.verified ? "Verified" : "Unverified / State-Dependent";

    right.appendChild(amount);
    right.appendChild(statusBadge);

    row.appendChild(left);
    row.appendChild(right);
    feeList.appendChild(row);
  });

  const timeRow = document.createElement("div");
  timeRow.className = "fee-row";
  const timeLeft = document.createElement("div");
  const timeLabel = document.createElement("div");
  timeLabel.className = "fee-label";
  timeLabel.textContent = "Estimated Processing Time";
  timeLeft.appendChild(timeLabel);

  const timeRight = document.createElement("div");
  timeRight.className = "fee-right";
  const timeVal = document.createElement("span");
  timeVal.className = "fee-amount";
  timeVal.textContent = service.processingTime;
  const timeBadge = document.createElement("span");
  timeBadge.className = service.processingTimeVerified
    ? "badge-verified"
    : "badge-unverified";
  timeBadge.textContent = service.processingTimeVerified ? "Verified" : "Unverified Estimate";
  timeRight.appendChild(timeVal);
  timeRight.appendChild(timeBadge);

  timeRow.appendChild(timeLeft);
  timeRow.appendChild(timeRight);
  feeList.appendChild(timeRow);

  feesPanel.appendChild(feesTitle);
  feesPanel.appendChild(feeList);
  grid.appendChild(feesPanel);

  shell.appendChild(grid);

  const portalBanner = document.createElement("div");
  portalBanner.className = "portal-banner";

  const portalInfo = document.createElement("div");
  const portalStrong = document.createElement("strong");
  portalStrong.textContent = "Official Government Portal";
  const portalNote = document.createElement("p");
  portalNote.className = "fee-note";
  portalNote.textContent = service.verificationNote;
  portalInfo.appendChild(portalStrong);
  portalInfo.appendChild(portalNote);

  const portalLink = document.createElement("a");
  portalLink.href = service.officialPortal;
  portalLink.target = "_blank";
  portalLink.rel = "noopener noreferrer";
  portalLink.className = "btn btn-primary";
  portalLink.textContent = "Visit Official Portal";

  portalBanner.appendChild(portalInfo);
  portalBanner.appendChild(portalLink);
  shell.appendChild(portalBanner);

  container.appendChild(shell);
}

export function renderSavedServices(
  services: GovernmentService[],
  bookmarkedIds: string[],
  callbacks: ServiceViewCallbacks,
  onBrowseExplore: () => void
): void {
  const grid = document.getElementById("saved-services-grid");
  const clearBtn = document.getElementById("clear-saved-btn") as HTMLButtonElement | null;
  if (!grid) {
    return;
  }

  const saved = services.filter((service) => bookmarkedIds.includes(service.id));

  if (clearBtn) {
    clearBtn.disabled = saved.length === 0;
  }

  grid.innerHTML = "";
  if (saved.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const h3 = document.createElement("h3");
    h3.textContent = "No saved services yet";

    const p = document.createElement("p");
    p.textContent = "Bookmark services from Explore Services or Service Details to access them quickly here.";

    const exploreBtn = document.createElement("button");
    exploreBtn.type = "button";
    exploreBtn.className = "btn btn-primary";
    exploreBtn.textContent = "Explore Services";
    exploreBtn.addEventListener("click", onBrowseExplore);

    empty.appendChild(h3);
    empty.appendChild(p);
    empty.appendChild(exploreBtn);
    grid.appendChild(empty);
    return;
  }

  saved.forEach((service) => {
    const card = createServiceCard(service, callbacks);
    const actions = card.querySelector(".service-card-actions");
    if (actions) {
      const existingBookmarkBtn = actions.querySelector("button:last-child");
      if (existingBookmarkBtn) {
        existingBookmarkBtn.textContent = "Remove";
        existingBookmarkBtn.className = "btn btn-danger-outline btn-sm";
        const replacement = existingBookmarkBtn.cloneNode(true) as HTMLButtonElement;
        replacement.addEventListener("click", () => {
          removeBookmark(service.id);
          callbacks.onBookmarkUpdated();
        });
        existingBookmarkBtn.replaceWith(replacement);
      }
    }
    grid.appendChild(card);
  });
}
