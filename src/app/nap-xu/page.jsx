"use client";
import { BankIcon, CheckIcon, CoinIcon } from "@/icons";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function NapXuPage() {
  const user = {
    name: "Minh",
    avatar: "/default-avatar.png",
    balance: 85000,
  };

  const packages = [
    {
      id: 1,
      label: "10.000 VND",
      xu: "10.000",
      gradient: "bg-gradient-to-r from-pink-500 to-red-500",
    },
    {
      id: 2,
      label: "20.000 VND",
      xu: "25.000",
      gradient: "bg-gradient-to-r from-purple-500 to-indigo-500",
    },
    {
      id: 3,
      label: "50.000 VND",
      xu: "60.000",
      gradient: "bg-gradient-to-r from-yellow-500 to-orange-500",
    },
    {
      id: 4,
      label: "100.000 VND",
      xu: "120.000",
      gradient: "bg-gradient-to-r from-green-500 to-teal-500",
    },
  ];

  const paymentMethods = [
    {
      id: "bank",
      label: "Chuyển khoản ngân hàng",
      icon: <BankIcon />,
      bg: "bg-gray-100",
      selectedBg: "bg-gray-300",
    },

    {
      id: "card",
      label: "Thẻ điện thoại",
      icon: "🎫",
      bg: "bg-gray-100",
      selectedBg: "bg-gray-300",
    },
  ];

  const [selected, setSelected] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [transferCode, setTransferCode] = useState(() =>
    Math.random().toString(36).slice(2, 8)
  );

  const [timeLeft, setTimeLeft] = useState(600); // 600 giây = 10 phút

  useEffect(() => {
    if (selectedMethod === "bank" && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [selectedMethod, timeLeft]);

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSelect = (pkg) => {
    setSelected(pkg);
    setSelectedMethod(null); // reset phương thức khi chọn gói mới
  };

  const handleConfirm = () => {
    alert(
      `Bạn đã chọn gói ${selected.label} để nạp ${selected.xu} xu bằng ${selectedMethod}.`
    );
    setSelected(null);
    setSelectedMethod(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8 mt-24">
      {/* Tài khoản */}
      <div className="flex items-center gap-4">
        <img
          src={user.avatar}
          alt="Avatar"
          className="w-16 h-16 rounded-full border"
        />
        <div>
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-gray-600">
            Số dư:{" "}
            <span className="font-semibold text-blue-600">
              {user.balance.toLocaleString()} xu
            </span>
          </p>
          <Link href="/user/lich-su-giao-dich">Lịch sử giao dịch</Link>
        </div>
      </div>

      {/* Gói nạp */}
      <div>
        <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <CoinIcon css={"size-6 text-yellow-500"} /> Nạp Xu
        </h1>
        <p className="text-gray-600 mb-4">Chọn một gói nạp để tiếp tục</p>
        <div className="grid grid-cols-2 gap-4">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              onClick={() => handleSelect(pkg)}
              className={`relative p-4 rounded-xl text-white cursor-pointer transition duration-300 ${
                selected?.id === pkg.id
                  ? "ring-2 ring-offset-2 ring-blue-500"
                  : "hover:scale-[1.02]"
              } ${pkg.gradient}`}
            >
              <h2 className="text-lg font-bold">{pkg.label}</h2>
              <p className="text-sm mt-1">{pkg.xu} xu</p>
              {selected?.id === pkg.id && (
                <div className="absolute top-2 right-2 p-1">
                  <CheckIcon />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Phương thức thanh toán */}
      {selected && (
        <div className="border-t pt-6 space-y-6">
          <div className="text-gray-700 flex gap-2 items-center">
            <CheckIcon />
            <span>
              Bạn đã chọn{" "}
              <span className="font-semibold text-blue-600">
                {selected.label}
              </span>{" "}
              để nhận{" "}
              <span className="font-semibold text-green-600">
                {selected.xu} xu
              </span>
              .
            </span>
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            Chọn phương thức thanh toán
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {paymentMethods.map((method) => {
              const isSelected = selectedMethod === method.id;
              return (
                <div
                  key={method.id}
                  className={`rounded-xl p-4 shadow-sm transition cursor-pointer ${
                    isSelected ? method.selectedBg : method.bg
                  }`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  <div className="flex flex-col justify-between h-[140px]">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{method.icon}</span>
                      <h4 className="font-semibold text-gray-800">
                        {method.label}
                      </h4>
                    </div>

                    <div className="flex justify-between items-end mt-auto">
                      <p className="text-sm text-gray-600">
                        {method.description || " "}
                      </p>
                      <button
                        className={`px-4 py-2 rounded font-medium transition ${
                          isSelected
                            ? "bg-blue-400 text-white"
                            : "bg-white text-gray-700 border hover:bg-gray-100"
                        }`}
                      >
                        {isSelected ? "Đã chọn" : "Chọn"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Thông tin chuyển khoản ngân hàng */}
          {selectedMethod === "bank" && (
            <div className="bg-white border border-blue-200 rounded-xl p-6 shadow-sm">
              <h4 className="text-lg font-semibold text-blue-700 mb-4">
                Chuyển khoản ngân hàng
              </h4>

              <div className="flex flex-col md:flex-row gap-6">
                {/* Bên trái: Thông tin chuyển khoản */}
                <div className="flex-1 space-y-2 text-sm text-gray-800">
                  <p className="text-sm text-gray-600 mb-2">
                    Nhập chính xác nội dung để hệ thống tự động xác nhận
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <strong>Ngân hàng:</strong> MB QUÂN ĐỘI
                    </li>
                    <li>
                      <strong>Số tài khoản:</strong>{" "}
                      <span className="font-mono">12464627664</span>
                    </li>
                    <li>
                      <strong>Chủ tài khoản:</strong> DINH MINH QUAN
                    </li>
                    <li>
                      <strong>Số tiền:</strong>{" "}
                      <span className="text-red-600 font-semibold">
                        {selected?.label}
                      </span>
                    </li>
                    <li>
                      <strong>Nội dung chuyển khoản:</strong>{" "}
                      <span className="text-blue-600 font-semibold tracking-widest">
                        {transferCode}
                      </span>
                    </li>
                  </ul>
                  <p className="text-xs text-gray-500 italic mt-2">
                    Thời gian còn lại:{" "}
                    <span className="text-red-500 font-semibold">
                      {formatTime(timeLeft)}
                    </span>
                  </p>
                </div>

                {/* Bên phải: QR code */}
                <div className="flex flex-col items-center justify-center gap-2">
                  <img
                    src="/qr.png"
                    alt="QR chuyển khoản"
                    className="w-40 h-40 object-contain border rounded"
                  />
                  <span className="text-xs text-gray-600">
                    Quét mã QR để chuyển nhanh
                  </span>
                </div>
              </div>
            </div>
          )}

          {selectedMethod === "card" && (
            <div className="bg-white border border-gray-300 rounded-xl p-6 shadow-sm space-y-4">
              <h4 className="text-lg font-semibold text-gray-800">
                Nạp bằng thẻ điện thoại
              </h4>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Chọn nhà mạng
                </label>
                <select className="w-full border rounded px-3 py-2">
                  <option value="">-- Chọn nhà mạng --</option>
                  <option value="viettel">Viettel</option>
                  <option value="mobifone">Mobifone</option>
                  <option value="vinaphone">Vinaphone</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Mã số thẻ
                </label>
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2"
                  placeholder="Nhập mã số thẻ"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Số seri
                </label>
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2"
                  placeholder="Nhập số seri"
                />
              </div>

              <p className="text-xs text-gray-500 italic">
                Thẻ sẽ được xử lý trong vòng vài phút sau khi xác nhận.
              </p>
            </div>
          )}

          <button
            onClick={handleConfirm}
            disabled={!selectedMethod}
            className={`w-full px-4 py-2 rounded text-white transition ${
              selectedMethod
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Thanh toán
          </button>
        </div>
      )}
    </div>
  );
}
