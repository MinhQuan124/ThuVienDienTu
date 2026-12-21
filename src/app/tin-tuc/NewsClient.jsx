"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useNews from "@/hooks/news/useNews";
import useNewsCategories from "@/hooks/news/useNewsCategories";

const PAGE_SIZE = 12;

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function getImageUrl(url) {
  if (!url || typeof url !== "string") return null;

  const normalized = url.trim();

  if (
    normalized.startsWith("/") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("http://")
  ) {
    return normalized;
  }

  return null;
}

function NewsImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = getImageUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!imageUrl || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-blue-100 via-slate-100 to-amber-50 ${className}`}
        aria-label="Chưa có ảnh minh họa"
      >
        <div className="text-center text-blue-900/50">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            className="mx-auto h-12 w-12"
            aria-hidden="true"
          >
            <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
            <circle cx="9" cy="9" r="1.5" />
            <path d="m4 16 5-5 4 4 2-2 5 5" />
          </svg>
          <p className="mt-2 text-xs font-medium">Thư viện điện tử</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt || "Ảnh minh họa tin tức"}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function NewsCard({ item }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5">
      <Link
        href={`/tin-tuc/${encodeURIComponent(item.slug)}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
        aria-label={`Đọc tin: ${item.title}`}
      >
        <NewsImage
          src={item.thumbnailUrl}
          alt={item.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {item.isFeatured && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm">
            Nổi bật
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
          {item.categoryName && (
            <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-800">
              {item.categoryName}
            </span>
          )}

          {item.publishedAt && (
            <time dateTime={item.publishedAt}>
              {formatDate(item.publishedAt)}
            </time>
          )}
        </div>

        <h2 className="line-clamp-2 text-lg font-bold leading-7 text-slate-900 transition group-hover:text-blue-800">
          <Link href={`/tin-tuc/${encodeURIComponent(item.slug)}`}>
            {item.title}
          </Link>
        </h2>

        {item.summary && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
            {item.summary}
          </p>
        )}

        <div className="mt-auto pt-5">
          <Link
            href={`/tin-tuc/${encodeURIComponent(item.slug)}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-800 transition hover:text-amber-700"
          >
            Đọc tiếp
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}

function FeaturedNewsCarousel({ items }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex((current) =>
      Math.min(current, Math.max(0, items.length - 1)),
    );
  }, [items.length]);

  if (!items.length) return null;

  const activeItem = items[activeIndex];

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + items.length) % items.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % items.length);
  }

  return (
    <div className="overflow-hidden rounded-3xl">
      <article
        className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2"
        aria-live="polite"
      >
        <Link
          href={`/tin-tuc/${encodeURIComponent(activeItem.slug)}`}
          className="relative block min-h-64 overflow-hidden bg-slate-100 lg:min-h-[360px]"
          aria-label={`Đọc tin nổi bật: ${activeItem.title}`}
        >
          <NewsImage
            src={activeItem.thumbnailUrl}
            alt={activeItem.title}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 hover:scale-105"
          />

          <span className="absolute left-5 top-5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-sm">
            Tin nổi bật
          </span>

          {items.length > 1 && (
            <span className="absolute bottom-4 right-4 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
              {activeIndex + 1} / {items.length}
            </span>
          )}
        </Link>

        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            {activeItem.categoryName && (
              <span className="font-semibold text-blue-800">
                {activeItem.categoryName}
              </span>
            )}

            {activeItem.publishedAt && (
              <>
                <span aria-hidden="true">•</span>
                <time dateTime={activeItem.publishedAt}>
                  {formatDate(activeItem.publishedAt)}
                </time>
              </>
            )}
          </div>

          <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-3xl">
            <Link
              href={`/tin-tuc/${encodeURIComponent(activeItem.slug)}`}
              className="transition hover:text-blue-800"
            >
              {activeItem.title}
            </Link>
          </h3>

          {activeItem.summary && (
            <p className="mt-5 line-clamp-4 text-base leading-7 text-slate-600">
              {activeItem.summary}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <Link
              href={`/tin-tuc/${encodeURIComponent(activeItem.slug)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              Xem chi tiết
              <span aria-hidden="true">→</span>
            </Link>

            {items.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Tin nổi bật trước"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="m15 18-6-6 6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Tin nổi bật tiếp theo"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="m9 18 6-6-6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </article>

      {items.length > 1 && (
        <div
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
          aria-label="Chọn tin nổi bật"
        >
          {items.map((item, index) => (
            <button
              key={item.id || item.slug}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Xem tin nổi bật ${index + 1}: ${item.title}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                activeIndex === index
                  ? "w-8 bg-blue-900"
                  : "w-2.5 bg-slate-300 hover:bg-blue-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NewsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="aspect-[16/10] animate-pulse bg-slate-200" />
          <div className="space-y-4 p-5">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function NewsPage() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const { news, pagination, loading, error, refetch } = useNews({
    page,
    pageSize: PAGE_SIZE,
    keyword,
    categorySlug,
    featured: featuredOnly ? true : null,
  });

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useNewsCategories();

  const hasFilters =
    Boolean(keyword.trim()) || Boolean(categorySlug) || featuredOnly;

  const featuredNews = news.filter((item) => item.isFeatured);

  // Tin nổi bật được giới thiệu ở carousel phía trên,
  // đồng thời vẫn giữ trong danh sách Tin tức mới nhất bên dưới.
  // Khi tìm kiếm hoặc lọc, danh sách vẫn hiển thị đúng kết quả từ API.
  const regularNews = news;

  function resetFilters() {
    setKeyword("");
    setCategorySlug("");
    setFeaturedOnly(false);
    setPage(1);
  }

  const totalPages = pagination.totalPages || 0;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-blue-950 text-white">
        <div
          className="absolute inset-0 -z-10 opacity-20"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, #60a5fa 0, transparent 30%), radial-gradient(circle at 90% 80%, #fbbf24 0, transparent 25%)",
          }}
        />

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Cổng thông tin thư viện
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Tin tức &amp; sự kiện
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg sm:leading-8">
              Cập nhật thông tin hoạt động thư viện, sự kiện văn hóa đọc và
              những tin tức mới nhất dành cho cộng đồng bạn đọc.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-blue-100">
              <span className="inline-flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
                Thông tin chính thống
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-blue-300 sm:block" />
              <span>Cập nhật theo thời gian</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Search and filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px_auto]">
            <label className="relative block">
              <span className="sr-only">Tìm kiếm tin tức</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>

              <input
                type="search"
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage(1);
                }}
                placeholder="Tìm theo tiêu đề hoặc nội dung tóm tắt..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="sr-only">Lọc theo danh mục</span>
              <select
                value={categorySlug}
                onChange={(event) => {
                  setCategorySlug(event.target.value);
                  setPage(1);
                }}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setFeaturedOnly((current) => !current);
                setPage(1);
              }}
              aria-pressed={featuredOnly}
              className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-blue-100 ${
                featuredOnly
                  ? "border-blue-900 bg-blue-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill={featuredOnly ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z" />
              </svg>
              Tin nổi bật
            </button>
          </div>

          {categoriesError && (
            <p className="mt-3 text-sm text-amber-700" role="status">
              Chưa thể tải danh mục. Bạn vẫn có thể xem toàn bộ tin tức.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              {loading
                ? "Đang cập nhật danh sách..."
                : `Tìm thấy ${pagination.totalItems} tin tức`}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-semibold text-blue-800 hover:text-blue-950"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        {/* Featured article */}
        {!loading && !error && !hasFilters && featuredNews.length > 0 && (
          <section className="mt-10" aria-labelledby="featured-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="h-7 w-1.5 rounded-full bg-amber-400" />
                <div>
                  <h2
                    id="featured-heading"
                    className="text-xl font-extrabold text-slate-950 sm:text-2xl"
                  >
                    Tin tức nổi bật
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {featuredNews.length} tin được chọn lọc
                  </p>
                </div>
              </div>
              {featuredNews.length > 1 && (
                <span className="text-xs font-medium text-slate-400">
                  Dùng mũi tên để khám phá thêm
                </span>
              )}
            </div>

            <FeaturedNewsCarousel items={featuredNews} />
          </section>
        )}

        {/* News listing */}
        <section className="mt-10" aria-labelledby="news-list-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800">
                Khám phá
              </p>
              <h2
                id="news-list-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl"
              >
                {featuredOnly
                  ? "Tin nổi bật"
                  : categorySlug
                    ? "Tin theo danh mục"
                    : "Tin tức mới nhất"}
              </h2>
            </div>

            {!loading && !error && pagination.totalItems > 0 && (
              <p className="text-sm text-slate-500">
                Trang {pagination.page} / {totalPages}
              </p>
            )}
          </div>

          {loading && <NewsSkeleton />}

          {!loading && error && (
            <div
              className="rounded-2xl border border-red-200 bg-white p-8 text-center"
              role="alert"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M12 8v5m0 3h.01M10.3 3.8 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0z" />
                </svg>
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Không thể tải tin tức
              </h3>
              <p className="mt-2 text-sm text-slate-600">{error}</p>

              <button
                type="button"
                onClick={refetch}
                className="mt-5 rounded-xl bg-blue-900 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
              >
                Thử tải lại
              </button>
            </div>
          )}

          {!loading && !error && regularNews.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-900">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
                  <path d="M8 9h8M8 13h8M8 17h5" />
                </svg>
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Chưa có tin tức phù hợp
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Thử đổi từ khóa tìm kiếm hoặc chọn danh mục khác để tìm những
                tin tức bạn quan tâm.
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Xem tất cả tin tức
                </button>
              )}
            </div>
          )}

          {!loading && !error && regularNews.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {regularNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <nav
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
              aria-label="Phân trang tin tức"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((current) => Math.max(1, current - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Trước
              </button>

              {Array.from({ length: totalPages })
                .map((_, index) => index + 1)
                .filter((number) => {
                  return (
                    number === 1 ||
                    number === totalPages ||
                    Math.abs(number - page) <= 1
                  );
                })
                .reduce((result, number, index, numbers) => {
                  if (index > 0 && number - numbers[index - 1] > 1) {
                    result.push("ellipsis-" + number);
                  }

                  result.push(number);
                  return result;
                }, [])
                .map((number) =>
                  typeof number === "string" ? (
                    <span
                      key={number}
                      className="px-1 text-slate-400"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={number}
                      type="button"
                      onClick={() => {
                        setPage(number);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      aria-current={page === number ? "page" : undefined}
                      className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${
                        page === number
                          ? "bg-blue-900 text-white shadow-sm"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-800"
                      }`}
                    >
                      {number}
                    </button>
                  ),
                )}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((current) => Math.min(totalPages, current + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau →
              </button>
            </nav>
          )}
        </section>
      </section>
    </main>
  );
}
