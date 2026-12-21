
"use client";

import Link from "next/link";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import useNews from "@/hooks/news/useNews";

function formatNewsDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function NewsImage({
  src,
  alt,
  className = "",
  fit = "contain",
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-slate-50 ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt || "Ảnh tin tức thư viện"}
          loading="lazy"
          decoding="async"
          className={`block h-full w-full ${
            fit === "cover"
              ? "object-cover"
              : "object-contain"
          } transition-transform duration-500 group-hover:scale-[1.015]`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-300">
          <NewspaperIcon sx={{ fontSize: 38 }} />
          <span className="text-[10px] font-medium">
            Tin tức thư viện
          </span>
        </div>
      )}
    </div>
  );
}

function SectionHeading() {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-7">
      <div>
        <p className="mb-1.5 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#9a7545]">
          <span className="h-1 w-6 rounded-full bg-[#c69a52]" />
          Tin tức - Sự kiện
        </p>

        <h2 className="font-sans text-2xl font-extrabold leading-tight tracking-tight text-[#18365e] sm:text-[28px]">
          Tin tức nổi bật
        </h2>

        <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
          Những hoạt động và sự kiện mới nhất của thư viện
        </p>
      </div>

      <Link
        href="/tin-tuc"
        className="group inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-bold text-blue-800 transition hover:bg-blue-50 hover:text-blue-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        Xem tất cả
        <ArrowForwardIcon
          fontSize="small"
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>
    </div>
  );
}

function NewsDate({ value }) {
  if (!value) return null;

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
      <CalendarMonthOutlinedIcon sx={{ fontSize: 14 }} />
      {formatNewsDate(value)}
    </span>
  );
}

function LoadingNews() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="aspect-[16/9] animate-pulse bg-slate-200" />
        <div className="space-y-3 p-5">
          <div className="h-3 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
        </div>
      </div>

      <div className="grid gap-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex min-h-[112px] animate-pulse gap-3 rounded-xl border border-slate-200 bg-white p-3"
          >
            <div className="h-20 w-28 shrink-0 rounded-lg bg-slate-200" />
            <div className="flex-1 space-y-3 py-2">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-3 w-3/4 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyNews() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
      <NewspaperIcon
        sx={{ fontSize: 42 }}
        className="text-slate-300"
      />

      <p className="mt-3 text-sm font-semibold text-slate-600">
        Chưa có tin tức để hiển thị
      </p>

      <p className="mt-1 text-xs text-slate-400">
        Tin tức và hoạt động mới sẽ được cập nhật tại đây.
      </p>
    </div>
  );
}

function FeaturedNewsCard({ article }) {
  return (
    <Link
      href={`/tin-tuc/${encodeURIComponent(article.slug)}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      {/* Ảnh chính: giữ nguyên tỷ lệ, không cắt infographic */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-50">
        <NewsImage
          src={article.thumbnailUrl}
          alt={article.title}
          className="absolute inset-0 h-full w-full"
          fit="contain"
        />

        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-950 shadow-md">
            <span aria-hidden="true">★</span>
            Tin nổi bật
          </span>
        </div>

        <div className="absolute bottom-3 right-3 rounded-full bg-slate-950/65 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
          Tin thư viện
        </div>
      </div>

      {/* Nội dung tin chính */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-800">
            {article.categoryName || "Hoạt động thư viện"}
          </span>

          <NewsDate value={article.publishedAt} />
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-extrabold leading-snug tracking-tight text-[#18365e] transition-colors group-hover:text-blue-700 sm:text-xl lg:text-[22px]">
          {article.title}
        </h3>

        {article.summary && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
            {article.summary}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs font-bold text-blue-800">
            Đọc bài viết
          </span>

          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-800 transition duration-300 group-hover:bg-blue-800 group-hover:text-white">
            <ArrowForwardIcon fontSize="small" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function SideNewsCard({ article }) {
  return (
    <Link
      href={`/tin-tuc/${encodeURIComponent(article.slug)}`}
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:gap-4 sm:p-3.5"
    >
      {/* Thumbnail phụ không ép méo ảnh */}
      <NewsImage
        src={article.thumbnailUrl}
        alt={article.title}
        className="h-[88px] w-[104px] shrink-0 rounded-lg sm:h-[100px] sm:w-[124px]"
        fit="contain"
      />

      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <NewsDate value={article.publishedAt} />
        </div>

        <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#18365e] transition-colors group-hover:text-blue-700 sm:text-[15px] sm:leading-6">
          {article.title}
        </h3>

        {article.summary && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
            {article.summary}
          </p>
        )}

        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-blue-700">
          Xem chi tiết
          <ArrowForwardIcon
            sx={{ fontSize: 13 }}
            className="transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}

export default function HomeNewsSection() {
  // Giữ nguyên API và số lượng dữ liệu lấy về.
  const {
    news = [],
    loading,
    error,
  } = useNews({
    page: 1,
    pageSize: 4,
  });

  const visibleNews = news
    .filter((item) => item?.slug)
    .slice(0, 4);

  const featuredArticle = visibleNews[0];
  const sideNews = visibleNews.slice(1);

  return (
    <section className="bg-[#f7f9fc] py-9 sm:py-11 lg:py-14">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <SectionHeading />

        {loading && <LoadingNews />}

        {!loading && error && (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-center">
            <p className="text-sm text-slate-500">
              Chưa thể tải tin tức. Vui lòng thử lại sau.
            </p>
          </div>
        )}

        {!loading && !error && visibleNews.length === 0 && (
          <EmptyNews />
        )}

        {!loading && !error && featuredArticle && (
          <div className="grid min-w-0 items-stretch gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-5">

            {/* Tin tức chính */}
            <FeaturedNewsCard article={featuredArticle} />

            {/* Tin tức liên quan */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-center justify-between px-1 pb-1">
                <h3 className="text-sm font-extrabold text-[#18365e]">
                  Tin mới cập nhật
                </h3>

                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-800">
                  {sideNews.length} tin
                </span>
              </div>

              {sideNews.length > 0 ? (
                <div className="grid flex-1 content-start gap-3">
                  {sideNews.map((item) => (
                    <SideNewsCard
                      key={item.id || item.slug}
                      article={item}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">
                  Chưa có tin tức khác.
                </div>
              )}

              <Link
                href="/tin-tuc"
                className="group mt-1 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white px-4 text-xs font-bold text-blue-800 transition hover:border-blue-300 hover:bg-blue-50"
              >
                Khám phá tất cả tin tức
                <ArrowForwardIcon
                  fontSize="small"
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
