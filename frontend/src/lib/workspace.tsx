"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { merge, readBackup } from "./backup";
import { samples } from "./samples";
import type { Collection, Fields, Idea, Task, Workspace } from "./types";

const KEY = "devcentral.workspace";
const SAMPLE_KEY = "devcentral.samples";
const COLLECTIONS: Collection[] = ["projects", "snippets", "tasks", "ideas", "reviews"];
export const empty = (): Workspace => ({ snippets: [], projects: [], tasks: [], ideas: [], reviews: [] });

export interface User {
  login: string;
  avatar: string;
}

interface Value {
  data: Workspace;
  user: User | null;
  signIn: boolean;
  /** True while the workspace only holds the examples from the first visit. */
  examples: boolean;
  error: string;
  /** Items saved in this browser before signing in. */
  waiting: number;
  add<C extends Collection>(collection: C, fields: Fields<C>): string;
  change<C extends Collection>(collection: C, id: string, fields: Partial<Fields<C>>): void;
  remove(collection: Collection, id: string): void;
  /** Puts an idea on the board, in the given project or in a new one with this name. */
  plan(ideaId: string, projectId: string, newProject: string): void;
  clearExamples(): void;
  bringIn(): Promise<void>;
  /** Adds what is in a backup file, and returns how many items came back. */
  restore(file: File): Promise<number | null>;
  signOut(): Promise<void>;
  dismissError(): void;
}

const Context = createContext<Value | null>(null);

export function useWorkspace(): Value {
  const value = useContext(Context);
  if (!value) throw new Error("useWorkspace needs a WorkspaceProvider");
  return value;
}

function readLocal(): { data: Workspace; examples: boolean } {
  const saved = localStorage.getItem(KEY);
  if (saved) return { data: { ...empty(), ...JSON.parse(saved) }, examples: localStorage.getItem(SAMPLE_KEY) === "1" };
  const data = samples();
  localStorage.setItem(KEY, JSON.stringify(data));
  localStorage.setItem(SAMPLE_KEY, "1");
  return { data, examples: true };
}

/** Saves run one at a time, because a task must not arrive before its project. */
let queue: Promise<void> = Promise.resolve();

const count = (data: Workspace) => COLLECTIONS.reduce((total, name) => total + data[name].length, 0);

async function send(method: "PUT" | "DELETE", collection: Collection, id: string, item?: object) {
  const response = await fetch(`/api/${collection}/${id}`, {
    method, headers: { "Content-Type": "application/json" }, body: item && JSON.stringify(item),
  });
  if (response.ok) return;
  const problem = await response.json().catch(() => null);
  throw new Error(response.status === 401 ? "Your session has ended. Sign in again."
    : typeof problem?.detail === "string" ? problem.detail : "That change couldn't be saved. Check your connection and try again.");
}

function withoutId<T extends { id: string }>(item: T): Omit<T, "id"> {
  const { id: _, ...rest } = item;
  return rest;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ data: Workspace; user: User | null; signIn: boolean; examples: boolean; waiting: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    (async () => {
      const account = await fetch("/api/auth/me").then((response) => (response.ok ? response.json() : null)).catch(() => null);
      const local = readLocal();
      let next = { ...local, user: null as User | null, signIn: Boolean(account?.signIn), waiting: 0 };
      if (account?.user) {
        const response = await fetch("/api/workspace");
        if (response.ok) {
          next = {
            data: { ...empty(), ...(await response.json()) }, user: account.user, signIn: true, examples: false,
            waiting: local.examples ? 0 : count(local.data),
          };
        }
      }
      if (!current) return;
      setState(next);
      const signin = new URLSearchParams(location.search).get("signin");
      if (signin) {
        setError(signin === "unavailable" ? "GitHub didn't answer. Try signing in again in a minute." : "Signing in didn't work. Try again.");
        history.replaceState(null, "", location.pathname);
      }
    })().catch(() => { if (current) setState({ data: empty(), user: null, signIn: false, examples: false, waiting: 0 }); });
    return () => { current = false; };
  }, []);

  const value = useMemo<Value | null>(() => {
    if (!state) return null;
    const { data, user } = state;

    /** Shows the change at once, then saves it. If saving fails, what the server has comes back. */
    const commit = (next: Workspace, save: () => Promise<void>) => {
      setState({ ...state, data: next, examples: false });
      if (!user) {
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
          localStorage.setItem(SAMPLE_KEY, "0");
        } catch {
          setError("This browser is out of space, so the change wasn't saved.");
        }
        return;
      }
      queue = queue.then(save).catch(async (problem: Error) => {
        setError(problem.message);
        const saved = await fetch("/api/workspace").then((response) => (response.ok ? response.json() : null)).catch(() => null);
        if (saved) setState((latest) => latest && { ...latest, data: { ...empty(), ...saved } });
      });
    };

    return {
      ...state,
      error,
      add(collection, fields) {
        const now = new Date().toISOString();
        const item = { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
        commit({ ...data, [collection]: [item, ...data[collection]] }, () => send("PUT", collection, item.id, withoutId(item)));
        return item.id;
      },
      change(collection, id, fields) {
        const old = data[collection].find((candidate) => candidate.id === id);
        if (!old) return;
        const item = { ...old, ...fields, updatedAt: new Date().toISOString() };
        commit(
          { ...data, [collection]: data[collection].map((candidate) => (candidate.id === id ? item : candidate)) },
          () => send("PUT", collection, id, withoutId(item)),
        );
      },
      remove(collection, id) {
        const next = { ...data, [collection]: data[collection].filter((item) => item.id !== id) };
        if (collection === "projects") next.tasks = next.tasks.filter((task) => task.projectId !== id);
        commit(next, () => send("DELETE", collection, id));
      },
      plan(ideaId, projectId, newProject) {
        const old = data.ideas.find((candidate) => candidate.id === ideaId);
        if (!old) return;
        const now = new Date().toISOString();
        const fresh = () => ({ id: crypto.randomUUID(), createdAt: now, updatedAt: now });
        const project = projectId ? null : { ...fresh(), name: newProject };
        const task: Task = { ...fresh(), projectId: project?.id ?? projectId, title: old.title, note: old.note, status: "todo", priority: "normal", due: "" };
        const idea: Idea = { ...old, stage: "planned", updatedAt: now };
        commit(
          {
            ...data, projects: project ? [project, ...data.projects] : data.projects, tasks: [task, ...data.tasks],
            ideas: data.ideas.map((candidate) => (candidate.id === ideaId ? idea : candidate)),
          },
          async () => {
            if (project) await send("PUT", "projects", project.id, withoutId(project));
            await send("PUT", "tasks", task.id, withoutId(task));
            await send("PUT", "ideas", ideaId, withoutId(idea));
          },
        );
      },
      clearExamples: () => commit(empty(), async () => {}),
      async bringIn() {
        const local = readLocal().data;
        try {
          for (const name of COLLECTIONS) {
            for (const item of local[name]) await send("PUT", name, item.id, withoutId(item));
          }
          localStorage.setItem(KEY, JSON.stringify(empty()));
          const saved = await fetch("/api/workspace").then((response) => response.json());
          setState({ ...state, data: { ...empty(), ...saved }, waiting: 0 });
        } catch (problem) {
          setError((problem as Error).message);
        }
      },
      async restore(file) {
        setError("");
        try {
          // The examples make room for your own work.
          const { data: next, changed } = merge(state.examples ? empty() : data, await readBackup(file));
          commit(next, async () => {
            for (const [collection, item] of changed) await send("PUT", collection, item.id, withoutId(item));
          });
          return changed.length;
        } catch (problem) {
          setError((problem as Error).message);
          return null;
        }
      },
      async signOut() {
        await fetch("/api/auth/logout", { method: "POST" });
        location.reload();
      },
      dismissError: () => setError(""),
    };
  }, [state, error]);

  return <Context.Provider value={value}>{value ? children : <p className="loading" role="status">Opening your workspace…</p>}</Context.Provider>;
}
