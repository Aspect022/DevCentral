import type { Collection, Item, Workspace } from "./types";

const LIMIT = 20 * 1024 * 1024;
const isText = (value: unknown): value is string => typeof value === "string";
const oneOf = (...allowed: string[]) => (value: unknown) => isText(value) && allowed.includes(value);
const isNotes = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value) && Object.values(value).every(isText);

/** What every item needs, so that a damaged file can't break a page. */
const SHAPES: Record<Collection, Record<string, (value: unknown) => boolean>> = {
  projects: { name: isText },
  tasks: { projectId: isText, title: isText, note: isText, status: oneOf("todo", "doing", "done"), priority: oneOf("low", "normal", "high"), due: isText },
  snippets: { title: isText, language: isText, code: isText, tags: (value) => Array.isArray(value) && value.every(isText) },
  ideas: { title: isText, note: isText, stage: oneOf("new", "exploring", "planned", "dropped") },
  reviews: { repo: isText, number: (value) => Number.isInteger(value), title: isText, author: isText, status: oneOf("open", "changes", "approved"), notes: isNotes },
};
const NAMES = Object.keys(SHAPES) as Collection[];

/** Saves the workspace as a file on this computer. */
export function downloadBackup(data: Workspace) {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "devcentral", savedAt: new Date().toISOString(), ...data }, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `devcentral-${new Date().toLocaleDateString("sv")}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Reads a backup file. Throws with a message people can read. */
export async function readBackup(file: File): Promise<Workspace> {
  if (file.size > LIMIT) throw new Error("This file is too large to be a DevCentral backup.");
  let found: Record<string, unknown>;
  try {
    found = JSON.parse(await file.text());
    if (found?.app !== "devcentral") throw new Error();
  } catch {
    throw new Error("This isn't a DevCentral backup. Choose a file that you downloaded here.");
  }
  const clean = {} as Record<Collection, Item[]>;
  for (const name of NAMES) {
    const shape = { id: isText, createdAt: isText, updatedAt: isText, ...SHAPES[name] };
    const list = Array.isArray(found[name]) ? (found[name] as Record<string, unknown>[]) : [];
    if (!list.every((item) => item && Object.entries(shape).every(([key, fits]) => fits(item[key])))) throw new Error("This backup is damaged, so nothing was changed.");
    clean[name] = list.map((item) => Object.fromEntries(Object.keys(shape).map((key) => [key, item[key]])) as unknown as Item);
  }
  return clean as unknown as Workspace;
}

/** Adds the backup to what is here. If an item is in both, the one that was changed last wins. */
export function merge(here: Workspace, backup: Workspace): { data: Workspace; changed: [Collection, Item][] } {
  const data = { ...here } as Record<Collection, Item[]>;
  const changed: [Collection, Item][] = [];
  for (const name of NAMES) {
    const items = new Map<string, Item>(data[name].map((item) => [item.id, item]));
    for (const item of backup[name] as Item[]) {
      const old = items.get(item.id);
      if (old && Date.parse(old.updatedAt) >= Date.parse(item.updatedAt)) continue;
      items.set(item.id, item);
      changed.push([name, item]);
    }
    data[name] = [...items.values()];
  }
  const projects = new Set(data.projects.map((project) => project.id));
  const lost = (item: Item) => !projects.has((item as Workspace["tasks"][number]).projectId);
  data.tasks = data.tasks.filter((task) => !lost(task));
  return { data: data as unknown as Workspace, changed: changed.filter(([name, item]) => name !== "tasks" || !lost(item)) };
}
