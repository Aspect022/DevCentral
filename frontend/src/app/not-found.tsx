import Link from "next/link";

export default function NotFound() {
  return <main className="blank lone"><h1>This page doesn&apos;t exist</h1><p>The link may be old or mistyped.</p><Link className="button dark" href="/board">Open workspace</Link></main>;
}
