"use client";

export default function ChatMessage({ message, me }) {
  /*
  format time
  */

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  /*
  avatar fallback
  */

  const avatar =
    message.avatar || message.senderAvatar || "/default-avatar.png";

  return (
    <div
      className={`
        flex
        items-end
        gap-2

        animate-fadeIn

        ${me ? "justify-end" : "justify-start"}
      `}
    >
      {/* avatar chỉ hiện bên friend */}

      {!me && (
        <img
          src={avatar || "/default-avatar.png"}
          alt="avatar"
          className="
          w-7
          h-7

          rounded-full

          object-cover

          shrink-0
          "
        />
      )}

      {/* message bubble */}

      <div
        className="
        flex
        flex-col

        max-w-[75%]
        "
      >
        <div
          className={`
            px-3
            py-2

            text-sm

            rounded-2xl

            break-words

            shadow-sm

            ${
              me
                ? "bg-blue-500 text-white rounded-br-md"
                : "bg-gray-200 text-gray-800 rounded-bl-md"
            }
          `}
        >
          {message.content}
        </div>

        {/* meta info */}

        <div
          className={`
            text-[11px]

            mt-1

            opacity-60

            flex
            gap-1

            ${me ? "justify-end" : "justify-start"}
          `}
        >
          <span>{time}</span>

          {/* read status */}

          {me && message.isRead && <span>✔</span>}
        </div>
      </div>
    </div>
  );
}
