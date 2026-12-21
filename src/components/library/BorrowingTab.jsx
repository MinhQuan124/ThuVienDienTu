"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useNotifications } from "@/contexts/NotificationContext";

dayjs.extend(duration);

export default function BorrowingTab() {
  const { refreshNow } = useNotifications();

  const [books, setBooks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [returningId, setReturningId] = useState(null);

  const [confirmId, setConfirmId] = useState(null);

  const [now, setNow] = useState(dayjs());

  const router = useRouter();

  /*
LOAD
*/

  useEffect(() => {
    load();

    const t = setInterval(() => setNow(dayjs()), 30000);

    return () => clearInterval(t);
  }, []);

  const load = async () => {
    try {
      setLoading(true);

      const res = await axiosClient.get("/api/borrow/me");

      setBooks(res.data.filter((x) => x.status === 2));
    } finally {
      setLoading(false);
    }
  };

  /*
RETURN
*/

  const returnBook = async (borrowId) => {
    try {
      setReturningId(borrowId);

      await axiosClient.post(`/api/borrow/return/${borrowId}`);

      toast.success("Đã trả sách");

      setBooks((prev) => prev.filter((x) => x.borrowId !== borrowId));

      await refreshNow(); // thêm

      setConfirmId(null);
    } catch {
      toast.error("Không thể trả sách");
    } finally {
      setReturningId(null);
    }
  };

  /*
COUNTDOWN
*/

  const getCountdown = (dueDate) => {
    if (!dueDate) return "--";

    const ms = dayjs(dueDate).diff(now);

    if (ms <= 0) return "Đã quá hạn";

    const d = dayjs.duration(ms);

    const days = Math.floor(d.asDays());
    const hours = d.hours();

    return `${days} ngày ${hours} giờ`;
  };

  /*
BADGE COLOR
*/

  const getBadgeColor = (dueDate) => {
    const hours = dayjs(dueDate).diff(now, "hour");

    if (hours <= 24) return "bg-red-100 text-red-700";

    if (hours <= 72) return "bg-yellow-100 text-yellow-700";

    return "bg-blue-100 text-blue-700";
  };

  /*
LOADING
*/

  if (loading)
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="flex gap-4 p-4 bg-white rounded-2xl shadow animate-pulse"
          >
            <div className="w-24 h-32 bg-gray-200 rounded-lg" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 bg-gray-200 rounded" />

              <div className="h-3 w-32 bg-gray-200 rounded" />

              <div className="h-3 w-28 bg-gray-200 rounded" />

              <div className="h-5 w-20 bg-gray-200 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );

  /*
EMPTY
*/

  if (!books.length)
    return <p className="text-sm text-gray-500">Bạn chưa mượn sách nào</p>;

  /*
RENDER
*/

  return (
    <div className="space-y-4">
      {books.map((b) => {
        const borrowDate = b.borrowDate || b.createdAt;

        const dueDate = b.dueDate;

        return (
          <div
            key={b.borrowId}
            onClick={() => router.push(`/books/${b.type}/${b.slug}`)}
            className="

flex
gap-4
p-4

bg-white
rounded-2xl

shadow
hover:shadow-md

transition

cursor-pointer

"
          >
            {/* COVER */}

            <img
              src={b.imageUrl || "/no-image.png"}
              className="

w-20
h-28

object-cover
rounded-lg

"
            />

            {/* INFO */}

            <div className="flex-1 min-w-0">
              <p className="font-semibold line-clamp-2">{b.title}</p>

              <p className="text-sm text-gray-500 mt-1">
                Mượn:{" "}
                {dayjs(borrowDate).isValid()
                  ? dayjs(borrowDate).format("DD/MM/YYYY")
                  : "--"}
              </p>

              <p className="text-sm text-gray-500">
                Hạn trả:{" "}
                {dayjs(dueDate).isValid()
                  ? dayjs(dueDate).format("DD/MM/YYYY")
                  : "--"}
              </p>

              <span
                className={`

inline-block
mt-2

text-xs

px-2
py-1

rounded-full

${getBadgeColor(dueDate)}

`}
              >
                Đang mượn
              </span>
            </div>

            {/* RIGHT */}

            <div className="flex flex-col items-end justify-between">
              <div
                className="

text-sm
font-semibold

text-gray-700

"
              >
                {getCountdown(dueDate)}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();

                  setConfirmId(b.borrowId);
                }}
                className="

text-xs

px-3
py-1.5

rounded-lg

bg-red-50
text-red-600

hover:bg-red-100

transition

"
              >
                Trả sách
              </button>
            </div>
          </div>
        );
      })}

      {confirmId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-80 space-y-4">
            <p className="font-semibold">Trả sách?</p>

            <p className="text-sm text-gray-500">
              Sau khi trả bạn sẽ mất quyền truy cập.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setConfirmId(null)}
                className="flex-1 py-2 rounded-lg bg-gray-100"
              >
                Huỷ
              </button>

              <button
                onClick={() => returnBook(confirmId)}
                disabled={returningId === confirmId}
                className="

flex-1
py-2

rounded-lg

text-white

bg-red-600
hover:bg-red-700

disabled:bg-gray-400

"
              >
                {returningId === confirmId ? "Đang trả..." : "Xác nhận trả"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
