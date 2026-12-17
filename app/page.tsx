import type { Metadata, Viewport } from "next";
import { getStore } from "@/lib/db";
import { Experience } from "@/components/experience/experience";

export const revalidate = 60;

export const viewport: Viewport = {
  themeColor: "#06080A",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "SIG-TEL — The line never sleeps",
  description:
    "An immersive journey through SIG-TEL's world: railway signalling and telecommunications engineering — interlocking, level crossings, axle counters, IP-MPLS, SDH, OFC, CCTV and long-term maintenance. Incorporated 2010, Navi Mumbai.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const projects = await getStore().listProjects();
  const published = projects.filter((project) => project.published);

  return <Experience projects={published} />;
}
