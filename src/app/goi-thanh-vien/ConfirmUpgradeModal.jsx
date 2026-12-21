"use client";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import ScheduleIcon from "@mui/icons-material/Schedule";
import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded";
import PeopleIcon from "@mui/icons-material/People";
import ForumIcon from "@mui/icons-material/Forum";
import PaidIcon from "@mui/icons-material/Paid";

/*
=====================
ROW
=====================
*/

function Row({ icon, label, oldVal, newVal }) {
  if (oldVal === newVal) return null;

  return (
    <div className="flex justify-between items-center text-sm">
      <div className="flex gap-2 items-center text-gray-700">
        {icon}
        <span>{label}</span>
      </div>

      <div className="font-semibold text-gray-900">
        {oldVal}
        <span className="mx-1 text-gray-400">→</span>
        {newVal}
      </div>
    </div>
  );
}

/*
=====================
FORMAT
=====================
*/

function limit(value) {
  if (value === null || value === undefined) return "Không hỗ trợ";
  if (value >= 9999) return "Không giới hạn";
  if (value <= 0) return "Không hỗ trợ";
  return value;
}

function days(value) {
  if (!value || value <= 0) return "Không hỗ trợ";
  return value + " ngày";
}

/*
=====================
MAP API DATA
=====================
*/

function getOldValue(currentPlan, key) {
  if (!currentPlan) return null;

  const map = {
    maxConcurrentReading: currentPlan.maxConcurrentReading,
    maxBooksPerMonth: currentPlan.maxBooksPerMonth,
    maxPhysicalBooks: currentPlan.maxPhysicalBooks,
    maxBorrowDays: currentPlan.maxBorrowDays,
    maxReservations: currentPlan.maxReservations,
    maxFriends: currentPlan.maxFriends,
    maxTopicsPerWeek: currentPlan.maxTopicsPerWeek,
    monthlyCoins: currentPlan.monthlyCoins,
  };

  return map[key] ?? null;
}

/*
=====================
SAFE PRICE (🔥 FIX QUAN TRỌNG)
=====================
*/

function getPrice(plan) {
  return Number(plan?.price ?? 0);
}

/*
=====================
MODAL
=====================
*/

export default function ConfirmUpgradeModal({
  open,
  currentPlan,
  nextPlan,
  onConfirm,
  onCancel,
}) {
  if (!open || !nextPlan) return null;

  const isRenew = currentPlan?.planCode === nextPlan?.planCode;

  const currentPrice = getPrice(currentPlan);
  const nextPrice = getPrice(nextPlan);

  const isUpgrade = !isRenew && nextPrice > currentPrice;
  const isDowngrade = !isRenew && nextPrice < currentPrice;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center pt-15 z-50">
      <div className="bg-white w-[500px] rounded-xl shadow-lg p-6 space-y-4">
        {/* TITLE */}
        <h2 className="text-lg font-semibold">
          {isRenew
            ? "Xác nhận gia hạn"
            : isUpgrade
              ? "Xác nhận nâng cấp"
              : isDowngrade
                ? "Xác nhận hạ cấp"
                : "Xác nhận thay đổi gói"}
        </h2>

        {/* PLAN INFO */}
        <div className="text-sm space-y-1">
          <div>
            Gói hiện tại:
            <b> {currentPlan?.planName || "Miễn phí"} </b>
          </div>

          <div>
            {isRenew ? "Gia hạn gói:" : "Gói mới:"}
            <b> {nextPlan.name} </b>
          </div>
        </div>

        {/* DIFF */}
        {!isRenew && (
          <div className="border rounded-lg p-4 space-y-2 bg-gray-50">
            <Row
              icon={<MenuBookIcon fontSize="small" />}
              label="Sách điện tử đọc cùng lúc"
              oldVal={limit(getOldValue(currentPlan, "maxConcurrentReading"))}
              newVal={limit(nextPlan.maxConcurrentReading)}
            />
            <Row
              icon={<MenuBookIcon fontSize="small" />}
              label="Mượn ebook / tháng"
              oldVal={limit(getOldValue(currentPlan, "maxBooksPerMonth"))}
              newVal={limit(nextPlan.maxBooksPerMonth)}
            />
            <Row
              icon={<LibraryBooksIcon fontSize="small" />}
              label="Sách giấy cùng lúc"
              oldVal={limit(getOldValue(currentPlan, "maxPhysicalBooks"))}
              newVal={limit(nextPlan.maxPhysicalBooks)}
            />
            <Row
              icon={<ScheduleIcon fontSize="small" />}
              label="Thời hạn mượn"
              oldVal={days(getOldValue(currentPlan, "maxBorrowDays"))}
              newVal={days(nextPlan.maxBorrowDays)}
            />
            <Row
              icon={<BookmarkAddedIcon fontSize="small" />}
              label="Đặt trước sách"
              oldVal={limit(getOldValue(currentPlan, "maxReservations"))}
              newVal={limit(nextPlan.maxReservations)}
            />
            <Row
              icon={<PeopleIcon fontSize="small" />}
              label="Bạn bè tối đa"
              oldVal={limit(getOldValue(currentPlan, "maxFriends"))}
              newVal={limit(nextPlan.maxFriends)}
            />
            <Row
              icon={<ForumIcon fontSize="small" />}
              label="Bài viết / tuần"
              oldVal={limit(getOldValue(currentPlan, "maxTopicsPerWeek"))}
              newVal={limit(nextPlan.maxTopicsPerWeek)}
            />
            <Row
              icon={<PaidIcon fontSize="small" />}
              label="Xu mỗi tháng"
              oldVal={limit(getOldValue(currentPlan, "monthlyCoins"))}
              newVal={limit(nextPlan.monthlyCoins)}
            />
          </div>
        )}

        {/* INFO UPGRADE */}
        {isUpgrade && (
          <div className="bg-blue-50 border rounded p-3 text-sm">
            Gói mới sẽ được áp dụng ngay lập tức.
            <br />
            Thời gian còn lại của gói hiện tại sẽ được quy đổi tương ứng.
          </div>
        )}

        {/* INFO DOWNGRADE */}
        {isDowngrade && (
          <div className="bg-orange-50 border rounded p-3 text-sm">
            Gói này sẽ được áp dụng sau khi gói hiện tại hết hạn.
            <br />
            Bạn vẫn giữ nguyên quyền lợi hiện tại cho đến thời điểm đó.
            <br />
            <b>Số xu sẽ được trừ ngay khi bạn xác nhận.</b>
          </div>
        )}

        {/* INFO RENEW */}
        {isRenew && (
          <div className="bg-green-50 border rounded p-3 text-sm">
            Gói sẽ được gia hạn thêm <b>{nextPlan.durationDays} ngày</b>.<br />
            Quyền lợi được làm mới theo chu kỳ (không reset ngay lập tức).
          </div>
        )}

        {/* PRICE */}
        <div className="bg-yellow-50 border rounded p-3 text-sm">
          {isRenew
            ? "Gia hạn sẽ trừ"
            : isUpgrade
              ? "Nâng cấp sẽ trừ"
              : isDowngrade
                ? "Sẽ trừ khi gói mới bắt đầu"
                : "Hệ thống sẽ trừ"}
          <b> {nextPlan.price} xu </b>

          {isRenew && (
            <span> để gia hạn thêm {nextPlan.durationDays} ngày</span>
          )}
        </div>

        {/* ACTION */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Hủy
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {isRenew ? "Gia hạn ngay" : "Xác nhận"}
          </button>
        </div>
      </div>
    </div>
  );
}
