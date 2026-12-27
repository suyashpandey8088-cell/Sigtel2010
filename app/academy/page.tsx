import type { Metadata } from "next";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "./academy.css";
import { AcademyExperience } from "@/components/academy/experience";

export const metadata: Metadata = {
  title: "Victory Always Academy — the immersive experience",
  description:
    "Victory is not a destination. It's a mindset. Scroll through the Victory Always Academy: a cinematic journey across the climb, the disciplines, the wall and the invitation.",
  alternates: { canonical: "/academy" },
  openGraph: {
    type: "website",
    title: "Victory Always Academy",
    description: "Victory is not a destination. It's a mindset.",
    url: "/academy",
    images: [{ url: "/academy/library-hall.jpg", width: 1672, height: 941, alt: "The reading room" }],
  },
  robots: { index: true, follow: true },
};

export default function AcademyPage() {
  return <AcademyExperience />;
}
