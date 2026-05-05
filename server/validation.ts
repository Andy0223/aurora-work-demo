import { z } from "zod";

const trimmedText = z.string().trim().min(1);

export const opportunityInput = z.object({
  partnerName: trimmedText,
  sector: trimmedText,
  stage: z.enum(["Discovery", "Qualified", "Proposal", "Agreement", "Active"]),
  value: z.coerce.number().nonnegative(),
  owner: trimmedText,
  aiFitScore: z.coerce.number().int().min(0).max(100),
  nextAction: trimmedText
});

export const grantInput = z.object({
  title: trimmedText,
  sponsor: trimmedText,
  deadline: trimmedText,
  requestedAmount: z.coerce.number().nonnegative(),
  status: z.enum(["Drafting", "Compliance Review", "Submitted", "Awarded", "Declined"]),
  readiness: z.coerce.number().int().min(0).max(100),
  complianceRisk: z.enum(["low", "medium", "high"]),
  owner: trimmedText,
  blockers: z.array(trimmedText).default([])
});

export const financeInput = z.object({
  project: trimmedText,
  costCenter: trimmedText,
  allocated: z.coerce.number().nonnegative(),
  committed: z.coerce.number().nonnegative(),
  spent: z.coerce.number().nonnegative(),
  forecastVariance: z.coerce.number(),
  status: z.enum(["On Track", "Watch", "Action Required"])
});

export const ssoInput = z.object({
  email: z.string().email(),
  name: trimmedText.optional()
});

export const taskStatusInput = z.object({
  status: z.enum(["queued", "in-progress", "completed"])
});

export const checklistStatusInput = z.object({
  status: z.enum(["complete", "needs-review", "missing"])
});

export const approvalStatusInput = z.object({
  status: z.enum(["pending", "approved", "changes-requested"])
});

export const documentStatusInput = z.object({
  status: z.enum(["available", "needs-update", "missing"])
});
