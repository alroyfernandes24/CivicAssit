export interface FeeItem {
  label: string;
  amount: string;
  verified: boolean;
  note?: string;
}

export interface DocumentRequirement {
  id: string;
  name: string;
  description: string;
  required: boolean;
  requiresImageUpload?: boolean;
}

export interface ApplicationStep {
  stepNumber: number;
  title: string;
  description: string;
  estimatedTime: string;
}

export interface GovernmentService {
  id: string;
  name: string;
  shortName: string;
  category: string;
  popular: boolean;
  authority: string;
  summary: string;
  description: string;
  eligibility: string[];
  documents: DocumentRequirement[];
  steps: ApplicationStep[];
  fees: FeeItem[];
  processingTime: string;
  processingTimeVerified: boolean;
  officialPortal: string;
  verificationNote: string;
}

export interface CategorySummary {
  name: string;
  count: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!configured || !configured.trim()) {
    return "/api";
  }
  const trimmed = configured.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

async function requestJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
    },
  });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(`Unexpected response from server (${response.status}).`);
  }

  if (!response.ok || !payload.success) {
    throw new Error(
      payload.message || `Request failed with status ${response.status}.`
    );
  }

  return payload.data;
}

export function fetchAllServices(): Promise<GovernmentService[]> {
  return requestJson<GovernmentService[]>("/services");
}

export function fetchServiceById(id: string): Promise<GovernmentService> {
  return requestJson<GovernmentService>(`/services/${encodeURIComponent(id)}`);
}

export function fetchCategories(): Promise<CategorySummary[]> {
  return requestJson<CategorySummary[]>("/categories");
}

export function searchServicesApi(query: string): Promise<GovernmentService[]> {
  return requestJson<GovernmentService[]>(
    `/services/search?query=${encodeURIComponent(query)}`
  );
}

export function fetchServicesByCategoryApi(
  category: string
): Promise<GovernmentService[]> {
  return requestJson<GovernmentService[]>(
    `/services/category/${encodeURIComponent(category)}`
  );
}
