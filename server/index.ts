import cors from "cors";
import express, { type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import type { AutomationTask, AuroraUser } from "../shared/types";
import { buildGrantCalendar, buildWeeklyReport, computeDashboardMetrics, generateInsights } from "./scoring";
import { readStore, updateStore } from "./store";
import {
  approvalStatusInput,
  checklistStatusInput,
  documentStatusInput,
  financeInput,
  grantInput,
  opportunityInput,
  ssoInput,
  taskStatusInput
} from "./validation";
import { runGrantChecklist } from "./workflows";

const app = express();
const port = Number(process.env.AURORA_API_PORT ?? 4000);

app.use(cors({ origin: process.env.AURORA_WEB_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "aurora-api" });
});

app.get("/api/dashboard", async (_request, response, next) => {
  try {
    const store = await readStore();
    response.json({
      metrics: computeDashboardMetrics(store),
      insights: generateInsights(store),
      automationTasks: store.automationTasks,
      opportunities: store.opportunities,
      partnerProfiles: store.partnerProfiles,
      grantApplications: store.grantApplications,
      grantChecklistItems: store.grantChecklistItems,
      grantCalendar: buildGrantCalendar(store.grantApplications),
      financeRecords: store.financeRecords,
      approvalRequests: store.approvalRequests,
      documents: store.documents,
      weeklyReport: buildWeeklyReport(store)
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/sso", async (request, response, next) => {
  try {
    const payload = ssoInput.parse(request.body);
    const store = await readStore();
    const existingUser = store.users.find((user) => user.email.toLowerCase() === payload.email.toLowerCase());
    const user =
      existingUser ??
      ({
        id: randomUUID(),
        name: payload.name ?? payload.email.split("@")[0],
        email: payload.email,
        role: "executive",
        department: "business-development"
      } satisfies AuroraUser);

    response.json({
      user,
      authMode: "mock-azure-ad-sso",
      note: "Demo mode returns a signed staff identity. Production wiring belongs in Azure AD / Microsoft Entra ID."
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/opportunities", async (_request, response, next) => {
  try {
    response.json((await readStore()).opportunities);
  } catch (error) {
    next(error);
  }
});

app.post("/api/opportunities", async (request, response, next) => {
  try {
    const payload = opportunityInput.parse(request.body);
    const store = await updateStore((draft) => {
      draft.opportunities.unshift({
        id: randomUUID(),
        ...payload,
        updatedAt: new Date().toISOString()
      });
    });

    response.status(201).json(store.opportunities[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/opportunities/:id", async (request, response, next) => {
  try {
    const payload = opportunityInput.partial().parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.opportunities.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.opportunities[index] = {
        ...draft.opportunities[index],
        ...payload,
        updatedAt: new Date().toISOString()
      };
    });

    sendFound(response, store.opportunities.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/opportunities/:id", async (request, response, next) => {
  try {
    await updateStore((draft) => {
      draft.opportunities = draft.opportunities.filter((item) => item.id !== request.params.id);
    });

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.get("/api/grants", async (_request, response, next) => {
  try {
    response.json((await readStore()).grantApplications);
  } catch (error) {
    next(error);
  }
});

app.post("/api/grants", async (request, response, next) => {
  try {
    const payload = grantInput.parse(request.body);
    const store = await updateStore((draft) => {
      draft.grantApplications.unshift({
        id: randomUUID(),
        ...payload
      });
    });

    response.status(201).json(store.grantApplications[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/grants/:id", async (request, response, next) => {
  try {
    const payload = grantInput.partial().parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.grantApplications.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.grantApplications[index] = {
        ...draft.grantApplications[index],
        ...payload
      };
    });

    sendFound(response, store.grantApplications.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/grants/:id", async (request, response, next) => {
  try {
    await updateStore((draft) => {
      draft.grantApplications = draft.grantApplications.filter((item) => item.id !== request.params.id);
    });

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.get("/api/finance", async (_request, response, next) => {
  try {
    response.json((await readStore()).financeRecords);
  } catch (error) {
    next(error);
  }
});

app.post("/api/finance", async (request, response, next) => {
  try {
    const payload = financeInput.parse(request.body);
    const store = await updateStore((draft) => {
      draft.financeRecords.unshift({
        id: randomUUID(),
        ...payload
      });
    });

    response.status(201).json(store.financeRecords[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/finance/:id", async (request, response, next) => {
  try {
    const payload = financeInput.partial().parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.financeRecords.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.financeRecords[index] = {
        ...draft.financeRecords[index],
        ...payload
      };
    });

    sendFound(response, store.financeRecords.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/finance/:id", async (request, response, next) => {
  try {
    await updateStore((draft) => {
      draft.financeRecords = draft.financeRecords.filter((item) => item.id !== request.params.id);
    });

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.put("/api/automation/:id", async (request, response, next) => {
  try {
    const payload = taskStatusInput.parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.automationTasks.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.automationTasks[index] = {
        ...draft.automationTasks[index],
        status: payload.status
      };
    });

    sendFound(response, store.automationTasks.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.put("/api/grant-checklist/:id", async (request, response, next) => {
  try {
    const payload = checklistStatusInput.parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.grantChecklistItems.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.grantChecklistItems[index] = {
        ...draft.grantChecklistItems[index],
        status: payload.status
      };
    });

    sendFound(response, store.grantChecklistItems.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.post("/api/grants/:id/checklist/run", async (request, response, next) => {
  try {
    const store = await updateStore((draft) => {
      runGrantChecklist(draft, request.params.id);
    });

    const items = store.grantChecklistItems.filter((item) => item.grantId === request.params.id);
    if (items.length === 0) {
      response.status(404).json({ error: "Grant not found" });
      return;
    }

    response.status(201).json(items);
  } catch (error) {
    next(error);
  }
});

app.put("/api/approvals/:id", async (request, response, next) => {
  try {
    const payload = approvalStatusInput.parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.approvalRequests.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.approvalRequests[index] = {
        ...draft.approvalRequests[index],
        status: payload.status
      };
    });

    sendFound(response, store.approvalRequests.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.put("/api/documents/:id", async (request, response, next) => {
  try {
    const payload = documentStatusInput.parse(request.body);
    const store = await updateStore((draft) => {
      const index = draft.documents.findIndex((item) => item.id === request.params.id);
      if (index === -1) {
        return draft;
      }

      draft.documents[index] = {
        ...draft.documents[index],
        status: payload.status,
        updatedAt: new Date().toISOString()
      };
    });

    sendFound(response, store.documents.find((item) => item.id === request.params.id));
  } catch (error) {
    next(error);
  }
});

app.get("/api/report/weekly", async (_request, response, next) => {
  try {
    response.json(buildWeeklyReport(await readStore()));
  } catch (error) {
    next(error);
  }
});

app.post("/api/automation/recommend", async (request, response, next) => {
  try {
    const store = await updateStore((draft) => {
      const generatedTask: AutomationTask = {
        id: randomUUID(),
        title: "Review cross-module delivery risk",
        department: "grants",
        priority: "medium",
        status: "queued",
        recommendation:
          "Compare grant readiness, partner stage, and budget variance before the next R&I leadership sync.",
        createdAt: new Date().toISOString()
      };

      draft.automationTasks.unshift(generatedTask);
    });

    response.status(201).json(store.automationTasks[0]);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: Request, response: Response, _next: () => void) => {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  response.status(400).json({ error: message });
});

app.listen(port, () => {
  console.log(`AURORA API listening on http://localhost:${port}`);
});

function sendFound<T>(response: Response, value: T | undefined): void {
  if (!value) {
    response.status(404).json({ error: "Record not found" });
    return;
  }

  response.json(value);
}
