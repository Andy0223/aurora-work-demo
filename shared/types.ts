export type Department = "business-development" | "grants" | "finance";

export type RiskLevel = "low" | "medium" | "high";

export type UserRole = "executive" | "business_development" | "grants" | "finance";

export type RelatedRecordType = "opportunity" | "grant" | "finance";

export interface AuroraUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: Department;
}

export interface Opportunity {
  id: string;
  partnerName: string;
  sector: string;
  stage: "Discovery" | "Qualified" | "Proposal" | "Agreement" | "Active";
  value: number;
  owner: string;
  aiFitScore: number;
  nextAction: string;
  updatedAt: string;
}

export interface PartnerProfile {
  id: string;
  opportunityId: string;
  partnerName: string;
  primaryContact: string;
  relationshipOwner: string;
  lastTouchpoint: string;
  collaborationHistory: string[];
  fundingMatches: string[];
  notes: string;
}

export interface GrantApplication {
  id: string;
  title: string;
  sponsor: string;
  deadline: string;
  requestedAmount: number;
  status: "Drafting" | "Compliance Review" | "Submitted" | "Awarded" | "Declined";
  readiness: number;
  complianceRisk: RiskLevel;
  owner: string;
  blockers: string[];
}

export type ChecklistStatus = "complete" | "needs-review" | "missing";

export interface GrantChecklistItem {
  id: string;
  grantId: string;
  category: "Eligibility" | "Budget" | "Compliance" | "Documents" | "Responsible AI";
  label: string;
  status: ChecklistStatus;
  evidence: string;
  aiNote: string;
}

export interface GrantCalendarItem {
  grantId: string;
  title: string;
  sponsor: string;
  deadline: string;
  daysRemaining: number;
  urgency: RiskLevel;
  nextMilestone: string;
}

export interface FinanceRecord {
  id: string;
  project: string;
  costCenter: string;
  allocated: number;
  committed: number;
  spent: number;
  forecastVariance: number;
  status: "On Track" | "Watch" | "Action Required";
}

export interface AutomationTask {
  id: string;
  title: string;
  department: Department;
  priority: RiskLevel;
  status: "queued" | "in-progress" | "completed";
  recommendation: string;
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  relatedType: RelatedRecordType;
  relatedId: string;
  title: string;
  requestedBy: string;
  approver: string;
  status: "pending" | "approved" | "changes-requested";
  risk: RiskLevel;
  dueDate: string;
  rationale: string;
}

export interface ProjectDocument {
  id: string;
  relatedType: RelatedRecordType;
  relatedId: string;
  name: string;
  documentType: "Proposal" | "Budget" | "Support Letter" | "Ethics" | "Contract" | "Report";
  status: "available" | "needs-update" | "missing";
  uploadedBy: string;
  updatedAt: string;
  aiSummary: string;
  gaps: string[];
}

export interface WeeklyReport {
  generatedAt: string;
  highlights: string[];
  risks: string[];
  nextActions: string[];
}

export interface Insight {
  id: string;
  module: "AURORA" | "AURORA-Biz" | "AURORA-Grants" | "AURORA-Finance";
  severity: RiskLevel;
  title: string;
  summary: string;
  impact: string;
}

export interface AuroraStore {
  users: AuroraUser[];
  opportunities: Opportunity[];
  partnerProfiles: PartnerProfile[];
  grantApplications: GrantApplication[];
  grantChecklistItems: GrantChecklistItem[];
  financeRecords: FinanceRecord[];
  approvalRequests: ApprovalRequest[];
  documents: ProjectDocument[];
  automationTasks: AutomationTask[];
}

export interface DashboardMetrics {
  activePartners: number;
  pipelineValue: number;
  grantsAtRisk: number;
  requestedGrantFunding: number;
  budgetAllocated: number;
  budgetSpent: number;
  automationBacklog: number;
  avgGrantReadiness: number;
  grantDeadlinesDueSoon: number;
  pendingApprovals: number;
  missingDocuments: number;
}

export interface DashboardResponse {
  metrics: DashboardMetrics;
  insights: Insight[];
  automationTasks: AutomationTask[];
  opportunities: Opportunity[];
  partnerProfiles: PartnerProfile[];
  grantApplications: GrantApplication[];
  grantChecklistItems: GrantChecklistItem[];
  grantCalendar: GrantCalendarItem[];
  financeRecords: FinanceRecord[];
  approvalRequests: ApprovalRequest[];
  documents: ProjectDocument[];
  weeklyReport: WeeklyReport;
}
