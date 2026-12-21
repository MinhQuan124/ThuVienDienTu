"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";
import { useCart } from "@/contexts/CartContext";

export default function CartPreview({ open }) {
  const { cart, removeBook } = useCart();

  const previewItems = cart.slice(0, 4);
  const total = cart.length;

  const removeCartItem = async (item) => {
    await removeBook(item.id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 mt-3 w-80 bg-white shadow-xl rounded-2xl border z-50"
        >
          <div className="p-4">
            {/* HEADER */}
            <div className="font-semibold mb-3 flex justify-between items-center">
              <span>Giỏ sách</span>

              {total > 0 && (
                <span className="text-gray-400 text-sm">{total} sách</span>
              )}
            </div>

            {/* CART ITEMS */}
            {previewItems.length > 0 && (
              <div className="space-y-3">
                {previewItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition group"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-12 h-16 object-cover rounded-md flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 line-clamp-2">
                        {item.title}
                      </div>
                    </div>

                    <button
                      onClick={() => removeCartItem(item)}
                      className="opacity-0 group-hover:opacity-100 transition
                      flex items-center justify-center
                      w-6 h-6 rounded-full hover:bg-red-100 text-gray-500 hover:text-red-500"
                    >
                      <CloseIcon sx={{ fontSize: 18 }} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* EMPTY */}
            {previewItems.length === 0 && (
              <div className="text-center text-gray-500 py-6">
                Giỏ sách trống
              </div>
            )}

            {/* BUTTON */}
            <Link
              href="/cart"
              className="block mt-4 text-center bg-indigo-500 text-white py-2 rounded-xl hover:bg-indigo-600 transition"
            >
              Xem giỏ sách
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
