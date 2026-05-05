import type {
  AuroraStore,
  DashboardMetrics,
  FinanceRecord,
  GrantCalendarItem,
  GrantApplication,
  Insight,
  Opportunity,
  WeeklyReport
} from "../shared/types";

const riskWeight = {
  low: 1,
  medium: 2,
  high: 3
} as const;

export function computeDashboardMetrics(store: AuroraStore): DashboardMetrics {
  const activePartners = new Set(store.opportunities.map((item) => item.partnerName)).size;
  const pipelineValue = sum(store.opportunities.map((item) => item.value));
  const grantsAtRisk = store.grantApplications.filter(
    (grant) => grant.complianceRisk === "high" || grant.readiness < 60
  ).length;
  const requestedGrantFunding = sum(store.grantApplications.map((item) => item.requestedAmount));
  const budgetAllocated = sum(store.financeRecords.map((item) => item.allocated));
  const budgetSpent = sum(store.financeRecords.map((item) => item.spent));
  const automationBacklog = store.automationTasks.filter((task) => task.status !== "completed").length;
  const avgGrantReadiness = average(store.grantApplications.map((item) => item.readiness));
  const grantDeadlinesDueSoon = buildGrantCalendar(store.grantApplications).filter(
    (item) => item.daysRemaining >= 0 && item.daysRemaining <= 30
  ).length;
  const pendingApprovals = store.approvalRequests.filter((item) => item.status === "pending").length;
  const missingDocuments = store.documents.filter((item) => item.status === "missing" || item.gaps.length > 0).length;

  return {
    activePartners,
    pipelineValue,
    grantsAtRisk,
    requestedGrantFunding,
    budgetAllocated,
    budgetSpent,
    automationBacklog,
    avgGrantReadiness,
    grantDeadlinesDueSoon,
    pendingApprovals,
    missingDocuments
  };
}

export function generateInsights(store: AuroraStore): Insight[] {
  const topOpportunity = [...store.opportunities].sort((a, b) => b.aiFitScore - a.aiFitScore)[0];
  const riskiestGrant = [...store.grantApplications].sort((a, b) => grantRiskScore(b) - grantRiskScore(a))[0];
  const highestVariance = [...store.financeRecords].sort(
    (a, b) => Math.abs(b.forecastVariance) - Math.abs(a.forecastVariance)
  )[0];
  const queuedHighPriority = store.automationTasks.filter(
    (task) => task.priority === "high" && task.status !== "completed"
  );
  const pendingApproval = [...store.approvalRequests]
    .filter((item) => item.status === "pending")
    .sort((a, b) => riskWeight[b.risk] - riskWeight[a.risk])[0];
  const documentGap = store.documents.find((item) => item.status === "missing" || item.gaps.length > 0);

  return [
    topOpportunity && buildOpportunityInsight(topOpportunity),
    riskiestGrant && buildGrantInsight(riskiestGrant),
    highestVariance && buildFinanceInsight(highestVariance),
    queuedHighPriority.length > 0 && {
      id: "insight-automation-backlog",
      module: "AURORA",
      severity: "medium",
      title: "Automation queue needs ownership",
      summary: `${queuedHighPriority.length} high-priority workflow automation task is still open.`,
      impact: "Assigning clear owners reduces manual follow-up across R&I teams."
    },
    pendingApproval && {
      id: "insight-approval-pending",
      module: "AURORA",
      severity: pendingApproval.risk,
      title: `${pendingApproval.title} is waiting for approval`,
      summary: `${pendingApproval.approver} is the approver; due ${pendingApproval.dueDate}.`,
      impact: pendingApproval.rationale
    },
    documentGap && {
      id: "insight-document-gap",
      module: "AURORA-Grants",
      severity: documentGap.status === "missing" ? "high" : "medium",
      title: `${documentGap.name} needs document follow-up`,
      summary: `${documentGap.documentType} is ${documentGap.status}.`,
      impact:
        documentGap.gaps.length > 0
          ? `Close gaps: ${documentGap.gaps.join(", ")}.`
          : "Attach the required file before the next review."
    }
  ].filter(Boolean) as Insight[];
}

export function buildGrantCalendar(
  grants: GrantApplication[],
  referenceDate = new Date()
): GrantCalendarItem[] {
  return grants
    .map((grant) => {
      const daysRemaining = daysBetween(referenceDate, new Date(`${grant.deadline}T00:00:00.000Z`));
      const urgency: GrantCalendarItem["urgency"] =
        daysRemaining <= 14 ? "high" : daysRemaining <= 30 ? "medium" : "low";

      return {
        grantId: grant.id,
        title: grant.title,
        sponsor: grant.sponsor,
        deadline: grant.deadline,
        daysRemaining,
        urgency,
        nextMilestone: nextGrantMilestone(grant)
      };
    })
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
}

export function buildWeeklyReport(store: AuroraStore): WeeklyReport {
  const metrics = computeDashboardMetrics(store);
  const topOpportunity = [...store.opportunities].sort((a, b) => b.value - a.value)[0];
  const urgentCalendar = buildGrantCalendar(store.grantApplications).filter((item) => item.daysRemaining <= 30);
  const highVariance = store.financeRecords.filter((item) => Math.abs(item.forecastVariance) > 25000);
  const pendingApprovals = store.approvalRequests.filter((item) => item.status === "pending");
  const documentGaps = store.documents.filter((item) => item.status !== "available" || item.gaps.length > 0);

  return {
    generatedAt: new Date().toISOString(),
    highlights: [
      `${metrics.activePartners} active partners with ${currency(metrics.pipelineValue)} in pipeline value.`,
      `${metrics.avgGrantReadiness}% average grant readiness across ${store.grantApplications.length} applications.`,
      topOpportunity
        ? `${topOpportunity.partnerName} is the largest active opportunity at ${currency(topOpportunity.value)}.`
        : "No partner opportunities are currently recorded."
    ],
    risks: [
      ...urgentCalendar.map((item) => `${item.title} deadline is in ${item.daysRemaining} days.`),
      ...highVariance.map((item) => `${item.project} forecast variance is ${currency(item.forecastVariance)}.`),
      ...documentGaps.slice(0, 3).map((item) => `${item.name} has document gaps: ${item.gaps.join(", ") || item.status}.`)
    ],
    nextActions: [
      pendingApprovals.length > 0
        ? `Resolve ${pendingApprovals.length} pending approval request before the next R&I leadership sync.`
        : "No pending approvals require escalation.",
      metrics.missingDocuments > 0
        ? `Close ${metrics.missingDocuments} document gap before submission readiness review.`
        : "Document center is ready for the next grant review.",
      metrics.automationBacklog > 0
        ? `Triage ${metrics.automationBacklog} open automation task.`
        : "Automation queue is clear."
    ]
  };
}

function buildOpportunityInsight(opportunity: Opportunity): Insight {
  return {
    id: "insight-biz-top-fit",
    module: "AURORA-Biz",
    severity: opportunity.aiFitScore >= 85 ? "low" : "medium",
    title: `${opportunity.partnerName} is the strongest partner fit`,
    summary: `Fit score ${opportunity.aiFitScore}/100 in ${opportunity.sector}; current stage is ${opportunity.stage}.`,
    impact: opportunity.nextAction
  };
}

function buildGrantInsight(grant: GrantApplication): Insight {
  const severity = grant.complianceRisk === "high" || grant.readiness < 60 ? "high" : "medium";

  return {
    id: "insight-grants-risk",
    module: "AURORA-Grants",
    severity,
    title: `${grant.title} needs grant team attention`,
    summary: `${grant.sponsor} readiness is ${grant.readiness}/100 with ${grant.complianceRisk} compliance risk.`,
    impact:
      grant.blockers.length > 0
        ? `Resolve: ${grant.blockers.join(", ")}.`
        : "No blockers are recorded; prepare final sponsor submission evidence."
  };
}

function buildFinanceInsight(record: FinanceRecord): Insight {
  const absoluteVariance = Math.abs(record.forecastVariance);

  return {
    id: "insight-finance-variance",
    module: "AURORA-Finance",
    severity: absoluteVariance > 25000 ? "high" : absoluteVariance > 10000 ? "medium" : "low",
    title: `${record.project} has the largest forecast variance`,
    summary: `${currency(record.forecastVariance)} variance on ${record.costCenter}; status is ${record.status}.`,
    impact: "Review committed spend against milestone delivery and update the project forecast."
  };
}

function nextGrantMilestone(grant: GrantApplication): string {
  if (grant.blockers.length > 0) {
    return `Resolve ${grant.blockers[0]}`;
  }

  if (grant.status === "Drafting") {
    return "Complete first internal review";
  }

  if (grant.status === "Compliance Review") {
    return "Collect final compliance sign-off";
  }

  return "Prepare sponsor follow-up and internal reporting notes";
}

function grantRiskScore(grant: GrantApplication): number {
  return riskWeight[grant.complianceRisk] * 100 - grant.readiness;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(sum(values) / values.length);
}

function daysBetween(start: Date, end: Date): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  return Math.ceil((end.getTime() - start.getTime()) / millisecondsPerDay);
}

function currency(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0
  }).format(value);
}
