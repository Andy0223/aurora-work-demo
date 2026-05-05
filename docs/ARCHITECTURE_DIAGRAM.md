# AURORA Architecture Diagram

```mermaid
flowchart LR
  Staff[LC R&I Staff] --> Web[Next.js React Console]
  Web --> API[Express API]
  API --> Store[Demo JSON Store]
  API --> Scoring[Metrics and Insight Scoring]
  API --> Checklist[Grant Checklist Workflow]
  API --> Report[Weekly Report Generator]

  Web --> Biz[AURORA-Biz]
  Web --> Grants[AURORA-Grants]
  Web --> Finance[AURORA-Finance]
  Web --> Docs[Document Center]
  Web --> Approvals[Approval Queue]

  Biz --> PartnerProfiles[Partner Profiles and Funding Matches]
  Grants --> GrantCalendar[Deadline Calendar]
  Grants --> Checklist
  Finance --> Variance[Budget Variance Monitoring]
  Docs --> Gaps[Document Gap Detection]
  Approvals --> HumanReview[Human-in-the-loop Sign-off]

  Store -. production swap .-> Azure[(Azure SQL or Cosmos DB)]
  API -. production auth .-> Entra[Microsoft Entra ID]
  API -. production telemetry .-> Insights[Application Insights]
```

## Demo Boundaries

- The web app is the operational UI used by R&I staff.
- The Express API owns validation, CRUD, scoring, checklist generation, approval updates, document status, and report generation.
- The JSON store keeps the demo lightweight and replaceable.
- The AI behavior is rule-based for explainability in an interview demo.

## Production Upgrade Path

- Replace JSON with Azure SQL or Cosmos DB.
- Replace mock SSO with Microsoft Entra ID token validation.
- Add role-based access control by department.
- Add audit logs for AI recommendations, document status changes, approvals, and budget updates.
- Add real document upload and AI summarization pipeline.
