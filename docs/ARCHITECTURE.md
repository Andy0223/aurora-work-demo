# AURORA Architecture

## Goal Alignment

The apprenticeship brief describes AURORA as an AI-enabled system for Lambton College Research & Innovation that improves operational efficiency, data-driven decisions, and workflow automation across three groups:

- Business development
- Grants and applications
- Finance

This demo implements that shape as a modular full-stack application:

- `AURORA` is the command center and automation queue.
- `AURORA-Biz` owns partner pipeline records and fit scoring.
- `AURORA-Grants` owns grant readiness, compliance risk, blockers, and status.
- `AURORA-Finance` owns budget records and forecast variance.
- `Document Center` tracks proposal, budget, support letter, ethics, and reporting gaps.
- `Approval Queue` keeps high-risk actions human-approved.
- `Weekly Report` turns current operational data into a leadership handoff.

## Runtime Components

```text
Browser
  |
  | Next.js / React UI
  v
Express API
  |
  | validation + scoring + CRUD
  v
JSON data store
```

The JSON store is intentionally isolated behind `server/store.ts`. That makes it straightforward to replace with Azure SQL, Cosmos DB, or another LC-approved data layer.

## API Surface

- `GET /health`
- `GET /api/dashboard`
- `POST /api/auth/sso`
- `GET /api/opportunities`
- `POST /api/opportunities`
- `PUT /api/opportunities/:id`
- `DELETE /api/opportunities/:id`
- `GET /api/grants`
- `POST /api/grants`
- `PUT /api/grants/:id`
- `DELETE /api/grants/:id`
- `GET /api/finance`
- `POST /api/finance`
- `PUT /api/finance/:id`
- `DELETE /api/finance/:id`
- `PUT /api/automation/:id`
- `POST /api/automation/recommend`
- `PUT /api/grant-checklist/:id`
- `POST /api/grants/:id/checklist/run`
- `PUT /api/approvals/:id`
- `PUT /api/documents/:id`
- `GET /api/report/weekly`

## Data Flow

1. The UI fetches `/api/dashboard`.
2. The API reads the current store and computes metrics with `computeDashboardMetrics`.
3. The API creates insight cards with `generateInsights`.
4. The API builds grant deadline calendar items and a weekly leadership report.
5. Grant checklist runs inspect blockers, documents, budget, ethics, staffing, and Responsible AI needs.
6. CRUD and workflow actions update the store through `updateStore`.
7. The UI refreshes dashboard state after each mutation.

## Responsible AI Notes

The demo labels the recommendation layer as decision support. It does not auto-submit grants, auto-approve budgets, or replace human review. A production version should add:

- Prompt and model version tracking.
- Confidence and evidence fields for each recommendation.
- Human approval steps for partner, grant, and finance actions.
- Audit logs for every AI-assisted workflow.
- Data retention rules aligned with LC policies.
