import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { rootMetadata, routeCatalog } from "@/lib/seo/routes";
import { content } from "@/lib/content";
import { publication } from "@/lib/seo/publication";
import { SiteStructuredData } from "@/components/seo/structured-data";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { BallStage } from "@/components/ball/ball-stage";
import { Intro } from "@/components/intro/intro";
import { introBootstrap } from "@/lib/intro";
import "@/styles/globals.css";

// Mona Sans (SIL Open Font License 1.1), one variable file with weight and width axes.
const mona = localFont({ src: "../fonts/mona-sans.woff2", variable: "--font-mona", weight: "200 900", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 125%" }] });

export const metadata: Metadata = rootMetadata;
export const viewport: Viewport = { themeColor: "#cfd1d4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={mona.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: introBootstrap }} /><SiteStructuredData /></head><body id="top" suppressHydrationWarning>{children}<BallStage /><Intro name={content.profile.name} />{publication.analyticsEnabled && publication.origin && <SiteAnalytics origin={publication.origin} paths={routeCatalog.map((route) => route.path)} />}</body></html>;
}
