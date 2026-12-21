"use client";

import { useEffect, useState, useCallback } from "react";
import { getFriends } from "../chatApi";
import { useChatContext } from "../ChatContext";

export default function ChatSidebar() {
  const [friends, setFriends] = useState([]);

  const [open, setOpen] = useState(false);

  const { openChat, openChats, toggleMinimize, unreadMap, unreadTotal } =
    useChatContext();

  /*
  load friend list
  */

  const loadFriends = useCallback(async () => {
    const list = await getFriends();

    setFriends(list || []);
  }, []);

  /*
  load lần đầu + lắng nghe event reload
  */

  useEffect(() => {
    loadFriends();

    /*
    reload khi accept friend
    */

    window.addEventListener("chat:reloadFriends", loadFriends);

    return () => {
      window.removeEventListener("chat:reloadFriends", loadFriends);
    };
  }, [loadFriends]);

  /*
  click button 💬
  */

  const handleButtonClick = () => {
    /*
    nếu đang có chat window
    -> minimize / unminimize
    */

    if (openChats.length > 0) {
      toggleMinimize(openChats[0].id);

      return;
    }

    /*
    chưa mở chat
    -> toggle sidebar
    */

    setOpen((prev) => !prev);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* FRIEND LIST */}

      {open && openChats.length === 0 && (
        <div
          className="

          absolute

          right-16

          bottom-0

          w-72

          bg-white

          border

          rounded-xl

          shadow-xl

          overflow-hidden

          "
        >
          <div
            className="

            p-3

            font-semibold

            bg-blue-600

            text-white

            "
          >
            Chat
          </div>

          <div className="max-h-80 overflow-y-auto">
            {friends.length === 0 && (
              <div className="p-3 text-sm text-gray-400">chưa có bạn bè</div>
            )}

            {friends.map((user) => {
              const unread = unreadMap[user.id] || 0;

              const avatar =
                user?.avatar && user.avatar.startsWith("http")
                  ? user.avatar
                  : user?.avatar
                    ? process.env.NEXT_PUBLIC_BASE_URL + user.avatar
                    : "/default-avatar.png";

              return (
                <div
                  key={user.id}
                  onClick={() => {
                    openChat(user);

                    setOpen(false);
                  }}
                  className="

                  flex

                  items-center

                  justify-between

                  gap-3

                  p-2

                  hover:bg-gray-100

                  cursor-pointer

                  transition

                  "
                >
                  {/* LEFT */}

                  <div className="flex items-center gap-3">
                    <img
                      src={avatar}
                      className="

                      w-9

                      h-9

                      rounded-full

                      object-cover

                      border

                      "
                    />

                    <span className="text-sm font-medium">{user.name}</span>
                  </div>

                  {/* BADGE PER USER */}

                  {unread > 0 && (
                    <span
                      className="

                      bg-red-500

                      text-white

                      text-xs

                      font-semibold

                      min-w-[18px]

                      h-5

                      px-1

                      rounded-full

                      flex

                      items-center

                      justify-center

                      "
                    >
                      {unread}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BUTTON */}

      <button
        onClick={handleButtonClick}
        className="

        relative

        w-14

        h-14

        rounded-full

        bg-blue-600

        hover:bg-blue-700

        text-white

        shadow-lg

        flex

        items-center

        justify-center

        text-xl

        "
      >
        💬
        {/* GLOBAL BADGE */}
        {unreadTotal > 0 && (
          <span
            className="

            absolute

            -top-1

            -right-1

            bg-red-500

            text-white

            text-xs

            font-semibold

            w-5

            h-5

            rounded-full

            flex

            items-center

            justify-center

            "
          >
            {unreadTotal}
          </span>
        )}
      </button>
    </div>
  );
}
