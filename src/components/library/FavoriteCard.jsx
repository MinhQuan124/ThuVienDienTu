"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { XMarkIcon } from "@/icons";
import ConfirmModal from "@/components/ConfirmModal";

export default function FavoriteCard({ item, onRemove, isAuthor }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);

  const handleClick = () => {
    if (!isAuthor) {
      router.push(`/books/${item.type}/${item.slug}`);
    }
  };

  const handleConfirmRemove = () => {
    onRemove(item.bookId || item.id);
    setShowModal(false);
  };

  return (
    <div className="w-full">
      {/* ===== CARD ===== */}
      <div
        onClick={handleClick}
        className="relative rounded-2xl overflow-hidden shadow-md bg-white cursor-pointer transition hover:shadow-xl hover:-translate-y-1"
      >
        {/* ===== Dislike button ===== */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowModal(true);
          }}
          className="absolute top-3 right-3 z-20 cursor-pointer bg-white/95 hover:bg-red-500 hover:text-white text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg shadow transition"
        >
          Bỏ thích
        </button>

        {/* ===== IMAGE ===== */}
        <div className="aspect-[2/3] w-full overflow-hidden">
          <img
            src={item.imageUrl || "/default-book.jpg"}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* ===== FAVORITE COUNT ===== */}
        {item.favoriteCount !== undefined && (
          <div className="absolute top-3 left-3 z-20 bg-white/90 rounded-full px-3 py-1 shadow text-sm font-semibold">
            ❤️ {item.favoriteCount}
          </div>
        )}
      </div>

      {/* ===== TITLE ===== */}
      <div className="mt-4 text-center px-2">
        <p className="font-medium text-gray-800 line-clamp-2 hover:text-blue-600 transition">
          {item.title}
        </p>
      </div>

      {/* ===== CONFIRM MODAL ===== */}
      <ConfirmModal
        show={showModal}
        title="Bỏ yêu thích"
        message={`Bạn có chắc muốn bỏ "${item.title}" khỏi danh sách yêu thích?`}
        confirmText="Bỏ thích"
        cancelText="Huỷ"
        confirmColor="bg-red-500 hover:bg-red-600"
        onCancel={() => setShowModal(false)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
