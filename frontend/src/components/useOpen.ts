"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** The item that is open, kept in the address so that find, reload and Back work. */
export function useOpen(): [string | null, (id: string | null) => void] {
  const path = usePathname();
  const router = useRouter();
  const open = useSearchParams().get("open");
  return [open, (id) => router.replace(id ? `${path}?open=${id}` : path, { scroll: false })];
}
