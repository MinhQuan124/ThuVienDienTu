"use client";
import { useEffect, useState } from "react";

export default function OrientationLock() {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const handleOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait && window.innerWidth < 768); // chỉ khóa khi là mobile
    };

    handleOrientation();
    window.addEventListener("resize", handleOrientation);
    window.addEventListener("orientationchange", handleOrientation);

    return () => {
      window.removeEventListener("resize", handleOrientation);
      window.removeEventListener("orientationchange", handleOrientation);
    };
  }, []);

  if (!isPortrait) return null;

  return (
    <div className="fixed inset-0 bg-black/90 text-white flex flex-col items-center justify-center z-[9999] text-center px-6">
      <div className="animate-bounce mb-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-16 h-16 text-blue-400"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10.5 6h3a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0113.5 18h-3A1.5 1.5 0 019 16.5v-9A1.5 1.5 0 0110.5 6z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18" />
        </svg>
      </div>
      <p className="text-lg font-semibold mb-2">Vui lòng xoay ngang thiết bị</p>
      <p className="text-gray-300 text-sm">
        Để đọc sách rõ và đầy đủ hơn, hãy chuyển sang chế độ ngang.
      </p>
    </div>
  );
}
