"use client";

import { useEffect, useState } from "react";

import axiosClient from "@/api/axiosClient";

import { toast } from "react-hot-toast";

import { useNotifications } from "@/contexts/NotificationContext";

export default function useComments(bookId) {
  const [comments, setComments] = useState([]);

  const [loading, setLoading] = useState(false);

  const { refreshNow } = useNotifications();

  // =========================
  // LOAD COMMENTS
  // =========================
  const loadComments = async () => {
    if (!bookId) return;

    setLoading(true);

    try {
      const res = await axiosClient.get(`/api/commentapi/book/${bookId}`);

      setComments(res.data || []);
    } catch (error) {
      console.error(error);

      toast.error("Không thể tải bình luận");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [bookId]);

  // =========================
  // ADD COMMENT
  // =========================
  const addComment = async (content) => {
    if (!content?.trim() || !bookId) return;

    try {
      const res = await axiosClient.post(
        "/api/commentapi",

        {
          content: content.trim(),
          bookId,
          parentId: null,
        },
      );

      setComments((prev) => [res.data, ...prev]);

      // comment cha KHÔNG tạo notify
      // nên không cần refresh
    } catch (error) {
      console.error(error);

      toast.error("Không thể gửi bình luận");
    }
  };

  // =========================
  // ADD REPLY
  // =========================
  const addReply = async (parentId, content) => {
    if (!content?.trim() || !parentId) return;

    try {
      const res = await axiosClient.post(
        "/api/commentapi",

        {
          content: content.trim(),
          bookId,
          parentId,
        },
      );

      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? {
                ...c,
                replies: [...(c.replies || []), res.data],
              }
            : c,
        ),
      );

      // reply tạo notification
      refreshNow();
    } catch (error) {
      console.error(error);

      toast.error("Không thể gửi phản hồi");
    }
  };

  // =========================
  // LIKE
  // =========================
  const reactComment = async (
    commentId,

    type,
  ) => {
    try {
      let typeValue = null;

      if (type === "like") typeValue = 1;
      else if (type === "dislike") typeValue = 2;

      const res = await axiosClient.post(
        "/api/commentapi/react",

        {
          commentId,
          type: typeValue,
        },
      );

      const updated = res.data;

      setComments((prev) =>
        prev.map((c) => {
          if (c.id === updated.id) {
            return {
              ...c,

              likeCount: updated.likeCount,

              dislikeCount: updated.dislikeCount,

              userReact: updated.userReact,
            };
          }

          return {
            ...c,

            replies: c.replies?.map((r) =>
              r.id === updated.id
                ? {
                    ...r,
                    likeCount: updated.likeCount,
                    dislikeCount: updated.dislikeCount,
                    userReact: updated.userReact,
                  }
                : r,
            ),
          };
        }),
      );
    } catch (err) {
      console.error(err);

      toast.error("Không thể tương tác");
    }
  };

  // =========================
  // EDIT
  // =========================
  const editComment = async (
    commentId,

    content,
  ) => {
    if (!commentId || !content?.trim()) return;

    try {
      await axiosClient.put(
        `/api/commentapi/${commentId}`,

        { content: content.trim() },
      );

      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              content,
            };
          }

          return {
            ...c,

            replies: c.replies?.map((r) =>
              r.id === commentId ? { ...r, content } : r,
            ),
          };
        }),
      );
    } catch (error) {
      console.error(error);

      toast.error("Không thể chỉnh sửa bình luận");
    }
  };

  // =========================
  // DELETE
  // =========================
  const deleteComment = async (commentId) => {
    if (!commentId) return;

    try {
      await axiosClient.delete(`/api/commentapi/${commentId}`);

      setComments((prev) =>
        prev

          .map((c) => ({
            ...c,

            replies: c.replies?.filter((r) => r.id !== commentId) || [],
          }))

          .filter((c) => c.id !== commentId),
      );
    } catch (error) {
      console.error(error);

      toast.error("Không thể xóa bình luận");
    }
  };

  // =========================
  // REPORT
  // =========================
  const reportComment = async (commentId) => {
    if (!commentId) return;

    try {
      await axiosClient.post(
        "/api/reports",

        {
          targetType: "comment",
          targetId: commentId,
          reason: "abuse",
          description: "",
        },
      );

      toast.success("Đã gửi báo cáo");
    } catch (error) {
      console.error(error);

      toast.error("Không thể báo cáo");
    }
  };

  return {
    comments,

    loading,

    addComment,

    addReply,

    reactComment,

    editComment,

    deleteComment,

    reportComment,

    reload: loadComments,
  };
}
