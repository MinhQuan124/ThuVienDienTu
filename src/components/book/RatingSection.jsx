"use client";

import { useState, useMemo, useEffect, useContext } from "react";
import { toast } from "react-hot-toast";

import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FlagIcon from "@mui/icons-material/Flag";

import { useBookRatings } from "@/hooks/useBookRatings";
import useContentModeration from "@/hooks/content-moderation/useContentModeration";
import { AuthContext } from "@/contexts/AuthContext";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ReportModal from "@/components/report/ReportModal";

export default function RatingSection({ bookId, refetchBook }) {
  const { user, isAuthenticated } = useContext(AuthContext);

  const { reviews, summary, loading, rateBook, deleteRating, refetch } =
    useBookRatings(bookId);

  const {
    checkContent,
    reset: resetContentModeration,
    isChecking: checkingContent,
  } = useContentModeration();

  const [ratingValue, setRatingValue] = useState(0);
  const [hoverValue, setHoverValue] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openReportModal, setOpenReportModal] = useState(false);
  const [reportTargetId, setReportTargetId] = useState(null);

  // ================= USER REVIEW =================
  const myRating = useMemo(() => {
    if (!user) return null;

    return reviews?.find((r) => String(r.user.id) === String(user.id));
  }, [reviews, user]);

  useEffect(() => {
    if (myRating) {
      setRatingValue(myRating.rating);
      setReviewText(myRating.review || "");
      setEditingId(myRating.id);
      setIsEditing(false);
    } else {
      setRatingValue(0);
      setReviewText("");
      setEditingId(null);
      setIsEditing(false);
    }
  }, [myRating]);

  // ================= HELPERS =================
  const requireLogin = () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập");
      return false;
    }

    return true;
  };

  const formatRelativeTime = (date) => {
    const now = new Date();
    const diff = Math.floor((now - new Date(date)) / 1000);

    if (diff < 60) return "Vừa xong";
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 172800) return "Hôm qua";
    if (diff < 2592000) return `${Math.floor(diff / 86400)} ngày trước`;

    return new Date(date).toLocaleDateString("vi-VN");
  };

  // ================= SUBMIT =================
  const handleSubmit = async () => {
    if (!requireLogin()) return;

    if (!ratingValue) {
      toast.error("Vui lòng chọn số sao");
      return;
    }

    if (submitting || checkingContent) return;

    try {
      setSubmitting(true);

      // Kiểm duyệt nội dung nhận xét trước khi gửi hoặc cập nhật.
      const moderationResult = await checkContent(reviewText);

      if (!moderationResult?.isValid) {
        toast.error(
          moderationResult?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa lại.",
        );

        return;
      }

      // Chỉ gửi đánh giá khi nội dung đã được kiểm duyệt hợp lệ.
      await rateBook(ratingValue, reviewText);

      toast.success(editingId ? "Cập nhật thành công" : "Đánh giá thành công");

      setIsEditing(false);
      resetContentModeration();

      await Promise.all([refetch(), refetchBook?.()]);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Không thể gửi đánh giá");
    } finally {
      setSubmitting(false);
    }
  };

  // ================= DELETE =================
  const confirmDelete = async () => {
    if (submitting) return;

    try {
      setSubmitting(true);

      await deleteRating();

      toast.success("Đã xoá đánh giá");

      setRatingValue(0);
      setReviewText("");
      setEditingId(null);
      setIsEditing(false);

      setOpenDeleteModal(false);
      resetContentModeration();

      await Promise.all([refetch(), refetchBook?.()]);
    } catch {
      toast.error("Không thể xoá đánh giá");
      setOpenDeleteModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  // ================= REPORT =================
  const handleReport = (ratingId) => {
    if (!requireLogin()) return;

    setReportTargetId(ratingId);
    setOpenReportModal(true);
  };

  // ================= STARS =================
  const renderStars = (rating, size = 18) =>
    [...Array(5)].map((_, i) => (
      <StarIcon
        key={i}
        sx={{
          color: i < rating ? "#facc15" : "#e5e7eb",
          fontSize: size,
        }}
      />
    ));

  const distribution = summary?.stars || {};

  // ================= UI =================
  return (
    <div className="border-t pt-8">
      <h2 className="text-xl font-bold mb-6">Đánh giá & nhận xét</h2>

      {/* SUMMARY */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {renderStars(Math.round(summary?.average || 0), 22)}

            <span className="font-semibold text-lg">
              {summary?.average?.toFixed(1) || "0.0"}
            </span>
          </div>

          <p className="text-gray-500 text-sm">
            {summary?.total || 0} đánh giá
          </p>
        </div>

        <div className="space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[`star${star}`] || 0;

            const percent = summary?.total ? (count / summary.total) * 100 : 0;

            return (
              <div key={star} className="flex items-center gap-2 text-sm">
                <span className="w-6">{star}★</span>

                <div className="flex-1 bg-gray-200 h-2 rounded">
                  <div
                    className="bg-yellow-400 h-2 rounded"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <span className="w-8 text-gray-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* FORM */}
      {isAuthenticated && (!myRating || isEditing) && (
        <div className="bg-gray-50 p-4 rounded-xl border mb-6">
          {/* STAR SELECTOR */}
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={submitting || checkingContent}
                onClick={() => setRatingValue(star)}
                onMouseEnter={() => setHoverValue(star)}
                onMouseLeave={() => setHoverValue(0)}
                aria-label={`Đánh giá ${star} sao`}
              >
                {star <= (hoverValue || ratingValue) ? (
                  <StarIcon
                    sx={{
                      color: "#facc15",
                      fontSize: 30,
                    }}
                  />
                ) : (
                  <StarBorderIcon
                    sx={{
                      color: "#d1d5db",
                      fontSize: 30,
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* REVIEW CONTENT */}
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            disabled={submitting || checkingContent}
            placeholder="Chia sẻ cảm nhận của bạn..."
            className="w-full border rounded-lg p-3 text-sm resize-y min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          />

          {/* SUBMIT BUTTON */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || checkingContent}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-2 transition hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {(submitting || checkingContent) && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}

            {checkingContent
              ? "Đang kiểm duyệt..."
              : submitting
                ? "Đang xử lý..."
                : editingId
                  ? "Cập nhật"
                  : "Gửi đánh giá"}
          </button>
        </div>
      )}

      {/* REVIEWS */}
      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : !reviews || reviews.length === 0 ? (
        <div className="text-center text-gray-500 py-6">
          Chưa có đánh giá nào
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => {
            const isOwner = String(user?.id) === String(r.user.id);

            return (
              <div key={r.id} className="border rounded-xl p-4">
                <div className="flex justify-between gap-3">
                  {/* USER INFO */}
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={r.user.avatar || "/default-avatar.png"}
                      alt={r.user.fullName || "Người dùng"}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />

                    <div className="min-w-0">
                      <div className="font-semibold text-sm">
                        {isOwner ? "Bạn" : r.user.fullName}
                      </div>

                      <div className="flex gap-1">{renderStars(r.rating)}</div>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-2 shrink-0">
                    {isOwner ? (
                      <>
                        <button
                          type="button"
                          disabled={submitting || checkingContent}
                          onClick={() => {
                            setRatingValue(r.rating);
                            setReviewText(r.review || "");
                            setEditingId(r.id);
                            setIsEditing(true);
                          }}
                          className="text-gray-400 hover:text-blue-600 disabled:opacity-50"
                          aria-label="Sửa đánh giá"
                          title="Sửa đánh giá"
                        >
                          <EditIcon fontSize="small" />
                        </button>

                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => {
                            setOpenDeleteModal(true);
                          }}
                          className="text-gray-400 hover:text-red-600 disabled:opacity-50"
                          aria-label="Xóa đánh giá"
                          title="Xóa đánh giá"
                        >
                          <DeleteIcon fontSize="small" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleReport(r.id)}
                        className="text-gray-400 hover:text-red-500"
                        aria-label="Báo cáo đánh giá"
                        title="Báo cáo đánh giá"
                      >
                        <FlagIcon fontSize="small" />
                      </button>
                    )}
                  </div>
                </div>

                {/* REVIEW TEXT */}
                {r.review && (
                  <p className="text-gray-700 text-sm mt-2 whitespace-pre-wrap break-words">
                    {r.review}
                  </p>
                )}

                {/* CREATED TIME */}
                <p className="text-xs text-gray-400 mt-1">
                  {formatRelativeTime(r.createdAt)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      <ConfirmModal
        open={openDeleteModal}
        onConfirm={confirmDelete}
        onCancel={() => setOpenDeleteModal(false)}
      />

      {/* REPORT MODAL */}
      <ReportModal
        open={openReportModal}
        onClose={() => setOpenReportModal(false)}
        targetType="review"
        targetId={reportTargetId}
      />
    </div>
  );
}
