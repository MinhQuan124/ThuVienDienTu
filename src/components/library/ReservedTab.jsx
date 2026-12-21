"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import { useNotifications } from "@/contexts/NotificationContext";

export default function ReservedTab() {
  const { refreshNow } = useNotifications();

  const [books, setBooks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [removingId, setRemovingId] = useState(null);

  const [confirmId, setConfirmId] = useState(null);

  const router = useRouter();

  /*
LOAD
*/

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);

      const res = await axiosClient.get("/api/borrow/me");

      setBooks(res.data.filter((x) => x.status === 1));
    } catch {
      toast.error("Không thể tải danh sách đặt trước");
    } finally {
      setLoading(false);
    }
  };

  /*
CANCEL RESERVE
*/

  const cancelReserve = async (id) => {
    try {
      setRemovingId(id);

      await axiosClient.delete(`/api/borrow/reserve/${id}`);

      /*
update UI ngay
*/

      setBooks((prev) => prev.filter((x) => x.borrowId !== id));

      /*
refresh notification bell
*/

      await refreshNow();

      toast.success("Đã hủy đặt trước");

      setConfirmId(null);
    } catch {
      toast.error("Không thể hủy đặt trước");
    } finally {
      setRemovingId(null);
    }
  };

  /*
LOADING UI
*/

  if (loading)
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="flex gap-4 p-4 border rounded-xl animate-pulse"
          >
            <div className="w-20 h-28 bg-gray-200 rounded-lg" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 bg-gray-200 rounded" />

              <div className="h-3 w-24 bg-gray-200 rounded" />

              <div className="h-5 w-28 bg-gray-200 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );

  /*
EMPTY
*/

  if (!books.length)
    return <p className="text-sm text-gray-500">Bạn chưa đặt trước sách nào</p>;

  /*
RENDER
*/

  return (
    <div className="space-y-4">
      {books.map((b) => (
        <div
          key={b.borrowId}
          onClick={() => router.push(`/books/${b.type}/${b.slug}`)}
          className="flex gap-4 p-4 border rounded-xl hover:shadow-md transition cursor-pointer relative"
        >
          <img
            src={b.imageUrl || "/no-image.png"}
            className="w-20 h-28 object-cover rounded-lg"
          />

          <div className="flex-1">
            <p className="font-semibold">{b.title}</p>

            <p className="text-xs text-gray-500 mt-1">
              Đặt ngày:{" "}
              {dayjs(b.borrowDate || b.createdAt).isValid()
                ? dayjs(b.borrowDate || b.createdAt).format("DD/MM/YYYY")
                : "--"}
            </p>

            {b.queuePosition === 1 ? (
              <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                Đứng đầu hàng chờ
              </span>
            ) : (
              <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                Đang chờ
              </span>
            )}
          </div>

          {b.queuePosition != null && (
            <div className="text-sm text-gray-600">#{b.queuePosition}</div>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();

              setConfirmId(b.borrowId);
            }}
            className="absolute top-3 right-3 text-xs px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
          >
            Hủy
          </button>
        </div>
      ))}

      {confirmId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-80 space-y-4">
            <p className="font-semibold">Hủy đặt trước?</p>

            <p className="text-sm text-gray-500">
              Bạn sẽ mất vị trí trong hàng chờ
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setConfirmId(null)}
                className="flex-1 py-2 rounded-lg bg-gray-100"
              >
                Giữ lại
              </button>

              <button
                onClick={() => cancelReserve(confirmId)}
                disabled={removingId === confirmId}
                className="flex-1 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-400"
              >
                {removingId === confirmId ? "Đang hủy..." : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
