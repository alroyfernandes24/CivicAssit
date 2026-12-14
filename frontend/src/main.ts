import {
  CategorySummary,
  fetchAllServices,
  fetchCategories,
  fetchServiceById,
  fetchServicesByCategoryApi,
  GovernmentService,
  searchServicesApi,
} from "./api";
import {
  clearAllBookmarks,
  getBookmarkedIds,
  onBookmarksChange,
  updateSavedCountBadge,
} from "./bookmarks";
import {
  populateServiceSelectors,
  renderApplicationGuide,
  renderDocumentChecklist,
} from "./checklist";
import { initNavigation, navigateTo } from "./navigation";
import {
  renderCategoryFilters,
  renderExploreGrid,
  renderHomeSection,
  renderSavedServices,
  renderServiceDetails,
  ServiceViewCallbacks,
} from "./services";

interface AppState {
  allServices: GovernmentService[];
  filteredServices: GovernmentService[];
  categories: CategorySummary[];
  activeCategory: string;
  searchQuery: string;
  selectedServiceId: string;
}

const state: AppState = {
  allServices: [],
  filteredServices: [],
  categories: [],
  activeCategory: "All",
  searchQuery: "",
  selectedServiceId: "pan-card",
};

function showStatus(
  type: "loading" | "error",
  message: string,
  onRetry?: () => void
): void {
  const banner = document.getElementById("global-status");
  if (!banner) {
    return;
  }
  banner.className = `container status-banner ${type}`;
  banner.innerHTML = "";

  const msgSpan = document.createElement("span");
  msgSpan.textContent = message;
  banner.appendChild(msgSpan);

  if (onRetry) {
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn btn-outline btn-sm";
    retryBtn.textContent = "Retry";
    retryBtn.addEventListener("click", onRetry);
    banner.appendChild(retryBtn);
  }
}

function hideStatus(): void {
  const banner = document.getElementById("global-status");
  if (banner) {
    banner.className = "container status-banner hidden";
    banner.innerHTML = "";
  }
}

function getSelectedService(): GovernmentService | undefined {
  return (
    state.allServices.find((s) => s.id === state.selectedServiceId) ??
    state.allServices[0]
  );
}

function refreshAllViews(): void {
  renderHomeSection(state.allServices, state.categories, callbacks);
  renderCategoryFilters(
    state.categories,
    state.activeCategory,
    handleCategorySelect
  );
  renderExploreGrid(
    state.filteredServices,
    state.activeCategory,
    state.searchQuery,
    callbacks,
    handleResetExplore
  );
  renderSavedServices(
    state.allServices,
    getBookmarkedIds(),
    callbacks,
    () => navigateTo("explore")
  );

  const selected = getSelectedService();
  if (selected) {
    populateServiceSelectors(
      state.allServices,
      selected.id,
      (id) => {
        state.selectedServiceId = id;
        const found = getSelectedService();
        if (found) {
          renderDocumentChecklist(found);
        }
      },
      (id) => {
        state.selectedServiceId = id;
        const found = getSelectedService();
        if (found) {
          renderApplicationGuide(found);
        }
      }
    );
    renderApplicationGuide(selected);
    renderDocumentChecklist(selected);
  }
}

async function handleOpenDetails(serviceId: string): Promise<void> {
  state.selectedServiceId = serviceId;
  navigateTo("details");
  showStatus("loading", "Loading service details...");
  try {
    const service = await fetchServiceById(serviceId);
    hideStatus();
    renderServiceDetails(service, callbacks);
  } catch (error) {
    const fallback = state.allServices.find((s) => s.id === serviceId);
    if (fallback) {
      hideStatus();
      renderServiceDetails(fallback, callbacks);
      return;
    }
    const message =
      error instanceof Error ? error.message : "Failed to load service details.";
    showStatus("error", message, () => {
      void handleOpenDetails(serviceId);
    });
  }
}

function handleOpenGuide(serviceId: string): void {
  state.selectedServiceId = serviceId;
  const service = getSelectedService();
  if (service) {
    renderApplicationGuide(service);
  }
  navigateTo("guide");
}

function handleOpenChecklist(serviceId: string): void {
  state.selectedServiceId = serviceId;
  const service = getSelectedService();
  if (service) {
    renderDocumentChecklist(service);
  }
  navigateTo("checklist");
}

async function applyExploreQuery(query: string, category: string): Promise<void> {
  state.searchQuery = query;
  state.activeCategory = category;

  const exploreInput = document.getElementById(
    "explore-search-input"
  ) as HTMLInputElement | null;
  if (exploreInput && exploreInput.value !== query) {
    exploreInput.value = query;
  }

  showStatus("loading", "Updating service results...");
  try {
    let results: GovernmentService[];
    if (query.trim()) {
      results = await searchServicesApi(query.trim());
      if (category !== "All") {
        results = results.filter(
          (service) => service.category.toLowerCase() === category.toLowerCase()
        );
      }
    } else if (category !== "All") {
      results = await fetchServicesByCategoryApi(category);
    } else {
      results = await fetchAllServices();
    }

    state.filteredServices = results;
    hideStatus();
    renderCategoryFilters(
      state.categories,
      state.activeCategory,
      handleCategorySelect
    );
    renderExploreGrid(
      state.filteredServices,
      state.activeCategory,
      state.searchQuery,
      callbacks,
      handleResetExplore
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to filter services.";
    showStatus("error", message, () => {
      void applyExploreQuery(query, category);
    });
  }
}

function handleCategorySelect(category: string): void {
  navigateTo("explore");
  void applyExploreQuery(state.searchQuery, category);
}

function handleResetExplore(): void {
  const exploreInput = document.getElementById(
    "explore-search-input"
  ) as HTMLInputElement | null;
  if (exploreInput) {
    exploreInput.value = "";
  }
  void applyExploreQuery("", "All");
}

const callbacks: ServiceViewCallbacks = {
  onOpenDetails: (id) => {
    void handleOpenDetails(id);
  },
  onOpenGuide: handleOpenGuide,
  onOpenChecklist: handleOpenChecklist,
  onSelectCategory: handleCategorySelect,
  onBookmarkUpdated: refreshAllViews,
};

async function loadInitialData(): Promise<void> {
  showStatus("loading", "Loading government services catalog...");
  try {
    const [services, categories] = await Promise.all([
      fetchAllServices(),
      fetchCategories(),
    ]);
    state.allServices = services;
    state.filteredServices = services;
    state.categories = categories;
    if (services.length > 0) {
      state.selectedServiceId = services[0].id;
    }
    hideStatus();
    refreshAllViews();
  } catch (error) {
    const message =
      error instanceof Error
        ? `Could not connect to CivicAssist API: ${error.message}`
        : "Could not load services from backend.";
    showStatus("error", message, () => {
      void loadInitialData();
    });
  }
}

function bindEvents(): void {
  const homeSearchForm = document.getElementById("home-search-form");
  const homeSearchInput = document.getElementById(
    "home-search-input"
  ) as HTMLInputElement | null;

  homeSearchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = homeSearchInput?.value ?? "";
    navigateTo("explore");
    void applyExploreQuery(query, "All");
  });

  const exploreSearchForm = document.getElementById("explore-search-form");
  const exploreSearchInput = document.getElementById(
    "explore-search-input"
  ) as HTMLInputElement | null;

  exploreSearchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = exploreSearchInput?.value ?? "";
    void applyExploreQuery(query, state.activeCategory);
  });

  const exploreResetBtn = document.getElementById("explore-reset-btn");
  exploreResetBtn?.addEventListener("click", handleResetExplore);

  const detailsBackBtn = document.getElementById("details-back-btn");
  detailsBackBtn?.addEventListener("click", () => {
    navigateTo("explore");
  });

  const clearSavedBtn = document.getElementById("clear-saved-btn");
  clearSavedBtn?.addEventListener("click", () => {
    clearAllBookmarks();
  });
}

function bootstrap(): void {
  initNavigation();
  updateSavedCountBadge();
  onBookmarksChange(refreshAllViews);
  bindEvents();
  void loadInitialData();
}

bootstrap();
