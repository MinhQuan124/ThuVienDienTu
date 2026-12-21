"use client";

import { useState } from "react";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";

export function useForumTopicActions() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requireLogin = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để tiếp tục");
      return false;
    }
    return true;
  };

  const createTopic = async (data) => {
    if (!requireLogin()) return null;

    setLoading(true);
    setError(null);

    try {
      const res = await axiosClient.post("/api/forum/topics", data);
      toast.success("Đã tạo chủ đề");
      return res.data;
    } catch (err) {
      setError(err);
      toast.error("Tạo chủ đề thất bại");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateTopic = async (id, data) => {
    if (!requireLogin()) return null;

    setLoading(true);
    setError(null);

    try {
      const res = await axiosClient.put(`/api/forum/topics/${id}`, data);
      toast.success("Đã cập nhật chủ đề");
      return res.data;
    } catch (err) {
      setError(err);
      toast.error("Cập nhật thất bại");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteTopic = async (id) => {
    if (!requireLogin()) return false;

    setLoading(true);
    setError(null);

    try {
      await axiosClient.delete(`/api/forum/topics/${id}`);
      toast.success("Đã xóa chủ đề");
      return true;
    } catch (err) {
      setError(err);
      toast.error("Xóa chủ đề thất bại");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createTopic,
    updateTopic,
    deleteTopic,
  };
}
