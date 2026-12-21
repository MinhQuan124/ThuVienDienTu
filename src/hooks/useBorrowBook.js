"use client";

import { useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

export function useBorrowBook() {
  const [loading, setLoading] = useState(false);

  const [membership, setMembership] = useState(null);

  const [status, setStatus] = useState(null);

  /*
  ===============================
  STATUS BOOK
  ===============================
  */

  const getBookStatus = async (bookId) => {
    try {
      setLoading(true);

      const res = await axiosClient.get(`/api/borrow/${bookId}/status`);

      setMembership(res.data.membership);

      setStatus(res.data);

      return res.data;
    } catch (err) {
      console.log("STATUS ERROR:", err);

      toast.error(
        err.response?.data?.message || "Không thể tải trạng thái sách",
      );

      throw err;
    } finally {
      setLoading(false);
    }
  };

  /*
  ===============================
  BORROW
  ===============================
  */

  const borrowBook = async (bookId, format) => {
    try {
      setLoading(true);

      const res = await axiosClient.post("/api/borrow", {
        bookId,
        format,
      });

      toast.success("Mượn sách thành công");

      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể mượn sách");

      throw err;
    } finally {
      setLoading(false);
    }
  };

  /*
  ===============================
  RETURN
  ===============================
  */

  const returnBook = async (borrowId) => {
    try {
      setLoading(true);

      await axiosClient.post(`/api/borrow/return/${borrowId}`);

      toast.success("Đã trả sách");
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể trả sách");

      throw err;
    } finally {
      setLoading(false);
    }
  };

  /*
  ===============================
  RESERVE
  ===============================
  */

  const reserveBook = async (bookId) => {
    try {
      setLoading(true);

      const res = await axiosClient.post("/api/borrow/reserve", {
        bookId,
      });

      toast.success("Đã đặt trước");

      return res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể đặt trước");

      throw err;
    } finally {
      setLoading(false);
    }
  };

  /*
  ===============================
  CANCEL RESERVE
  ===============================
  */

  const cancelReserve = async (borrowId) => {
    try {
      setLoading(true);

      await axiosClient.delete(`/api/borrow/reserve/${borrowId}`);

      toast.success("Đã hủy đặt trước");
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể hủy đặt trước");

      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    getBookStatus,

    borrowBook,

    returnBook,

    reserveBook,

    cancelReserve,

    membership,

    status,

    loading,
  };
}
