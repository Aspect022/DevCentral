"use client";

import { useState } from "react";
import type { Priority, Task, TaskStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace";
import { Dialog, text } from "./Dialog";
import { useOpen } from "./useOpen";

const COLUMNS: [TaskStatus, string][] = [["todo", "To do"], ["doing", "Doing"], ["done", "Done"]];
const RANK: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
const dayName = (due: string) => {
  const [year, month, day] = due.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export function Board() {
  const { data, add, change, remove } = useWorkspace();
  const [chosen, setChosen] = useState("");
  const [open, setOpen] = useOpen();
  const [adding, setAdding] = useState<"task" | "project" | "rename" | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);

  const opened = data.tasks.find((task) => task.id === open);
  const project = data.projects.find((candidate) => candidate.id === (opened?.projectId ?? chosen)) ?? data.projects[0];

  function saveTask(form: FormData, task?: Task) {
    const fields = {
      projectId: text(form, "project"), title: text(form, "title"), note: text(form, "note"), due: text(form, "due"),
      status: text(form, "status") as TaskStatus, priority: text(form, "priority") as Priority,
    };
    if (task) change("tasks", task.id, fields);
    else add("tasks", fields);
    setChosen(fields.projectId);
  }

  if (!project) {
    return (
      <div className="blank">
        <h1>Board</h1>
        <p>Tasks live in projects. Name your first one to start.</p>
        <form className="inline" onSubmit={(event) => {
          event.preventDefault();
          const name = text(new FormData(event.currentTarget), "name");
          if (name) add("projects", { name });
        }}>
          <label htmlFor="first">Project name</label>
          <input id="first" name="name" required maxLength={200} />
          <button className="button dark">Create project</button>
        </form>
      </div>
    );
  }

  const tasks = data.tasks.filter((task) => task.projectId === project.id)
    .sort((a, b) => RANK[a.priority] - RANK[b.priority] || (a.due || "9").localeCompare(b.due || "9") || a.createdAt.localeCompare(b.createdAt));

  return (
    <>
      <div className="title">
        <h1>Board</h1>
        <div className="projects">
          <label htmlFor="project-pick" className="hidden">Project</label>
          <select id="project-pick" value={project.id} onChange={(event) => { setChosen(event.target.value); setOpen(null); }}>
            {data.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <button className="textual" onClick={() => setAdding("rename")}>Edit project</button>
          <button className="textual" onClick={() => setAdding("project")}>New project</button>
        </div>
        <button className="button dark" onClick={() => setAdding("task")}>New task</button>
      </div>

      <div className="board">
        {COLUMNS.map(([status, name]) => {
          const items = tasks.filter((task) => task.status === status);
          return (
            <section key={status} className={`column ${status}${over === status ? " over" : ""}`} aria-label={name}
              onDragOver={(event) => { event.preventDefault(); if (over !== status) setOver(status); }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(null); }}
              onDrop={(event) => {
                event.preventDefault();
                setOver(null);
                const id = event.dataTransfer.getData("text/plain");
                if (tasks.some((task) => task.id === id && task.status !== status)) change("tasks", id, { status });
              }}>
              <h2>{name} <span>{items.length}</span></h2>
              <ul>{items.map((task) => (
                <li key={task.id}>
                  <button className="card" draggable onClick={() => setOpen(task.id)}
                    onDragStart={(event) => event.dataTransfer.setData("text/plain", task.id)}>
                    <strong>{task.title}</strong>
                    {task.note && <span className="clip">{task.note}</span>}
                    {(task.priority !== "normal" || task.due) && (
                      <span className="meta">
                        {task.priority !== "normal" && <span className={task.priority}>{task.priority === "high" ? "High priority" : "Low priority"}</span>}
                        {task.due && <span className={task.due < today() && status !== "done" ? "late" : ""}>{task.due < today() && status !== "done" ? "Was due" : "Due"} {dayName(task.due)}</span>}
                      </span>
                    )}
                  </button>
                </li>
              ))}</ul>
              {items.length === 0 && <p className="none">{status === "todo" ? "Nothing waiting." : status === "doing" ? "Drag a task here when you start it." : "Finished tasks land here."}</p>}
            </section>
          );
        })}
      </div>

      {(adding === "task" || opened) && (
        <Dialog key={opened?.id ?? "new"} title={opened ? "Edit task" : "New task"} action={opened ? "Save changes" : "Add task"}
          onSubmit={(form) => saveTask(form, opened)} onClose={() => { setAdding(null); setOpen(null); }}
          onDelete={opened && { label: "Delete task", run: () => remove("tasks", opened.id) }}>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" defaultValue={opened?.title} required maxLength={200} />
          <label htmlFor="note">Note</label>
          <textarea id="note" name="note" rows={4} defaultValue={opened?.note} maxLength={20000} />
          <div className="pair">
            <div><label htmlFor="status">Column</label>
              <select id="status" name="status" defaultValue={opened?.status ?? "todo"}>{COLUMNS.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></div>
            <div><label htmlFor="priority">Priority</label>
              <select id="priority" name="priority" defaultValue={opened?.priority ?? "normal"}><option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option></select></div>
            <div><label htmlFor="due">Due</label><input id="due" name="due" type="date" defaultValue={opened?.due} /></div>
            <div><label htmlFor="project">Project</label>
              <select id="project" name="project" defaultValue={project.id}>{data.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
          </div>
        </Dialog>
      )}
      {(adding === "project" || adding === "rename") && (
        <Dialog key={adding} title={adding === "rename" ? "Edit project" : "New project"} action={adding === "rename" ? "Save changes" : "Create project"}
          onSubmit={(form) => {
            const name = text(form, "name");
            if (adding === "rename") change("projects", project.id, { name });
            else setChosen(add("projects", { name }));
          }}
          onClose={() => setAdding(null)}
          onDelete={adding === "rename" ? { label: `Delete project${tasks.length ? ` and its ${tasks.length} task${tasks.length > 1 ? "s" : ""}` : ""}`, run: () => remove("projects", project.id) } : undefined}>
          <label htmlFor="name">Name</label>
          <input id="name" name="name" defaultValue={adding === "rename" ? project.name : ""} required maxLength={200} />
        </Dialog>
      )}
    </>
  );
}
