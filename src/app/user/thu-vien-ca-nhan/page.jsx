"use client";

import { useState } from "react";
import ContinueTab from "@/components/library/ContinueTab";
import FavoriteTab from "@/components/library/FavoriteTab";
import RentalTab from "@/components/library/RentalTab";
import BorrowTab from "@/components/library/BorrowTab";

export default function ThuVienCaNhanPage() {
  const [activeTab, setActiveTab] = useState("dang-doc");

  const tabs = [
    { id: "dang-doc", label: "Sách đang đọc" },
    { id: "yeu-thich", label: "Yêu thích" },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h1 className="text-2xl font-bold mb-6">Thư viện cá nhân</h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b mb-6 ">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 font-medium cursor-pointer ${
              activeTab === t.id
                ? "border-b-2 border-blue-500 text-blue-500"
                : "text-gray-500 hover:text-blue-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "dang-doc" && <ContinueTab />}
      {activeTab === "yeu-thich" && <FavoriteTab />}
      {activeTab === "sach-thue" && <RentalTab />}
      {activeTab === "sach-muon" && <BorrowTab />}
    </div>
  );
}
