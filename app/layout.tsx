import type { Metadata } from "next";
import KitBoot from "@/components/kit-boot";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rocky Mountain Serenity: mountain spa in Banff, Alberta",
  description:
    "Massage, Finnish sauna, cedar soaking tubs, and thermal packages on Banff Avenue in Banff, Alberta. Real therapist slots with Canadian provincial tax shown upfront.",
  openGraph: {
    type: "website",
    title: "Rocky Mountain Serenity: mountain spa in Banff, Alberta",
    description:
      "Massage, Finnish sauna, and cedar soaking tubs in Banff, Alberta. Open daily 10:00 to 20:00 with real therapist slots.",
    images: [{ url: "/share.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

const PALETTE_CSS = `:root {
  --p-bg: #f7f9f8; --p-surface: #ebf0ee; --p-ink: #06525c; --p-muted: #2f737d;
  --p-accent: #06525c; --p-accent-ink: #f7f9f8; --p-action: #06525c; --p-action-ink: #f7f9f8;
  --p-inv-bg: #06525c; --p-inv-surface: #205d66; --p-inv-ink: #f7f9f8; --p-inv-muted: #c1d0d2;
  --p-inv-accent: #f7f9f8; --p-inv-accent-ink: #06525c; --p-inv-action: #f7f9f8; --p-inv-action-ink: #06525c;
  --font-display: "Nunito", system-ui, sans-serif;
  --font-text: "Nunito", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.02em;
}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="place" data-radius="soft" data-buttons="arrow" data-motion="" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="site-kind" content="other" />
        <meta name="page-type" content="place" />
        <meta name="page-kind" content="place" />
        <meta name="theme-color" content="#f7f9f8" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400..600&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <style dangerouslySetInnerHTML={{ __html: PALETTE_CSS }} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/photo-chapters/moment.js" />
      </head>
      <body suppressHydrationWarning>
        {children}
        <KitBoot />
      </body>
    </html>
  );
}
