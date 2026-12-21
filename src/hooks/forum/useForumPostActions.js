"use client";

import { useState } from "react";

import axiosClient from "@/api/axiosClient";

import { useAuth } from "@/hooks/useAuth";

import { useNotifications } from "@/contexts/NotificationContext";

import toast from "react-hot-toast";

export function useForumPostActions() {
  const { user } = useAuth();

  const { refreshNow } = useNotifications();

  const [loading, setLoading] = useState(false);

  const requireLogin = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để tiếp tục");

      return false;
    }

    return true;
  };

  // =====================
  // CREATE POST / REPLY
  // =====================
  const createPost = async (data) => {
    if (!requireLogin()) return null;

    setLoading(true);

    try {
      const res = await axiosClient.post("/api/forum/posts", data);

      // refresh notification ngay
      refreshNow();

      return res.data;
    } catch (err) {
      console.error(err);

      toast.error("Không thể đăng bài");

      return null;
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // UPDATE
  // =====================
  const updatePost = async (id, content) => {
    if (!requireLogin()) return false;

    setLoading(true);

    try {
      await axiosClient.put(
        `/api/forum/posts/${id}`,

        { content },
      );

      toast.success("Đã cập nhật");

      return true;
    } catch (err) {
      console.error(err);

      toast.error("Cập nhật thất bại");

      return false;
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // DELETE
  // =====================
  const deletePost = async (id) => {
    if (!requireLogin()) return false;

    setLoading(true);

    try {
      await axiosClient.delete(`/api/forum/posts/${id}`);

      return true;
    } catch (err) {
      console.error(err);

      toast.error("Xóa thất bại");

      return false;
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // LIKE
  // =====================
  const likePost = async (id) => {
    if (!requireLogin()) return null;

    try {
      const res = await axiosClient.post(
        "/api/forum/posts/toggle-reaction",

        { postId: id },
      );

      // refresh notify khi có like
      refreshNow();

      return res.data;
    } catch (err) {
      console.error(err);

      toast.error("Không thể thực hiện hành động");

      return null;
    }
  };

  // =====================
  // REPORT
  // =====================
  const reportPost = async (id) => {
    if (!requireLogin()) return;

    try {
      await axiosClient.post(`/api/forum/posts/${id}/report`);

      toast.success("Đã gửi báo cáo");
    } catch (err) {
      console.error(err);

      toast.error("Không thể báo cáo");
    }
  };

  return {
    loading,

    createPost,

    updatePost,

    deletePost,

    likePost,

    reportPost,
  };
}
