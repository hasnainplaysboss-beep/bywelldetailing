import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://www.bywelldetailing.com";
const logoUrl = siteUrl + "/IMG_0042.jpeg";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Bywell Detailing | Professional Valeting & Detailing",
  description: "Professional car valeting and detailing. Book your Bywell Detailing appointment online.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Bywell Detailing",
    title: "Bywell Detailing | Professional Valeting & Detailing",
    description: "Professional car valeting and detailing. Book your Bywell Detailing appointment online.",
    images: [{ url: logoUrl, alt: "Bywell Detailing logo" }],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Bywell Detailing",
  url: siteUrl,
  logo: {
    "@type": "ImageObject",
    url: logoUrl,
    contentUrl: logoUrl,
  },
  image: logoUrl,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
