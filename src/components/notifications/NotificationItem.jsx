"use client";

import dayjs from "dayjs";

export default function NotificationItem({ item, onClick }) {
  return (
    <div
      onClick={() => onClick(item)}
      className={`
        flex gap-4 p-4 rounded-xl border cursor-pointer
        transition-all duration-150
        ${
          item.isRead
            ? "bg-white hover:bg-gray-50"
            : "bg-blue-50 border-blue-200 hover:bg-blue-100"
        }
      `}
    >
      <div className="flex-1">
        <p className="font-semibold text-gray-800">{item.title}</p>

        <p className="text-sm text-gray-600 mt-0.5">{item.content}</p>

        <p className="text-xs text-gray-400 mt-1">
          {dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")}
        </p>
      </div>

      {!item.isRead && (
        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
      )}
    </div>
  );
}
