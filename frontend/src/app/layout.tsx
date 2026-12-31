import "@fontsource-variable/jetbrains-mono/index.css";
import "@fontsource-variable/schibsted-grotesk/index.css";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "DevCentral", template: "%s · DevCentral" },
  description: "Keep your tasks, snippets, ideas and pull request notes in one place. No account needed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
