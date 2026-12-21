"use client";

import { useChatContext } from "../ChatContext";
import ChatWindow from "./ChatWindow";

export default function ChatPopupContainer() {
  const {
    openChats,

    toggleMinimize,
  } = useChatContext();

  /*
  lọc chat hợp lệ
  */

  const validChats = openChats.filter((c) => c && c.id);

  if (!validChats.length) return null;

  return (
    <div
      className="
      fixed
      bottom-6
      right-24

      flex
      flex-row

      items-end
      gap-3

      z-40
      "
    >
      {validChats.map((chat) => {
        /*
        nếu chat bị minimize
        -> hiển thị preview nhỏ
        */

        if (chat.minimized) {
          return (
            <div
              key={chat.id}
              onClick={() => toggleMinimize(chat.id)}
              className="
              w-60

              bg-white

              border

              rounded-xl

              shadow-xl

              overflow-hidden

              cursor-pointer
              "
            >
              <div
                className="
                p-3

                font-semibold

                bg-blue-600

                text-white

                flex

                items-center

                gap-2
                "
              >
                <img
                  src={chat.avatar || "/default-avatar.png"}
                  className="
                  w-6
                  h-6

                  rounded-full

                  object-cover
                  "
                />

                {chat.name}
              </div>
            </div>
          );
        }

        /*
        chat đang mở
        */

        return <ChatWindow key={chat.id} user={chat} />;
      })}
    </div>
  );
}
