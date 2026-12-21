"use client";

export default function BouncingDots() {
  return (
    <div className="flex justify-center items-center space-x-2 h-16">
      <span
        className="w-3 h-3 bg-gray-500 rounded-full"
        style={{
          animation: "bounce 0.6s infinite",
          animationDelay: "0s",
        }}
      ></span>
      <span
        className="w-3 h-3 bg-gray-500 rounded-full"
        style={{
          animation: "bounce 0.6s infinite",
          animationDelay: "0.2s",
        }}
      ></span>
      <span
        className="w-3 h-3 bg-gray-500 rounded-full"
        style={{
          animation: "bounce 0.6s infinite",
          animationDelay: "0.4s",
        }}
      ></span>

      <style jsx>{`
        @keyframes bounce {
          0%,
          80%,
          100% {
            transform: scale(0);
          }
          40% {
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
