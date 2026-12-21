"use client";

import React from "react";
import Link from "next/link";
import CloseIcon from "@mui/icons-material/Close";

import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
  const { cart, removeBook } = useCart();

  const handleRemove = async (item) => {
    await removeBook(item.id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* header */}

      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">Giỏ sách</h1>

        <Link href="/" className="text-indigo-600 font-medium hover:underline">
          ← Tiếp tục tìm sách
        </Link>
      </div>

      {/* empty */}

      {cart.length === 0 && (
        <div className="text-center py-28">
          <div className="text-xl text-gray-500 mb-6">
            Giỏ sách của bạn đang trống
          </div>

          <Link
            href="/"
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition"
          >
            Khám phá sách
          </Link>
        </div>
      )}

      {/* items */}

      {cart.length > 0 && (
        <div className="space-y-6">
          {cart.map((item) => (
            <div
              key={item.id}
              className="
                group relative flex gap-6 p-6
                bg-white border border-gray-200
                rounded-2xl shadow-sm
                hover:shadow-md transition
              "
            >
              {/* remove */}

              <button
                onClick={() => handleRemove(item)}
                className="
                  absolute top-4 right-4
                  opacity-0 group-hover:opacity-100
                  transition
                  p-1 rounded-full
                  hover:bg-red-100
                  text-gray-500 hover:text-red-600
                "
              >
                <CloseIcon />
              </button>

              {/* image */}

              <Link href={`/books/${item.type}/${item.slug}`}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="
                    w-24 h-32 object-cover
                    rounded-xl shadow-sm
                    hover:scale-105 transition
                  "
                />
              </Link>

              {/* info */}

              <div className="flex flex-col justify-center">
                <Link
                  href={`/books/${item.type}/${item.slug}`}
                  className="
                    text-lg font-semibold text-gray-900
                    hover:text-indigo-600 transition
                  "
                >
                  {item.title}
                </Link>

                <div className="mt-2 text-sm text-gray-500">
                  Xem chi tiết để mượn hoặc thuê sách.
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
