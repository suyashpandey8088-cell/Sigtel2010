import type { Metadata } from "next";
import { RevealFilm } from "@/components/reveal/reveal-film";
import "./reveal.css";

export const metadata: Metadata = {
  title: "The Rise of Excellence — Victory Always Academy",
  description:
    "A twelve-second cinematic logo reveal for Victory Always Academy: molten gold traces the shield, the VA monogram and laurel wreath assemble leaf by leaf, and the wordmark settles into a held final frame.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "The Rise of Excellence — Victory Always Academy",
    description:
      "A twelve-second cinematic brand reveal, built frame by frame from the supplied crest.",
    type: "video.other",
  },
};

export default function RevealPage() {
  return (
    <main className="reveal-page">
      <RevealFilm />
    </main>
  );
}
