import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Safri Poster Studio | Create Professional Posters",
  description:
    "Create professional political posters, festival greetings, event announcements and social media designs with Safri Poster Studio.",
  applicationName: "Safri Poster Studio",
  verification: {
    google: "FbsOFlJC4FhRi7hxN_24Viz3CUXperIPUe0WEDs_qo0",
  },
  keywords: [
    "Safri Poster Studio",
    "SPS Studio",
    "poster maker",
    "political poster maker",
    "festival poster maker",
    "Indian poster design",
  ],
  openGraph: {
    title: "Safri Poster Studio",
    description:
      "Create, customize and share professional posters with Safri Poster Studio.",
    siteName: "Safri Poster Studio",
    type: "website",
  },
};
import Script from "next/script";
import "./globals.css";
import { AppLanguageProvider } from "./components/AppLanguageProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppLanguageProvider>  {children}</AppLanguageProvider>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
