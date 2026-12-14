export interface UploadedPreview {
  fileName: string;
  fileSizeText: string;
  fileType: string;
  objectUrl: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
];

const previewStore = new Map<string, UploadedPreview>();
const errorStore = new Map<string, string>();

function buildKey(serviceId: string, docId: string): string {
  return `${serviceId}::${docId}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file: File): string | null {
  const hasImageMime = file.type.startsWith("image/");
  const isAllowedType =
    hasImageMime &&
    (ALLOWED_MIME_TYPES.includes(file.type) || file.type.length > 0);

  if (!isAllowedType) {
    return "Please select a valid image file (JPG, PNG, WEBP, GIF, or HEIC).";
  }

  if (file.size === 0) {
    return "Selected file is empty. Please choose a valid image.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image exceeds the 5 MB limit. Please pick a smaller image.";
  }

  return null;
}

export function getUploadedPreview(
  serviceId: string,
  docId: string
): UploadedPreview | undefined {
  return previewStore.get(buildKey(serviceId, docId));
}

export function getUploadError(
  serviceId: string,
  docId: string
): string | undefined {
  return errorStore.get(buildKey(serviceId, docId));
}

export function setDocumentImage(
  serviceId: string,
  docId: string,
  file: File
): boolean {
  const key = buildKey(serviceId, docId);
  const validationError = validateImageFile(file);

  if (validationError) {
    errorStore.set(key, validationError);
    return false;
  }

  const existing = previewStore.get(key);
  if (existing) {
    URL.revokeObjectURL(existing.objectUrl);
  }

  errorStore.delete(key);
  previewStore.set(key, {
    fileName: file.name,
    fileSizeText: formatBytes(file.size),
    fileType: file.type || "image/*",
    objectUrl: URL.createObjectURL(file),
  });
  return true;
}

export function removeDocumentImage(serviceId: string, docId: string): void {
  const key = buildKey(serviceId, docId);
  const existing = previewStore.get(key);
  if (existing) {
    URL.revokeObjectURL(existing.objectUrl);
    previewStore.delete(key);
  }
  errorStore.delete(key);
}

export function createUploadControl(
  serviceId: string,
  docId: string,
  onChange: () => void
): HTMLElement {
  const zone = document.createElement("div");
  zone.className = "upload-zone";

  const controls = document.createElement("div");
  controls.className = "upload-controls";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.className = "hidden";
  fileInput.setAttribute("aria-label", "Upload document image preview");

  const uploadBtn = document.createElement("button");
  uploadBtn.type = "button";
  uploadBtn.className = "btn btn-outline btn-sm";
  const existingPreview = getUploadedPreview(serviceId, docId);
  uploadBtn.textContent = existingPreview
    ? "Replace Document Photo"
    : "Upload Document Photo";

  uploadBtn.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) {
      return;
    }
    setDocumentImage(serviceId, docId, file);
    fileInput.value = "";
    onChange();
  });

  const hint = document.createElement("span");
  hint.className = "upload-hint";
  hint.textContent = "Device-only preview (JPG, PNG, WEBP, up to 5 MB).";

  controls.appendChild(fileInput);
  controls.appendChild(uploadBtn);
  controls.appendChild(hint);
  zone.appendChild(controls);

  const errorMessage = getUploadError(serviceId, docId);
  if (errorMessage) {
    const errorEl = document.createElement("div");
    errorEl.className = "upload-error";
    errorEl.textContent = errorMessage;
    zone.appendChild(errorEl);
  }

  if (existingPreview) {
    const previewCard = document.createElement("div");
    previewCard.className = "upload-preview-card";

    const left = document.createElement("div");
    left.className = "upload-preview-left";

    const img = document.createElement("img");
    img.src = existingPreview.objectUrl;
    img.alt = existingPreview.fileName;
    img.className = "upload-preview-img";

    const meta = document.createElement("div");
    meta.className = "upload-file-meta";

    const nameEl = document.createElement("strong");
    nameEl.textContent = existingPreview.fileName;

    const sizeEl = document.createElement("span");
    sizeEl.textContent = `${existingPreview.fileSizeText} • Local preview only`;

    meta.appendChild(nameEl);
    meta.appendChild(sizeEl);
    left.appendChild(img);
    left.appendChild(meta);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-danger-outline btn-sm";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      removeDocumentImage(serviceId, docId);
      onChange();
    });

    previewCard.appendChild(left);
    previewCard.appendChild(removeBtn);
    zone.appendChild(previewCard);
  }

  return zone;
}
