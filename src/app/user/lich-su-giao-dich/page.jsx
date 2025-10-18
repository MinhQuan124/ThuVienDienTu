"use client";
import { DocumentIcon } from "@/icons";
import { useState } from "react";

function TransactionRow({ item }) {
  return (
    <div className="flex items-center justify-between bg-white rounded-xl shadow-sm p-4 hover:bg-gray-50 transition">
      <div className="flex items-center gap-4">
        <DocumentIcon className="w-6 h-6 text-blue-500" />
        <div>
          <p className="font-medium text-gray-800">{item.title}</p>
          <p className="text-sm text-gray-500">{item.date}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm text-gray-600">Mã: {item.code}</p>
        <p className="text-sm font-semibold text-green-600">{item.status}</p>
      </div>
    </div>
  );
}

export default function TransactionHistoryPage() {
  const [transactions] = useState([
    {
      id: 1,
      title: "Thuê sách 'Đắc nhân tâm'",
      date: "02/10/2025 14:30",
      code: "TXN001",
      status: "Thành công",
    },
    {
      id: 2,
      title: "Mua thẻ thành viên 'kim cương'",
      date: "28/09/2025 09:15",
      code: "TXN002",
      status: "Thành công",
    },
    {
      id: 3,
      title: "Thuê sách 'Tâm lý học'",
      date: "25/09/2025 20:45",
      code: "TXN003",
      status: "Thất bại",
    },
  ]);

  return (
    <div className="flex flex-col w-full h-full">
      <h1 className="text-2xl font-bold mb-4">Lịch sử giao dịch</h1>

      <table className="w-full tex-base text-left text-gray-600 bg-white rounded-xl shadow-md overflow-hidden">
        <thead className="bg-gray-100 text-gray-700 font-semibold">
          <tr>
            <th className="px-4 py-3">Giao dịch</th>
            <th className="px-4 py-3">Ngày giờ</th>
            <th className="px-4 py-3">Mã</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((item) => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3">{item.title}</td>
              <td className="px-4 py-3">{item.date}</td>
              <td className="px-4 py-3">{item.code}</td>
              <td className="px-4 py-3">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.status === "Thành công"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.status}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <button className="text-blue-500 hover:underline text-sm cursor-pointer">
                  Xem chi tiết
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
