"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";

import NotificationItem from "@/components/notifications/NotificationItem";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 10;

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  /*
  ================================
  fetch list
  ================================
  */

  const fetchNotifications = async (p = 1) => {
    setLoading(true);

    try {
      const res = await axiosClient.get(
        `/api/notifications?page=${p}&pageSize=${PAGE_SIZE}`,
      );

      setNotifications(res.data?.data || []);

      setTotal(res.data?.total || 0);
    } catch (err) {
      console.error("fetch notifications error", err?.response || err);
    } finally {
      setLoading(false);
    }
  };

  /*
  ================================
  click notification
  ================================
  */

  const markRead = async (item) => {
    try {
      /*
      mark read
      */

      if (!item.isRead) {
        await axiosClient.post(`/api/notifications/${item.id}/read`);
      }

      /*
      redirect đúng route backend
      ví dụ:
      /books/ebook/dac-nhan-tam
      */

      if (item.url) {
        router.push(item.url);
      }

      /*
      refresh lại list
      */

      fetchNotifications(page);
    } catch (err) {
      console.error("mark read error", err?.response || err);
    }
  };

  /*
  ================================
  mark all
  ================================
  */

  const markAllRead = async () => {
    try {
      await axiosClient.post("/api/notifications/read-all");

      fetchNotifications(page);
    } catch (err) {
      console.error("mark all read error", err?.response || err);
    }
  };

  /*
  ================================
  load page
  ================================
  */

  useEffect(() => {
    fetchNotifications(page);
  }, [page]);

  /*
  ================================
  render
  ================================
  */

  return (
    <div className="flex flex-col w-full max-w-2xl">
      {/* header */}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Thông báo</h1>

        {total > 0 && (
          <button
            onClick={markAllRead}
            className="text-sm text-blue-600 hover:underline"
          >
            Đánh dấu đã đọc tất cả
          </button>
        )}
      </div>

      {/* list */}

      <div className="space-y-3 min-h-[320px]">
        {loading && (
          <div className="text-center py-16 text-gray-400">Đang tải...</div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            Không có thông báo
          </div>
        )}

        {notifications.map((item) => (
          <NotificationItem key={item.id} item={item} onClick={markRead} />
        ))}
      </div>

      {/* pagination */}

      <div className="mt-8">
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
