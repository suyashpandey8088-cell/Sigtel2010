"use client";

import { usePathname } from "next/navigation";

/**
 * The home route is a self-contained immersive experience with its own
 * navigation, cursor and closing footer. Keep the light editorial chrome off
 * that route only.
 */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <>{children}</>;
}
