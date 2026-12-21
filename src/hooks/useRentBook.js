"use client";

import { useState, useContext } from "react";

import axiosClient from "@/api/axiosClient";

import { AuthContext } from "@/contexts/AuthContext";

import { useNotifications } from "@/contexts/NotificationContext";

export function useRentBook() {
  const [loading, setLoading] = useState(false);

  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState(null);

  const { refreshProfile } = useContext(AuthContext);

  const { refreshNow } = useNotifications();

  // ==============================
  // 1. THUÊ / GIA HẠN
  // ==============================
  const rentBook = async (
    bookId,

    planId,
  ) => {
    setActionLoading("rent");

    setError(null);

    try {
      const res = await axiosClient.post(
        "/api/RentalApi/rent",

        {
          bookId,
          planId,
        },
      );

      await refreshProfile();

      // update bell ngay
      refreshNow();

      return res.data;
    } catch (err) {
      const message =
        err.response?.data?.message || "Có lỗi xảy ra khi thuê sách.";

      setError(message);

      throw new Error(message);
    } finally {
      setActionLoading(null);
    }
  };

  // ==============================
  // 2. DANH SÁCH ĐANG THUÊ
  // ==============================
  const getMyRentals = async () => {
    setLoading(true);

    try {
      const res = await axiosClient.get("/api/RentalApi/my-rentals");

      return res.data;
    } catch {
      throw new Error("Không tải được danh sách sách đang thuê.");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // 3. LỊCH SỬ THUÊ
  // ==============================
  const getRentalHistory = async () => {
    setLoading(true);

    try {
      const res = await axiosClient.get("/api/RentalApi/my-rentals-history");

      return res.data;
    } catch {
      throw new Error("Không tải được lịch sử thuê.");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // 4. TRẢ SÁCH
  // ==============================
  const returnBook = async (bookId) => {
    setActionLoading(bookId);

    try {
      const res = await axiosClient.post(`/api/RentalApi/return/${bookId}`);

      await refreshProfile();

      // update notify ngay
      refreshNow();

      return res.data;
    } catch {
      throw new Error("Trả sách thất bại.");
    } finally {
      setActionLoading(null);
    }
  };

  // ==============================
  // 5. GIA HẠN
  // ==============================
  const renewBook = async (
    bookId,

    planId,
  ) => {
    return rentBook(
      bookId,

      planId,
    );
  };

  // ==============================
  // 6. CHECK ACCESS
  // ==============================
  const checkAccess = async (bookId) => {
    try {
      const res = await axiosClient.get(
        `/api/RentalApi/check-access/${bookId}`,
      );

      return res.data;
    } catch {
      return {
        hasAccess: false,
      };
    }
  };

  return {
    rentBook,

    getMyRentals,

    getRentalHistory,

    returnBook,

    renewBook,

    checkAccess,

    loading,

    actionLoading,

    error,
  };
}
