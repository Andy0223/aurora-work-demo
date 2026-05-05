"use client";

import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  FolderOpen,
  Landmark,
  LogIn,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trash2,
  type LucideIcon
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type {
  ApprovalRequest,
  AuroraUser,
  ChecklistStatus,
  DashboardResponse,
  Department,
  FinanceRecord,
  GrantApplication,
  Opportunity,
  ProjectDocument,
  RiskLevel
} from "../shared/types";

type Tab = "command" | "biz" | "grants" | "documents" | "approvals" | "finance" | "automation" | "report";

type OpportunityDraft = Omit<Opportunity, "id" | "updatedAt">;
type GrantDraft = Omit<GrantApplication, "id" | "blockers"> & { blockers: string };
type FinanceDraft = Omit<FinanceRecord, "id">;
type StatusTone = "good" | "watch" | "danger" | "neutral";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const tabs: Array<{ id: Tab; label: string; icon: LucideIcon }> = [
  { id: "command", label: "Command Center", icon: BarChart3 },
  { id: "biz", label: "AURORA-Biz", icon: BriefcaseBusiness },
  { id: "grants", label: "AURORA-Grants", icon: FileText },
  { id: "documents", label: "Documents", icon: FolderOpen },
  { id: "approvals", label: "Approvals", icon: Stamp },
  { id: "finance", label: "Finance", icon: Landmark },
  { id: "automation", label: "Automation", icon: Bot },
  { id: "report", label: "Weekly Report", icon: ClipboardList }
];

interface OverviewChip {
  label: string;
  value: string;
  tone: StatusTone;
}

interface TabOverview {
  eyebrow: string;
  title: string;
  summary: string;
  tone: StatusTone;
  icon: LucideIcon;
  chips: OverviewChip[];
}

const opportunityInitial: OpportunityDraft = {
  partnerName: "Windsor Mobility Consortium",
  sector: "Applied mobility",
  stage: "Discovery",
  value: 150000,
  owner: "Avery Chen",
  aiFitScore: 79,
  nextAction: "Schedule discovery call and map research capacity."
};

const grantInitial: GrantDraft = {
  title: "Applied AI Talent Pipeline",
  sponsor: "Mitacs",
  deadline: "2026-08-14",
  requestedAmount: 125000,
  status: "Drafting",
  readiness: 42,
  complianceRisk: "medium",
  owner: "Maya Singh",
  blockers: "Partner scope, student hiring plan"
};

const financeInitial: FinanceDraft = {
  project: "Applied AI Talent Pipeline",
  costCenter: "R&I-2604",
  allocated: 125000,
  committed: 38000,
  spent: 24000,
  forecastVariance: 7500,
  status: "On Track"
};

export function AuroraConsole() {
  const [activeTab, setActiveTab] = useState<Tab>("command");
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("Loading AURORA data flow...");
  const [session, setSession] = useState<AuroraUser | null>(null);
  const [opportunityDraft, setOpportunityDraft] = useState<OpportunityDraft>(opportunityInitial);
  const [grantDraft, setGrantDraft] = useState<GrantDraft>(grantInitial);
  const [financeDraft, setFinanceDraft] = useState<FinanceDraft>(financeInitial);

  useEffect(() => {
    void refreshDashboard();
  }, []);

  const metrics = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return [
      {
        label: "Active partners",
        value: dashboard.metrics.activePartners.toString(),
        detail: `${formatCurrency(dashboard.metrics.pipelineValue)} pipeline`,
        icon: BriefcaseBusiness,
        tone: "good" as StatusTone
      },
      {
        label: "Grant risk",
        value: dashboard.metrics.grantsAtRisk.toString(),
        detail: `${dashboard.metrics.avgGrantReadiness}% avg readiness`,
        icon: AlertTriangle,
        tone: dashboard.metrics.grantsAtRisk > 0 ? ("danger" as StatusTone) : ("good" as StatusTone)
      },
      {
        label: "Funding requested",
        value: formatCurrency(dashboard.metrics.requestedGrantFunding),
        detail: "Across live applications",
        icon: FileText,
        tone: "neutral" as StatusTone
      },
      {
        label: "Budget spent",
        value: formatCurrency(dashboard.metrics.budgetSpent),
        detail: `${budgetSpendPercent(dashboard)}% of allocation`,
        icon: Landmark,
        tone: "watch" as StatusTone
      },
      {
        label: "Automation backlog",
        value: dashboard.metrics.automationBacklog.toString(),
        detail: "Open workflow tasks",
        icon: Bot,
        tone: dashboard.metrics.automationBacklog > 0 ? ("watch" as StatusTone) : ("good" as StatusTone)
      },
      {
        label: "Deadlines due",
        value: dashboard.metrics.grantDeadlinesDueSoon.toString(),
        detail: "Grant deadlines within 30 days",
        icon: CalendarDays,
        tone: dashboard.metrics.grantDeadlinesDueSoon > 0 ? ("danger" as StatusTone) : ("good" as StatusTone)
      },
      {
        label: "Approvals",
        value: dashboard.metrics.pendingApprovals.toString(),
        detail: "Pending sign-offs",
        icon: Stamp,
        tone: dashboard.metrics.pendingApprovals > 0 ? ("watch" as StatusTone) : ("good" as StatusTone)
      },
      {
        label: "Document gaps",
        value: dashboard.metrics.missingDocuments.toString(),
        detail: "Missing or incomplete files",
        icon: FolderOpen,
        tone: dashboard.metrics.missingDocuments > 0 ? ("danger" as StatusTone) : ("good" as StatusTone)
      }
    ];
  }, [dashboard]);

  const overview = dashboard ? buildTabOverview(activeTab, dashboard) : null;
  const OverviewIcon = overview?.icon;

  async function refreshDashboard() {
    setIsLoading(true);
    try {
      const nextDashboard = await api<DashboardResponse>("/api/dashboard");
      setDashboard(nextDashboard);
      setMessage("AURORA data synchronized.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load AURORA data.");
    } finally {
      setIsLoading(false);
    }
  }

  async function signIn() {
    try {
      const result = await api<{ user: AuroraUser }>("/api/auth/sso", {
        method: "POST",
        body: JSON.stringify({
          email: "avery.chen@lambtoncollege.ca",
          name: "Avery Chen"
        })
      });
      setSession(result.user);
      setMessage("Mock Microsoft Entra SSO session established.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "SSO failed.");
    }
  }

  async function createOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await mutate("/api/opportunities", "POST", opportunityDraft, "Partner opportunity added.");
    setOpportunityDraft(opportunityInitial);
  }

  async function createGrant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await mutate(
      "/api/grants",
      "POST",
      {
        ...grantDraft,
        blockers: splitBlockers(grantDraft.blockers)
      },
      "Grant application added."
    );
    setGrantDraft(grantInitial);
  }

  async function createFinanceRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await mutate("/api/finance", "POST", financeDraft, "Finance record added.");
    setFinanceDraft(financeInitial);
  }

  async function mutate(path: string, method: string, body: unknown, successMessage: string) {
    try {
      await api(path, { method, body: JSON.stringify(body) });
      setMessage(successMessage);
      await refreshDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Update failed.");
    }
  }

  async function removeRecord(path: string, successMessage: string) {
    try {
      await api(path, { method: "DELETE" });
      setMessage(successMessage);
      await refreshDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed.");
    }
  }

  async function updateTaskStatus(taskId: string, status: "queued" | "in-progress" | "completed") {
    await mutate(`/api/automation/${taskId}`, "PUT", { status }, "Automation task updated.");
  }

  async function generateRecommendation() {
    await mutate("/api/automation/recommend", "POST", {}, "New cross-module recommendation generated.");
  }

  async function runChecklist(grantId: string) {
    await mutate(`/api/grants/${grantId}/checklist/run`, "POST", {}, "AI grant checklist refreshed.");
  }

  async function updateChecklistStatus(itemId: string, status: ChecklistStatus) {
    await mutate(`/api/grant-checklist/${itemId}`, "PUT", { status }, "Grant checklist item updated.");
  }

  async function updateApprovalStatus(approvalId: string, status: ApprovalRequest["status"]) {
    await mutate(`/api/approvals/${approvalId}`, "PUT", { status }, "Approval request updated.");
  }

  async function updateDocumentStatus(documentId: string, status: ProjectDocument["status"]) {
    await mutate(`/api/documents/${documentId}`, "PUT", { status }, "Document status updated.");
  }

  function downloadWeeklyReport() {
    if (!dashboard) {
      return;
    }

    const report = weeklyReportText(dashboard);
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurora-weekly-report.txt";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Weekly leadership report exported.");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="title-block">
          <p className="eyebrow">Lambton College R&I work demo</p>
          <h1>AURORA Operations Console</h1>
        </div>
        <div className="topbar-actions">
          <span className="sync-status" aria-live="polite">
            <Activity aria-hidden="true" size={15} />
            {message}
          </span>
          <button className="secondary-button" type="button" onClick={() => void refreshDashboard()}>
            <RefreshCw aria-hidden="true" size={18} />
            Sync
          </button>
          <button className="primary-button" type="button" onClick={() => void signIn()}>
            <LogIn aria-hidden="true" size={18} />
            {session ? session.name : "LC SSO"}
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar" aria-label="AURORA modules">
          <div className="brand-lockup">
            <ShieldCheck aria-hidden="true" size={24} />
            <span>AURORA</span>
          </div>
          <nav className="module-nav">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const badge = dashboard ? tabBadge(tab.id, dashboard) : null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? "active" : ""}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span className="nav-label">
                    <Icon aria-hidden="true" size={18} />
                    <span>{tab.label}</span>
                  </span>
                  {badge && <span className={`nav-badge tone-${badge.tone}`}>{badge.label}</span>}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="content">
          {isLoading || !dashboard ? (
            <section className="panel loading-panel" aria-label="Loading state">
              <Bot aria-hidden="true" size={28} />
              <p>Loading the AURORA operational model...</p>
            </section>
          ) : (
            <>
              {overview && (
                <section className="workspace-summary" aria-label={`${overview.title} status`}>
                  <div className="summary-main">
                    <span className={`summary-icon tone-${overview.tone}`}>
                      {OverviewIcon && <OverviewIcon aria-hidden="true" size={22} />}
                    </span>
                    <div>
                      <p className="eyebrow">{overview.eyebrow}</p>
                      <h2>{overview.title}</h2>
                      <p>{overview.summary}</p>
                    </div>
                  </div>
                  <div className="summary-chips">
                    {overview.chips.map((chip) => (
                      <span className={`summary-chip tone-${chip.tone}`} key={`${chip.label}-${chip.value}`}>
                        <strong>{chip.value}</strong>
                        {chip.label}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              <section className="metrics-grid" aria-label="Executive metrics">
                {metrics.map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <article className={`metric-card tone-${metric.tone}`} key={metric.label}>
                      <span className="metric-icon">
                        <Icon aria-hidden="true" size={19} />
                      </span>
                      <div>
                        <span>{metric.label}</span>
                        <strong>{metric.value}</strong>
                        <small>{metric.detail}</small>
                      </div>
                    </article>
                  );
                })}
              </section>

              {activeTab === "command" && <CommandCenter dashboard={dashboard} />}
              {activeTab === "biz" && (
                <BizModule
                  draft={opportunityDraft}
                  setDraft={setOpportunityDraft}
                  opportunities={dashboard.opportunities}
                  partnerProfiles={dashboard.partnerProfiles}
                  onSubmit={createOpportunity}
                  onStageChange={(id, stage) =>
                    mutate(`/api/opportunities/${id}`, "PUT", { stage }, "Opportunity stage updated.")
                  }
                  onDelete={(id) => removeRecord(`/api/opportunities/${id}`, "Opportunity deleted.")}
                />
              )}
              {activeTab === "grants" && (
                <GrantsModule
                  draft={grantDraft}
                  setDraft={setGrantDraft}
                  grants={dashboard.grantApplications}
                  checklistItems={dashboard.grantChecklistItems}
                  grantCalendar={dashboard.grantCalendar}
                  onSubmit={createGrant}
                  onStatusChange={(id, status) => mutate(`/api/grants/${id}`, "PUT", { status }, "Grant status updated.")}
                  onRunChecklist={runChecklist}
                  onChecklistStatus={updateChecklistStatus}
                  onDelete={(id) => removeRecord(`/api/grants/${id}`, "Grant deleted.")}
                />
              )}
              {activeTab === "documents" && (
                <DocumentsModule documents={dashboard.documents} onDocumentStatus={updateDocumentStatus} />
              )}
              {activeTab === "approvals" && (
                <ApprovalsModule approvals={dashboard.approvalRequests} onApprovalStatus={updateApprovalStatus} />
              )}
              {activeTab === "finance" && (
                <FinanceModule
                  draft={financeDraft}
                  setDraft={setFinanceDraft}
                  records={dashboard.financeRecords}
                  onSubmit={createFinanceRecord}
                  onStatusChange={(id, status) =>
                    mutate(`/api/finance/${id}`, "PUT", { status }, "Finance status updated.")
                  }
                  onDelete={(id) => removeRecord(`/api/finance/${id}`, "Finance record deleted.")}
                />
              )}
              {activeTab === "automation" && (
                <AutomationModule
                  tasks={dashboard.automationTasks}
                  onTaskStatus={updateTaskStatus}
                  onGenerate={generateRecommendation}
                />
              )}
              {activeTab === "report" && <ReportModule dashboard={dashboard} onDownload={downloadWeeklyReport} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function CommandCenter({ dashboard }: { dashboard: DashboardResponse }) {
  return (
    <section className="stack">
      <div className="two-column">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">AI decision support</p>
              <h2>Recommended actions</h2>
            </div>
            <Bot aria-hidden="true" size={22} />
          </div>
          <div className="insight-list">
            {dashboard.insights.map((insight) => (
              <article className={`insight ${severityClass(insight.severity)}`} key={insight.id}>
                <div>
                  <span>{insight.module}</span>
                  <strong>{insight.title}</strong>
                </div>
                <p>{insight.summary}</p>
                <small>{insight.impact}</small>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Workflow automation</p>
              <h2>Operational queue</h2>
            </div>
            <ClipboardCheck aria-hidden="true" size={22} />
          </div>
          <div className="queue-list">
            {dashboard.automationTasks.slice(0, 4).map((task) => (
              <article className="queue-item" key={task.id}>
                <span className={`priority-pill ${severityClass(task.priority)}`}>{task.priority}</span>
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.recommendation}</p>
                  <small>
                    {departmentLabel(task.department)} · {task.status}
                  </small>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="two-column">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Grant calendar</p>
              <h2>Upcoming deadlines</h2>
            </div>
            <CalendarDays aria-hidden="true" size={22} />
          </div>
          <div className="calendar-grid">
            {dashboard.grantCalendar.slice(0, 4).map((item) => (
              <article className={`calendar-card ${severityClass(item.urgency)}`} key={item.grantId}>
                <div>
                  <span className={`priority-pill ${severityClass(item.urgency)}`}>{item.daysRemaining} days</span>
                  <strong>{item.title}</strong>
                </div>
                <p>{item.nextMilestone}</p>
                <small>
                  {item.sponsor} · {formatDate(item.deadline)}
                </small>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Leadership summary</p>
              <h2>This week</h2>
            </div>
            <ClipboardList aria-hidden="true" size={22} />
          </div>
          <div className="report-list">
            {dashboard.weeklyReport.highlights.slice(0, 2).map((item) => (
              <p key={item}>{item}</p>
            ))}
            {dashboard.weeklyReport.risks.slice(0, 2).map((item) => (
              <p className="risk-copy" key={item}>
                {item}
              </p>
            ))}
            <small>Generated {new Date(dashboard.weeklyReport.generatedAt).toLocaleString("en-CA")}</small>
          </div>
        </div>
      </div>
    </section>
  );
}

function BizModule({
  draft,
  setDraft,
  opportunities,
  partnerProfiles,
  onSubmit,
  onStageChange,
  onDelete
}: {
  draft: OpportunityDraft;
  setDraft: (draft: OpportunityDraft) => void;
  opportunities: Opportunity[];
  partnerProfiles: DashboardResponse["partnerProfiles"];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onStageChange: (id: string, stage: Opportunity["stage"]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="module-grid">
      <form className="panel form-panel" onSubmit={onSubmit}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">AURORA-Biz</p>
            <h2>Partner intake</h2>
          </div>
          <Plus aria-hidden="true" size={22} />
        </div>
        <TextField
          label="Partner"
          value={draft.partnerName}
          onChange={(value) => setDraft({ ...draft, partnerName: value })}
        />
        <TextField label="Sector" value={draft.sector} onChange={(value) => setDraft({ ...draft, sector: value })} />
        <SelectField
          label="Stage"
          value={draft.stage}
          options={["Discovery", "Qualified", "Proposal", "Agreement", "Active"]}
          onChange={(value) => setDraft({ ...draft, stage: value as Opportunity["stage"] })}
        />
        <NumberField label="Value" value={draft.value} onChange={(value) => setDraft({ ...draft, value })} />
        <NumberField
          label="AI fit score"
          value={draft.aiFitScore}
          onChange={(value) => setDraft({ ...draft, aiFitScore: value })}
        />
        <TextField label="Owner" value={draft.owner} onChange={(value) => setDraft({ ...draft, owner: value })} />
        <TextArea
          label="Next best action"
          value={draft.nextAction}
          onChange={(value) => setDraft({ ...draft, nextAction: value })}
        />
        <button className="primary-button full-width" type="submit">
          <Plus aria-hidden="true" size={18} />
          Add opportunity
        </button>
      </form>

      <div className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Pipeline</p>
            <h2>Business development records</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <caption>Partner opportunities managed by AURORA-Biz</caption>
            <thead>
              <tr>
                <th>Partner</th>
                <th>Stage</th>
                <th>Fit</th>
                <th>Value</th>
                <th>Next action</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {opportunities.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.partnerName}</strong>
                    <small>{item.sector}</small>
                  </td>
                  <td>
                    <select
                      aria-label={`Stage for ${item.partnerName}`}
                      value={item.stage}
                      onChange={(event) => onStageChange(item.id, event.target.value as Opportunity["stage"])}
                    >
                      {["Discovery", "Qualified", "Proposal", "Agreement", "Active"].map((stage) => (
                        <option key={stage}>{stage}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <ScoreBar value={item.aiFitScore} />
                  </td>
                  <td>{formatCurrency(item.value)}</td>
                  <td>{item.nextAction}</td>
                  <td>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Delete ${item.partnerName}`}
                      title={`Delete ${item.partnerName}`}
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel span-all">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Partner intelligence</p>
            <h2>Relationship profiles</h2>
          </div>
          <BriefcaseBusiness aria-hidden="true" size={22} />
        </div>
        <div className="profile-grid">
          {partnerProfiles.map((profile) => (
            <article className="profile-card" key={profile.id}>
              <div>
                <strong>{profile.partnerName}</strong>
                <small>{profile.primaryContact}</small>
              </div>
              <p>{profile.notes}</p>
              <dl>
                <div>
                  <dt>Owner</dt>
                  <dd>{profile.relationshipOwner}</dd>
                </div>
                <div>
                  <dt>Last touchpoint</dt>
                  <dd>{formatDate(profile.lastTouchpoint)}</dd>
                </div>
              </dl>
              <div className="tag-row">
                {profile.fundingMatches.map((match) => (
                  <span key={match}>{match}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function GrantsModule({
  draft,
  setDraft,
  grants,
  checklistItems,
  grantCalendar,
  onSubmit,
  onStatusChange,
  onRunChecklist,
  onChecklistStatus,
  onDelete
}: {
  draft: GrantDraft;
  setDraft: (draft: GrantDraft) => void;
  grants: GrantApplication[];
  checklistItems: DashboardResponse["grantChecklistItems"];
  grantCalendar: DashboardResponse["grantCalendar"];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onStatusChange: (id: string, status: GrantApplication["status"]) => void;
  onRunChecklist: (id: string) => void;
  onChecklistStatus: (id: string, status: ChecklistStatus) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="module-grid">
      <form className="panel form-panel" onSubmit={onSubmit}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">AURORA-Grants</p>
            <h2>Application intake</h2>
          </div>
          <Plus aria-hidden="true" size={22} />
        </div>
        <TextField label="Title" value={draft.title} onChange={(value) => setDraft({ ...draft, title: value })} />
        <TextField label="Sponsor" value={draft.sponsor} onChange={(value) => setDraft({ ...draft, sponsor: value })} />
        <TextField
          label="Deadline"
          type="date"
          value={draft.deadline}
          onChange={(value) => setDraft({ ...draft, deadline: value })}
        />
        <NumberField
          label="Requested amount"
          value={draft.requestedAmount}
          onChange={(value) => setDraft({ ...draft, requestedAmount: value })}
        />
        <SelectField
          label="Status"
          value={draft.status}
          options={["Drafting", "Compliance Review", "Submitted", "Awarded", "Declined"]}
          onChange={(value) => setDraft({ ...draft, status: value as GrantApplication["status"] })}
        />
        <NumberField
          label="Readiness"
          value={draft.readiness}
          onChange={(value) => setDraft({ ...draft, readiness: value })}
        />
        <SelectField
          label="Compliance risk"
          value={draft.complianceRisk}
          options={["low", "medium", "high"]}
          onChange={(value) => setDraft({ ...draft, complianceRisk: value as RiskLevel })}
        />
        <TextField label="Owner" value={draft.owner} onChange={(value) => setDraft({ ...draft, owner: value })} />
        <TextArea
          label="Blockers"
          value={draft.blockers}
          onChange={(value) => setDraft({ ...draft, blockers: value })}
        />
        <button className="primary-button full-width" type="submit">
          <Plus aria-hidden="true" size={18} />
          Add application
        </button>
      </form>

      <div className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Grant office</p>
            <h2>Submission readiness</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <caption>Grant applications managed by AURORA-Grants</caption>
            <thead>
              <tr>
                <th>Application</th>
                <th>Status</th>
                <th>Readiness</th>
                <th>Risk</th>
                <th>Deadline</th>
                <th>Blockers</th>
                <th>Checklist</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {grants.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.title}</strong>
                    <small>{item.sponsor}</small>
                  </td>
                  <td>
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={(event) => onStatusChange(item.id, event.target.value as GrantApplication["status"])}
                    >
                      {["Drafting", "Compliance Review", "Submitted", "Awarded", "Declined"].map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <ScoreBar value={item.readiness} />
                  </td>
                  <td>
                    <span className={`priority-pill ${severityClass(item.complianceRisk)}`}>{item.complianceRisk}</span>
                  </td>
                  <td>{formatDate(item.deadline)}</td>
                  <td>{item.blockers.length > 0 ? item.blockers.join(", ") : "None"}</td>
                  <td>
                    <button className="secondary-button compact-button" type="button" onClick={() => onRunChecklist(item.id)}>
                      <Bot aria-hidden="true" size={16} />
                      Run
                    </button>
                  </td>
                  <td>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      title={`Delete ${item.title}`}
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel span-all">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Deadline planning</p>
            <h2>Grant calendar</h2>
          </div>
          <CalendarDays aria-hidden="true" size={22} />
        </div>
        <div className="calendar-grid">
          {grantCalendar.map((item) => (
            <article className={`calendar-card ${severityClass(item.urgency)}`} key={item.grantId}>
              <div>
                <span className={`priority-pill ${severityClass(item.urgency)}`}>{item.daysRemaining} days</span>
                <strong>{item.title}</strong>
              </div>
              <p>{item.nextMilestone}</p>
              <small>
                {item.sponsor} · {formatDate(item.deadline)}
              </small>
            </article>
          ))}
        </div>
      </div>

      <div className="panel span-all">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">AI grant review</p>
            <h2>Compliance checklist</h2>
          </div>
          <ClipboardList aria-hidden="true" size={22} />
        </div>
        <div className="checklist-grid">
          {checklistItems.map((item) => (
            <article className={`checklist-item ${statusClass(item.status)}`} key={item.id}>
              <div className="task-card-header">
                <span>{item.category}</span>
                <select
                  aria-label={`Checklist status for ${item.label}`}
                  value={item.status}
                  onChange={(event) => onChecklistStatus(item.id, event.target.value as ChecklistStatus)}
                >
                  {(["complete", "needs-review", "missing"] as const).map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <h3>{item.label}</h3>
              <p>{item.aiNote}</p>
              <small>{item.evidence}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinanceModule({
  draft,
  setDraft,
  records,
  onSubmit,
  onStatusChange,
  onDelete
}: {
  draft: FinanceDraft;
  setDraft: (draft: FinanceDraft) => void;
  records: FinanceRecord[];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onStatusChange: (id: string, status: FinanceRecord["status"]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="module-grid">
      <form className="panel form-panel" onSubmit={onSubmit}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Finance automation</p>
            <h2>Budget record</h2>
          </div>
          <Plus aria-hidden="true" size={22} />
        </div>
        <TextField label="Project" value={draft.project} onChange={(value) => setDraft({ ...draft, project: value })} />
        <TextField
          label="Cost center"
          value={draft.costCenter}
          onChange={(value) => setDraft({ ...draft, costCenter: value })}
        />
        <NumberField label="Allocated" value={draft.allocated} onChange={(value) => setDraft({ ...draft, allocated: value })} />
        <NumberField
          label="Committed"
          value={draft.committed}
          onChange={(value) => setDraft({ ...draft, committed: value })}
        />
        <NumberField label="Spent" value={draft.spent} onChange={(value) => setDraft({ ...draft, spent: value })} />
        <NumberField
          label="Forecast variance"
          value={draft.forecastVariance}
          onChange={(value) => setDraft({ ...draft, forecastVariance: value })}
        />
        <SelectField
          label="Status"
          value={draft.status}
          options={["On Track", "Watch", "Action Required"]}
          onChange={(value) => setDraft({ ...draft, status: value as FinanceRecord["status"] })}
        />
        <button className="primary-button full-width" type="submit">
          <Plus aria-hidden="true" size={18} />
          Add budget line
        </button>
      </form>

      <div className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Forecasting</p>
            <h2>Budget control</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <caption>Finance records monitored by AURORA</caption>
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Allocated</th>
                <th>Committed</th>
                <th>Spent</th>
                <th>Variance</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {records.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.project}</strong>
                    <small>{item.costCenter}</small>
                  </td>
                  <td>
                    <select
                      aria-label={`Status for ${item.project}`}
                      value={item.status}
                      onChange={(event) => onStatusChange(item.id, event.target.value as FinanceRecord["status"])}
                    >
                      {["On Track", "Watch", "Action Required"].map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td>{formatCurrency(item.allocated)}</td>
                  <td>{formatCurrency(item.committed)}</td>
                  <td>{formatCurrency(item.spent)}</td>
                  <td>{formatCurrency(item.forecastVariance)}</td>
                  <td>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Delete ${item.project}`}
                      title={`Delete ${item.project}`}
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function AutomationModule({
  tasks,
  onTaskStatus,
  onGenerate
}: {
  tasks: DashboardResponse["automationTasks"];
  onTaskStatus: (taskId: string, status: "queued" | "in-progress" | "completed") => void;
  onGenerate: () => void;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">AURORA core</p>
          <h2>AI-assisted workflow queue</h2>
        </div>
        <button className="primary-button" type="button" onClick={onGenerate}>
          <Bot aria-hidden="true" size={18} />
          Generate task
        </button>
      </div>
      <div className="task-grid">
        {tasks.map((task) => (
          <article className="task-card" key={task.id}>
            <div className="task-card-header">
              <span className={`priority-pill ${severityClass(task.priority)}`}>{task.priority}</span>
              <span>{departmentLabel(task.department)}</span>
            </div>
            <h3>{task.title}</h3>
            <p>{task.recommendation}</p>
            <small>{new Date(task.createdAt).toLocaleString("en-CA")}</small>
            <div className="segmented-control" aria-label={`Status for ${task.title}`}>
              {(["queued", "in-progress", "completed"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={task.status === status ? "active" : ""}
                  onClick={() => onTaskStatus(task.id, status)}
                >
                  {status === "completed" && <CheckCircle2 aria-hidden="true" size={14} />}
                  {status}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function DocumentsModule({
  documents,
  onDocumentStatus
}: {
  documents: ProjectDocument[];
  onDocumentStatus: (id: string, status: ProjectDocument["status"]) => void;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Document center</p>
          <h2>Submission files and gaps</h2>
        </div>
        <FolderOpen aria-hidden="true" size={22} />
      </div>
      <div className="document-grid">
        {documents.map((documentItem) => (
          <article className={`document-card ${documentStatusClass(documentItem.status)}`} key={documentItem.id}>
            <div className="task-card-header">
              <span>{documentItem.documentType}</span>
              <select
                aria-label={`Status for ${documentItem.name}`}
                value={documentItem.status}
                onChange={(event) => onDocumentStatus(documentItem.id, event.target.value as ProjectDocument["status"])}
              >
                {(["available", "needs-update", "missing"] as const).map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
            <h3>{documentItem.name}</h3>
            <p>{documentItem.aiSummary}</p>
            <small>
              {documentItem.relatedType} · updated {new Date(documentItem.updatedAt).toLocaleString("en-CA")}
            </small>
            {documentItem.gaps.length > 0 && (
              <div className="tag-row">
                {documentItem.gaps.map((gap) => (
                  <span key={gap}>{gap}</span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function ApprovalsModule({
  approvals,
  onApprovalStatus
}: {
  approvals: ApprovalRequest[];
  onApprovalStatus: (id: string, status: ApprovalRequest["status"]) => void;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Approval workflow</p>
          <h2>Human sign-off queue</h2>
        </div>
        <Stamp aria-hidden="true" size={22} />
      </div>
      <div className="approval-grid">
        {approvals.map((approval) => (
          <article className={`approval-card ${severityClass(approval.risk)}`} key={approval.id}>
            <div className="task-card-header">
              <span className={`priority-pill ${severityClass(approval.risk)}`}>{approval.risk}</span>
              <span>{approval.relatedType}</span>
            </div>
            <h3>{approval.title}</h3>
            <p>{approval.rationale}</p>
            <dl>
              <div>
                <dt>Requested by</dt>
                <dd>{approval.requestedBy}</dd>
              </div>
              <div>
                <dt>Approver</dt>
                <dd>{approval.approver}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd>{formatDate(approval.dueDate)}</dd>
              </div>
            </dl>
            <div className="segmented-control" aria-label={`Approval status for ${approval.title}`}>
              {(["pending", "approved", "changes-requested"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={approval.status === status ? "active" : ""}
                  onClick={() => onApprovalStatus(approval.id, status)}
                >
                  {status === "approved" && <CheckCircle2 aria-hidden="true" size={14} />}
                  {status}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ReportModule({ dashboard, onDownload }: { dashboard: DashboardResponse; onDownload: () => void }) {
  const report = dashboard.weeklyReport;

  return (
    <section className="report-layout">
      <div className="panel report-card">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Executive reporting</p>
            <h2>Weekly R&I leadership summary</h2>
          </div>
          <button className="primary-button" type="button" onClick={onDownload}>
            <Download aria-hidden="true" size={18} />
            Export
          </button>
        </div>
        <div className="report-columns">
          <ReportSection title="Highlights" items={report.highlights} />
          <ReportSection title="Risks" items={report.risks.length > 0 ? report.risks : ["No urgent risks detected."]} />
          <ReportSection title="Next actions" items={report.nextActions} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Demo script</p>
            <h2>Three-minute flow</h2>
          </div>
          <ClipboardList aria-hidden="true" size={22} />
        </div>
        <ol className="script-list">
          <li>Open with the command center and explain how AURORA connects R&I data across modules.</li>
          <li>Show AURORA-Biz partner profiles and the next best action for a high-fit partner.</li>
          <li>Run the grant checklist and explain how document gaps become human review tasks.</li>
          <li>Open approvals and documents to show human-in-the-loop governance.</li>
          <li>Export the weekly report as the final leadership handoff artifact.</li>
        </ol>
      </div>
    </section>
  );
}

function ReportSection({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="report-section">
      <h3>{title}</h3>
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </article>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date";
}) {
  return (
    <label>
      <span>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <input type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} required />
    </label>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function ScoreBar({ value }: { value: number }) {
  return (
    <div className="score-bar" aria-label={`Score ${value} of 100`}>
      <span style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} />
      <strong>{value}</strong>
    </div>
  );
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error ?? "AURORA API request failed.");
  }

  return payload as T;
}

function splitBlockers(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildTabOverview(tab: Tab, dashboard: DashboardResponse): TabOverview {
  const atRiskInsight = dashboard.insights.find((insight) => insight.severity === "high");
  const nextDeadline = dashboard.grantCalendar[0];

  const sharedChips: OverviewChip[] = [
    { label: "Partners", value: dashboard.metrics.activePartners.toString(), tone: "good" },
    { label: "Pending approvals", value: dashboard.metrics.pendingApprovals.toString(), tone: "watch" },
    { label: "Document gaps", value: dashboard.metrics.missingDocuments.toString(), tone: "danger" }
  ];

  const overviewMap: Record<Tab, TabOverview> = {
    command: {
      eyebrow: "Operational command",
      title: "R&I leadership view",
      summary: atRiskInsight
        ? atRiskInsight.title
        : "Pipeline, grants, finance, documents, and approvals are synchronized.",
      tone: atRiskInsight ? "danger" : "good",
      icon: Sparkles,
      chips: sharedChips
    },
    biz: {
      eyebrow: "AURORA-Biz",
      title: "Partner pipeline",
      summary: `${formatCurrency(dashboard.metrics.pipelineValue)} in live opportunity value across partner relationships.`,
      tone: "good",
      icon: ArrowUpRight,
      chips: [
        { label: "Active partners", value: dashboard.metrics.activePartners.toString(), tone: "good" },
        { label: "Pipeline value", value: formatCompactCurrency(dashboard.metrics.pipelineValue), tone: "neutral" },
        { label: "Profiles", value: dashboard.partnerProfiles.length.toString(), tone: "neutral" }
      ]
    },
    grants: {
      eyebrow: "AURORA-Grants",
      title: "Grant readiness",
      summary: nextDeadline
        ? `${nextDeadline.title} is the next deadline, due ${formatDate(nextDeadline.deadline)}.`
        : "No grant deadlines are currently scheduled.",
      tone: dashboard.metrics.grantsAtRisk > 0 ? "danger" : "good",
      icon: Clock3,
      chips: [
        { label: "At risk", value: dashboard.metrics.grantsAtRisk.toString(), tone: "danger" },
        { label: "Avg readiness", value: `${dashboard.metrics.avgGrantReadiness}%`, tone: "watch" },
        { label: "Due soon", value: dashboard.metrics.grantDeadlinesDueSoon.toString(), tone: "watch" }
      ]
    },
    documents: {
      eyebrow: "Document center",
      title: "Submission evidence",
      summary: `${dashboard.metrics.missingDocuments} document gap is currently affecting grant or finance readiness.`,
      tone: dashboard.metrics.missingDocuments > 0 ? "danger" : "good",
      icon: FolderOpen,
      chips: [
        { label: "Documents", value: dashboard.documents.length.toString(), tone: "neutral" },
        { label: "Gaps", value: dashboard.metrics.missingDocuments.toString(), tone: "danger" },
        { label: "Available", value: dashboard.documents.filter((item) => item.status === "available").length.toString(), tone: "good" }
      ]
    },
    approvals: {
      eyebrow: "Approval workflow",
      title: "Human review queue",
      summary: `${dashboard.metrics.pendingApprovals} approval request is waiting for a responsible reviewer.`,
      tone: dashboard.metrics.pendingApprovals > 0 ? "watch" : "good",
      icon: CircleAlert,
      chips: [
        { label: "Pending", value: dashboard.metrics.pendingApprovals.toString(), tone: "watch" },
        {
          label: "Approved",
          value: dashboard.approvalRequests.filter((item) => item.status === "approved").length.toString(),
          tone: "good"
        },
        {
          label: "High risk",
          value: dashboard.approvalRequests.filter((item) => item.risk === "high").length.toString(),
          tone: "danger"
        }
      ]
    },
    finance: {
      eyebrow: "Finance",
      title: "Budget control",
      summary: `${formatCurrency(dashboard.metrics.budgetSpent)} spent against ${formatCurrency(dashboard.metrics.budgetAllocated)} allocated.`,
      tone: "watch",
      icon: Landmark,
      chips: [
        { label: "Allocated", value: formatCompactCurrency(dashboard.metrics.budgetAllocated), tone: "neutral" },
        { label: "Spent", value: formatCompactCurrency(dashboard.metrics.budgetSpent), tone: "watch" },
        {
          label: "Escalations",
          value: dashboard.financeRecords.filter((item) => item.status === "Action Required").length.toString(),
          tone: "danger"
        }
      ]
    },
    automation: {
      eyebrow: "AURORA core",
      title: "Automation queue",
      summary: `${dashboard.metrics.automationBacklog} workflow task is still open across R&I operations.`,
      tone: dashboard.metrics.automationBacklog > 0 ? "watch" : "good",
      icon: Bot,
      chips: [
        { label: "Open", value: dashboard.metrics.automationBacklog.toString(), tone: "watch" },
        {
          label: "Completed",
          value: dashboard.automationTasks.filter((item) => item.status === "completed").length.toString(),
          tone: "good"
        },
        {
          label: "High priority",
          value: dashboard.automationTasks.filter((item) => item.priority === "high").length.toString(),
          tone: "danger"
        }
      ]
    },
    report: {
      eyebrow: "Executive reporting",
      title: "Weekly handoff",
      summary: dashboard.weeklyReport.nextActions[0] ?? "Leadership report is ready for export.",
      tone: dashboard.weeklyReport.risks.length > 0 ? "watch" : "good",
      icon: ClipboardList,
      chips: [
        { label: "Highlights", value: dashboard.weeklyReport.highlights.length.toString(), tone: "good" },
        { label: "Risks", value: dashboard.weeklyReport.risks.length.toString(), tone: "danger" },
        { label: "Actions", value: dashboard.weeklyReport.nextActions.length.toString(), tone: "watch" }
      ]
    }
  };

  return overviewMap[tab];
}

function tabBadge(tab: Tab, dashboard: DashboardResponse): { label: string; tone: StatusTone } {
  const badgeMap: Record<Tab, { label: string; tone: StatusTone }> = {
    command: { label: dashboard.insights.filter((item) => item.severity === "high").length.toString(), tone: "danger" },
    biz: { label: dashboard.metrics.activePartners.toString(), tone: "good" },
    grants: { label: dashboard.metrics.grantsAtRisk.toString(), tone: dashboard.metrics.grantsAtRisk > 0 ? "danger" : "good" },
    documents: {
      label: dashboard.metrics.missingDocuments.toString(),
      tone: dashboard.metrics.missingDocuments > 0 ? "danger" : "good"
    },
    approvals: {
      label: dashboard.metrics.pendingApprovals.toString(),
      tone: dashboard.metrics.pendingApprovals > 0 ? "watch" : "good"
    },
    finance: {
      label: dashboard.financeRecords.filter((item) => item.status === "Action Required").length.toString(),
      tone: "danger"
    },
    automation: {
      label: dashboard.metrics.automationBacklog.toString(),
      tone: dashboard.metrics.automationBacklog > 0 ? "watch" : "good"
    },
    report: { label: dashboard.weeklyReport.risks.length.toString(), tone: "watch" }
  };

  return badgeMap[tab];
}

function budgetSpendPercent(dashboard: DashboardResponse): number {
  if (dashboard.metrics.budgetAllocated === 0) {
    return 0;
  }

  return Math.round((dashboard.metrics.budgetSpent / dashboard.metrics.budgetAllocated) * 100);
}

function severityClass(severity: RiskLevel): string {
  return `risk-${severity}`;
}

function statusClass(status: ChecklistStatus): string {
  return {
    complete: "risk-low",
    "needs-review": "risk-medium",
    missing: "risk-high"
  }[status];
}

function documentStatusClass(status: ProjectDocument["status"]): string {
  return {
    available: "risk-low",
    "needs-update": "risk-medium",
    missing: "risk-high"
  }[status];
}

function departmentLabel(department: Department): string {
  return {
    "business-development": "Business development",
    grants: "Grants",
    finance: "Finance"
  }[department];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0
  }).format(value);
}

function formatCompactCurrency(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function weeklyReportText(dashboard: DashboardResponse): string {
  const report = dashboard.weeklyReport;
  return [
    "AURORA Weekly R&I Leadership Report",
    `Generated: ${new Date(report.generatedAt).toLocaleString("en-CA")}`,
    "",
    "Highlights",
    ...report.highlights.map((item) => `- ${item}`),
    "",
    "Risks",
    ...(report.risks.length > 0 ? report.risks : ["No urgent risks detected."]).map((item) => `- ${item}`),
    "",
    "Next actions",
    ...report.nextActions.map((item) => `- ${item}`)
  ].join("\n");
}
