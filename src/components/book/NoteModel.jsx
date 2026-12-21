import { useState, useEffect } from "react";

export default function NoteModal({
  open,
  mode, // "add" | "edit" | "view"
  selectedText,
  initialContent,
  onClose,
  onSave,
}) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (open) {
      setContent(initialContent || "");
    }
  }, [open, initialContent]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center">
      <div className="bg-white text-black w-[420px] rounded-xl shadow-xl p-5">
        <h3 className="text-lg font-semibold mb-2">
          {mode === "add" && "Thêm ghi chú"}
          {mode === "edit" && "Sửa ghi chú"}
          {mode === "view" && "Ghi chú"}
        </h3>

        <div className="mb-3 px-3 py-2 rounded-lg bg-gray-100 text-sm text-gray-700 italic">
          <div className="mb-4">
            <div className="text-xs text-gray-400 mb-1">Đoạn đã chọn</div>

            <div
              className="
      text-sm
      italic
      text-gray-700
      px-4 py-2
      bg-gray-100
      rounded-lg
      leading-relaxed

      max-h-40
      overflow-y-auto
    "
            >
              “{selectedText}”
            </div>
          </div>
        </div>

        <textarea
          autoFocus={mode !== "view"}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          readOnly={mode === "view"}
          placeholder={
            mode === "view" ? "" : "Ghi chú suy nghĩ của bạn về đoạn này..."
          }
          className={`
    w-full h-32 border rounded-lg p-3 resize-none
    focus:outline-none focus:ring
    ${mode === "view" ? "bg-gray-100 text-gray-700" : ""}
  `}
        />

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            Đóng
          </button>

          {mode !== "view" && (
            <button
              onClick={() => onSave(content)}
              className="px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-black font-medium"
            >
              Lưu
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
