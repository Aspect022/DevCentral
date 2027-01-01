"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { downloadBackup } from "@/lib/backup";
import { useWorkspace } from "@/lib/workspace";
import { Logo } from "./Logo";

const PAGES = [["/board", "Board"], ["/snippets", "Snippets"], ["/ideas", "Ideas"], ["/reviews", "Reviews"]] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { user, signIn, examples, error, waiting, clearExamples, bringIn, signOut, dismissError } = useWorkspace();

  // The notice about the examples goes with the first change. Another takes its place until the next page,
  // because a page that moves between pressing and letting go of the mouse loses the click.
  const [had, setHad] = useState(examples);
  const [yours, setYours] = useState("");
  if (had && !examples) { setHad(false); setYours(path); }
  if (yours && yours !== path) setYours("");

  return (
    <>
      <header className="bar">
        <Link href="/" className="brand"><Logo />DevCentral</Link>
        <nav aria-label="Workspace">
          {PAGES.map(([href, name]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{name}</Link>)}
        </nav>
        <div className="account">
          <Find />
          {user
            ? <button className="textual" onClick={() => void signOut()} title={`Signed in as ${user.login}`}>Sign out</button>
            : signIn && <a className="button dark" href="/api/auth/login">Sign in with GitHub</a>}
        </div>
      </header>
      <main className="work">
        {error && <p className="notice bad" role="alert">{error} <button className="textual" onClick={dismissError}>Dismiss</button></p>}
        {examples && <p className="notice">These are examples to try. <button className="textual" onClick={clearExamples}>Start with an empty workspace</button></p>}
        {yours === path && !user && <p className="notice">Your changes are saved in this browser. <button className="textual" onClick={() => setYours("")}>Got it</button></p>}
        {waiting > 0 && (
          <p className="notice">This browser has {waiting} item{waiting > 1 ? "s" : ""} from before you signed in.{" "}
            <button className="textual" onClick={() => void bringIn()}>Move {waiting > 1 ? "them" : "it"} to your account</button></p>
        )}
        {children}
      </main>
      <footer className="foot with-backup">
        <span>{user ? `Saved to ${user.login}'s account.` : "Saved in this browser only. Keep a backup, because clearing its data deletes your workspace."}</span>
        <Backup />
      </footer>
    </>
  );
}

/** Saves the workspace as a file, and opens one again. */
function Backup() {
  const { data, restore } = useWorkspace();
  const [said, setSaid] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function open(file?: File) {
    if (!file) return;
    const back = await restore(file);
    setSaid(back === null ? "" : back === 0 ? "Everything in it is already here." : `${back} item${back === 1 ? "" : "s"} brought back.`);
    if (back === null) scrollTo({ top: 0 });
  }

  return (
    <span className="backup">
      <span role="status">{said}</span>
      <button className="textual" onClick={() => { downloadBackup(data); setSaid("Backup downloaded."); }}>Download a backup</button>
      <button className="textual" onClick={() => input.current?.click()}>Open a backup</button>
      <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Backup file"
        onChange={(event) => { void open(event.target.files?.[0]); event.target.value = ""; }} />
    </span>
  );
}

/** Searches everything in the workspace. Opens with Ctrl K or Cmd K. */
function Find() {
  const { data } = useWorkspace();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    };
    addEventListener("keydown", open);
    return () => removeEventListener("keydown", open);
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const all = [
    ...data.tasks.map((task) => ({ kind: "Task", title: task.title, body: task.note, href: `/board?open=${task.id}`, id: task.id })),
    ...data.snippets.map((snippet) => ({ kind: "Snippet", title: snippet.title, body: [snippet.language, ...snippet.tags, snippet.code].join(" "), href: `/snippets?open=${snippet.id}`, id: snippet.id })),
    ...data.ideas.map((idea) => ({ kind: "Idea", title: idea.title, body: idea.note, href: `/ideas?open=${idea.id}`, id: idea.id })),
    ...data.reviews.map((review) => ({ kind: "Review", title: review.title, body: [review.repo, review.author, ...Object.values(review.notes)].join(" "), href: `/reviews?open=${review.id}`, id: review.id })),
  ];
  const found = words.length ? all.filter((item) => words.every((word) => `${item.title} ${item.body}`.toLowerCase().includes(word))).slice(0, 12) : [];
  const go = (href: string) => { dialog.current?.close(); router.push(href); };

  return (
    <>
      <button className="button find" onClick={() => dialog.current?.showModal()}>Find <kbd>Ctrl K</kbd></button>
      <dialog ref={dialog} className="finder" aria-label="Find anything" onClose={() => setQuery("")}>
        <form onSubmit={(event) => { event.preventDefault(); if (found[0]) go(found[0].href); }}>
          <label htmlFor="find">Find a task, snippet, idea or review</label>
          <input id="find" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" autoFocus />
        </form>
        <ul>{found.map((item) => (
          <li key={item.id}><button onClick={() => go(item.href)}><strong>{item.title}</strong><span>{item.kind}</span></button></li>
        ))}</ul>
        {words.length > 0 && found.length === 0 && <p>Nothing matches “{query}”.</p>}
      </dialog>
    </>
  );
}
