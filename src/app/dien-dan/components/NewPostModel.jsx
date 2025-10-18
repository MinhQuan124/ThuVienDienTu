import React, { useState } from "react";

export default function NewPostModal({ onClose, onSubmit, topics, user }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(topics[0]);
  const [selectedBook, setSelectedBook] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);

  const handleSubmit = () => {
    if (title.trim() && content.trim()) {
      const newPost = {
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        author: user.name,
        category,
        book: selectedBook,
        image: uploadedImage ? URL.createObjectURL(uploadedImage) : null,
        comments: [],
        likes: 0,
      };
      onSubmit(newPost);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg w-full max-w-xl p-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black text-4xl cursor-pointer"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold mb-4">📝 Đăng bài viết mới</h2>

        <div className="space-y-4">
          {/* Chọn sách */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Chọn sách
            </label>
            <select
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              className="w-full px-4 py-2 border rounded bg-gray-50"
            >
              <option value="">-- Chọn sách --</option>
              <option value="dac-nhan-tam">Đắc Nhân Tâm</option>
              <option value="nha-gia-kim">Nhà Giả Kim</option>
              <option value="thuyet-phuc">Thuyết phục</option>
              <option value="tu-duy-phan-bien">Tư duy phản biện</option>
              {/* Bạn có thể thêm nhiều sách khác */}
            </select>
          </div>

          {/* Upload ảnh minh họa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ảnh minh họa (tuỳ chọn)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setUploadedImage(e.target.files[0])}
              className="w-full px-4 py-2 border rounded bg-gray-50"
            />
            {uploadedImage && (
              <img
                src={URL.createObjectURL(uploadedImage)}
                alt="Ảnh minh họa"
                className="mt-2 w-32 h-32 object-cover rounded border"
              />
            )}
          </div>

          {/* Tiêu đề bài viết */}
          <input
            type="text"
            placeholder="Tiêu đề bài viết"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border rounded bg-gray-50"
          />

          {/* Nội dung bài viết */}
          <textarea
            placeholder="Nội dung bài viết"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            className="w-full px-4 py-2 border rounded bg-gray-50 resize-none"
          />

          {/* Chủ đề */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 border rounded bg-gray-50"
          >
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>

          {/* Nút đăng */}
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Đăng bài
          </button>
        </div>
      </div>
    </div>
  );
}
