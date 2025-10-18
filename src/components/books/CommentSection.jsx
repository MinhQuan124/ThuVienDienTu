"use client";
import { useState } from "react";
import { DislikeIcon, LikeIcon, MoreIcon } from "@/icons";

export default function CommentSection() {
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "Hieu",
      text: "sách hay quá",
      time: "11 giờ trước",
      avatar: "/default-avatar.png",
      replies: [],
    },
    {
      id: 2,
      user: "Hana.sg",
      text: "Ko có thuyết minh hở ad",
      time: "14 giờ trước",
      avatar: "/default-avatar.png",
      replies: [],
    },
    {
      id: 3,
      user: "Thành Vũ",
      text: "hóng!!!",
      time: "15 giờ trước",
      avatar: "/default-avatar.png",
      replies: [],
    },
  ]);

  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null); // id bình luận đang được trả lời
  const [replyText, setReplyText] = useState(""); // nội dung trả lời
  const maxLength = 1000;

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const newCmt = {
      id: comments.length + 1,
      user: "Bạn đọc",
      text: newComment,
      time: "Vừa xong",
      avatar: "/default-avatar.png",
      replies: [],
    };
    setComments([newCmt, ...comments]);
    setNewComment("");
  };

  const handleAddReply = (commentId) => {
    if (!replyText.trim()) return;
    setComments((prev) =>
      prev.map((cmt) =>
        cmt.id === commentId
          ? {
              ...cmt,
              replies: [
                ...cmt.replies,
                {
                  id: Date.now(),
                  user: "Bạn đọc",
                  text: replyText,
                  time: "Vừa xong",
                  avatar: "/default-avatar.png",
                },
              ],
            }
          : cmt
      )
    );
    setReplyText("");
    setReplyingTo(null);
  };

  return (
    <div className="py-6 rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Bình luận</h2>

      {/* Form nhập bình luận */}
      <div className="flex items-start gap-3 mb-6">
        <img
          src="/default-avatar.png"
          alt="avatar"
          className="w-10 h-10 rounded-full"
        />
        <div className="flex-1">
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => {
                if (e.target.value.length <= maxLength) {
                  setNewComment(e.target.value);
                }
              }}
              placeholder="Viết bình luận..."
              rows="3"
              className="w-full bg-slate-200 p-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 resize-none pr-16"
            />
            <span className="absolute bottom-2 right-3 text-xs text-gray-500">
              {newComment.length} / {maxLength}
            </span>
          </div>
          <div className="flex justify-end mt-2">
            <button
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-400 transition cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Gửi
            </button>
          </div>
        </div>
      </div>

      {/* Danh sách bình luận */}
      <div className="space-y-6">
        {comments.map((cmt) => (
          <div key={cmt.id} className="flex items-start gap-3">
            <img
              src={cmt.avatar}
              alt={cmt.user}
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{cmt.user}</p>
                <span className="text-gray-500 text-sm">{cmt.time}</span>
              </div>
              <p className="text-black">{cmt.text}</p>

              <div className="flex gap-4 mt-2 text-sm text-gray-600">
                <button className="cursor-pointer">
                  <LikeIcon />
                </button>
                <button className="cursor-pointer">
                  <DislikeIcon />
                </button>
                <button
                  className="cursor-pointer"
                  onClick={() =>
                    setReplyingTo(replyingTo === cmt.id ? null : cmt.id)
                  }
                >
                  Trả lời
                </button>
                <button className="cursor-pointer">
                  <MoreIcon />
                </button>
              </div>

              {/* Ô trả lời */}
              {replyingTo === cmt.id && (
                <div className="flex items-start gap-3 mt-3">
                  <img
                    src="/default-avatar.png"
                    alt="avatar"
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <textarea
                      value={replyText}
                      onChange={(e) => {
                        if (e.target.value.length <= maxLength) {
                          setReplyText(e.target.value);
                        }
                      }}
                      placeholder="Viết câu trả lời..."
                      rows="2"
                      className="w-full bg-slate-200 p-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 resize-none"
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={() => handleAddReply(cmt.id)}
                        disabled={!replyText.trim()}
                        className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-400 transition cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        Gửi trả lời
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Hiển thị replies */}
              {cmt.replies.length > 0 && (
                <div className="mt-3 space-y-2 pl-10">
                  {cmt.replies.map((rep) => (
                    <div key={rep.id} className="flex items-start gap-2">
                      <img
                        src={rep.avatar}
                        alt={rep.user}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1 bg-gray-100 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm">{rep.user}</p>
                          <span className="text-gray-500 text-xs">
                            {rep.time}
                          </span>
                        </div>
                        <p className="text-black text-sm">{rep.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
