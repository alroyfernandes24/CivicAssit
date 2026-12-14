import { GovernmentService } from "./api";
import { createUploadControl } from "./imageUpload";

const CHECKLIST_STORAGE_KEY = "civicassist_checklist_progress_v1";
const GUIDE_STORAGE_KEY = "civicassist_guide_progress_v1";

type ProgressMap = Record<string, string[]>;
type GuideProgressMap = Record<string, number[]>;

function loadMap<T>(key: string): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : ({} as T);
  } catch {
    return {} as T;
  }
}

function saveMap(key: string, data: unknown): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getCheckedDocs(serviceId: string): string[] {
  const all = loadMap<ProgressMap>(CHECKLIST_STORAGE_KEY);
  return Array.isArray(all[serviceId]) ? all[serviceId] : [];
}

function toggleCheckedDoc(serviceId: string, docId: string, checked: boolean): void {
  const all = loadMap<ProgressMap>(CHECKLIST_STORAGE_KEY);
  const current = new Set(Array.isArray(all[serviceId]) ? all[serviceId] : []);
  if (checked) {
    current.add(docId);
  } else {
    current.delete(docId);
  }
  all[serviceId] = Array.from(current);
  saveMap(CHECKLIST_STORAGE_KEY, all);
}

function resetCheckedDocs(serviceId: string): void {
  const all = loadMap<ProgressMap>(CHECKLIST_STORAGE_KEY);
  delete all[serviceId];
  saveMap(CHECKLIST_STORAGE_KEY, all);
}

export function getCompletedSteps(serviceId: string): number[] {
  const all = loadMap<GuideProgressMap>(GUIDE_STORAGE_KEY);
  return Array.isArray(all[serviceId]) ? all[serviceId] : [];
}

function toggleCompletedStep(
  serviceId: string,
  stepNumber: number,
  completed: boolean
): void {
  const all = loadMap<GuideProgressMap>(GUIDE_STORAGE_KEY);
  const current = new Set(Array.isArray(all[serviceId]) ? all[serviceId] : []);
  if (completed) {
    current.add(stepNumber);
  } else {
    current.delete(stepNumber);
  }
  all[serviceId] = Array.from(current);
  saveMap(GUIDE_STORAGE_KEY, all);
}

function resetCompletedSteps(serviceId: string): void {
  const all = loadMap<GuideProgressMap>(GUIDE_STORAGE_KEY);
  delete all[serviceId];
  saveMap(GUIDE_STORAGE_KEY, all);
}

export function populateServiceSelectors(
  services: GovernmentService[],
  activeServiceId: string,
  onSelectChecklist: (serviceId: string) => void,
  onSelectGuide: (serviceId: string) => void
): void {
  const checklistSelect = document.getElementById(
    "checklist-service-select"
  ) as HTMLSelectElement | null;
  const guideSelect = document.getElementById(
    "guide-service-select"
  ) as HTMLSelectElement | null;

  const populateSelect = (
    selectEl: HTMLSelectElement | null,
    onChange: (id: string) => void
  ): void => {
    if (!selectEl) {
      return;
    }
    selectEl.innerHTML = "";
    services.forEach((service) => {
      const option = document.createElement("option");
      option.value = service.id;
      option.textContent = `${service.name} (${service.category})`;
      selectEl.appendChild(option);
    });
    if (services.some((s) => s.id === activeServiceId)) {
      selectEl.value = activeServiceId;
    }
    selectEl.onchange = () => {
      onChange(selectEl.value);
    };
  };

  populateSelect(checklistSelect, onSelectChecklist);
  populateSelect(guideSelect, onSelectGuide);
}

export function renderDocumentChecklist(service: GovernmentService): void {
  const selectEl = document.getElementById(
    "checklist-service-select"
  ) as HTMLSelectElement | null;
  if (selectEl && selectEl.value !== service.id) {
    selectEl.value = service.id;
  }

  const summaryCard = document.getElementById("checklist-summary-card");
  const container = document.getElementById("checklist-items-container");
  if (!summaryCard || !container) {
    return;
  }

  const checkedIds = getCheckedDocs(service.id);
  const totalDocs = service.documents.length;
  const checkedCount = service.documents.filter((doc) =>
    checkedIds.includes(doc.id)
  ).length;
  const percentage =
    totalDocs > 0 ? Math.round((checkedCount / totalDocs) * 100) : 0;

  summaryCard.innerHTML = "";

  const header = document.createElement("div");
  header.className = "progress-header";

  const title = document.createElement("h2");
  title.textContent = `${service.name} — Document Readiness`;

  const percentEl = document.createElement("span");
  percentEl.className = "progress-percent";
  percentEl.textContent = `${percentage}%`;

  header.appendChild(title);
  header.appendChild(percentEl);

  const track = document.createElement("div");
  track.className = "progress-track";
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = `${percentage}%`;
  track.appendChild(fill);

  const meta = document.createElement("div");
  meta.className = "progress-meta";

  const countSpan = document.createElement("span");
  countSpan.textContent = `${checkedCount} of ${totalDocs} documents prepared`;

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn btn-outline btn-sm";
  resetBtn.textContent = "Reset Checklist";
  resetBtn.addEventListener("click", () => {
    resetCheckedDocs(service.id);
    renderDocumentChecklist(service);
  });

  meta.appendChild(countSpan);
  meta.appendChild(resetBtn);

  summaryCard.appendChild(header);
  summaryCard.appendChild(track);
  summaryCard.appendChild(meta);

  container.innerHTML = "";

  service.documents.forEach((doc) => {
    const isChecked = checkedIds.includes(doc.id);
    const card = document.createElement("div");
    card.className = `checklist-card${isChecked ? " checked" : ""}`;

    const row = document.createElement("div");
    row.className = "checklist-row";

    const label = document.createElement("label");
    label.className = "checklist-label";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isChecked;
    checkbox.addEventListener("change", () => {
      toggleCheckedDoc(service.id, doc.id, checkbox.checked);
      renderDocumentChecklist(service);
    });

    const textWrap = document.createElement("div");
    const titleRow = document.createElement("div");
    titleRow.className = "checklist-title-row";

    const strong = document.createElement("strong");
    strong.textContent = doc.name;

    const reqBadge = document.createElement("span");
    reqBadge.className = doc.required ? "badge-verified" : "badge-unverified";
    reqBadge.textContent = doc.required ? "Required" : "If Applicable";

    titleRow.appendChild(strong);
    titleRow.appendChild(reqBadge);

    const desc = document.createElement("p");
    desc.className = "checklist-desc";
    desc.textContent = doc.description;

    textWrap.appendChild(titleRow);
    textWrap.appendChild(desc);

    label.appendChild(checkbox);
    label.appendChild(textWrap);
    row.appendChild(label);
    card.appendChild(row);

    const uploadControl = createUploadControl(service.id, doc.id, () => {
      renderDocumentChecklist(service);
    });
    card.appendChild(uploadControl);

    container.appendChild(card);
  });
}

export function renderApplicationGuide(service: GovernmentService): void {
  const selectEl = document.getElementById(
    "guide-service-select"
  ) as HTMLSelectElement | null;
  if (selectEl && selectEl.value !== service.id) {
    selectEl.value = service.id;
  }

  const progressCard = document.getElementById("guide-progress-card");
  const stepsList = document.getElementById("guide-steps-list");
  if (!progressCard || !stepsList) {
    return;
  }

  const completedSteps = getCompletedSteps(service.id);
  const totalSteps = service.steps.length;
  const completedCount = service.steps.filter((step) =>
    completedSteps.includes(step.stepNumber)
  ).length;
  const percentage =
    totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  progressCard.innerHTML = "";

  const header = document.createElement("div");
  header.className = "progress-header";

  const title = document.createElement("h2");
  title.textContent = `${service.name} — Application Progress`;

  const percentEl = document.createElement("span");
  percentEl.className = "progress-percent";
  percentEl.textContent = `${percentage}%`;

  header.appendChild(title);
  header.appendChild(percentEl);

  const track = document.createElement("div");
  track.className = "progress-track";
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = `${percentage}%`;
  track.appendChild(fill);

  const meta = document.createElement("div");
  meta.className = "progress-meta";

  const countSpan = document.createElement("span");
  countSpan.textContent = `${completedCount} of ${totalSteps} steps completed`;

  const actionsWrap = document.createElement("div");
  actionsWrap.className = "details-header-actions";

  const portalLink = document.createElement("a");
  portalLink.href = service.officialPortal;
  portalLink.target = "_blank";
  portalLink.rel = "noopener noreferrer";
  portalLink.className = "btn btn-primary btn-sm";
  portalLink.textContent = "Open Official Portal";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn btn-outline btn-sm";
  resetBtn.textContent = "Reset Progress";
  resetBtn.addEventListener("click", () => {
    resetCompletedSteps(service.id);
    renderApplicationGuide(service);
  });

  actionsWrap.appendChild(portalLink);
  actionsWrap.appendChild(resetBtn);

  meta.appendChild(countSpan);
  meta.appendChild(actionsWrap);

  progressCard.appendChild(header);
  progressCard.appendChild(track);
  progressCard.appendChild(meta);

  stepsList.innerHTML = "";

  service.steps.forEach((step) => {
    const isCompleted = completedSteps.includes(step.stepNumber);
    const card = document.createElement("div");
    card.className = `step-card${isCompleted ? " completed" : ""}`;

    const main = document.createElement("div");
    main.className = "step-main";

    const num = document.createElement("div");
    num.className = "step-number";
    num.textContent = isCompleted ? "✓" : String(step.stepNumber);

    const content = document.createElement("div");
    content.className = "step-content";

    const h3 = document.createElement("h3");
    h3.textContent = step.title;

    const p = document.createElement("p");
    p.textContent = step.description;

    const time = document.createElement("span");
    time.className = "step-time";
    time.textContent = `Estimated time: ${step.estimatedTime}`;

    content.appendChild(h3);
    content.appendChild(p);
    content.appendChild(time);

    main.appendChild(num);
    main.appendChild(content);

    const toggle = document.createElement("label");
    toggle.className = "step-toggle";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isCompleted;
    checkbox.addEventListener("change", () => {
      toggleCompletedStep(service.id, step.stepNumber, checkbox.checked);
      renderApplicationGuide(service);
    });

    const toggleText = document.createElement("span");
    toggleText.textContent = isCompleted ? "Completed" : "Mark Done";

    toggle.appendChild(checkbox);
    toggle.appendChild(toggleText);

    card.appendChild(main);
    card.appendChild(toggle);
    stepsList.appendChild(card);
  });
}
