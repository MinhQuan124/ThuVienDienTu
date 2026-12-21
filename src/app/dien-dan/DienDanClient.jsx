
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useForumCategories } from "@/hooks/forum/useForumCategories";
import { useHotTopics } from "@/hooks/forum/useHotTopics";
import { useForumTopics } from "@/hooks/forum/useForumTopics";
import { useSuggestTopics } from "@/hooks/forum/useSuggestTopics";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";

import ForumIcon from "@mui/icons-material/Forum";
import AddIcon from "@mui/icons-material/Add";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import VisibilityIcon from "@mui/icons-material/Visibility";
import BarChartIcon from "@mui/icons-material/BarChart";
import SearchIcon from "@mui/icons-material/Search";
import PushPinIcon from "@mui/icons-material/PushPin";
import LockIcon from "@mui/icons-material/Lock";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";

dayjs.extend(utc);
dayjs.extend(relativeTime);
dayjs.locale("vi");

export default function ForumPage() {
  const router = useRouter();

  const { user } = useAuth();

  const { categories, loading: catLoading } = useForumCategories();

  const [categoryId, setCategoryId] = useState("");
  const [search, setSearch] = useState("");
  const [showSuggest, setShowSuggest] = useState(false);

  const { topics, pageInfo, loading } = useForumTopics(categoryId);

  const { topics: hotTopics, loading: hotLoading } = useHotTopics();

  const {
    items: suggestItems,
    loading: suggestLoading,
  } = useSuggestTopics(search);

  // Tìm kiếm chủ đề
  const handleSearch = () => {
    if (!search.trim()) return;

    setShowSuggest(false);

    router.push(
      `/dien-dan/search?q=${encodeURIComponent(search.trim())}`
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ForumIcon color="primary" />
          Diễn đàn thảo luận
        </h1>

        <button
          onClick={() => {
            if (!user) {
              toast.error("Vui lòng đăng nhập để tạo chủ đề");
              return;
            }

            router.push("/dien-dan/tao-bai");
          }}
          className="flex items-center gap-2 cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition"
        >
          <AddIcon fontSize="small" />
          Tạo chủ đề
        </button>
      </div>

      {/* SEARCH */}
      <div className="relative mb-4">
        <SearchIcon className="absolute left-3 top-2.5 text-gray-400" />

        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setShowSuggest(true);
          }}
          onFocus={() => setShowSuggest(true)}
          onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Tìm chủ đề..."
          className="w-full border rounded-full py-2 pl-10 pr-10 focus:ring-2 focus:ring-blue-500 outline-none"
        />

        {search && (
          <button
            onClick={() => {
              setSearch("");
              setShowSuggest(false);
            }}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
          >
            ✕
          </button>
        )}

        {/* GỢI Ý TÌM KIẾM */}
        {showSuggest && search.trim().length >= 2 && (
          <div className="absolute z-50 mt-2 w-full bg-white border rounded-xl shadow-lg max-h-80 overflow-y-auto">

            {suggestLoading && (
              <div className="p-3 text-sm text-gray-500">
                Đang tìm...
              </div>
            )}

            {!suggestLoading && suggestItems.length === 0 && (
              <div className="p-3 text-sm text-gray-500">
                Không có kết quả
              </div>
            )}

            {!suggestLoading &&
              suggestItems.map((t) => (
                <Link
                  key={t.id}
                  href={`/dien-dan/topic/${t.id}`}
                >
                  <div className="px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm">
                    {t.title}
                  </div>
                </Link>
              ))}

            {!suggestLoading && suggestItems.length > 0 && (
              <div
                onMouseDown={handleSearch}
                className="px-4 py-3 border-t text-blue-600 hover:bg-blue-50 cursor-pointer text-sm font-medium flex items-center gap-2"
              >
                <SearchIcon fontSize="small" />
                Xem tất cả kết quả cho “{search}”
              </div>
            )}
          </div>
        )}
      </div>

      {/* CATEGORY */}
      <div className="flex gap-2 overflow-x-auto mb-6">
        {catLoading && (
          <span>Đang tải chuyên mục...</span>
        )}

        {!catLoading && (
          <>
            <button
              onClick={() => setCategoryId("")}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                categoryId === ""
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              Tất cả
            </button>

            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                  categoryId === c.id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {c.name}
              </button>
            ))}
          </>
        )}
      </div>

      {/* LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* MAIN */}
        <div className="md:col-span-2 space-y-4">

          {loading && (
            <p>Đang tải chủ đề...</p>
          )}

          {!loading && topics.length === 0 && (
            <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
              Chưa có chủ đề nào.
            </div>
          )}

          {topics.map((t) => (
            <div
              key={t.id}
              onClick={() => router.push(`/dien-dan/topic/${t.id}`)}
              className="bg-white rounded-xl shadow p-4 mb-2 hover:bg-gray-50 cursor-pointer transition"
            >
              <div className="flex gap-3">

                {/* AVATAR - CHỈ HIỂN THỊ */}
                <img
                  src={t.user?.avatar || "/default-avatar.png"}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                  alt="Avatar"
                />

                <div className="flex-1 min-w-0">

                  <div className="flex items-center gap-2 flex-wrap">

                    {t.isPinned && (
                      <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                        <PushPinIcon fontSize="inherit" />
                        Ghim
                      </span>
                    )}

                    {t.isLocked && (
                      <span className="flex items-center gap-1 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                        <LockIcon fontSize="inherit" />
                        Khóa
                      </span>
                    )}

                    <h3 className="font-semibold text-lg break-words">
                      {t.title}
                    </h3>
                  </div>

                  {/* THÔNG TIN NGƯỜI ĐĂNG */}
                  <div className="mt-1">
                    <p className="text-sm text-gray-500">
                      bởi {t.user?.fullName || "Thành viên"} •{" "}
                      {dayjs.utc(t.createdAt).local().fromNow()}
                    </p>
                  </div>

                  {/* SÁCH LIÊN QUAN */}
                  {t.book && (
                    <Link
                      href={`/books/${t.book.type}/${t.book.slug}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="inline-flex items-center gap-1 mt-3 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
                        <MenuBookIcon fontSize="small" />
                        {t.book.title}
                      </span>
                    </Link>
                  )}
                </div>

                {/* THỐNG KÊ CHỦ ĐỀ */}
                <div className="text-sm text-gray-500 flex flex-col items-end gap-1 shrink-0">
                  <div className="flex items-center gap-1">
                    <VisibilityIcon fontSize="small" />
                    {t.views}
                  </div>

                  <div className="flex items-center gap-1">
                    <ChatBubbleOutlineIcon fontSize="small" />
                    {t.replyCount}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* SIDEBAR */}
        <div className="space-y-4">

          {/* CHỦ ĐỀ NỔI BẬT */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <WhatshotIcon color="error" />
              Chủ đề nổi bật
            </h3>

            {hotLoading && (
              <p>Đang tải...</p>
            )}

            {!hotLoading && hotTopics.length === 0 && (
              <p className="text-sm text-gray-500">
                Chưa có chủ đề nổi bật.
              </p>
            )}

            {!hotLoading &&
              hotTopics.map((t, i) => (
                <Link
                  key={t.id}
                  href={`/dien-dan/topic/${t.id}`}
                >
                  <div className="py-3 hover:text-blue-600 cursor-pointer">
                    <p className="text-sm leading-snug">
                      {t.title}
                    </p>

                    {i !== hotTopics.length - 1 && (
                      <div className="border-b mt-3 border-gray-200" />
                    )}
                  </div>
                </Link>
              ))}
          </div>

          {/* THỐNG KÊ */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <BarChartIcon color="primary" />
              Thống kê
            </h3>

            <p className="text-sm">
              Chủ đề: {pageInfo?.total ?? topics.length}
            </p>

            <p className="text-sm">
              Thành viên online: 20
            </p>
          </div>

          {/* MẸO SỬ DỤNG */}
          <div className="bg-blue-50 rounded-xl p-4">
            <h3 className="font-semibold mb-2">
              Mẹo sử dụng
            </h3>

            <ul className="text-sm space-y-1 text-gray-700">
              <li>• Tìm kiếm trước khi hỏi</li>
              <li>• Đặt tiêu đề rõ ràng</li>
              <li>• Tôn trọng cộng đồng</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
