import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteSidebar } from "@/components/site-header";
import { copy } from "@/lib/copy";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Nimbus Sans (URW base35, AGPL-3.0; ver app/fonts/LICENSE-urw-base35.txt):
// família única para todo o texto do site.
const nimbusSans = localFont({
  variable: "--font-nimbus-sans",
  display: "swap",
  src: [
    { path: "./fonts/NimbusSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/NimbusSans-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/NimbusSans-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/NimbusSans-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${copy.brand.name} · ${copy.brand.tagline}`,
    template: `%s · ${copy.brand.name}`,
  },
  description: copy.brand.description,
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${nimbusSans.variable} h-full antialiased`}
    >
      <body className="min-h-full lg:flex">
        <SiteSidebar />
        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
