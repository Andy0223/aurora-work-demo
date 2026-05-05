import { describe, expect, it } from "vitest";
import type { AuroraStore } from "../shared/types";
import { computeDashboardMetrics, generateInsights } from "../server/scoring";

const store: AuroraStore = {
  users: [],
  opportunities: [
    {
      id: "opp",
      partnerName: "Partner A",
      sector: "Advanced manufacturing",
      stage: "Proposal",
      value: 100000,
      owner: "Avery",
      aiFitScore: 91,
      nextAction: "Send scope note.",
      updatedAt: "2026-05-01T00:00:00.000Z"
    }
  ],
  partnerProfiles: [],
  grantApplications: [
    {
      id: "grant",
      title: "Responsible AI Project",
      sponsor: "NSERC",
      deadline: "2026-06-01",
      requestedAmount: 250000,
      status: "Drafting",
      readiness: 45,
      complianceRisk: "high",
      owner: "Maya",
      blockers: ["Support letter"]
    }
  ],
  grantChecklistItems: [],
  financeRecords: [
    {
      id: "finance",
      project: "Responsible AI Project",
      costCenter: "R&I-1",
      allocated: 250000,
      committed: 125000,
      spent: 90000,
      forecastVariance: 32000,
      status: "Action Required"
    }
  ],
  approvalRequests: [],
  documents: [],
  automationTasks: [
    {
      id: "task",
      title: "Compliance check",
      department: "grants",
      priority: "high",
      status: "queued",
      recommendation: "Check missing documents.",
      createdAt: "2026-05-01T00:00:00.000Z"
    }
  ]
};

describe("AURORA scoring", () => {
  it("computes executive metrics across R&I modules", () => {
    expect(computeDashboardMetrics(store)).toMatchObject({
      activePartners: 1,
      pipelineValue: 100000,
      grantsAtRisk: 1,
      requestedGrantFunding: 250000,
      budgetAllocated: 250000,
      budgetSpent: 90000,
      automationBacklog: 1,
      avgGrantReadiness: 45
    });
  });

  it("surfaces actionable AI insights for high-risk workflows", () => {
    const insights = generateInsights(store);

    expect(insights.map((item) => item.module)).toContain("AURORA-Grants");
    expect(insights.some((item) => item.severity === "high")).toBe(true);
  });
});
