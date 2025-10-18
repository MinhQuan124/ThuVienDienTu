"use client";
import { XMarkIcon } from "@/icons";
import { useState } from "react";

// Tabs component
function FavoriteTabs({ activeTab, setActiveTab }) {
  return (
    <div className="flex gap-3 my-4">
      <button
        className={`px-5 py-2 rounded-full font-medium transition cursor-pointer ${
          activeTab === "books"
            ? "bg-blue-700 text-white"
            : "bg-gray-200 text-black hover:bg-gray-300"
        }`}
        onClick={() => setActiveTab("books")}
      >
        Sách
      </button>
      <button
        className={`px-5 py-2 rounded-full font-medium transition cursor-pointer ${
          activeTab === "authors"
            ? "bg-blue-700 text-white"
            : "bg-gray-200 text-black hover:bg-gray-300"
        }`}
        onClick={() => setActiveTab("authors")}
      >
        Tác giả
      </button>
    </div>
  );
}

// Card component
function FavoriteCard({ item, onRemove, activeTab }) {
  const isAuthorTab = activeTab === "authors";

  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-xl overflow-hidden shadow-md bg-white group cursor-pointer w-full">
        {/* Nút xoá */}
        <button
          onClick={() => onRemove(item.id)}
          className="absolute top-3 right-3 bg-gray-100 rounded-full p-1 hover:bg-gray-500 transition cursor-pointer z-10"
        >
          <XMarkIcon className="w-6 h-6 text-white" />
        </button>

        {/* Ảnh */}
        {isAuthorTab ? (
          <div className="flex justify-center items-center relative">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-64 rounded-xl object-cover"
            />
            {/* Lớp mờ */}
            <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 transition duration-300 rounded-xl" />
          </div>
        ) : (
          <div className="relative">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-80 object-cover"
            />
            {/* Lớp mờ */}
            <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 transition duration-300" />
          </div>
        )}
      </div>

      {/* Nội dung */}
      <div className="p-4 text-center w-full">
        <p className="text-base hover:text-blue-500 text-gray-900 cursor-pointer">
          {item.title}
        </p>
      </div>
    </div>
  );
}

// Page Favourite
export default function FavouritePage() {
  const [activeTab, setActiveTab] = useState("books");

  const [favorites, setFavorites] = useState({
    books: [
      {
        id: 1,
        title: "Đắc nhân tâm",
        image: "/book3.jpg",
      },
      {
        id: 2,
        title: "Cha giàu cha nghèo",
        image: "/book3.jpg",
      },
      {
        id: 3,
        title: "Mưa đỏ",
        image: "/book3.jpg",
      },
      {
        id: 4,
        title: "Tâm mẹ",
        image: "/book3.jpg",
      },
      {
        id: 5,
        title: "Mài dũa tâm hồn",
        image: "/book3.jpg",
      },
      {
        id: 6,
        title: "Đắc nhân tâm",
        image: "/book3.jpg",
      },
      {
        id: 7,
        title: "Cha giàu cha nghèo",
        image: "/book3.jpg",
      },
      {
        id: 8,
        title: "Mưa đỏ",
        image: "/book3.jpg",
      },
      {
        id: 9,
        title: "Tâm mẹ",
        image: "/book3.jpg",
      },
      {
        id: 10,
        title: "Mài dũa tâm hồn",
        image: "/book3.jpg",
      },
    ],
    authors: [
      {
        id: 1,
        title: "Alonso Fernández de Avellaneda",
        image: "/author.jpg",
      },
      {
        id: 2,
        title: "Alexandra Ripley",
        image: "/author.jpg",
      },
    ],
  });

  // Xoá item
  const handleRemove = (tab, id) => {
    setFavorites((prev) => ({
      ...prev,
      [tab]: prev[tab].filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="flex flex-col w-full h-full">
      <h1 className="text-2xl font-bold mb-4">Yêu thích</h1>

      <FavoriteTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      <div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 overflow-y-auto pr-3"
        style={{ maxHeight: "calc(100% - 120px)" }}
      >
        {favorites[activeTab].map((item) => (
          <FavoriteCard
            key={item.id}
            item={item}
            activeTab={activeTab}
            onRemove={(id) => handleRemove(activeTab, id)}
          />
        ))}
      </div>
    </div>
  );
}
