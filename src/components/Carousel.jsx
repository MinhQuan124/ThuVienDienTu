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
    <div className="relative w-full overflow-hidden">
      <div ref={sliderRef} className="keen-slider w-full">
        {slides.map((slide, index) => (
          <div key={index} className="keen-slider__slide relative">
            <Link href={slide.linkTo}>
              <div className="relative w-full h-[480px] md:h-[550px] lg:h-[600px]">
                <Image
                  src={slide.image}
                  alt={`slide-${index}`}
                  fill
                  className="object-cover object-center"
                  priority={index === 0}
                />
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Nút điều hướng */}
      <button
        onClick={() => instanceRef.current?.prev()}
        className="absolute left-5 top-1/2 -translate-y-1/2 bg-black/40 text-white w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/60 transition"
      >
        <ChevronLeft fontSize="medium" />
      </button>
      <button
        onClick={() => instanceRef.current?.next()}
        className="absolute right-5 top-1/2 -translate-y-1/2 bg-black/40 text-white w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/60 transition"
      >
        <ChevronRight fontSize="medium" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => instanceRef.current?.moveToIdx(idx)}
            className={`w-3 h-3 rounded-full transition ${
              currentSlide === idx ? "bg-white" : "bg-gray-400/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
