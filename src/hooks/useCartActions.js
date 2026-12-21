"use client";

import { useState } from "react";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";

export function useCartActions() {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const requireLogin = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để tiếp tục");
      return false;
    }
    return true;
  };

  // ================================
  // GET CART (WITH PAGINATION)
  // ================================
  const getCart = async (page = 1, pageSize = 10) => {
    if (!requireLogin()) return null;

    try {
      const res = await axiosClient.get(
        `/api/cart?page=${page}&pageSize=${pageSize}`,
      );

      // 🔥 trả full object pagination
      return res.data;
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải giỏ sách");
      return null;
    }
  };

  // ================================
  // GET CART COUNT
  // ================================
  const getCartCount = async () => {
    if (!requireLogin()) return 0;

    try {
      const res = await axiosClient.get("/api/cart/count");
      return res.data.count;
    } catch (err) {
      console.error(err);
      return 0;
    }
  };

  // ================================
  // ADD TO CART
  // ================================
  const addToCart = async (bookId) => {
    if (!requireLogin()) return null;

    setLoading(true);

    try {
      const res = await axiosClient.post(`/api/cart/add/${bookId}`);

      toast.success(res.data.message || "Đã thêm vào giỏ");

      // realtime update
      window.dispatchEvent(new Event("cart-updated"));

      return res.data;
    } catch (err) {
      console.error(err);

      toast.error(err?.response?.data?.message || "Không thể thêm vào giỏ");

      return null;
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // REMOVE FROM CART
  // ================================
  const removeItem = async (itemId) => {
    if (!requireLogin()) return false;

    setLoading(true);

    try {
      await axiosClient.delete(`/api/cart/remove/${itemId}`);

      toast.success("Đã xóa khỏi giỏ");

      // realtime update
      window.dispatchEvent(new Event("cart-updated"));

      return true;
    } catch (err) {
      console.error(err);
      toast.error("Xóa thất bại");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // CLEAR CART
  // ================================
  const clearCart = async () => {
    if (!requireLogin()) return false;

    try {
      await axiosClient.delete("/api/cart/clear");

      window.dispatchEvent(new Event("cart-updated"));

      toast.success("Đã xóa toàn bộ giỏ");

      return true;
    } catch (err) {
      console.error(err);
      toast.error("Không thể xóa giỏ");
      return false;
    }
  };

  return {
    loading,
    getCart,
    getCartCount,
    addToCart,
    removeItem,
    clearCart,
  };
}
