"use client";

import { useState } from "react";
import BorrowingTab from "./BorrowingTab";
import ReservedTab from "./ReservedTab";
import BorrowHistoryTab from "./BorrowHistoryTab";

export default function BorrowTab() {
  const [activeTab, setActiveTab] = useState("active");

  const tabs = [
    { key: "active", label: "Đang mượn" },
    { key: "reserved", label: "Đặt trước" },
    { key: "history", label: "Lịch sử" },
  ];

  return (
    <div className="w-full">
      {/* TABS */}

      <div
        className="
          flex
          gap-3
          mb-6
        "
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`

                px-4
                py-2

                rounded-full

                font-medium

                cursor-pointer

                transition

                ${
                  activeTab === t.key
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                }

              `}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CONTENT */}

      {activeTab === "active" && <BorrowingTab />}
      {activeTab === "reserved" && <ReservedTab />}
      {activeTab === "history" && <BorrowHistoryTab />}
    </div>
  );
}
