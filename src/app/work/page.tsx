import type { Metadata } from "next";
import GlassHero from "@/components/GlassHero";
import ProjectIndex from "@/components/ProjectIndex";
import Manifesto from "@/components/Manifesto";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Index — Urvashi",
  description: "Selected work — PR, photography, film & writing.",
};

export default function IndexPage() {
  return (
    <main>
      <GlassHero />

      <ProjectIndex />
      <Manifesto />
      <Footer />
    </main>
  );
}
