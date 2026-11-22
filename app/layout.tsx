import type { Metadata } from "next";
import { Jersey_10, Pixelify_Sans } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Husny Musharraf, software engineer",
};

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
      </body>
    </html>
  );
}
