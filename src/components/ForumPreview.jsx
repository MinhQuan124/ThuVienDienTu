"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

import WhatshotIcon from "@mui/icons-material/Whatshot";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ForumIcon from "@mui/icons-material/Forum";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export default function ForumPreview() {
  const [hotTopics, setHotTopics] = useState([]);
  const [newTopics, setNewTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchTopics = async () => {
      try {
        setHasError(false);

        const [hot, newest] = await Promise.all([
          axiosClient.get("/api/forum/topics/hot?limit=5"),
          axiosClient.get("/api/forum/topics?limit=5"),
        ]);

        if (!isMounted) return;

        setHotTopics(Array.isArray(hot.data) ? hot.data : hot.data?.data || []);
        setNewTopics(
          Array.isArray(newest.data) ? newest.data : newest.data?.data || [],
        );
      } catch (err) {
        console.error("Không thể tải chủ đề diễn đàn:", err);
        if (isMounted) setHasError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTopics();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section aria-labelledby="forum-preview-title" className="w-full min-w-0">
      {/* Tiêu đề khu vực */}
      <div className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#9a7545] sm:text-xs">
            Kết nối bạn đọc
          </p>

          <h2
            id="forum-preview-title"
            className="mt-1.5 flex items-center gap-2 text-xl font-bold leading-tight text-[#18365e] sm:text-2xl"
          >
            <ForumIcon
              aria-hidden="true"
              sx={{ fontSize: { xs: 24, sm: 28 }, color: "#1d4ed8" }}
            />
            Diễn đàn thư viện
          </h2>

          <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
            Nơi bạn đọc trao đổi kiến thức, chia sẻ kinh nghiệm và cùng khám phá
            những chủ đề hữu ích.
          </p>
        </div>

        <Link
          href="/dien-dan"
          className="inline-flex min-h-9 w-fit shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:text-sm"
        >
          Xem diễn đàn
          <ChevronRightIcon fontSize="small" />
        </Link>
      </div>

      {/* Hai danh sách độc lập, cân đối chiều cao */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <ForumColumn
          title="Chủ đề nổi bật"
          subtitle="Được cộng đồng quan tâm"
          icon={<WhatshotIcon sx={{ fontSize: 18, color: "#dc2626" }} />}
          topics={hotTopics}
          loading={loading}
          hasError={hasError}
          variant="hot"
        />

        <ForumColumn
          title="Chủ đề mới"
          subtitle="Các cuộc thảo luận gần đây"
          icon={<AccessTimeIcon sx={{ fontSize: 18, color: "#2563eb" }} />}
          topics={newTopics}
          loading={loading}
          hasError={hasError}
          variant="new"
        />
      </div>
    </section>
  );
}

function ForumColumn({
  title,
  subtitle,
  icon,
  topics,
  loading,
  hasError,
  variant,
}) {
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="flex min-h-[76px] items-center gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            variant === "hot" ? "bg-red-50" : "bg-blue-50"
          }`}
        >
          {icon}
        </span>

        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            {title}
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
            {subtitle}
          </p>
        </div>

        <span
          className={`ml-auto hidden rounded-full px-2.5 py-1 text-[10px] font-bold sm:inline-flex ${
            variant === "hot"
              ? "bg-red-50 text-red-600"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {loading ? "Đang tải" : `${topics.length} chủ đề`}
        </span>
      </div>

      <div className="flex-1 p-2.5 sm:p-3">
        {loading ? (
          <SkeletonList />
        ) : hasError ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-8 text-center">
            <ForumIcon sx={{ fontSize: 30, color: "#94a3b8" }} />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              Chưa thể tải chủ đề diễn đàn
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Vui lòng quay lại sau.
            </p>
          </div>
        ) : topics.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-8 text-center">
            <ForumIcon sx={{ fontSize: 30, color: "#cbd5e1" }} />
            <p className="mt-2 text-sm font-medium text-slate-600">
              Chưa có chủ đề.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Các cuộc thảo luận mới sẽ xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {topics.map((topic, index) => (
              <Link
                key={topic.id ?? `${topic.title}-${index}`}
                href={`/dien-dan/topic/${topic.id}`}
                className="group flex min-h-[76px] min-w-0 items-center gap-3 rounded-xl px-2.5 py-3 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:gap-3.5 sm:px-3"
              >
                <img
                  src={topic.user?.avatar || "/default-avatar.png"}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover sm:h-11 sm:w-11"
                  onError={(event) => {
                    const img = event.currentTarget;
                    if (img.dataset.fallbackApplied === "true") return;
                    img.dataset.fallbackApplied = "true";
                    img.src = "/default-avatar.png";
                  }}
                />

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-semibold leading-5 text-slate-800 transition-colors group-hover:text-blue-700 sm:text-sm">
                    {topic.title || "Chủ đề chưa có tiêu đề"}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 sm:text-xs">
                    <span
                      className="inline-flex items-center gap-1"
                      title="Số lượt trả lời"
                    >
                      <ChatBubbleOutlineIcon sx={{ fontSize: 13 }} />
                      <span className="tabular-nums">
                        {Number(topic.replyCount ?? 0).toLocaleString("vi-VN")}
                      </span>
                    </span>

                    <span
                      className="inline-flex items-center gap-1"
                      title="Lượt xem"
                    >
                      <VisibilityIcon sx={{ fontSize: 13 }} />
                      <span className="tabular-nums">
                        {Number(topic.views ?? 0).toLocaleString("vi-VN")}
                      </span>
                    </span>

                    {topic.isHot && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-red-600">
                        <WhatshotIcon sx={{ fontSize: 11 }} />
                        Hot
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRightIcon
                  aria-hidden="true"
                  className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                  fontSize="small"
                />
              </Link>
            ))}
          </div>
        )}
      </div>

      {!loading && !hasError && topics.length > 0 && (
        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <Link
            href="/dien-dan"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 transition hover:text-blue-900"
          >
            Khám phá thêm thảo luận
            <ChevronRightIcon sx={{ fontSize: 15 }} />
          </Link>
        </div>
      )}
    </section>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-1 animate-pulse">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex min-h-[76px] items-center gap-3 rounded-xl px-2.5 py-3"
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 sm:h-11 sm:w-11" />
          <div className="min-w-0 flex-1">
            <div className="mb-2 h-3.5 w-4/5 rounded bg-slate-200" />
            <div className="h-3 w-2/5 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
