"use client";

import { useState } from "react";
import type { Snippet } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace";
import { Code, LANGUAGES } from "./Code";
import { Dialog, text } from "./Dialog";
import { useOpen } from "./useOpen";

export function Snippets() {
  const { data, add, change, remove } = useWorkspace();
  const [open, setOpen] = useOpen();
  const [editing, setEditing] = useState<Snippet | "new" | null>(null);
  const [tag, setTag] = useState("");
  const [copied, setCopied] = useState("");

  const tags = [...new Set(data.snippets.flatMap((snippet) => snippet.tags))].sort();
  const shown = data.snippets.filter((snippet) => !tag || snippet.tags.includes(tag));
  const current = data.snippets.find((snippet) => snippet.id === open) ?? shown[0];
  const old = editing !== "new" ? editing : null;

  async function copy(snippet: Snippet) {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(snippet.id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  return (
    <>
      <div className="title">
        <h1>Snippets</h1>
        {tags.length > 0 && (
          <div className="chips" role="group" aria-label="Filter by tag">
            <button aria-pressed={!tag} onClick={() => setTag("")}>All</button>
            {tags.map((name) => <button key={name} aria-pressed={tag === name} onClick={() => setTag(tag === name ? "" : name)}>{name}</button>)}
          </div>
        )}
        <button className="button dark" onClick={() => setEditing("new")}>New snippet</button>
      </div>

      {!current ? <p className="none wide">Save a piece of code you keep looking up. You can find it later by its title, tags or contents.</p> : (
        <div className="split">
          <ul className="index">{shown.map((snippet) => (
            <li key={snippet.id}>
              <button aria-current={snippet.id === current.id || undefined} onClick={() => setOpen(snippet.id)}>
                <strong>{snippet.title}</strong><span>{[snippet.language, ...snippet.tags].join(", ")}</span>
              </button>
            </li>
          ))}</ul>
          <article className="sheet">
            <div className="sheet-head">
              <h2>{current.title}</h2>
              <button className="button" onClick={() => void copy(current)}><span aria-live="polite">{copied === current.id ? "Copied" : "Copy"}</span></button>
              <button className="button" onClick={() => setEditing(current)}>Edit</button>
            </div>
            <Code code={current.code} language={current.language} />
          </article>
        </div>
      )}

      {editing && (
        <Dialog title={old ? "Edit snippet" : "New snippet"} action={old ? "Save changes" : "Save snippet"} onClose={() => setEditing(null)}
          onSubmit={(form) => {
            const fields = {
              title: text(form, "title"), language: text(form, "language"), code: String(form.get("code")).replaceAll("\r\n", "\n"),
              tags: [...new Set(text(form, "tags").split(",").map((name) => name.trim().toLowerCase().slice(0, 40)).filter(Boolean))],
            };
            if (old) change("snippets", old.id, fields);
            else setOpen(add("snippets", fields));
            setTag("");
          }}
          onDelete={old ? { label: "Delete snippet", run: () => { remove("snippets", old.id); setOpen(null); } } : undefined}>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" defaultValue={old?.title} required maxLength={200} />
          <label htmlFor="code">Code</label>
          <textarea id="code" name="code" className="mono" rows={11} defaultValue={old?.code} required maxLength={100000} spellCheck={false} />
          <div className="pair">
            <div><label htmlFor="language">Language</label>
              <select id="language" name="language" defaultValue={old?.language ?? "typescript"}>{LANGUAGES.map((name) => <option key={name}>{name}</option>)}</select></div>
            <div><label htmlFor="tags">Tags, separated by commas</label><input id="tags" name="tags" defaultValue={old?.tags.join(", ")} /></div>
          </div>
        </Dialog>
      )}
    </>
  );
}
