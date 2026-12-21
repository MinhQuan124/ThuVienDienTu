"use client";

import { useEffect, useState } from "react";
import { KeyboardArrowUp } from "@mui/icons-material";

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`
        fixed
cursor-pointer
        bottom-24
        right-6

        bg-blue-600
        hover:bg-blue-700

        text-white

        p-3
        rounded-full

        shadow-lg

        transition-all
        duration-300

        z-[60]

        ${visible ? "opacity-100 scale-100" : "opacity-0 scale-0"}
      `}
    >
      <KeyboardArrowUp fontSize="medium" />
    </button>
  );
}
