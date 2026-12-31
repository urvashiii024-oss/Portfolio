import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono, DM_Serif_Display, Permanent_Marker, Caveat } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Hud from "@/components/Hud";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const marker = Permanent_Marker({
  variable: "--font-marker",
  subsets: ["latin"],
  weight: "400",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  /* TODO: swap in the real production domain once known */
  metadataBase: new URL("https://urvashi.vercel.app"),
  title: "Urvashi — PR · Photography · Writing",
  description:
    "A retro-futurist portfolio of press work, photo stories and written words — thinking in systems, designing with care. Ahmedabad, GMT+5:30.",
  openGraph: {
    title: "Urvashi — PR · Photography · Writing",
    description:
      "A retro-futurist portfolio of press work, photo stories and written words — thinking in systems, designing with care. Ahmedabad, GMT+5:30.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Urvashi — ME!!!" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Urvashi — PR · Photography · Writing",
    description:
      "A retro-futurist portfolio of press work, photo stories and written words — thinking in systems, designing with care. Ahmedabad, GMT+5:30.",
    images: ["/og.png"],
  },
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plexMono.variable} ${dmSerif.variable} ${marker.variable} ${caveat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="grain min-h-full flex flex-col bg-bg text-fg">
        <SmoothScroll>
          <Hud />
          {children}
        </SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
