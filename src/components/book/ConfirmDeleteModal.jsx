"use client";

import { createPortal } from "react-dom";

export function ConfirmDeleteModal({ open, onConfirm, onCancel }) {
  if (!open || typeof document === "undefined") return null;

  const handleCancel = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onCancel?.();
  };

  const handleConfirm = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onConfirm?.();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={(event) => event.stopPropagation()}
    >
      <div
        className="w-full max-w-[360px] rounded-2xl bg-white p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="m19 6-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
          </div>

          <div>
            <h3
              id="confirm-delete-title"
              className="text-lg font-semibold text-gray-900"
            >
              Xóa highlight?
            </h3>
            <p className="mt-1 text-xs text-gray-500">Xác nhận thao tác xóa</p>
          </div>
        </div>

        <p className="mb-6 text-sm leading-6 text-gray-600">
          Highlight và ghi chú liên quan (nếu có) sẽ bị xóa vĩnh viễn. Bạn có
          chắc chắn muốn tiếp tục?
        </p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
