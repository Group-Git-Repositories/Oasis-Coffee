import type { Metadata } from "next";
import {
  Playfair_Display,
  Fraunces,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, hasCustomBusinessAddress } from "@/lib/seo";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_VERIFICATION: Metadata["verification"] = {
  google: "5G-fZrtOT62vlITLCTHR1V3As5u5-781hfAU-VAWq2E",
};

export async function generateMetadata(): Promise<Metadata> {
  try {
    const [settings, homepage] = await Promise.all([
      prisma.websiteSettings.findUnique({
        where: { id: 1 },
        select: { shopName: true, address: true },
      }),
      prisma.homepageContent.findUnique({
        where: { id: 1 },
        select: { heroHeadline: true, heroSubtext: true, heroImageUrl: true },
      }),
    ]);

    const shopName = settings?.shopName || "Oasis Coffee";
    const headline = homepage?.heroHeadline || "But First Coffee";
    const hasCustomAddress = hasCustomBusinessAddress(settings?.address);
    const title = hasCustomAddress
      ? `${shopName} | ${headline} — ${settings!.address}`
      : `${shopName} | ${headline} — Specialty Coffee Shop`;

    const locationPart = hasCustomAddress ? ` (${settings!.address})` : "";
    const description = homepage?.heroSubtext
      ? `${shopName}${locationPart} — ${homepage.heroSubtext}`
      : `${shopName}${locationPart} — warm, cozy, student-friendly coffee house serving fresh Ethiopian coffee, iced brews, mojitos, and specialty teas.`;
    const ogImage = homepage?.heroImageUrl || "/images/seed/hero-interior-murals.jpg";
    const siteUrl = getSiteUrl();

    return {
      metadataBase: new URL(siteUrl),
      title,
      description,
      keywords: [
        shopName,
        `${shopName} Addis Ababa`,
        `${shopName} Lebu`,
        "coffee shop Addis Ababa",
        "Lebu Medhanialem coffee",
        "Jemo Medhanialem cafe",
        "Ethiopian coffee",
        "espresso bar",
        "iced latte",
        "study cafe Addis Ababa",
        ...(hasCustomAddress ? [settings!.address] : []),
      ],
      alternates: {
        canonical: "/",
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
      openGraph: {
        title,
        description,
        url: "/",
        type: "website",
        locale: "en_US",
        siteName: shopName,
        images: [{ url: ogImage, alt: `${shopName} interior` }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogImage],
      },
      verification: SITE_VERIFICATION,
    };
  } catch {
    const siteUrl = getSiteUrl();
    return {
      metadataBase: new URL(siteUrl),
      title: "Oasis Coffee | But First Coffee — Specialty Coffee Shop",
      description:
        "Oasis Coffee — warm, cozy, student-friendly coffee house.",
      alternates: {
        canonical: "/",
      },
      verification: SITE_VERIFICATION,
      robots: {
        index: true,
        follow: true,
      },
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let defaultTheme: "light" | "dark" = "light";
  try {
    const settings = await prisma.websiteSettings.findUnique({
      where: { id: 1 },
      select: { defaultTheme: true },
    });
    if (settings?.defaultTheme === "dark") {
      defaultTheme = "dark";
    }
  } catch {
    // Fallback to light before DB is initialized
  }

  const themeInitScript = `
    (function() {
      try {
        var saved = localStorage.getItem('oasis_coffee_theme');
        var theme = (saved === 'dark' || saved === 'light') ? saved : '${defaultTheme}';
        document.documentElement.classList.toggle('dark', theme === 'dark');
      } catch (e) {}
    })();
  `;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${fraunces.variable} ${jakarta.variable} ${
        defaultTheme === "dark" ? "dark" : ""
      }`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#2D4A36] selection:text-[#FAF6EE]">
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
