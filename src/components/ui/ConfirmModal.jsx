"use client";

import { createPortal } from "react-dom";

export default function ConfirmModal({
  open,
  title = "Xác nhận",
  message = "Bạn có chắc muốn thực hiện hành động này?",
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  confirmColor = "red",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const colorMap = {
    red: "bg-red-500 hover:bg-red-600",
    blue: "bg-blue-600 hover:bg-blue-700",
    green: "bg-green-600 hover:bg-green-700",
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl p-6 w-[380px] shadow-xl animate-fadeIn">
        {/* TITLE */}
        <h3 className="text-lg font-semibold mb-3">{title}</h3>

        {/* MESSAGE */}
        <p className="text-sm text-gray-600 mb-6">{message}</p>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg border hover:bg-gray-100"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            className={`px-4 py-2 rounded-lg text-white ${colorMap[confirmColor]}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
