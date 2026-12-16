import { ComponentCategory } from './catalog';

export type ArchitectInputMode = 'idea' | 'upload';

export type ArchitectGoal =
  | 'venda-direta'
  | 'captura-leads'
  | 'autoridade-portfolio'
  | 'lancamento';

export interface ArchitectAdaptedCopy {
  heading: string;
  subtext: string;
  cta: string;
  badge?: string;
}

export interface ArchitectBlock {
  uid: string;
  sectionRole: string;
  templateKey: string;
  category: ComponentCategory;
  rationale: string;
  adaptedCopy: ArchitectAdaptedCopy;
}

export interface SiteDiagnostic {
  brandName: string;
  detectedHeadings: string[];
  detectedSectionsCount: number;
  addedOpportunitiesCount: number;
  summaryText: string;
  detectedSectionLabels: string[];
  addedOpportunities: string[];
}

export interface ArchitectProject {
  mode: ArchitectInputMode;
  goal: ArchitectGoal;
  brandName: string;
  nicheSummary: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCta: string;
  diagnostic: SiteDiagnostic | null;
  blocks: ArchitectBlock[];
}
