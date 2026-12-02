import type { Metadata } from "next";
import { Jersey_15, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import { content } from "@/content";
import "./globals.css";

const jersey = Jersey_15({
  variable: "--font-jersey15",
  weight: "400",
  subsets: ["latin"],
});

const plex = IBM_Plex_Mono({
  variable: "--font-plex",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const TITLE = "Husny Musharraf, software developer";
const DESCRIPTION = content.profile.pitch;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s, Husny Musharraf" },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Husny Musharraf",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jersey.variable} ${plex.variable}`}>
      <body>
        <a
          href="#main"
          className="btn absolute -top-40 left-4 z-50 focus:top-4"
        >
          Skip to content
        </a>
        {children}
        {UMAMI_ID ? (
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={UMAMI_ID}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
