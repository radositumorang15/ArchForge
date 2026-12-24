"use client";

import { useEffect } from "react";

/**
 * Registers the lightweight ArchForge PWA service worker (/sw.js) in production
 * so Chrome/Android/Desktop offers native "Install App" without caching API calls.
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration failure in restricted webviews
    });
  }, []);

  return null;
}
