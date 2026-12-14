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
