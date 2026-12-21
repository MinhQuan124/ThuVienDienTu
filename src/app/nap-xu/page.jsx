"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

import { useAuth } from "@/hooks/useAuth";
import { usePayment } from "@/hooks/payment/usePayment";

export default function NapXuPage() {
  const { user } = useAuth();
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const {
    packages,
    selectedPackage,
    setSelectedPackage,
    createOrder,
    creatingOrder,
    paymentEnabled,
    currentOrder,
    cancelOrder,
  } = usePayment();

  /*
  =====================================
  FORMAT
  =====================================
  */

  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString("vi-VN");
  };

  /*
  =====================================
  BONUS TEXT
  =====================================
  */

  const getBonusText = (pkg) => {
    if (!pkg?.bonusCoin) {
      return null;
    }

    return `Tặng thêm ${formatCurrency(pkg.bonusCoin)} xu`;
  };

  /*
  =====================================
  TOTAL COIN
  =====================================
  */

  const getTotalCoin = (pkg) => {
    return Number(pkg?.coinAmount || 0) + Number(pkg?.bonusCoin || 0);
  };

  /*
=====================================
COUNTDOWN FORMAT
=====================================
*/

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);

    const secs = seconds % 60;

    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  /*
  =====================================
  CREATE ORDER
  =====================================
  */

  const handleCreateOrder = async () => {
    if (!selectedPackage) {
      return;
    }

    await createOrder(selectedPackage.id);
  };

  /*
  =====================================
  EMPTY STATE
  =====================================
  */

  const emptyState = useMemo(() => {
    return !packages || packages.length === 0;
  }, [packages]);

  /*
=====================================
COUNTDOWN
=====================================
*/

  useEffect(() => {
    if (!currentOrder?.expiredAt || currentOrder?.status !== "Pending") {
      setRemainingSeconds(0);
      return;
    }

    const updateCountdown = () => {
      const expire = new Date(currentOrder.expiredAt);
      const now = new Date();

      const diff = Math.floor((expire.getTime() - now.getTime()) / 1000);

      setRemainingSeconds(Math.max(diff, 0));
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [currentOrder]);

  /*
  =====================================
  RENDER
  =====================================
  */

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-10 mt-20">
      {/* HEADER */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <AccountBalanceWalletOutlinedIcon className="!w-8 !h-8 text-amber-500" />
          Nạp xu thư viện
        </h1>

        <p className="text-slate-500 mt-2 leading-relaxed">
          Nạp xu để đọc sách điện tử, thuê sách và sử dụng các tính năng nâng
          cao
        </p>
      </div>

      {/* PAYMENT DISABLED */}

      {!paymentEnabled && (
        <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AccessTimeOutlinedIcon className="!w-6 !h-6 text-red-500 mt-0.5" />

            <div>
              <h3 className="font-semibold text-red-700">
                Hệ thống nạp xu tạm dừng
              </h3>

              <p className="text-sm text-red-600 mt-1 leading-relaxed">
                Chức năng nạp xu hiện đang bảo trì hoặc tạm khóa. Vui lòng quay
                lại sau.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* USER INFO */}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || "/default-avatar.png"}
              onError={(e) => {
                e.currentTarget.src = "/default-avatar.png";
              }}
              alt="Ảnh đại diện"
              className="w-16 h-16 rounded-full object-cover border border-slate-200"
            />

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {user?.fullName || user?.name || "Người dùng"}
              </h2>

              <p className="text-sm text-slate-500 mt-1">Số dư hiện tại</p>

              <p className="text-2xl font-bold text-blue-600 mt-1">
                {formatCurrency(
                  user?.coins ?? user?.coinBalance ?? user?.balance ?? 0,
                )}{" "}
                xu
              </p>
            </div>
          </div>

          <div>
            <Link
              href="/lich-su-nap-xu"
              className="
                inline-flex
                items-center
                gap-2
                rounded-2xl
                border
                border-slate-300
                px-4
                py-2.5
                text-sm
                font-medium
                text-slate-700
                transition
                hover:bg-slate-100
              "
            >
              <ReceiptLongOutlinedIcon className="!w-5 !h-5" />
              Lịch sử nạp xu
            </Link>
          </div>
        </div>
      </div>

      {/* PAYMENT PACKAGE */}

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          <AccountBalanceOutlinedIcon className="!w-7 !h-7 text-emerald-600" />

          <div>
            <h2 className="text-2xl font-bold text-slate-800">Chọn gói nạp</h2>

            <p className="text-sm text-slate-500 mt-1">
              Hệ thống sẽ tự động cộng xu sau khi thanh toán
            </p>
          </div>
        </div>

        {/* EMPTY */}

        {emptyState && (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-500">
            Hiện chưa có gói nạp xu
          </div>
        )}

        {/* GRID */}

        {!emptyState && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {packages.map((pkg) => {
              const selected = selectedPackage?.id === pkg.id;

              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPackage(pkg)}
                  disabled={!paymentEnabled}
                  className={`
                    relative
                    rounded-3xl
                    border
                    p-5
                    text-left
                    bg-white
                    transition-all
                    duration-200

                    ${
                      selected
                        ? `
                          border-blue-500
                          ring-2
                          ring-blue-100
                          shadow-lg
                        `
                        : `
                          border-slate-200
                          hover:border-blue-300
                          hover:shadow-md
                        `
                    }

                    ${
                      !paymentEnabled
                        ? `
                          opacity-60
                          cursor-not-allowed
                        `
                        : ""
                    }
                  `}
                >
                  {/* RECOMMENDED */}

                  {pkg?.isRecommended && (
                    <div
                      className="
                      absolute
                      top-4
                      right-4
                      rounded-full
                      bg-amber-100
                      px-3
                      py-1
                      text-xs
                      font-semibold
                      text-amber-700
                    "
                    >
                      Đề xuất
                    </div>
                  )}

                  {/* TITLE */}

                  <h3 className="text-lg font-bold text-slate-800">
                    {pkg.name}
                  </h3>

                  {/* AMOUNT */}

                  <div className="mt-5">
                    <p className="text-sm text-slate-500">Số tiền nạp</p>

                    <p className="text-3xl font-bold text-blue-600 mt-1">
                      {formatCurrency(pkg.amount)}
                    </p>

                    <p className="text-sm text-slate-500 mt-1">VNĐ</p>
                  </div>

                  {/* COIN */}

                  <div className="mt-5">
                    <p className="text-sm text-slate-500">Xu nhận được</p>

                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                      {formatCurrency(getTotalCoin(pkg))} xu
                    </p>

                    {getBonusText(pkg) && (
                      <p className="text-sm text-amber-600 mt-2 font-medium">
                        {getBonusText(pkg)}
                      </p>
                    )}
                  </div>

                  {/* DESCRIPTION */}

                  {pkg?.description && (
                    <p className="mt-4 text-sm text-slate-500 leading-relaxed">
                      {pkg.description}
                    </p>
                  )}

                  {/* SELECTED */}

                  {selected && (
                    <div className="absolute bottom-4 right-4">
                      <CheckCircleOutlinedIcon className="!w-8 !h-8 text-blue-600" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {currentOrder && (
        <div className="mb-8">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                Thông tin thanh toán
              </h2>

              <button
                type="button"
                onClick={() => cancelOrder(currentOrder.orderCode)}
                disabled={currentOrder?.status !== "Pending"}
                className="
              px-4
              py-2
              rounded-xl
              border
              border-red-200
              text-red-600
              hover:bg-red-50
            "
              >
                Hủy giao dịch
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-500">Mã đơn hàng</p>

                    <p className="font-semibold">{currentOrder.orderCode}</p>

                    <div className="mt-2">
                      {currentOrder.status === "Pending" &&
                      remainingSeconds > 0 ? (
                        <span
                          className={`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        ${
          remainingSeconds <= 120
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-700"
        }
      `}
                        >
                          ⏰ Hết hạn sau: {formatCountdown(remainingSeconds)}
                        </span>
                      ) : currentOrder.status === "Expired" ||
                        (currentOrder.status === "Pending" &&
                          remainingSeconds <= 0) ? (
                        <span
                          className="
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        bg-red-100
        text-red-700
      "
                        >
                          Đơn đã hết hạn
                        </span>
                      ) : currentOrder.status === "Cancelled" ? (
                        <span
                          className="
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        bg-slate-100
        text-slate-700
      "
                        >
                          Giao dịch đã hủy
                        </span>
                      ) : currentOrder.status === "Paid" ? (
                        <span
                          className="
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        bg-blue-100
        text-blue-700
      "
                        >
                          Đã thanh toán
                        </span>
                      ) : currentOrder.status === "Credited" ? (
                        <span
                          className="
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        bg-green-100
        text-green-700
      "
                        >
                          Đã cộng xu
                        </span>
                      ) : (
                        <span
                          className="
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-sm
        font-semibold
        bg-slate-100
        text-slate-700
      "
                        >
                          {currentOrder.status}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Ngân hàng</p>

                    <p className="font-semibold">{currentOrder.bankName}</p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Số tài khoản</p>

                    <p className="font-semibold">
                      {currentOrder.accountNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Chủ tài khoản</p>

                    <p className="font-semibold">{currentOrder.accountName}</p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Số tiền cần chuyển</p>

                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(currentOrder.amount)} VNĐ
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Nội dung chuyển khoản
                    </p>

                    <div
                      className="
                    mt-2
                    rounded-xl
                    bg-blue-50
                    border
                    border-blue-200
                    px-4
                    py-3
                    font-bold
                    text-blue-700
                  "
                    >
                      {currentOrder.status === "Pending"
                        ? currentOrder.qrContent
                        : "Đơn không còn hiệu lực"}
                    </div>

                    <button
                      type="button"
                      disabled={currentOrder.status !== "Pending"}
                      onClick={() =>
                        navigator.clipboard.writeText(
                          currentOrder.qrContent || "",
                        )
                      }
                      className="
    mt-2
    text-sm
    text-blue-600
    hover:text-blue-700
    disabled:text-slate-400
    disabled:cursor-not-allowed
  "
                    >
                      Sao chép nội dung chuyển khoản
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                {currentOrder?.status === "Pending" &&
                remainingSeconds > 0 &&
                currentOrder?.bankBin &&
                currentOrder?.accountNumber &&
                currentOrder?.accountName ? (
                  <img
                    alt="QR Payment"
                    className="
          w-72
          h-72
          object-contain
          border
          rounded-2xl
        "
                    src={`https://img.vietqr.io/image/${currentOrder.bankBin}-${currentOrder.accountNumber}-compact2.png?amount=${currentOrder.amount}&addInfo=${encodeURIComponent(currentOrder.qrContent || "")}&accountName=${encodeURIComponent(currentOrder.accountName || "")}`}
                  />
                ) : (
                  <div
                    className="
          w-72
          h-72
          border
          rounded-2xl
          flex
          items-center
          justify-center
          text-slate-500
        "
                  >
                    Không có dữ liệu QR
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTION */}

      <div className="sticky bottom-5 z-20">
        <div className="bg-white border border-slate-200 shadow-xl rounded-3xl p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div>
              {!selectedPackage && (
                <p className="text-slate-500">
                  Vui lòng chọn một gói nạp xu để tiếp tục
                </p>
              )}

              {selectedPackage && (
                <div>
                  <p className="text-sm text-slate-500">Gói đã chọn</p>

                  <h3 className="text-xl font-bold text-slate-800 mt-1">
                    {selectedPackage.name}
                  </h3>

                  <p className="text-blue-600 font-semibold mt-2">
                    {formatCurrency(selectedPackage.amount)} VNĐ
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCreateOrder}
              disabled={
                !selectedPackage ||
                !paymentEnabled ||
                creatingOrder ||
                (currentOrder?.status === "Pending" && remainingSeconds > 0)
              }
              className={`
                min-w-[220px]
                rounded-2xl
                px-6
                py-4
                text-base
                font-semibold
                transition-all

                ${
                  selectedPackage && paymentEnabled
                    ? `
                      bg-blue-600
                      hover:bg-blue-700
                      text-white
                    `
                    : `
                      bg-slate-300
                      text-slate-500
                      cursor-not-allowed
                    `
                }
              `}
            >
              {creatingOrder
                ? "Đang tạo giao dịch..."
                : currentOrder?.status === "Pending" && remainingSeconds > 0
                  ? "Đang có giao dịch chờ thanh toán"
                  : "Tiếp tục thanh toán"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
