"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import axiosClient from "@/api/axiosClient";
import { AuthContext } from "@/contexts/AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useContext(AuthContext);

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // ===============================
  // LOAD CART
  // ===============================
  const loadCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      setLoading(false);
      return;
    }

    try {
      const res = await axiosClient.get("/api/cart?page=1&pageSize=100");
      setCart(res.data.items || []);
    } catch (err) {
      console.error("Load cart error:", err);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ===============================
  // LOGIN / LOGOUT
  // ===============================
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // ===============================
  // ADD BOOK
  // ===============================
  const addBook = async (bookId) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập");
      return;
    }

    let exists = false;

    // optimistic UI
    setCart((prev) => {
      exists = prev.some((i) => i.bookId === bookId);
      if (exists) return prev;

      return [...prev, { id: "temp-" + bookId, bookId }];
    });

    if (exists) {
      toast("Sách đã có trong giỏ");
      return;
    }

    try {
      await axiosClient.post(`/api/cart/add/${bookId}`);

      // sync lại server
      await loadCart();
    } catch (err) {
      console.error("Add cart error:", err);

      const message = err?.response?.data?.message || "Không thể thêm vào giỏ";

      toast.error(message);

      // rollback
      setCart((prev) => prev.filter((i) => i.bookId !== bookId));
    }
  };

  // ===============================
  // REMOVE BOOK
  // ===============================
  const removeBook = async (itemId) => {
    if (!user) return;

    const backup = cart;

    // update UI ngay
    setCart((prev) => prev.filter((i) => i.id !== itemId));

    try {
      await axiosClient.delete(`/api/cart/remove/${itemId}`);
      toast.success("Đã xóa khỏi giỏ");
    } catch (err) {
      console.error("Remove cart error:", err);

      toast.error("Không thể xóa khỏi giỏ");

      // rollback
      setCart(backup);
    }
  };

  // ===============================
  // CLEAR CART
  // ===============================
  const clearCart = async () => {
    if (!user) return;

    const backup = cart;
    setCart([]);

    try {
      await axiosClient.delete("/api/cart/clear");
      toast.success("Đã xóa toàn bộ giỏ");
    } catch (err) {
      console.error("Clear cart error:", err);

      toast.error("Không thể xóa giỏ");

      setCart(backup);
    }
  };

  const removeLocal = (itemId) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        loadCart,
        addBook,
        removeBook,
        clearCart,
        removeLocal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
