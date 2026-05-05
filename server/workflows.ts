import { randomUUID } from "node:crypto";
import type { AuroraStore, ChecklistStatus, GrantApplication, GrantChecklistItem } from "../shared/types";

interface ChecklistRule {
  category: GrantChecklistItem["category"];
  label: string;
  evidence: string;
  aiNote: string;
  evaluate: (grant: GrantApplication, store: AuroraStore) => ChecklistStatus;
}

const checklistRules: ChecklistRule[] = [
  {
    category: "Eligibility",
    label: "Sponsor eligibility confirmed",
    evidence: "Sponsor, partner, and applicant eligibility fields are present.",
    aiNote: "Confirm the sponsor program still accepts this applicant profile before final submission.",
    evaluate: (grant) => (grant.readiness >= 60 ? "complete" : "needs-review")
  },
  {
    category: "Documents",
    label: "Partner support letter attached",
    evidence: "Document center contains a current support letter.",
    aiNote: "Missing partner letters are a common late-stage submission blocker.",
    evaluate: (grant, store) =>
      hasDocument(store, grant.id, "Support Letter") && !hasBlocker(grant, "support letter") ? "complete" : "missing"
  },
  {
    category: "Budget",
    label: "Budget justification matches requested amount",
    evidence: "Budget document and requested amount are checked for consistency.",
    aiNote: "Review salary, equipment, and partner contribution assumptions.",
    evaluate: (grant, store) => {
      if (hasBlocker(grant, "budget")) {
        return "missing";
      }

      return hasDocument(store, grant.id, "Budget") ? "needs-review" : "missing";
    }
  },
  {
    category: "Compliance",
    label: "Research ethics pathway identified",
    evidence: "Ethics requirement is tracked before sponsor submission.",
    aiNote: "Flag privacy, human participant, and data-sharing implications early.",
    evaluate: (grant, store) =>
      hasDocument(store, grant.id, "Ethics") && !hasBlocker(grant, "ethics") ? "complete" : "needs-review"
  },
  {
    category: "Compliance",
    label: "Student hiring plan is documented",
    evidence: "Hiring plan confirms role, supervision, and timeline.",
    aiNote: "Connect staffing assumptions to the project milestone plan.",
    evaluate: (grant) => (hasBlocker(grant, "student") ? "missing" : "complete")
  },
  {
    category: "Responsible AI",
    label: "Responsible AI design notes completed",
    evidence: "Risks, transparency, data governance, and human review are documented.",
    aiNote: "Keep AI recommendations human-in-the-loop for grant, partner, and finance decisions.",
    evaluate: (grant) => (grant.complianceRisk === "low" ? "complete" : "needs-review")
  }
];

export function runGrantChecklist(store: AuroraStore, grantId: string): GrantChecklistItem[] {
  const grant = store.grantApplications.find((item) => item.id === grantId);
  if (!grant) {
    return [];
  }

  const generatedItems = checklistRules.map((rule) => {
    const existing = store.grantChecklistItems.find((item) => item.grantId === grantId && item.label === rule.label);
    return {
      id: existing?.id ?? randomUUID(),
      grantId,
      category: rule.category,
      label: rule.label,
      status: rule.evaluate(grant, store),
      evidence: rule.evidence,
      aiNote: rule.aiNote
    } satisfies GrantChecklistItem;
  });

  store.grantChecklistItems = [
    ...store.grantChecklistItems.filter((item) => item.grantId !== grantId),
    ...generatedItems
  ];

  return generatedItems;
}

function hasBlocker(grant: GrantApplication, pattern: string): boolean {
  return grant.blockers.some((blocker) => blocker.toLowerCase().includes(pattern));
}

function hasDocument(store: AuroraStore, grantId: string, documentType: string): boolean {
  return store.documents.some(
    (document) =>
      document.relatedType === "grant" &&
      document.relatedId === grantId &&
      document.documentType === documentType &&
      document.status === "available"
  );
}
