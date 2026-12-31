"use client";

import { useState } from "react";
import type { Idea, Stage } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace";
import { Dialog, text } from "./Dialog";
import { useOpen } from "./useOpen";

const STAGES: Record<Stage, string> = { new: "New", exploring: "Exploring", planned: "Planned", dropped: "Dropped" };

export function Ideas() {
  const { data, add, change, remove } = useWorkspace();
  const [open, setOpen] = useOpen();
  const [planning, setPlanning] = useState<Idea | null>(null);
  const opened = data.ideas.find((idea) => idea.id === open);
  const order = Object.keys(STAGES);
  const ideas = [...data.ideas].sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage) || b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <div className="title"><h1>Ideas</h1></div>
      <form className="jot" onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const title = text(new FormData(form), "idea");
        if (title) add("ideas", { title, note: "", stage: "new" });
        form.reset();
      }}>
        <label htmlFor="idea">Write it down before it goes</label>
        <div><input id="idea" name="idea" maxLength={200} autoComplete="off" required /><button className="button dark">Keep idea</button></div>
      </form>

      {ideas.length === 0 && <p className="none wide">No ideas yet. A single line is enough.</p>}
      <ul className="wall">{ideas.map((idea) => (
        <li key={idea.id} className={`note ${idea.stage}`}>
          <button onClick={() => setOpen(idea.id)}><strong>{idea.title}</strong>{idea.note && <span>{idea.note}</span>}</button>
          <div>
            <span>{STAGES[idea.stage]}</span>
            {(idea.stage === "new" || idea.stage === "exploring") && <button className="textual" onClick={() => setPlanning(idea)}>Turn into a task</button>}
          </div>
        </li>
      ))}</ul>

      {opened && (
        <Dialog key={opened.id} title="Edit idea" action="Save changes" onClose={() => setOpen(null)}
          onSubmit={(form) => change("ideas", opened.id, { title: text(form, "title"), note: text(form, "note"), stage: text(form, "stage") as Stage })}
          onDelete={{ label: "Delete idea", run: () => remove("ideas", opened.id) }}>
          <label htmlFor="title">Idea</label>
          <input id="title" name="title" defaultValue={opened.title} required maxLength={200} />
          <label htmlFor="note">Note</label>
          <textarea id="note" name="note" rows={6} defaultValue={opened.note} maxLength={20000} />
          <label htmlFor="stage">Stage</label>
          <select id="stage" name="stage" defaultValue={opened.stage}>{Object.entries(STAGES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        </Dialog>
      )}
      {planning && <Plan idea={planning} onClose={() => setPlanning(null)} />}
    </>
  );
}

function Plan({ idea, onClose }: { idea: Idea; onClose: () => void }) {
  const { data, plan } = useWorkspace();
  return (
    <Dialog title="Turn into a task" action="Add to board" onClose={onClose} onSubmit={(form) => plan(idea.id, text(form, "project"), text(form, "name"))}>
      <p>“{idea.title}” goes to the To do column, and the idea is marked as planned.</p>
      {data.projects.length > 0 ? (
        <><label htmlFor="project">Project</label>
          <select id="project" name="project">{data.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></>
      ) : (
        <><label htmlFor="name">Name a project for it</label><input id="name" name="name" required maxLength={200} /></>
      )}
    </Dialog>
  );
}
