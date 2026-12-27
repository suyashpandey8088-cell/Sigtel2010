"use client";

import { usePathname } from "next/navigation";

/**
 * Keeps the marketing chrome (footer) out of the admin control room and out of
 * the full-bleed reveal screening room.
 */
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  if (pathname === "/reveal") return null;
  return <>{children}</>;
}
