# AURORA Operations Console

Full-stack work demo for Lambton College Research & Innovation operations.

This project models the AURORA apprenticeship brief: an AI-driven optimization and resource automation platform for business development, grants and applications, and finance workflows.

## Why This Demo Exists

Research & Innovation teams coordinate partner opportunities, grant deadlines, budgets, documents, and approvals across multiple stakeholders. AURORA turns those moving parts into one operational console:

- leadership can see risk and progress quickly;
- business development can track partner fit and next actions;
- grants staff can check readiness, deadlines, blockers, and compliance;
- finance can monitor budget variance;
- staff can keep document gaps and human approvals visible before they become submission blockers.

The AI behavior in this demo is intentionally explainable and human-in-the-loop. It surfaces recommendations, checklist results, and report summaries, but staff still make approval and submission decisions.

## Demo Highlights

- **Command Center**: cross-module metrics, high-risk insights, grant calendar, and weekly leadership summary.
- **AURORA-Biz**: partner pipeline, fit scores, next actions, relationship profiles, and funding matches.
- **AURORA-Grants**: application intake, readiness tracking, grant deadline calendar, and AI-assisted compliance checklist.
- **Documents**: proposal, budget, support letter, ethics, and report readiness with gap summaries.
- **Approvals**: human sign-off queue for grant, finance, and partner-facing decisions.
- **Finance**: budget allocation, committed spend, actual spend, and forecast variance.
- **Automation**: AI-style workflow recommendations and task status tracking.
- **Weekly Report**: exportable leadership handoff with highlights, risks, and next actions.

## Suggested Interview Walkthrough

1. Open `Command Center` and explain how AURORA connects R&I operations across modules.
2. Open `AURORA-Biz` and show partner pipeline, fit score, relationship profile, and funding matches.
3. Open `AURORA-Grants`, run a checklist, and show how blockers become actionable review items.
4. Open `Documents` and show missing or incomplete submission evidence.
5. Open `Approvals` and move a high-risk item through human review.
6. Open `Weekly Report` and export the leadership summary.

More detail is available in [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md).

## Architecture At A Glance

```text
Next.js / React UI
        |
        v
Express API
        |
        +-- scoring and insights
        +-- grant checklist workflow
        +-- approval and document status workflow
        +-- weekly report generation
        |
        v
JSON runtime store for demo data
```

The app uses a tracked seed file at `server/data/aurora-store.json`. Local demo changes are written to `server/data/aurora-store.runtime.json`, which is intentionally ignored by git.

For diagrams and handoff notes:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/ARCHITECTURE_DIAGRAM.md](docs/ARCHITECTURE_DIAGRAM.md)
- [docs/PRODUCT_SCOPE.md](docs/PRODUCT_SCOPE.md)
- [docs/EVALUATION_GUIDE.md](docs/EVALUATION_GUIDE.md)
- [docs/AZURE_DEPLOYMENT.md](docs/AZURE_DEPLOYMENT.md)

## Run Locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

API health check:

```bash
curl -s http://localhost:4000/health
```

## Verification

```bash
npm run typecheck
npm run test
npm run build
npm audit --omit=dev --audit-level=high
```

## Project Structure

```text
app/                    Next.js app router pages and global styles
components/             React UI for the AURORA operations console
server/                 Express API, validation, scoring, workflows, and store adapter
server/data/            Tracked seed data for the demo
shared/                 Types shared by frontend and backend
tests/                  Focused unit tests for scoring and insight behavior
docs/                   Demo, architecture, scope, and handoff documentation
.github/workflows/      CI workflow
```

## Demo Boundaries

This is a work demo, not a production deployment.

- SSO is mocked to represent Microsoft Entra ID integration.
- Persistence uses a JSON runtime store instead of Azure SQL or Cosmos DB.
- AI recommendations are deterministic rule-based workflows for explainability.
- Document upload is represented by metadata and gap summaries.
- Production audit logging and RBAC are documented as next steps.

## Production Discussion Points

For a real LC deployment, the next engineering steps would be:

- replace the JSON runtime store with Azure SQL or Cosmos DB;
- validate Microsoft Entra ID tokens and enforce role-based access control;
- add audit logs for AI recommendations, approvals, document changes, and finance updates;
- store uploaded documents in Azure Blob Storage;
- connect hosted AI services for summarization, compliance review, and evidence extraction;
- deploy via Azure App Service or Azure Container Apps with GitHub Actions.
