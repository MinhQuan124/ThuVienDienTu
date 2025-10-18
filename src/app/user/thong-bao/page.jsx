"use client";
import { useState } from "react";

function NotificationItem({ item }) {
  return (
    <div className="flex items-start gap-4 bg-white rounded-xl shadow-sm p-4 hover:bg-gray-50 transition">
      <div className="flex-1">
        <p className="text-gray-800 font-medium">{item.title}</p>
        <p className="text-sm text-gray-500">{item.message}</p>
        <p className="text-xs text-gray-400 mt-1">{item.time}</p>
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  const [notifications] = useState([
    {
      id: 1,
      title: "Giao dịch thành công",
      message: "Bạn đã thuê sách 'Đắc nhân tâm' vào lúc 14:30.",
      time: "02/10/2025 14:31",
    },
    {
      id: 2,
      title: "Thẻ thành viên đã được kích hoạt",
      message: "Thẻ kim cương của bạn đã được kích hoạt thành công.",
      time: "28/09/2025 09:16",
    },
    {
      id: 3,
      title: "Giao dịch thất bại",
      message: "Thuê sách 'Tâm lý học' không thành công. Vui lòng thử lại.",
      time: "25/09/2025 20:46",
    },
  ]);

  return (
    <div className="flex flex-col w-full h-full">
      <h1 className="text-2xl font-bold mb-4">Thông báo</h1>

      <div
        className="space-y-4 overflow-y-auto pr-2"
        style={{ maxHeight: "calc(100% - 80px)" }}
      >
        {notifications.map((item) => (
          <NotificationItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
