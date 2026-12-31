import type { Metadata } from "next";
import { Ideas } from "@/components/Ideas";

export const metadata: Metadata = { title: "Ideas" };

export default function Page() {
  return <Ideas />;
}
