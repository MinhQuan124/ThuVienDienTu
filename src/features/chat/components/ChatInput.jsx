import { useState } from "react";

export default function ChatInput({ onSend, onTyping }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;

    onSend(text);

    setText("");
  };

  return (
    <div
      className="
      border-t
      p-2
      flex
      gap-2
      "
    >
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);

          onTyping();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSend();
        }}
        placeholder="Nhập tin nhắn..."
        className="
        flex-1
        border
        rounded-full
        px-3
        py-1
        text-sm
        focus:outline-none
        "
      />

      <button
        onClick={handleSend}
        className="
        bg-blue-500
        text-white
        px-3
        rounded-full
        text-sm
        "
      >
        Gửi
      </button>
    </div>
  );
}
