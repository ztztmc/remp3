import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import Searchbar from "./components/Searchbar";

const googleSans = Google_Sans({
  subsets: ["latin"],
  fallback: ["Arial", "sans-serif"],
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${googleSans.className} antialiased bg-[#181818] text-neutral-200 select-none`}
      >
        <div className="flex h-screen">
          <Sidebar />
          <main className="ml-60 flex-1 overflow-y-auto pr-6 py-4">
            <Searchbar />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
