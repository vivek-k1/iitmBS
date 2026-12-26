import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { CompanionProvider } from "@/components/companion-provider";
import { DocViewer } from "@/components/doc-viewer";
import { CommandPalette, Footer, Navbar } from "@/components/site-chrome";
import { loadCatalog, loadDegree, loadGrading, loadLinks, loadTerm } from "@/lib/content";
import { gradeScale } from "@/lib/planner";
import { config, SITE_URL } from "@/lib/config";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { FeedbackWidget } from "@/components/feedback-widget";

// Self-hosted (Latin subset) instead of next/font/google so production builds
// don't depend on fetching fonts.googleapis.com at build time.
const sans = localFont({
  src: [{ path: "../fonts/ibm-plex-sans/sans-var.woff2", weight: "400 600", style: "normal" }],
  display: "swap",
  variable: "--font-sans",
});
const serif = localFont({
  src: [
    { path: "../fonts/spectral/serif-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/spectral/serif-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/spectral/serif-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-serif",
});
const mono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono/mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-mono/mono-500.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-mono",
});
const basePath = process.env.BASE_PATH || "";

export const metadata: Metadata = {
  title: { default: "IITMBS", template: "%s | IITMBS" },
  description: "A study companion for the IIT Madras BS in Data Science and Applications.",
  icons: { icon: `${basePath}/favicon.svg?v=2`, apple: `${basePath}/apple-touch-icon.png?v=2` },
  metadataBase: new URL(SITE_URL),
  // One address for each page, whatever comes after "?".
  alternates: { canonical: "./" },
  // Title and description of a shared link come from the page itself.
  openGraph: {
    type: "website",
    siteName: "IITMBS",
    images: [{ url: "og-light.png", width: 1200, height: 630, alt: "IITMBS" }],
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "IITMBS", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

const themeBoot = `(function(){try{var t=localStorage.getItem('companion-theme');if(t!=='paper'&&t!=='dark'&&t!=='pink')t='light';document.documentElement.dataset.theme=t;document.documentElement.classList.toggle('dark',t==='dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const term = loadTerm().term;
  const courseSections = loadCatalog().sections.map(({ id, title }) => ({ id, title }));
  const linkSections = loadLinks().groups.map(({ id, title }) => ({ id, title }));
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        {config.goatcounter ? (
          <script
            async
            data-goatcounter={`https://${config.goatcounter}.goatcounter.com/count`}
            src="https://gc.zgo.at/count.js"
          />
        ) : null}
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <CompanionProvider term={term} plannerScale={gradeScale(loadGrading())} nptelMax={loadDegree().nptel_max}>
            <Navbar courseSections={courseSections} linkSections={linkSections} />
            <CommandPalette />
            <DocViewer />
            <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8 sm:px-6">{children}</main>
            <Footer />
            <FeedbackWidget />
            <ServiceWorkerRegister />
          </CompanionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
