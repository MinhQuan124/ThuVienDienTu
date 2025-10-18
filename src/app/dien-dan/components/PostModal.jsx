import React, { useState, useEffect } from "react";

export default function PostModal({ post, onClose, onAddComment }) {
  const [newComment, setNewComment] = useState("");
  const [localComments, setLocalComments] = useState([]);

  useEffect(() => {
    if (post) {
      setLocalComments(post.comments);
    }
  }, [post]);

  if (!post) return null;

  const handleAddComment = () => {
    const trimmed = newComment.trim();
    if (trimmed) {
      const comment = { user: "Bạn", text: trimmed };
      onAddComment(post.id, comment);
      setLocalComments((prev) => [...prev, comment]);
      setNewComment("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleAddComment();
  };

  return (
    <div
      className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center pt-28 z-50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg w-full max-w-2xl max-h-[80vh] flex flex-col p-6 relative"
      >
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-0 right-3 text-gray-500 hover:text-black text-4xl cursor-pointer"
        >
          &times;
        </button>

        {/* Nội dung cuộn */}
        <div className="overflow-y-auto pr-2 mb-4 flex-1">
          <h2 className="text-2xl font-bold mb-2">{post.title}</h2>
          <p className="text-sm text-gray-600 mb-1">
            Chủ đề: {post.category} • Đăng bởi {post.author}
          </p>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-6">
            {post.content}
          </p>

          <h3 className="text-lg font-semibold mb-2">💬 Bình luận</h3>
          <div className="space-y-2">
            {localComments.map((cmt, index) => (
              <div key={index} className="bg-gray-100 px-3 py-2 rounded">
                <strong>{cmt.user}:</strong> {cmt.text}
              </div>
            ))}
          </div>
        </div>

        {/* Nhập bình luận mới */}
        <div className="flex items-center gap-2 border-t pt-4">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Viết bình luận..."
            className="flex-1 px-4 py-2 border rounded bg-gray-50"
          />
          <button
            onClick={handleAddComment}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
}
