import { Suspense } from "react";
import { Shell } from "@/components/Shell";
import { WorkspaceProvider } from "@/lib/workspace";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceProvider><Shell><Suspense>{children}</Suspense></Shell></WorkspaceProvider>;
}
