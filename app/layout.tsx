import type { Metadata } from "next";
import { headers } from "next/headers";
import { GoogleAnalytics } from "@/components/google-analytics";
import { MetaPixel } from "@/components/meta-pixel";
import { SiteAnalytics } from "@/components/site-analytics";
import { SiteHeader } from "@/components/site-header";
import { businessJsonLd } from "@/lib/business-info";
import { readGaMeasurementId } from "@/lib/google-analytics";
import { homePageDescription, homePageTitle } from "@/lib/discovery-content";
import "./globals.css";

// Runtime configuration and preview tracking controls must apply to every page.
export const dynamic = "force-dynamic";

const baseMetadata: Metadata = {
  metadataBase: new URL("https://www.pdcarcenter.com"),
  other: { "facebook-domain-verification": "1h2omtxmsu0vgdm1ustg0x9zokcgl9" },
  title: { default: homePageTitle, template: "%s | PD Car Center" },
  description: homePageDescription,
  openGraph: {
    title: homePageTitle,
    description: homePageDescription,
    url: "/",
    images: [{ url: "/og-sell-car.png", width: 1732, height: 908, alt: "พี.ดี.คาร์เซ็นเตอร์ เต็นท์รถมือสอง นครปฐม" }],
    locale: "th_TH",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: homePageTitle,
    description: homePageDescription,
    images: ["/og-sell-car.png"]
  }
};

export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get("host")?.split(":")[0];
  const preview = process.env.SITE_ENV === "preview" || (host !== "www.pdcarcenter.com" && host !== "pdcarcenter.com");
  return preview ? { ...baseMetadata, robots: { index: false, follow: false } } : baseMetadata;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const host = (await headers()).get("host")?.split(":")[0];
  const trackVisits = process.env.SITE_ENV !== "preview" && (host === "www.pdcarcenter.com" || host === "pdcarcenter.com");
  const trackSiteAnalytics = trackVisits && process.env.SITE_ANALYTICS_ENABLED === "true";
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || "690571535487780";
  const gaMeasurementId = trackVisits ? await readGaMeasurementId() : "";
  const structuredData = businessJsonLd();

  return (
    <html lang="th" data-site-analytics={trackSiteAnalytics ? "enabled" : undefined}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        {trackVisits ? <MetaPixel pixelId={metaPixelId} /> : null}
        {trackVisits && gaMeasurementId ? <GoogleAnalytics measurementId={gaMeasurementId} /> : null}
        <SiteAnalytics enabled={trackSiteAnalytics} />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
