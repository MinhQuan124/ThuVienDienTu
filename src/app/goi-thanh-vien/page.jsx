"use client";
import { useState } from "react";

import DiamondIcon from "@mui/icons-material/Diamond";
import StarIcon from "@mui/icons-material/Star";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

const packages = [
  {
    id: "silver",
    name: "Gói Bạc",
    price: "99.000 xu/tháng",
    benefits: [
      "Đọc tối đa 5 sách mỗi tháng",
      "Truy cập nội dung cơ bản",
      "Hỗ trợ qua email",
    ],
    bgColor: "bg-gray-50",
    borderColor: "border-gray-300",
    buttonColor: "bg-gray-400 hover:bg-gray-500",
    icon: <StarIcon className="text-gray-400 w-6 h-6" />,
  },
  {
    id: "gold",
    name: "Gói Vàng",
    price: "199.000 xu/tháng",
    benefits: [
      "Đọc tối đa 15 sách mỗi tháng",
      "Truy cập nội dung nâng cao",
      "Hỗ trợ trực tiếp",
      "Ưu đãi giảm giá sách",
    ],
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-400",
    buttonColor: "bg-yellow-500 hover:bg-yellow-600",
    icon: <WorkspacePremiumIcon className="text-yellow-500 w-6 h-6" />,
  },
  {
    id: "diamond",
    name: "Gói Kim Cương",
    price: "399.000 xu/tháng",
    benefits: [
      "Không giới hạn số sách",
      "Truy cập toàn bộ thư viện",
      "Hỗ trợ VIP 24/7",
      "Tặng sách mỗi tháng",
      "Tham gia sự kiện độc quyền",
    ],
    bgColor: "bg-blue-50",
    borderColor: "border-blue-500",
    buttonColor: "bg-blue-600 hover:bg-blue-700",
    icon: <DiamondIcon className="text-blue-600 w-6 h-6" />,
  },
];

function PackageCard({ pkg, onSelect }) {
  return (
    <div
      className={`rounded-xl p-5 shadow-sm transition flex flex-col justify-between ${pkg.bgColor} ${pkg.borderColor} border`}
    >
      <div>
        <div className="flex items-center gap-2 mb-2">
          {pkg.icon}
          <h2 className="text-lg font-bold">{pkg.name}</h2>
        </div>
        <p className="text-base text-gray-700 mb-3">{pkg.price}</p>
        <ul className="text-sm text-gray-600 list-disc pl-4 space-y-1">
          {pkg.benefits.map((benefit, index) => (
            <li key={index}>{benefit}</li>
          ))}
        </ul>
      </div>
      <button
        onClick={() => onSelect(pkg.id)}
        className={`mt-5 px-4 py-2 text-white rounded-lg font-medium ${pkg.buttonColor}`}
      >
        Đăng ký
      </button>
    </div>
  );
}

export default function MembershipPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="flex flex-col h-full my-30 w-5xl mx-auto relative z-0">
      <h1 className="text-2xl font-bold mb-6">Gói thành viên</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} onSelect={setSelected} />
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={() => setSelected(null)} // Click nền để đóng
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-slate-400 opacity-50" />

          {/* Modal */}
          <div
            className="relative z-10 bg-white rounded-xl shadow-lg p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()} // Ngăn đóng khi click vào modal
          >
            <h2 className="text-xl font-bold text-gray-800 mb-3">Xác nhận</h2>
            <p className="text-gray-700 mb-2">
              Bạn đang chọn{" "}
              <strong>{packages.find((p) => p.id === selected).name}</strong> (
              {packages.find((p) => p.id === selected).price})
            </p>
            <p className="text-gray-600 mb-4">
              Gói sẽ được kích hoạt từ: <strong>03/10/2025 - 03/11/2025</strong>
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium cursor-pointer"
                onClick={() => {
                  alert("Nâng cấp thành công!");
                  setSelected(null);
                }}
              >
                Đồng ý
              </button>
              <button
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium cursor-pointer"
                onClick={() => setSelected(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
