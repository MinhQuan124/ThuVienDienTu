"use client";

import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { useKeenSlider } from "keen-slider/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import "keen-slider/keen-slider.min.css";

export default function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const timerRef = useRef(null);

  const slides = [
    { image: "/banner-main.jpg", title: "Thư viện điện tử" },
    { image: "/bg1.jpg", title: "Sách điện tử" },
    { image: "/bg2.jpg", title: "Kho tri thức" },
    { image: "/bg3.jpg", title: "Sách mở lối tương lai" },
    { image: "/banner1.jpg", title: "Văn hóa đọc" },
  ];

  const [sliderRef, instanceRef] = useKeenSlider({
    loop: true,
    mode: "snap",
    drag: true,

    slides: {
      perView: 1,
    },

    slideChanged(slider) {
      setCurrentSlide(slider.track.details.rel);
    },
  });

  useEffect(() => {
    const slider = instanceRef.current;
    if (!slider) return;

    const stop = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    const start = () => {
      stop();

      timerRef.current = setInterval(() => {
        slider.next();
      }, 5000);
    };

    if (!isHovered && document.visibilityState === "visible") {
      start();
    }

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        if (!isHovered) start();
      } else {
        stop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [instanceRef, isHovered]);

  return (
    <section
      className="bg-slate-50 py-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl shadow-xl group">
          <div ref={sliderRef} className="keen-slider">
            {slides.map((slide, index) => (
              <div key={slide.image} className="keen-slider__slide">
                <div className="relative aspect-[1920/700] w-full">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority={index === 0}
                    quality={100}
                    sizes="100vw"
                    className="object-cover object-center select-none"
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => instanceRef.current?.prev()}
            className="
              absolute
              left-5
              top-1/2
              -translate-y-1/2

              hidden
              md:flex

              opacity-0
              group-hover:opacity-100

              transition

              h-11
              w-11

              items-center
              justify-center

              rounded-full

              bg-black/40
              text-white

              backdrop-blur

              hover:bg-black/60
            "
          >
            <ChevronLeft />
          </button>

          <button
            onClick={() => instanceRef.current?.next()}
            className="
              absolute
              right-5
              top-1/2
              -translate-y-1/2

              hidden
              md:flex

              opacity-0
              group-hover:opacity-100

              transition

              h-11
              w-11

              items-center
              justify-center

              rounded-full

              bg-black/40
              text-white

              backdrop-blur

              hover:bg-black/60
            "
          >
            <ChevronRight />
          </button>

          <div
            className="
              absolute
              bottom-5
              left-1/2
              -translate-x-1/2

              flex
              gap-2
            "
          >
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => instanceRef.current?.moveToIdx(index)}
                className={`rounded-full transition-all duration-300 ${
                  currentSlide === index
                    ? "w-7 h-2.5 bg-white"
                    : "w-2.5 h-2.5 bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
