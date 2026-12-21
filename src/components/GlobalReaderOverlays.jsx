
"use client";

import { usePathname } from "next/navigation";

import ScrollToTopButton from "@/components/ScrollToTopButton";

export default function GlobalOverlays() {
  const pathname = usePathname();

  const isReaderPage =
    pathname?.startsWith("/pdf-reader/") ||
    pathname?.startsWith("/reader/");

  if (isReaderPage) {
    return null;
  }

  return (
    <>
      {/* Nút cuộn lên đầu trang */}
      <ScrollToTopButton />
    </>
  );
}
