import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = "https://archforgelearning.netlify.app";

export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ArchForge — Belajar Coding, Rust, Python, DSA & System Design",
    template: "%s | ArchForge",
  },
  description:
    "Platform belajar interaktif dari nol komputasi sampai Software Architect: 15 track, 300 materi terstruktur, 126 simulasi visual interaktif, 2.400 soal, eksekusi live Python/Rust/Kotlin/Dart, simulator System Design, Cyber Security, dan 35 proyek portofolio.",
  applicationName: "ArchForge",
  keywords: [
    "belajar coding",
    "rust",
    "python",
    "kotlin",
    "flutter",
    "dsa",
    "system design",
    "software architect",
    "archforge",
  ],
  authors: [{ name: "ArchForge" }],
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ArchForge",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "ArchForge",
    title: "ArchForge — Dari Nol Komputasi sampai Software Architect",
    description:
      "15 track, 300 materi terstruktur, 126 simulasi visual interaktif, 2.400 soal, 4 bahasa live (Python, Rust, Kotlin, Dart), Cyber Security, simulator System Design, dan 35 proyek portofolio.",
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        alt: "ArchForge — Platform Belajar Coding & System Design Interaktif",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ArchForge — Dari Nol Komputasi sampai Software Architect",
    description:
      "15 track, 300 materi terstruktur, 126 simulasi visual interaktif, 2.400 soal, 4 bahasa live (Python, Rust, Kotlin, Dart), Cyber Security, simulator System Design, dan 35 proyek portofolio.",
    images: ["/og-preview.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className={`${dmSans.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("archforge_theme_v1")||"light";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");document.documentElement.dataset.theme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-bg-0 text-ink-900 antialiased selection:bg-orange-500/25 selection:text-orange-900">
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}

