"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "../useChat";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import ChatHeader from "./ChatHeader";
import { useChatContext } from "../ChatContext";

export default function ChatWindow({ user }) {
  const friendId = user?.id ?? null;

  const {
    messages = [],
    sendMessage,
    typing,
    scrollRef,
    handleScroll,
  } = useChat(friendId);

  const { closeChat } = useChatContext();

  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const initializedRef = useRef(false);
  const prevLastMsgRef = useRef(null);

  /*
  check gần bottom
  */

  const isNearBottom = () => {
    const el = scrollRef.current;

    if (!el) return true;

    return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  /*
  scroll lần đầu sau khi load history
  */

  useEffect(() => {
    const el = scrollRef.current;

    if (!el) return;

    if (!initializedRef.current && messages.length > 0) {
      el.scrollTop = el.scrollHeight;

      initializedRef.current = true;
    }
  }, [messages]);

  /*
  auto scroll realtime
  */

  useEffect(() => {
    const el = scrollRef.current;

    if (!el) return;

    const lastMsgId = messages[messages.length - 1]?.id;

    const isRealtime =
      prevLastMsgRef.current && prevLastMsgRef.current !== lastMsgId;

    if (isRealtime && isNearBottom()) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }

    prevLastMsgRef.current = lastMsgId;

    setShowScrollBtn(!isNearBottom());
  }, [messages]);

  /*
  scroll event
  */

  const onScroll = (e) => {
    handleScroll(e);

    setShowScrollBtn(!isNearBottom());
  };

  const scrollToBottom = () => {
    const el = scrollRef.current;

    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth",
    });
  };

  if (!friendId) return null;

  return (
    <div
      className="

      w-80
      h-[420px]

      bg-white

      rounded-xl
      shadow-xl
      border

      flex
      flex-col

      relative
      overflow-hidden

      "
    >
      <ChatHeader user={user} onClose={() => closeChat(friendId)} />

      {/* messages */}

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="

        flex-1

        overflow-y-auto

        p-3

        space-y-2

        bg-gray-50

        "
      >
        {messages.map((m, i) => {
          const prev = messages[i - 1];

          const senderId = m.senderId ?? m.userId ?? m.fromUserId ?? null;

          const isMe = String(senderId) !== String(friendId);

          const currentDate = new Date(m.createdAt);

          const prevDate = prev ? new Date(prev.createdAt) : null;

          const showSeparator =
            !prevDate ||
            currentDate.toDateString() !== prevDate.toDateString() ||
            currentDate - prevDate > 1000 * 60 * 30;

          const separatorText = currentDate.toLocaleString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });

          return (
            <div key={m.id}>
              {showSeparator && (
                <div className="flex justify-center my-3">
                  <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {separatorText}
                  </span>
                </div>
              )}

              <ChatMessage message={m} me={isMe} />
            </div>
          );
        })}
      </div>

      {/* scroll button */}

      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="

          absolute

          bottom-16
          right-3

          bg-blue-500

          hover:bg-blue-600

          text-white

          text-xs

          px-3

          py-1.5

          rounded-full

          shadow-lg

          transition

          "
        >
          ↓ Tin mới
        </button>
      )}

      <ChatInput onSend={sendMessage} onTyping={typing} />
    </div>
  );
}
