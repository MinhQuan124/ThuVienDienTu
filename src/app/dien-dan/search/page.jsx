"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

import { useSearchTopics } from "@/hooks/forum/useSearchTopics";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";

import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";

dayjs.extend(utc);
dayjs.extend(relativeTime);
dayjs.locale("vi");

export default function SearchPage() {
  const router = useRouter();
  const params = useSearchParams();

  const initialQuery = params.get("q") || "";

  const [search, setSearch] = useState(initialQuery);
  const [page, setPage] = useState(1);

  const { topics, pageInfo, loading } = useSearchTopics(search, page);

  const handleSearch = () => {
    if (!search.trim()) return;

    router.push(`/dien-dan/search?q=${encodeURIComponent(search)}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* BACK */}
      <button
        onClick={() => router.push("/dien-dan")}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-4"
      >
        <ArrowBackIcon fontSize="small" />
        Quay lại diễn đàn
      </button>

      {/* SEARCH BOX */}
      <div className="relative mb-6">
        <SearchIcon className="absolute left-3 top-2.5 text-gray-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Tìm chủ đề..."
          className="w-full border rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* TITLE */}
      <h2 className="text-lg font-semibold mb-4">
        Kết quả cho: <span className="text-blue-600">"{search}"</span>
      </h2>

      {/* LOADING */}
      {loading && <p className="text-gray-500">Đang tìm...</p>}

      {/* EMPTY */}
      {!loading && topics.length === 0 && (
        <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
          Không tìm thấy kết quả
        </div>
      )}

      {/* RESULTS */}
      <div className="space-y-4">
        {topics.map((t) => (
          <Link key={t.id} href={`/dien-dan/topic/${t.id}`}>
            <div className="bg-white rounded-xl shadow p-4 hover:bg-gray-50 cursor-pointer transition">
              <div className="flex gap-3">
                {/* Avatar */}
                <img
                  src={t.user?.avatar || "/default-avatar.png"}
                  className="w-10 h-10 rounded-full object-cover"
                  alt=""
                />

                {/* Content */}
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{t.title}</h3>

                  <p className="text-sm text-gray-500 mt-1">
                    bởi {t.user?.fullName} •{" "}
                    {dayjs.utc(t.createdAt).local().fromNow()}
                  </p>

                  {t.book && (
                    <span className="inline-block mt-2 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded">
                      📚 {t.book.title}
                    </span>
                  )}
                </div>

                {/* STATS */}
                <div className="text-sm text-gray-500 flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1">
                    <VisibilityIcon fontSize="small" />
                    {t.views}
                  </div>

                  <div>💬 {t.replyCount}</div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* PAGINATION */}
      {pageInfo.total > pageInfo.pageSize && (
        <div className="flex justify-center gap-3 mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Trước
          </button>

          <span className="px-3 py-2">Trang {page}</span>

          <button
            disabled={page * pageInfo.pageSize >= pageInfo.total}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  );
}
