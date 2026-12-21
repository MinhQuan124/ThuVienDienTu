"use client";

import axiosClient from "@/api/axiosClient";
import { useEffect, useState } from "react";
import { useRentBook } from "@/hooks/useRentBook";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { toast } from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";

dayjs.extend(duration);

export default function RentalTab() {
  const [books, setBooks] = useState([]);

  const [activeTab, setActiveTab] = useState("active");

  const [now, setNow] = useState(dayjs());

  const [returnId, setReturnId] = useState(null);

  const { getMyRentals, getRentalHistory, returnBook, loading } = useRentBook();

  const router = useRouter();

  // =============================
  // LOAD DATA
  // =============================

  useEffect(() => {
    load();

    // update countdown mỗi 30s thay vì 1s
    const t = setInterval(() => setNow(dayjs()), 30000);

    return () => clearInterval(t);
  }, [activeTab]);

  const load = async () => {
    try {
      const data =
        activeTab === "active"
          ? await getMyRentals()
          : await getRentalHistory();

      setBooks(data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // =============================
  // STATUS
  // =============================

  const getStatus = (b) => {
    if (activeTab === "history") {
      switch (b.status) {
        case "Returned":
          return {
            text: "Đã trả",
            color: "bg-blue-500",
          };

        case "Expired":
          return {
            text: "Hết hạn",
            color: "bg-gray-400",
          };

        case "Active":
          return {
            text: "Còn hạn",
            color: "bg-green-500",
          };

        default:
          return {
            text: "Không rõ",
            color: "bg-gray-300",
          };
      }
    }

    const diff = dayjs(b.expireDate).diff(now, "hour");

    if (diff <= 0)
      return {
        text: "Hết hạn",
        color: "bg-gray-400",
      };

    if (diff <= 48)
      return {
        text: "Sắp hết hạn",
        color: "bg-red-500",
      };

    return {
      text: "Còn hạn",
      color: "bg-green-500",
    };
  };

  // =============================
  // COUNTDOWN
  // =============================

  const getCountdown = (expire) => {
    const ms = dayjs(expire).diff(now);

    if (ms <= 0) return "Đã hết hạn";

    const d = dayjs.duration(ms);

    if (d.asDays() > 2) return `${Math.floor(d.asDays())} ngày`;

    if (d.asHours() > 24) return `${d.days()} ngày ${d.hours()} giờ`;

    return `${d.hours()}h ${d.minutes()}m`;
  };

  // =============================
  // SORT
  // =============================

  const sorted =
    activeTab === "active"
      ? [...books].sort((a, b) => dayjs(a.expireDate).diff(dayjs(b.expireDate)))
      : [...books].sort((a, b) => dayjs(b.startDate).diff(dayjs(a.startDate)));

  if (loading)
    return (
      <div
        className="
          text-center
          py-16
          text-gray-500
        "
      >
        Đang tải sách thuê...
      </div>
    );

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
        {[
          {
            key: "active",
            label: "Đang thuê",
          },

          {
            key: "history",
            label: "Lịch sử thuê",
          },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`

              px-4
              py-2
              rounded-full
              font-medium

              cursor-pointer

              ${
                activeTab === t.key
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }

            `}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* EMPTY */}

      {sorted.length === 0 ? (
        <div
          className="
            text-center
            text-gray-500
            py-16
          "
        >
          {activeTab === "active"
            ? "Bạn chưa thuê sách nào."
            : "Chưa có lịch sử thuê."}
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((b) => {
            const status = getStatus(b);

            const countdown = getCountdown(b.expireDate);

            const isExpired = dayjs(b.expireDate).isBefore(now);

            return (
              <div
                key={b.rentalId}
                className="
                  flex
                  gap-4
                  p-4
                  bg-white
                  rounded-2xl
                  shadow
                  hover:shadow-lg
                  transition
                  cursor-pointer
                "
                onMouseEnter={() =>
                  router.prefetch(`/reader/${b.type}/${b.slug}`)
                }
                onClick={() => router.push(`/books/${b.type}/${b.slug}`)}
              >
                {/* COVER */}

                <img
                  src={b.imageUrl || "/no-image.png"}
                  loading="lazy"
                  className="
                    w-24
                    h-32
                    object-cover
                    rounded-lg
                  "
                />

                {/* INFO */}

                <div className="flex-1">
                  <p
                    className="
                      font-semibold
                      text-gray-900
                    "
                  >
                    {b.bookTitle}
                  </p>

                  {activeTab === "history" && (
                    <p
                      className="
                        text-sm
                        text-gray-500
                        mt-1
                      "
                    >
                      Thuê ngày: {dayjs(b.startDate).format("DD/MM/YYYY HH:mm")}
                    </p>
                  )}

                  <p
                    className="
                      text-sm
                      text-gray-500
                      mt-1
                    "
                  >
                    Hết hạn: {dayjs(b.expireDate).format("DD/MM/YYYY HH:mm")}
                  </p>

                  {activeTab === "active" && (
                    <p
                      className="
                        text-sm
                        font-medium
                        mt-1
                      "
                    >
                      ⏱ {countdown}
                    </p>
                  )}

                  <span
                    className={`

                      inline-block
                      mt-2

                      text-white
                      text-xs

                      px-2
                      py-1

                      rounded-full

                      ${status.color}

                    `}
                  >
                    {status.text}
                  </span>
                </div>

                {/* ACTION */}

                {activeTab === "active" && !isExpired && (
                  <div
                    className="
                      flex
                      flex-col
                      gap-2
                    "
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={async () => {
                        try {
                          await axiosClient.post(`/api/books/${b.bookId}/read`);

                          router.push(`/reader/${b.type}/${b.slug}`);
                        } catch (err) {
                          toast.error(
                            err.response?.data?.message || "Không thể đọc sách",
                          );
                        }
                      }}
                      className="
                        bg-blue-500
                        hover:bg-blue-600

                        text-white

                        px-3
                        py-1.5

                        rounded-lg

                        text-sm

                        cursor-pointer
                      "
                    >
                      Đọc
                    </button>

                    <button
                      onClick={() => setReturnId(b.bookId)}
                      className="
                        bg-red-500
                        hover:bg-red-600

                        text-white

                        px-3
                        py-1.5

                        rounded-lg

                        cursor-pointer
                      "
                    >
                      Trả
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CONFIRM */}

      <ConfirmModal
        show={!!returnId}
        title="Trả sách"
        message="Bạn có chắc muốn trả sách này?"
        confirmText="Trả sách"
        onCancel={() => setReturnId(null)}
        onConfirm={async () => {
          await returnBook(returnId);

          setReturnId(null);

          load();

          toast.success("Đã trả sách");
        }}
      />
    </div>
  );
}
