"use client";
import { XMarkIcon } from "@/icons";
import { useState } from "react";

function ContinueCard({ item, onRemove }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-xl overflow-hidden shadow-md bg-white group cursor-pointer w-full">
        <button
          onClick={() => onRemove(item.id)}
          className="absolute top-3 right-3 bg-gray-100 rounded-full p-1 hover:bg-gray-500 transition cursor-pointer z-10"
        >
          <XMarkIcon className="w-6 h-6 text-white" />
        </button>

        <div className="relative">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-80 object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 transition duration-300" />
        </div>
      </div>

      <div className="p-4 text-center w-full">
        <p className="text-base font-semibold text-gray-900 hover:text-blue-500 cursor-pointer">
          {item.title}
        </p>
        <p className="text-sm text-gray-500">
          Đọc đến <span className="font-medium">chương {item.chapter}</span>,
          trang <span className="font-medium">{item.page}</span>
        </p>
      </div>
    </div>
  );
}

export default function ContinuePage() {
  const [books, setBooks] = useState([
    {
      id: 1,
      title: "Đắc nhân tâm",
      image: "/book3.jpg",
      chapter: 5,
      page: 42,
    },
    {
      id: 2,
      title: "Cha giàu cha nghèo",
      image: "/book3.jpg",
      chapter: 3,
      page: 18,
    },
    {
      id: 3,
      title: "Tâm mẹ",
      image: "/book3.jpg",
      chapter: 7,
      page: 101,
    },
  ]);

  const handleRemove = (id) => {
    setBooks((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="flex flex-col w-full h-full">
      <h1 className="text-2xl font-bold mb-4">Đọc tiếp</h1>

      <div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 overflow-y-auto pr-3"
        style={{ maxHeight: "calc(100% - 80px)" }}
      >
        {books.map((item) => (
          <ContinueCard key={item.id} item={item} onRemove={handleRemove} />
        ))}
      </div>
    </div>
  );
}
