import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Sans, JetBrains_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { initializeTheme } from "@/lib/theme";
import ThemeInit from "@/components/Background/theme-init";
import ScrollReset from "@/components/Background/scrollreset";
import SmoothScroll from "@/components/Background/smooth-scroll";
import SiteBackground from "@/components/Background/siteBackground";
import { ContactPanelProvider } from "@/components/Contact/contact-panel";
import { Navbar } from "@/components/navbar/navbar";
import { TransitionPanelProvider } from "@/components/Transition/transition-panel";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const nasalization = localFont({
  src: "./fonts/Nasalization_Rg.otf",
  variable: "--f-nasalization",
  display: "swap",
});

const uncutSans = localFont({
  src: "./fonts/Uncut-Sans-Regular.otf",
  variable: "--font-uncut-sans",
  display: "swap",
});

const uncutSansSemi = localFont({
  src: "./fonts/Uncut-Sans-Semibold.otf",
  variable: "--font-uncut-semi",
  display: "swap",
});

const nevera = localFont({
  src: "./fonts/Nevera-Regular.otf",
  variable: "--f-nevera",
  display: "swap",
  preload: false, // only used further down the page
});

const juturuLight = localFont({
  src: "./fonts/Juturu-Light.otf",
  variable: "--f-juturu-light",
  weight: "300",
  display: "swap",
  preload: false,
});

const juturuRegular = localFont({
  src: "./fonts/Juturu-Regular.otf",
  variable: "--f-juturu-regular",
  weight: "400",
  display: "swap",
  preload: false,
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-montserrat-family",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Aryaraj",
  description:
    "Portfolio of Arya, an AI/ML engineer specializing in computer vision and uncertainty-aware deep learning.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${nasalization.variable} ${nevera.variable} ${uncutSansSemi.variable} ${plexSans.variable} ${jetbrainsMono.variable} ${uncutSans.variable} ${juturuLight.variable} ${juturuRegular.variable} ${montserrat.variable} scroll-smooth`}
    >
      <head>
        <ThemeInit html={`(${initializeTheme.toString()})();`} />
      </head>
      <body className="bg-background pt-[var(--site-navbar-height)] font-sans text-foreground antialiased">
        <SiteBackground />
        <ScrollReset />
        <SmoothScroll />
        <TransitionPanelProvider>
          <ContactPanelProvider>
            <Navbar />
            {children}
          </ContactPanelProvider>
        </TransitionPanelProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
