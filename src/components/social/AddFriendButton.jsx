"use client";

import { useFriendContext } from "@/contexts/FriendContext";

export default function AddFriendButton({ user }) {
  const { sendRequest, isFriend, hasRequest } = useFriendContext();

  if (!user?.id) return null;

  if (isFriend(user.id)) {
    return (
      <span className="text-xs px-2 py-1 bg-gray-200 rounded">bạn bè</span>
    );
  }

  if (hasRequest(user.id)) {
    return (
      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
        Đã gửi
      </span>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();

        sendRequest(user.id);
      }}
      className="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      Kết bạn
    </button>
  );
}
