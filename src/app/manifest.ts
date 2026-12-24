import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ArchForge — Belajar Coding & System Design Interaktif",
    short_name: "ArchForge",
    description:
      "Platform belajar coding interaktif dari nol ke Software Architect: Python, Rust, Kotlin, Flutter, DSA, System Design, dan ML/CV.",
    start_url: "/tracks",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#141210",
    theme_color: "#EE833A",
    lang: "id",
    categories: ["education", "developer tools", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Peta Pulau & Kurikulum",
        short_name: "Kurikulum",
        url: "/tracks",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Latihan Live Coding DSA",
        short_name: "DSA",
        url: "/practice",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Simulator System Design",
        short_name: "System Design",
        url: "/system-design",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Dashboard & Tantangan Harian",
        short_name: "Dashboard",
        url: "/dashboard",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
