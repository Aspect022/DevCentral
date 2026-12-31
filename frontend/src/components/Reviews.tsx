"use client";

import { useEffect, useState } from "react";
import { loadPull, parsePull, type Pull, type PullFile } from "@/lib/github";
import type { Review, ReviewStatus } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace";
import { useOpen } from "./useOpen";

const STATUS: Record<ReviewStatus, string> = { open: "Reviewing", changes: "Needs changes", approved: "Looks good" };
const LONG = 400;

export function Reviews() {
  const { data, add } = useWorkspace();
  const [open, setOpen] = useOpen();
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = data.reviews.find((review) => review.id === open) ?? data.reviews[0];

  async function start(event: React.FormEvent) {
    event.preventDefault();
    const found = parsePull(link);
    if (!found) return setError("Paste a pull request link, such as https://github.com/owner/repo/pull/12.");
    const existing = data.reviews.find((review) => review.repo.toLowerCase() === found.repo.toLowerCase() && review.number === found.number);
    setError("");
    if (existing) {
      setOpen(existing.id);
      return setLink("");
    }
    setBusy(true);
    try {
      const pull = await loadPull(found.repo, found.number);
      setOpen(add("reviews", { ...found, title: pull.title.slice(0, 200), author: pull.author, status: "open", notes: {} }));
      setLink("");
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="title"><h1>Reviews</h1></div>
      <form className="jot" onSubmit={(event) => void start(event)}>
        <label htmlFor="link">Public pull request on GitHub</label>
        <div>
          <input id="link" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://github.com/owner/repo/pull/12" required
            aria-invalid={error ? true : undefined} aria-describedby={error ? "link-error" : undefined} />
          <button className="button dark" disabled={busy}>{busy ? "Opening…" : "Start review"}</button>
        </div>
        {error && <p id="link-error" className="bad" role="alert">{error}</p>}
      </form>
      {!current ? <p className="none wide">Read the changes here, note what you think of each file, then copy it all as one comment.</p> : (
        <div className="split">
          <ul className="index">{data.reviews.map((review) => (
            <li key={review.id}>
              <button aria-current={review.id === current.id || undefined} onClick={() => setOpen(review.id)}>
                <strong>{review.title}</strong><span>{review.repo}#{review.number}, {STATUS[review.status].toLowerCase()}</span>
              </button>
            </li>
          ))}</ul>
          <Sheet key={current.id} review={current} onDeleted={() => setOpen(null)} />
        </div>
      )}
    </>
  );
}

function Sheet({ review, onDeleted }: { review: Review; onDeleted: () => void }) {
  const { change, remove } = useWorkspace();
  const [pull, setPull] = useState<Pull | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let current = true;
    loadPull(review.repo, review.number).then((loaded) => current && setPull(loaded), (problem: Error) => current && setError(problem.message));
    return () => { current = false; };
  }, [review.repo, review.number]);

  const note = (path: string, value: string) => {
    if ((review.notes[path] ?? "") === value) return;
    const { [path]: _, ...rest } = review.notes;
    change("reviews", review.id, { notes: value ? { ...rest, [path]: value } : rest });
  };

  async function copy() {
    const { "": overall, ...files } = review.notes;
    const comment = [`**${STATUS[review.status]}**`, overall, ...Object.entries(files).map(([path, value]) => `**\`${path}\`**\n\n${value}`)].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(comment);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="sheet">
      <div className="sheet-head">
        <h2>{review.title}</h2>
        <button className="button" onClick={() => void copy()}><span aria-live="polite">{copied ? "Copied" : "Copy as comment"}</span></button>
      </div>
      <p className="facts">
        <a href={`https://github.com/${review.repo}/pull/${review.number}`}>{review.repo}#{review.number}</a> by {review.author}
        {pull && <>, {pull.state}. {pull.changedFiles} file{pull.changedFiles === 1 ? "" : "s"}, <span className="plus">+{pull.additions}</span> <span className="minus">−{pull.deletions}</span></>}
      </p>
      <div className="chips" role="group" aria-label="Your verdict">
        {(Object.keys(STATUS) as ReviewStatus[]).map((status) => (
          <button key={status} aria-pressed={review.status === status} onClick={() => change("reviews", review.id, { status })}>{STATUS[status]}</button>
        ))}
      </div>
      <label htmlFor="overall">Overall note</label>
      <textarea id="overall" rows={3} defaultValue={review.notes[""]} maxLength={20000} onBlur={(event) => note("", event.target.value.trim())} />
      {error && <p className="bad" role="alert">{error} Your notes are still here.</p>}
      {!pull && !error && <p className="none" role="status">Getting the changes from GitHub…</p>}
      {pull?.files.map((file) => <FileChange key={file.filename} file={file} value={review.notes[file.filename] ?? ""} onNote={(value) => note(file.filename, value)} />)}
      {pull && pull.changedFiles > pull.files.length && <p className="none">Only the first {pull.files.length} files are shown. See the rest on GitHub.</p>}
      <button className="textual danger" onClick={() => { remove("reviews", review.id); onDeleted(); }}>Delete review</button>
    </article>
  );
}

function FileChange({ file, value, onNote }: { file: PullFile; value: string; onNote: (value: string) => void }) {
  const [open, setOpen] = useState(Boolean(value));
  const lines = file.patch?.split("\n") ?? [];
  return (
    <details className="file" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary><span className="path">{file.filename}</span>{value && <span className="noted">Noted</span>}<span className="plus">+{file.additions}</span> <span className="minus">−{file.deletions}</span></summary>
      {open && (
        <>
          <label htmlFor={`note-${file.filename}`}>Note on this file</label>
          <textarea id={`note-${file.filename}`} rows={2} defaultValue={value} maxLength={20000} onBlur={(event) => onNote(event.target.value.trim())} />
          {lines.length ? (
            <pre className="code diff" tabIndex={0}><code>{lines.slice(0, LONG).map((line, i) => (
              <span key={i} className={line.startsWith("+") ? "add" : line.startsWith("-") ? "del" : line.startsWith("@@") ? "hunk" : undefined}>{line || " "}{"\n"}</span>
            ))}</code></pre>
          ) : <p className="none">GitHub doesn&apos;t show this file&apos;s changes: it&apos;s too large or not text.</p>}
          {lines.length > LONG && <p className="none">The first {LONG} lines are shown.</p>}
        </>
      )}
    </details>
  );
}
