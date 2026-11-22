import type { Metadata } from "next";
import { Jersey_10, Pixelify_Sans } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import { content } from "@/content";
import "./globals.css";

const jersey = Jersey_10({
  variable: "--font-jersey",
  weight: "400",
  subsets: ["latin"],
});

const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const TITLE = "Husny Musharraf, software engineer";
const DESCRIPTION = content.profile.pitch;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s, Husny Musharraf" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Husny Musharraf",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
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
    <html lang="en" className={`${jersey.variable} ${pixelify.variable}`}>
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
