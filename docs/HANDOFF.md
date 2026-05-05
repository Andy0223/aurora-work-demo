# Handoff Notes

## Demo Scope

This work demo focuses on the platform shape requested in the apprenticeship plan:

- Research & Innovation operational dashboard.
- Business development pipeline.
- Partner profile and funding-match view.
- Grants and applications workflow.
- Grant deadline calendar and AI-assisted compliance checklist.
- Finance monitoring.
- Document center for support letters, budgets, ethics memos, proposals, and reports.
- Human approval queue for grants, finance variance, and partner materials.
- Weekly leadership report export.
- AI-style recommendations and automation queue.
- SSO-ready authentication boundary.

## Current Limitations

- Authentication is a mock Microsoft Entra / Azure AD flow.
- Persistence uses a JSON file, not a managed database.
- AI recommendations and grant checklist results are deterministic rule-based insights, not calls to a hosted model.
- The app is not yet deployed to Azure.

## Next Engineering Steps

1. Add Microsoft Entra ID with token validation and role-based access control.
2. Move records to Azure SQL or Cosmos DB.
3. Add audit logs for every data mutation and AI recommendation.
4. Add user and department permissions for partner, grant, and finance records.
5. Add production document upload and storage.
6. Add hosted AI summarization for uploaded documents.
7. Add production observability through Application Insights.

## Interview Talking Points

- The architecture mirrors the AURORA brief: one command layer plus two named AI systems and a finance workflow.
- The API is built around CRUD, validation, and shared frontend/backend types.
- The data store is intentionally replaceable to support Azure migration.
- The recommendation layer is framed as human-in-the-loop decision support.
- The UI is built as an operational tool rather than a marketing landing page.
