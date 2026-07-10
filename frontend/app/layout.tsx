import type { Metadata } from "next";
import { Space_Grotesk, Orbitron } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "next-themes";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { MotionProvider } from "@/components/MotionProvider";
import { CustomCursor } from "@/components/ui/CustomCursor";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { ClientGlobalBackground } from "@/components/ClientGlobalBackground";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Premium TODO | Master Your Momentum",
  description: "Cinematic AI‑powered productivity suite reimagined in 3D",
  manifest: "/manifest.json",
  icons: "/icon.svg",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeInitializer />
      </head>
      <body className={`${spaceGrotesk.variable} ${orbitron.variable} min-h-screen text-foreground antialiased font-sans`}>
        <ThemeProvider attribute="data-theme" defaultTheme="multi-color" enableSystem={false}>
          <ClientGlobalBackground />
          <Navbar />
          <CustomCursor />
          <MotionProvider>
            {children}
          </MotionProvider>
          <Script
            id="register-sw"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.register('/sw.js');
                }
              `,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
