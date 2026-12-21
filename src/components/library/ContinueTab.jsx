
"use client";

import { useContinueReading } from "@/hooks/useContinueReading";
import ContinueCard from "./ContinueCard";
import BookCardSkeleton from "@/components/library/BookCardSkeleton";

export default function ContinueTab() {
  const { books = [], loading, removeItem } = useContinueReading();

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="py-20 text-center text-gray-500">
        Bạn chưa có sách đang đọc.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
      {books.map((item) => (
        <div
          key={item.bookId || item.id}
          className="min-w-0"
        >
          <ContinueCard
            item={item}
            onRemove={removeItem}
          />
        </div>
      ))}
    </div>
  );
}
