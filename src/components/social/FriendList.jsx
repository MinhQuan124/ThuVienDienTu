"use client";

import { useState } from "react";
import { useFriendContext } from "@/contexts/FriendContext";
import { useChatContext } from "@/features/chat/ChatContext";

export default function FriendList() {
  const { friends, loading, removeFriend } = useFriendContext();
  const { openChat } = useChatContext();

  const [removingId, setRemovingId] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);

  const toChatUser = (u) => ({
    id: u.id,
    name: u.fullName,
    avatar: u.avatar,
  });

  const handleRemove = async () => {
    if (!confirmUser) return;

    setRemovingId(confirmUser.id);

    try {
      await removeFriend(confirmUser.id);
      setConfirmUser(null);
    } finally {
      setRemovingId(null);
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-2 animate-pulse">
            <div className="w-7 h-7 rounded-full bg-gray-300" />
            <div className="h-3 w-24 bg-gray-300 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!friends.length) {
    return <p className="text-sm text-gray-400">chưa có bạn bè</p>;
  }

  return (
    <>
      {/* LIST */}
      <div className="space-y-2">
        {friends.map((f) => (
          <div
            key={f.id}
            className="flex items-center justify-between gap-2 text-sm group"
          >
            {/* LEFT */}
            <div className="flex items-center gap-2">
              <img
                src={f.avatar || "/default-avatar.png"}
                className="w-7 h-7 rounded-full object-cover"
              />

              <span className="font-medium">{f.fullName}</span>
            </div>

            {/* ACTIONS */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
              {/* CHAT */}
              <button
                onClick={() => openChat(toChatUser(f))}
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Nhắn tin
              </button>

              {/* REMOVE */}
              <button
                onClick={() => setConfirmUser(f)}
                className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300"
              >
                Hủy
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= MODAL XÁC NHẬN ================= */}
      {confirmUser && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setConfirmUser(null)}
        >
          <div
            className="bg-white rounded-xl p-5 w-80 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-semibold text-lg mb-3">Xác nhận hủy kết bạn</h3>

            <p className="text-sm text-gray-600 mb-4">
              Bạn có chắc muốn hủy kết bạn với{" "}
              <span className="font-medium">{confirmUser.fullName}</span> không?
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmUser(null)}
                className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
              >
                Hủy
              </button>

              <button
                onClick={handleRemove}
                disabled={removingId === confirmUser.id}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
              >
                {removingId === confirmUser.id ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
