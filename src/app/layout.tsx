// src/app/layout.tsx (or a client component wrapper)
"use client";

import { useEffect } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Suppress hydration warnings for known shadcn random IDs
    const originalConsoleError = console.error;
    console.error = (...args) => {
      if (
        typeof args[0] === "string" &&
        args[0].includes("A tree hydrated but some attributes") &&
        args[0].includes("aria-controls")
      ) {
        return; // ignore shadcn radix ID mismatch
      }
      originalConsoleError(...args);
    };
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}