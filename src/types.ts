export type TestStatus = 'passed' | 'failed' | 'blocked' | 'ongoing' | 'skipped';

export type AnomalySeverity = 'blocker' | 'critical' | 'major' | 'minor';

export type AnomalyStatus = 'open' | 'in_progress' | 'fixed' | 'deferred' | 'rejected';

export type RetroCategory = 'went_well' | 'to_improve' | 'action_item' | 'risk';

export type VerdictStatus = 'GO' | 'GO_WITH_RISKS' | 'NO_GO' | 'UNDER_EVALUATION';

export interface TestCaseRow {
  id: string;
  module: string;
  testCaseName: string;
  status: TestStatus;
  anomalyCount: number;
  priority: 'high' | 'medium' | 'low';
  assignee: string;
  notes?: string;
}

export interface AnomalyItem {
  id: string;
  key: string;
  title: string;
  severity: AnomalySeverity;
  status: AnomalyStatus;
  component: string;
  reportedBy: string;
  assignedTo: string;
  notes?: string;
}

export interface RetroItem {
  id: string;
  category: RetroCategory;
  text: string;
  owner?: string;
  impact: 'high' | 'medium' | 'low';
}

export interface SprintMetadata {
  sprintName: string;
  targetRelease: string;
  campaignDate: string;
  testManager: string;
  devLead: string;
  productOwner: string;
  verdict: VerdictStatus;
  targetPassRate: number; // e.g. 95%
  summaryNotes: string;
}

export interface SprintTestReport {
  metadata: SprintMetadata;
  testCases: TestCaseRow[];
  anomalies: AnomalyItem[];
  retroItems: RetroItem[];
}

export type ActiveTab = 'presentation' | 'dashboard' | 'editor' | 'export';
export type AudienceView = 'all' | 'management' | 'dev' | 'test';
