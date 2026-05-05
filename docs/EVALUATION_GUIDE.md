# Evaluation Guide

## What To Look For

- The demo is an operational tool, not a landing page.
- The data model reflects the AURORA brief: business development, grants, finance, automation, documents, and approvals.
- The UI supports realistic R&I workflows with editable records and visible state changes.
- AI-assisted behavior is explainable and human-in-the-loop.
- The backend exposes typed, validated API routes.
- Runtime data is separated from tracked seed data for clean git history.

## Recommended Review Path

1. Start the app with `npm run dev`.
2. Open `http://localhost:3000`.
3. Click `LC SSO`.
4. Review `Command Center`.
5. Add a partner in `AURORA-Biz`.
6. Run a checklist in `AURORA-Grants`.
7. Update a document status in `Documents`.
8. Update an approval in `Approvals`.
9. Export the `Weekly Report`.

## Technical Review Path

```bash
npm run typecheck
npm run test
npm run build
npm audit --omit=dev --audit-level=high
```

## Discussion Prompts

- How should AI recommendations be audited?
- Which data should be role-restricted?
- What should move into Azure SQL versus Blob Storage?
- How would document summarization be evaluated for correctness?
- What approval steps should be mandatory before grant submission or finance escalation?
