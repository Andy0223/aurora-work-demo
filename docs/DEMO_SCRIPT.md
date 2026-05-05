# AURORA Demo Script

## 30-Second Opening

AURORA is a full-stack operations console for a Research & Innovation office. It connects business development, grant applications, finance monitoring, document readiness, and approval workflows into one command center. The AI layer is intentionally human-in-the-loop: it highlights risk, recommends next actions, and creates review tasks, but staff still approve grants, budgets, and partner actions.

## Three-Minute Walkthrough

1. Open `Command Center`.

   Show the executive metrics, AI recommendations, grant deadline calendar, and weekly leadership summary. Explain that AURORA gives R&I leadership one operational view across partner pipeline, grant readiness, finance variance, and workflow backlog.

2. Open `AURORA-Biz`.

   Add or update one partner opportunity. Then point to the partner profile cards: contact owner, relationship history, funding matches, and notes. Explain that this helps business development prepare partner follow-up without searching through scattered notes.

3. Open `AURORA-Grants`.

   Show the application table and grant calendar. Click `Run` on a grant checklist. Explain that the checklist inspects readiness, blockers, required documents, budget justification, ethics path, student hiring plan, and Responsible AI notes.

4. Open `Documents`.

   Show missing or incomplete files, such as support letters, budget justification, ethics memo, or variance report. Explain that document gaps become concrete operational risks before a deadline.

5. Open `Approvals`.

   Move one request from `pending` to `approved` or `changes-requested`. Explain that higher-risk workflows remain human-approved, especially for ethics, finance variance, and partner-facing materials.

6. Open `Weekly Report`.

   Click `Export`. Explain that the report is the handoff artifact for R&I leadership: highlights, risks, and next actions generated from the same data driving the dashboard.

## Strong Closing

This demo is intentionally built as a working operations tool rather than a landing page. The current implementation uses JSON persistence for speed, but the boundaries are ready for Azure SQL or Cosmos DB, Microsoft Entra ID, and production audit logging.

## Questions To Be Ready For

- Why keep AI human-in-the-loop?
- How would the JSON store be replaced in production?
- How would Microsoft Entra ID roles map to business development, grants, and finance?
- What should be audited for grant and finance workflows?
- How would document upload and AI summarization work in a real deployment?
