import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { AuroraStore, GrantChecklistItem } from "../shared/types";

const seedFile = resolve("server/data/aurora-store.json");
const dataFile = resolve(process.env.AURORA_DATA_FILE ?? "server/data/aurora-store.runtime.json");

export async function readStore(): Promise<AuroraStore> {
  if (!existsSync(dataFile)) {
    await initializeRuntimeStore();
  }

  const raw = await readFile(dataFile, "utf8");
  return normalizeStore(JSON.parse(raw) as Partial<AuroraStore>);
}

export async function writeStore(store: AuroraStore): Promise<void> {
  await mkdir(dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export async function updateStore(mutator: (store: AuroraStore) => AuroraStore | void): Promise<AuroraStore> {
  const store = await readStore();
  const updated = mutator(store) ?? store;
  await writeStore(updated);
  return updated;
}

function emptyStore(): AuroraStore {
  return {
    users: [],
    opportunities: [],
    partnerProfiles: [],
    grantApplications: [],
    grantChecklistItems: [],
    financeRecords: [],
    approvalRequests: [],
    documents: [],
    automationTasks: []
  };
}

async function initializeRuntimeStore(): Promise<void> {
  await mkdir(dirname(dataFile), { recursive: true });
  if (existsSync(seedFile) && seedFile !== dataFile) {
    await copyFile(seedFile, dataFile);
    return;
  }

  await writeStore(emptyStore());
}

function normalizeStore(store: Partial<AuroraStore>): AuroraStore {
  return {
    users: store.users ?? [],
    opportunities: store.opportunities ?? [],
    partnerProfiles: store.partnerProfiles ?? [],
    grantApplications: store.grantApplications ?? [],
    grantChecklistItems: normalizeChecklist(store.grantChecklistItems ?? []),
    financeRecords: store.financeRecords ?? [],
    approvalRequests: store.approvalRequests ?? [],
    documents: store.documents ?? [],
    automationTasks: store.automationTasks ?? []
  };
}

function normalizeChecklist(items: GrantChecklistItem[]): GrantChecklistItem[] {
  return items.map((item) => ({
    ...item,
    status: item.status === "complete" || item.status === "missing" ? item.status : "needs-review"
  }));
}
