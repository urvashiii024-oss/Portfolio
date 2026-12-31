import GlassHero from "@/components/GlassHero";
import ProjectIndex from "@/components/ProjectIndex";
import Manifesto from "@/components/Manifesto";
import Footer from "@/components/Footer";

const tickerItems = [
  "Photography",
  "Press & PR",
  "Writing",
  "Screenplay",
  "Short Film",
  "Field Notes",
  "Thrift Fits",
];

export default function Home() {
  return (
    <main>
      <GlassHero />

      {/* discipline marquee */}
      <div className="overflow-hidden border-y border-line py-3">
        <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-mono text-[11px] tracking-[0.3em] uppercase text-muted">
          {[...tickerItems, ...tickerItems].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t}
              <span className="text-bubble">✦</span>
            </span>
          ))}
        </div>
      </div>

      <ProjectIndex />
      <Manifesto />
      <Footer />
    </main>
  );
}
