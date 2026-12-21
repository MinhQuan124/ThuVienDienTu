"use client";

import { useState } from "react";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/hooks/useAuth";
import FavoriteCard from "@/components/library/FavoriteCard";
import BookCardSkeleton from "@/components/library/BookCardSkeleton";

export default function FavoriteTab() {
  const [activeTab, setActiveTab] = useState("books");
  const { user, isAuthenticated } = useAuth();

  const { favorites, removeFavorite, loading } = useFavorites(user?.id);

  const filtered =
    activeTab === "authors"
      ? favorites.filter((f) => f.type === "author")
      : favorites.filter((f) => f.type !== "author");

  if (!isAuthenticated)
    return <p className="text-center text-gray-500">Vui lòng đăng nhập.</p>;

  return (
    <div className="w-full">
      {/* ===== TABS ===== */}
      <div className="flex gap-3 mb-4">
        {["books", "authors"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap cursor-pointer ${
              activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
          >
            {tab === "books" ? "Sách" : "Tác giả"}
          </button>
        ))}
      </div>

      {/* ===== LOADING ===== */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-8">
          {[...Array(4)].map((_, i) => (
            <BookCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-gray-500 py-10">
          {activeTab === "authors"
            ? "Chưa có tác giả yêu thích."
            : "Chưa có sách yêu thích."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-8">
          {filtered.map((item) => (
            <FavoriteCard
              key={item.bookId || item.id}
              item={item}
              isAuthor={activeTab === "authors"}
              onRemove={() => removeFavorite(item.bookId || item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
