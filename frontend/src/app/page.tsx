import Link from "next/link";
import { Code } from "@/components/Code";
import { Logo } from "@/components/Logo";

const REPO = "https://github.com/Aspect022/DevCentral";

const PARTS = [
  ["Board", "/board", "Tasks by project, sorted by priority and due date. Drag them across, or change the column when you edit one."],
  ["Snippets", "/snippets", "Code you keep looking up, highlighted and tagged. Search looks inside the code too."],
  ["Ideas", "/ideas", "One line is enough. When an idea is ready, turn it into a task and it moves to the board."],
  ["Reviews", "/reviews", "Open any public pull request, note what you think of each file and copy it all as one comment."],
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <header className="bar clear">
          <Link href="/" className="brand"><Logo />DevCentral</Link>
          <nav aria-label="Main"><a href={REPO}>GitHub</a></nav>
          <Link className="button dark" href="/board">Open workspace</Link>
        </header>
        <div className="hero-body">
          <div className="pitch">
            <h1>The rest of your work, next to your code</h1>
            <p>Tasks, snippets, ideas and pull request notes in one place, with one search across all of them.</p>
            <Link className="button dark big" href="/board">Try it without an account</Link>
          </div>
          <div className="desk" aria-hidden="true">
            <div className="paper p-code"><b>Fetch with a timeout</b><Code language="typescript" code={"const response = await fetch(url, {\n  signal: AbortSignal.timeout(5000),\n});"} /></div>
            <div className="paper p-task"><b>Cache the forecast for ten minutes</b><span className="high">High priority</span></div>
            <div className="paper p-idea"><b>Tell me when to leave to stay dry</b><span>Compare the hourly rain with my walk home.</span></div>
            <div className="paper p-diff"><b>forecast.ts</b><pre className="code diff"><code><span className="del">{"-  return get(city);\n"}</span><span className="add">{"+  return cache.get(city)\n"}</span><span className="add">{"+    ?? cache.set(city, await get(city));\n"}</span></code></pre><span className="scribble">What clears this?</span></div>
          </div>
        </div>
      </div>
      <main>
        <section className="parts">
          {PARTS.map(([name, href, about]) => (
            <Link key={name} href={href}><h2>{name}</h2><p>{about}</p></Link>
          ))}
        </section>
        <section className="where">
          <h2>Your workspace starts in your browser</h2>
          <div>
            <p>Nothing is sent anywhere until you sign in. If the site has a server behind it, signing in with GitHub saves your workspace to your account so you can use it on other computers. DevCentral only reads your public profile.</p>
            <p>It&apos;s open source, and you can run your own copy. <a href={`${REPO}#run-it`}>See how</a></p>
          </div>
        </section>
      </main>
      <footer className="foot dark">DevCentral by <a href="https://github.com/Aspect022">Jayesh R L</a></footer>
    </>
  );
}
