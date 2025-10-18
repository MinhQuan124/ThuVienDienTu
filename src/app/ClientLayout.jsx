"use client";

import { usePathname } from "next/navigation";
import { Toolbar } from "@mui/material";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const isReader = pathname.startsWith("/reader/");

  return (
    <>
      {!isReader && <Navbar />}
      {!isReader && <Toolbar />}

      <main className="min-h-screen w-full bg-white">{children}</main>
      {!isReader && <Footer />}
    </>
  );
}
