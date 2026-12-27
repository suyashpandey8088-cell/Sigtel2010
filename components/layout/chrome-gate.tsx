"use client";

import { usePathname } from "next/navigation";

const BARE_ROUTES = ["/", "/reveal", "/academy"];

/**
 * The home route is a self-contained immersive experience with its own
 * navigation, cursor and closing footer, and /reveal is a dark screening room
 * for the Victory Always Academy film. /academy is the immersive academy
 * experience, which carries its own top bar, chapter rail, cursor and finale.
 * Keep the light editorial chrome off all three.
 */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname && BARE_ROUTES.includes(pathname)) return null;
  return <>{children}</>;
}
