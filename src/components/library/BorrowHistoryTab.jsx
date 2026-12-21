"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useRouter } from "next/navigation";

// MUI ICON
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";

dayjs.extend(utc);

export default function BorrowHistoryTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/api/borrow/history");
      setData(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /*
  STATUS
  */
  const getStatus = (status) => {
    switch (status) {
      case 2:
        return { label: "Đang mượn", color: "bg-blue-100 text-blue-700" };
      case 3:
        return { label: "Đã trả", color: "bg-gray-200 text-gray-700" };
      case 4:
        return { label: "Quá hạn", color: "bg-red-100 text-red-700" };
      default:
        return { label: "Không rõ", color: "bg-gray-100 text-gray-500" };
    }
  };

  /*
  FORMAT
  */
  const getFormat = (format) => {
    if (format === 0 || format === 1) {
      return { label: "Sách điện tử", isEbook: true };
    }
    if (format === 3) {
      return { label: "Sách giấy", isEbook: false };
    }
    return { label: "Không rõ", isEbook: false };
  };

  /*
  TIME
  */
  const formatDate = (date) => {
    return dayjs.utc(date).local().format("DD/MM/YYYY HH:mm");
  };

  /*
  LOADING
  */
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex gap-4 p-4 bg-white rounded-xl shadow-sm animate-pulse"
          >
            <div className="w-20 h-28 bg-gray-200 rounded" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 bg-gray-200 rounded" />
              <div className="h-3 w-1/2 bg-gray-200 rounded" />
              <div className="h-3 w-1/3 bg-gray-200 rounded" />
              <div className="h-6 w-20 bg-gray-200 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /*
  EMPTY
  */
  if (!data.length) {
    return (
      <div className="text-center text-sm text-gray-500 py-10">
        Bạn chưa có lịch sử mượn sách
      </div>
    );
  }

  /*
  RENDER
  */
  return (
    <div className="space-y-4">
      {data.map((b) => {
        const status = getStatus(b.status);
        const format = getFormat(b.format);

        return (
          <div
            key={b.id}
            onClick={() => router.push(`/books/${b.type}/${b.slug}`)}
            className="flex gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition cursor-pointer"
          >
            {/* COVER */}
            <img
              src={b.imageUrl || "/no-image.png"}
              className="w-20 h-28 object-cover rounded"
            />

            {/* INFO */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold line-clamp-2">{b.title}</p>

              {/* BORROW */}
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                <CalendarMonthOutlinedIcon fontSize="small" />
                <span>
                  <span className="font-medium text-gray-700">Mượn:</span>{" "}
                  {b.borrowDate ? formatDate(b.borrowDate) : "--"}
                </span>
              </div>

              {/* ✅ FIXED RETURN (HIỂN THỊ CHO MỌI LOẠI SÁCH) */}
              {b.returnDate && (
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                  <ScheduleOutlinedIcon fontSize="small" />
                  <span>
                    <span className="font-medium text-gray-700">Trả:</span>{" "}
                    {formatDate(b.returnDate)}
                  </span>
                </div>
              )}

              {/* FORMAT */}
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                <MenuBookOutlinedIcon fontSize="small" />
                {format.label}
              </div>

              {/* STATUS */}
              <span
                className={`inline-block mt-2 text-xs px-2 py-1 rounded-full ${status.color}`}
              >
                {status.label}
              </span>
            </div>

            {/* RIGHT */}
            <div className="text-sm text-right">
              {b.isOverdue && (
                <span className="text-red-500 font-medium">Quá hạn</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
