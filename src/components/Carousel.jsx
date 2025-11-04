"use client";

import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useKeenSlider } from "keen-slider/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import "keen-slider/keen-slider.min.css";

export default function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderRef, instanceRef] = useKeenSlider({
    loop: true,
    slides: { perView: 1 },
    slideChanged(slider) {
      setCurrentSlide(slider.track.details.rel);
    },
  });

  useEffect(() => {
    const slider = instanceRef.current;
    if (!slider) return;
    const timer = setInterval(() => slider.next(), 4000);
    return () => clearInterval(timer);
  }, [instanceRef]);

  const slides = [
    { image: "/banner1.webp", linkTo: "/" },
    { image: "/slide1.png", linkTo: "/ebook" },
    { image: "/slide2.png", linkTo: "/sach-noi" },
    { image: "/slide3.png", linkTo: "/tac-gia" },
    { image: "/slide4.png", linkTo: "/dien-dan" },
  ];

  return (
    <div className="relative w-full aspect-[16/5] md:aspect-[16/4] overflow-hidden mt-4 sm-mt-0">
      <div ref={sliderRef} className="keen-slider w-full h-full touch-pan-x">
        {slides.map((slide, index) => (
          <div
            key={index}
            className="keen-slider__slide relative w-full h-full"
          >
            <Link href={slide.linkTo}>
              <Image
                src={slide.image}
                alt={`slide-${index}`}
                fill
                sizes="(max-width: 768px) 100vw, 1200px"
                className="object-cover" // dùng object-cover để ảnh full khung
                priority={index === 0}
              />
            </Link>
          </div>
        ))}
      </div>

      {/* Nút điều hướng trái */}
      <button
        onClick={() => instanceRef.current?.prev()}
        className="absolute top-1/2 -translate-y-1/2 left-2 sm:left-5 bg-black/40 text-white w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-black/60 transition"
      >
        <ChevronLeft fontSize="small" />
      </button>

      {/* Nút điều hướng phải */}
      <button
        onClick={() => instanceRef.current?.next()}
        className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-5 bg-black/40 text-white w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-black/60 transition"
      >
        <ChevronRight fontSize="small" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => instanceRef.current?.moveToIdx(idx)}
            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition ${
              currentSlide === idx ? "bg-white" : "bg-gray-400/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
