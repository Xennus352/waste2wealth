import AppMotion from "@/components/AppMotion";
import DecemberEffect from "@/components/DecemberEffect";
import type { Metadata } from "next";
import { Noto_Sans_Myanmar, Outfit } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import "./legacy.css";
import "./glass.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/pages/Navbar";
import { Toaster } from "react-hot-toast";
import { PreferencesProvider } from "@/context/PreferencesContext";
import AuroraField from "@/components/visual/AuroraField";
import DynamicIsland from "@/components/visual/DynamicIsland";
import LiquidMotion from "@/components/visual/LiquidMotion";

const defaultUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Waste to Wealth",
  description: "Transforming Waste into Resources for a Sustainable Future",
  other: { "page-type": "software", "site-kind": "software" },
};

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-myanmar",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="round"
      data-motion="true"
      className={`${outfit.variable} ${myanmar.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning={true} className="antialiased">
        <AuroraField />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <PreferencesProvider>
          <AuthProvider>
            <div className="app-shell">
              <Navbar />
              <main id="main-content" className="app-content"><AppMotion>{children}</AppMotion></main>
              <Toaster position="top-right" toastOptions={{ className: "app-toast" }} />
              <DynamicIsland />
              <LiquidMotion />
              <DecemberEffect />
            </div>
          </AuthProvider>
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
