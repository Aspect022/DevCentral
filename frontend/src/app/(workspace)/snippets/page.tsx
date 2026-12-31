import type { Metadata } from "next";
import { Snippets } from "@/components/Snippets";

export const metadata: Metadata = { title: "Snippets" };

export default function Page() {
  return <Snippets />;
}
