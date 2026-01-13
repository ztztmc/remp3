import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Searchbar from "@/components/Searchbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "remp3",
  description: "Local-first music player",
  icons: {
    icon: [
      {
        rel: "icon",
        media: "(prefers-color-scheme: light)",
        url: "/favicon-black.ico",
      },
      {
        rel: "icon",
        media: "(prefers-color-scheme: dark)",
        url: "/favicon-white.ico",
      },
    ],
  },
};

import { AudioProvider } from "@/context/AudioProvider";
import { PlaylistProvider } from "@/context/PlaylistContext";
import PlayerBar from "@/components/player/PlayerBar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-primary select-none`}
      >
        <AudioProvider>
          <PlaylistProvider>
            <div className="flex h-screen">
              <Sidebar />
              <main className="ml-65 flex-1 overflow-y-auto pr-6 py-4 pb-32">
                <Searchbar />
                {children}
              </main>
              <PlayerBar />
            </div>
          </PlaylistProvider>
        </AudioProvider>
      </body>
    </html>
  );
}
