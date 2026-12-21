"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { DislikeIcon, LikeIcon, MoreIcon } from "@/icons";
import useComments from "@/hooks/useComments";
import useContentModeration from "@/hooks/content-moderation/useContentModeration";
import { AuthContext } from "@/contexts/AuthContext";
import ReportModal from "@/components/report/ReportModal";
import toast from "react-hot-toast";

export default function CommentSection({ bookId }) {
  const {
    comments,
    loading,
    addComment,
    addReply,
    reactComment,
    editComment,
    deleteComment,
  } = useComments(bookId);

  const { user } = useContext(AuthContext);

  const {
    checkContent,
    reset: resetModeration,
    isChecking,
  } = useContentModeration();

  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [openMenuId, setOpenMenuId] = useState(null);

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const [reportTarget, setReportTarget] = useState(null);

  const [submittingComment, setSubmittingComment] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const menuRef = useRef(null);

  const maxLength = 1000;

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  // =========================
  // ADD COMMENT
  // =========================
  const handleAddComment = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    const content = newComment.trim();

    if (!content) {
      return;
    }

    if (content.length > maxLength) {
      toast.error(`Bình luận không được vượt quá ${maxLength} ký tự.`);
      return;
    }

    if (submittingComment || isChecking) {
      return;
    }

    setSubmittingComment(true);

    try {
      const moderationResult = await checkContent(content);

      if (!moderationResult?.isValid) {
        toast.error(
          moderationResult?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa lại.",
        );
        return;
      }

      await addComment(content);

      setNewComment("");
    } catch (error) {
      console.error("Error adding comment:", error);

      toast.error("Không thể gửi bình luận. Vui lòng thử lại.");
    } finally {
      setSubmittingComment(false);
    }
  };

  // =========================
  // ADD REPLY
  // =========================
  const handleReply = async (parentId) => {
    const content = replyText.trim();

    if (!content) {
      return;
    }

    if (content.length > maxLength) {
      toast.error(`Nội dung trả lời không được vượt quá ${maxLength} ký tự.`);
      return;
    }

    if (submittingReply || isChecking) {
      return;
    }

    setSubmittingReply(true);

    try {
      const moderationResult = await checkContent(content);

      if (!moderationResult?.isValid) {
        toast.error(
          moderationResult?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa lại.",
        );
        return;
      }

      await addReply(parentId, content);

      setReplyText("");
      setReplyingTo(null);
    } catch (error) {
      console.error("Error adding reply:", error);

      toast.error("Không thể gửi trả lời. Vui lòng thử lại.");
    } finally {
      setSubmittingReply(false);
    }
  };

  // =========================
  // EDIT COMMENT / REPLY
  // =========================
  const handleEditSave = async (commentId) => {
    const content = editingText.trim();

    if (!content) {
      return;
    }

    if (content.length > maxLength) {
      toast.error(`Nội dung không được vượt quá ${maxLength} ký tự.`);
      return;
    }

    if (savingEdit || isChecking) {
      return;
    }

    setSavingEdit(true);

    try {
      const moderationResult = await checkContent(content);

      if (!moderationResult?.isValid) {
        toast.error(
          moderationResult?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa lại.",
        );
        return;
      }

      await editComment(commentId, content);

      setEditingCommentId(null);
      setEditingText("");
    } catch (error) {
      console.error("Error editing comment:", error);

      toast.error("Không thể cập nhật bình luận. Vui lòng thử lại.");
    } finally {
      setSavingEdit(false);
    }
  };

  // =========================
  // REACT COMMENT
  // =========================
  const handleReact = (comment, type) => {
    if (!user) {
      toast("Vui lòng đăng nhập để tương tác");
      return;
    }

    if (Number(comment.userReact) === type) {
      reactComment(comment.id, null);
    } else {
      reactComment(comment.id, type === 1 ? "like" : "dislike");
    }
  };

  // =========================
  // CANCEL EDIT
  // =========================
  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingText("");
    resetModeration();
  };

  // =========================
  // START EDIT
  // =========================
  const handleStartEdit = (comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.content || "");
    setOpenMenuId(null);
    resetModeration();
  };

  // =========================
  // START REPLY
  // =========================
  const handleStartReply = (commentId) => {
    setReplyingTo(replyingTo === commentId ? null : commentId);

    setReplyText("");
    resetModeration();
  };

  return (
    <div className="py-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Bình luận</h2>

      {/* COMMENT FORM */}
      <div className="flex gap-4 mb-8">
        <img
          src={user?.avatar || "/default-avatar.png"}
          alt="Avatar"
          className="w-12 h-12 rounded-full border object-cover"
        />

        <div className="flex-1">
          <textarea
            value={newComment}
            onChange={(e) => {
              if (e.target.value.length <= maxLength) {
                setNewComment(e.target.value);
              }
            }}
            placeholder="Viết bình luận..."
            rows={3}
            maxLength={maxLength}
            disabled={submittingComment}
            className="w-full bg-gray-100 p-4 rounded-xl resize-none disabled:opacity-60"
          />

          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-500">
              {newComment.length} / {maxLength}
            </span>

            <button
              type="button"
              onClick={handleAddComment}
              disabled={!newComment.trim() || submittingComment || isChecking}
              className="px-5 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              {submittingComment || isChecking ? "Đang kiểm tra..." : "Gửi"}
            </button>
          </div>
        </div>
      </div>

      {/* COMMENT LIST */}
      {!loading && (
        <div className="space-y-6">
          {comments.map((cmt) => (
            <div key={cmt.id} className="flex gap-4">
              <img
                src={cmt.avatar || "/default-avatar.png"}
                alt="Avatar"
                className="w-12 h-12 rounded-full border object-cover"
              />

              <div className="flex-1">
                <div className="bg-white p-4 rounded-xl shadow relative">
                  {/* HEADER */}
                  <div className="flex justify-between">
                    <p className="font-semibold">{cmt.userName}</p>

                    <div className="flex items-center gap-2 relative">
                      <span className="text-xs text-gray-400">
                        {new Date(cmt.createdAt).toLocaleString()}
                      </span>

                      {user && (
                        <button
                          type="button"
                          aria-label="Tùy chọn bình luận"
                          onClick={() =>
                            setOpenMenuId(openMenuId === cmt.id ? null : cmt.id)
                          }
                        >
                          <MoreIcon />
                        </button>
                      )}

                      {openMenuId === cmt.id && (
                        <div
                          ref={menuRef}
                          className="absolute right-0 top-6 w-40 bg-white border rounded-lg shadow z-10"
                        >
                          {cmt.userId === user?.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(cmt)}
                                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                              >
                                Chỉnh sửa
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  deleteComment(cmt.id);
                                  setOpenMenuId(null);
                                }}
                                className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                              >
                                Xóa
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReportTarget({
                                  type: "forum_post",
                                  id: cmt.id,
                                });

                                setOpenMenuId(null);
                              }}
                              className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                            >
                              Báo cáo
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COMMENT CONTENT / EDIT */}
                  {editingCommentId === cmt.id ? (
                    <div className="mt-2">
                      <textarea
                        value={editingText}
                        onChange={(e) => {
                          if (e.target.value.length <= maxLength) {
                            setEditingText(e.target.value);
                          }
                        }}
                        maxLength={maxLength}
                        disabled={savingEdit}
                        className="w-full bg-gray-100 p-2 rounded-lg resize-none disabled:opacity-60"
                      />

                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-gray-500">
                          {editingText.length} / {maxLength}
                        </span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditSave(cmt.id)}
                            disabled={
                              !editingText.trim() || savingEdit || isChecking
                            }
                            className="px-3 py-1 bg-green-500 text-white rounded disabled:bg-gray-300"
                          >
                            {savingEdit || isChecking
                              ? "Đang kiểm tra..."
                              : "Lưu"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={savingEdit}
                            className="px-3 py-1 bg-gray-300 rounded disabled:opacity-60"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-gray-700 whitespace-pre-wrap break-words">
                      {cmt.content}
                    </p>
                  )}

                  {/* ACTIONS */}
                  <div className="flex gap-4 mt-3 text-sm">
                    <button
                      type="button"
                      className={`flex items-center gap-1 ${
                        Number(cmt.userReact) === 1
                          ? "text-blue-500"
                          : "text-gray-600"
                      }`}
                      onClick={() => handleReact(cmt, 1)}
                    >
                      <LikeIcon className="w-5 h-5" />
                      {cmt.likeCount || 0}
                    </button>

                    <button
                      type="button"
                      className={`flex items-center gap-1 ${
                        Number(cmt.userReact) === 2
                          ? "text-blue-500"
                          : "text-gray-600"
                      }`}
                      onClick={() => handleReact(cmt, 2)}
                    >
                      <DislikeIcon className="w-5 h-5" />
                      {cmt.dislikeCount || 0}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartReply(cmt.id)}
                    >
                      Trả lời
                    </button>
                  </div>
                </div>

                {/* REPLY BOX */}
                {replyingTo === cmt.id && (
                  <div className="flex gap-3 mt-3 pl-14">
                    <textarea
                      value={replyText}
                      onChange={(e) => {
                        if (e.target.value.length <= maxLength) {
                          setReplyText(e.target.value);
                        }
                      }}
                      rows={2}
                      maxLength={maxLength}
                      disabled={submittingReply}
                      placeholder="Viết câu trả lời..."
                      className="w-full bg-gray-100 p-3 rounded-xl resize-none disabled:opacity-60"
                    />

                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-gray-500">
                        {replyText.length}/{maxLength}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleReply(cmt.id)}
                        disabled={
                          !replyText.trim() || submittingReply || isChecking
                        }
                        className="px-4 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {submittingReply || isChecking
                          ? "Đang kiểm tra..."
                          : "Gửi"}
                      </button>
                    </div>
                  </div>
                )}

                {/* REPLIES */}
                {cmt.replies?.length > 0 && (
                  <div className="pl-14 mt-3 space-y-3">
                    {cmt.replies.map((rep) => (
                      <div key={rep.id} className="flex gap-3">
                        <img
                          src={rep.avatar || "/default-avatar.png"}
                          alt="Avatar"
                          className="w-10 h-10 rounded-full border object-cover"
                        />

                        <div className="bg-gray-50 p-3 rounded-xl w-full">
                          <div className="flex justify-between items-center">
                            <p className="font-semibold text-sm">
                              {rep.userName}
                            </p>

                            <div className="flex items-center gap-2 relative">
                              <span className="text-xs text-gray-400">
                                {new Date(rep.createdAt).toLocaleString()}
                              </span>

                              {user && (
                                <button
                                  type="button"
                                  aria-label="Tùy chọn trả lời"
                                  onClick={() =>
                                    setOpenMenuId(
                                      openMenuId === rep.id ? null : rep.id,
                                    )
                                  }
                                >
                                  <MoreIcon className="w-4 h-4" />
                                </button>
                              )}

                              {openMenuId === rep.id && (
                                <div
                                  ref={menuRef}
                                  className="absolute right-0 top-6 w-36 bg-white border rounded-lg shadow z-10"
                                >
                                  {rep.userId === user?.id ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleStartEdit(rep)}
                                        className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                      >
                                        Chỉnh sửa
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          deleteComment(rep.id);
                                          setOpenMenuId(null);
                                        }}
                                        className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                                      >
                                        Xóa
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReportTarget({
                                          type: "forum_post",
                                          id: rep.id,
                                        });

                                        setOpenMenuId(null);
                                      }}
                                      className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50"
                                    >
                                      Báo cáo
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* REPLY CONTENT / EDIT */}
                          {editingCommentId === rep.id ? (
                            <div className="mt-2">
                              <textarea
                                value={editingText}
                                onChange={(e) => {
                                  if (e.target.value.length <= maxLength) {
                                    setEditingText(e.target.value);
                                  }
                                }}
                                maxLength={maxLength}
                                disabled={savingEdit}
                                className="w-full bg-white p-2 rounded-lg resize-none disabled:opacity-60"
                              />

                              <div className="flex justify-between items-center mt-2">
                                <span className="text-xs text-gray-500">
                                  {editingText.length} / {maxLength}
                                </span>

                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleEditSave(rep.id)}
                                    disabled={
                                      !editingText.trim() ||
                                      savingEdit ||
                                      isChecking
                                    }
                                    className="px-3 py-1 bg-green-500 text-white rounded disabled:bg-gray-300"
                                  >
                                    {savingEdit || isChecking
                                      ? "Đang kiểm tra..."
                                      : "Lưu"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    disabled={savingEdit}
                                    className="px-3 py-1 bg-gray-300 rounded disabled:opacity-60"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm mt-1 whitespace-pre-wrap break-words">
                              {rep.content}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REPORT MODAL */}
      <ReportModal
        open={!!reportTarget}
        targetType={reportTarget?.type}
        targetId={reportTarget?.id}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
