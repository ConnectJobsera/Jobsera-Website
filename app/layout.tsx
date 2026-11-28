import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getLang } from "../lib/get-lang";
import AdSenseScript from "../components/AdSenseScript";
import { ADSENSE_CLIENT } from "../lib/adsense";

const siteUrl = "https://www.thejobsera.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jobsera | Your Career Starts Here",
    template: "%s | Jobsera",
  },
  description:
    "Discover job opportunities, career insights and useful resources with Jobsera.",
  openGraph: {
    siteName: "Jobsera",
    type: "website",
    url: siteUrl,
    title: "Jobsera | Your Career Starts Here",
    description:
      "Discover job opportunities, career insights and useful resources with Jobsera.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jobsera | Your Career Starts Here",
    description:
      "Discover job opportunities, career insights and useful resources with Jobsera.",
  },
  alternates: {
    canonical: siteUrl,
  },
  other: {
    google: "notranslate",
    "google-adsense-account": ADSENSE_CLIENT,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();

  return (
    <html lang={lang} translate="no">
      <body className="notranslate">
        {/* Google AdSense (Auto ads). Skipped on /admin pages. */}
        <AdSenseScript />

        <Header lang={lang} />

        <main>{children}</main>

        <Footer lang={lang} />

        {/* Google Analytics 4, with Google Consent Mode v2 defaults.
            Visitors in the EEA, UK and Switzerland start with ad and
            analytics storage denied until they answer the consent message
            (Google's certified CMP, configured in AdSense → Privacy &
            messaging), which then updates consent automatically. Visitors
            elsewhere (e.g. India) are unaffected. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-BS57H1J7VP"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500,
              region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']
            });
            gtag('js', new Date());
            gtag('config', 'G-BS57H1J7VP');
          `}
        </Script>
      </body>
    </html>
  );
}
