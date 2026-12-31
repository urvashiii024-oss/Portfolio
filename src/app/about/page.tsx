import type { Metadata } from "next";
import About from "@/components/About";

export const metadata: Metadata = {
  title: "About — Urvashi",
  description: "The lore, the vibes and the group chat lore of Urvashi — PR, photography & writing, Ahmedabad.",
};

export default function AboutPage() {
  return <About />;
}
