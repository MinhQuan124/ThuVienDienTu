"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useForumTopicActions } from "@/hooks/forum/useForumTopicActions";
import { useForumCategories } from "@/hooks/forum/useForumCategories";

import BookPickerModal from "@/components/BookPickerModal";

import CircularProgress from "@mui/material/CircularProgress";
import SendIcon from "@mui/icons-material/Send";

import toast from "react-hot-toast";

export default function CreateTopicPage() {
  const router = useRouter();

  const { createTopic, loading: submitting } = useForumTopicActions();
  const { categories, loading: loadingCategories } = useForumCategories();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [book, setBook] = useState(null);
  const [openPicker, setOpenPicker] = useState(false);

  const handleSubmit = async () => {
    if (submitting) return;

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle) return toast.error("Vui lòng nhập tiêu đề");

    if (!cleanContent) return toast.error("Vui lòng nhập nội dung");

    if (!categoryId) return toast.error("Vui lòng chọn chuyên mục");

    if (cleanTitle.length > 150) return toast.error("Tiêu đề tối đa 150 ký tự");

    try {
      const topic = await createTopic({
        title: cleanTitle,
        content: cleanContent,
        categoryId,
        bookId: book?.id || null,
      });

      toast.success("Đăng chủ đề thành công");

      setTimeout(() => {
        router.replace(`/dien-dan/topic/${topic.id}`);
      }, 600);
    } catch (err) {
      console.error(err);
      toast.error("Đăng chủ đề thất bại");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* BACK */}
      <Link
        href="/dien-dan"
        className="text-gray-500 hover:text-blue-600 mb-4 inline-block"
      >
        ← Quay lại diễn đàn
      </Link>

      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-6">💬 Tạo chủ đề mới</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ===== MAIN FORM ===== */}
        <div className="md:col-span-2 space-y-5">
          <div className="bg-white rounded-xl shadow p-6 space-y-5">
            {/* TITLE */}
            <div>
              <label className="font-medium block mb-1">Tiêu đề</label>

              <input
                disabled={submitting}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Cách ôn thi hiệu quả trong 1 tháng?"
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100"
              />

              <p className="text-xs text-gray-400 mt-1">
                {title.length}/150 ký tự
              </p>
            </div>

            {/* CONTENT */}
            <div>
              <label className="font-medium block mb-1">Nội dung</label>

              <textarea
                disabled={submitting}
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Mô tả chi tiết câu hỏi hoặc nội dung..."
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none resize-none disabled:bg-gray-100"
              />

              <p className="text-xs text-gray-400 mt-1">
                {content.length} ký tự
              </p>
            </div>

            {/* CATEGORY */}
            <div>
              <label className="font-medium block mb-1">Chuyên mục</label>

              {loadingCategories ? (
                <div className="text-sm text-gray-500">
                  Đang tải chuyên mục...
                </div>
              ) : (
                <select
                  disabled={submitting}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full border rounded-lg p-3 disabled:bg-gray-100"
                >
                  <option value="">-- Chọn chuyên mục --</option>

                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* BOOK PICKER */}
            <div>
              <label className="font-medium block mb-1">
                Gắn với sách (không bắt buộc)
              </label>

              {!book ? (
                <button
                  disabled={submitting}
                  onClick={() => setOpenPicker(true)}
                  className="w-full border rounded-lg p-3 text-left hover:bg-gray-50 disabled:bg-gray-100"
                >
                  Chọn sách...
                </button>
              ) : (
                <div className="flex items-center justify-between border rounded-lg p-3 bg-blue-50">
                  <span>{book.title}</span>

                  <button
                    disabled={submitting}
                    onClick={() => setBook(null)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* ACTION */}
            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 cursor-pointer bg-blue-600 text-white px-6 py-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <CircularProgress size={18} color="inherit" />
                    Đang đăng...
                  </>
                ) : (
                  <>
                    <SendIcon fontSize="small" />
                    Đăng chủ đề
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ===== SIDEBAR ===== */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-semibold mb-2">📌 Quy tắc đăng bài</h3>

            <ul className="text-sm space-y-1 text-gray-600">
              <li>• Đặt tiêu đề rõ ràng</li>
              <li>• Không spam hoặc quảng cáo</li>
              <li>• Tôn trọng cộng đồng</li>
              <li>• Nội dung liên quan đến thư viện</li>
            </ul>
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <h3 className="font-semibold mb-2">💡 Mẹo</h3>

            <p className="text-sm text-gray-700">
              Chủ đề gắn với sách sẽ giúp người đọc dễ tìm hơn.
            </p>
          </div>
        </div>
      </div>

      {/* MODAL */}
      <BookPickerModal
        open={openPicker}
        onClose={() => setOpenPicker(false)}
        onSelect={setBook}
      />
    </div>
  );
}
