"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import DOMPurify from "dompurify";

import useNewsDetail from "@/hooks/news/useNewsDetail";
import useNewsView from "@/hooks/news/useNewsView";
import useNews from "@/hooks/news/useNews";

function formatDate(date) {
  if (!date) return "Chưa cập nhật ngày đăng";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Chưa cập nhật ngày đăng";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function getReadingTime(content = "") {
  const text = content.replace(/<[^>]*>/g, " ").trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(wordCount / 200));
}

function LoadingPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 h-4 w-52 rounded bg-slate-200" />
        <div className="mb-5 h-6 w-28 rounded-full bg-slate-200" />
        <div className="mb-4 h-10 max-w-3xl rounded-lg bg-slate-200" />
        <div className="mb-8 h-5 max-w-xl rounded bg-slate-200" />
        <div className="mb-8 aspect-[16/8] rounded-2xl bg-slate-200" />
        <div className="space-y-4">
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 w-4/5 rounded bg-slate-200" />
        </div>
      </div>
    </main>
  );
}

function ErrorState({ onRetry }) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-8 w-8"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
          </svg>
        </div>

        <h1 className="text-xl font-bold text-slate-900">
          Không tải được bài viết
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Bài viết có thể không tồn tại, đã bị gỡ hoặc đang gặp sự cố. Bạn hãy
          thử tải lại trang.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            onClick={onRetry}
            className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Thử lại
          </button>

          <Link
            href="/tin-tuc"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Về trang tin tức
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function NewsDetailPage() {
  const params = useParams();
  const router = useRouter();

  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const { news, loading, error, refetch } = useNewsDetail(slug);

  // Ghi nhận lượt xem khi mở bài viết.
  useNewsView(slug);

  const categorySlug = news?.categorySlug || "";

  const { news: relatedNews, loading: relatedLoading } = useNews({
    page: 1,
    pageSize: 4,
    categorySlug,
  });

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [slug, news?.thumbnailUrl]);

  const safeContent = useMemo(() => {
    if (!news?.content) return "";

    return DOMPurify.sanitize(news.content, {
      USE_PROFILES: { html: true },
    });
  }, [news?.content]);

  const readingTime = useMemo(
    () => getReadingTime(news?.content || ""),
    [news?.content],
  );

  if (loading) {
    return <LoadingPage />;
  }

  if (error || !news) {
    return <ErrorState onRetry={refetch} />;
  }

  const articles = Array.isArray(relatedNews)
    ? relatedNews.filter((item) => item.slug !== news.slug).slice(0, 3)
    : [];

  return (
    <main className="min-h-screen bg-white text-slate-800">
      {/* Thanh điều hướng và breadcrumb */}
      <div className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-slate-500"
          >
            <Link href="/" className="transition hover:text-emerald-700">
              Trang chủ
            </Link>

            <span aria-hidden="true">/</span>

            <Link href="/tin-tuc" className="transition hover:text-emerald-700">
              Tin tức
            </Link>

            {news.categoryName && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-slate-700">
                  {news.categoryName}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
          {/* Nội dung chính */}
          <article className="min-w-0">
            <Link
              href="/tin-tuc"
              className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="m15 18-6-6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Tất cả tin tức
            </Link>

            <div className="mb-5 flex flex-wrap items-center gap-3">
              {news.categoryName && (
                <span className="inline-flex rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800 ring-1 ring-emerald-100">
                  {news.categoryName}
                </span>
              )}

              {news.isFeatured && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                  <span aria-hidden="true">★</span>
                  Tin nổi bật
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[42px] lg:leading-[1.2]">
              {news.title}
            </h1>

            {news.summary && (
              <p className="mt-5 border-l-4 border-emerald-600 pl-4 text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">
                {news.summary}
              </p>
            )}

            {/* Thông tin bài viết */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-slate-100 py-5 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <circle cx="12" cy="8" r="3.5" />
                    <path
                      d="M5 20c.4-3.7 3.2-5.5 7-5.5s6.6 1.8 7 5.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <div>
                  <p className="text-xs text-slate-400">Tác giả</p>
                  <p className="font-semibold text-slate-700">
                    {news.authorName || news.publishedByName || "Ban biên tập"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-emerald-700"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
                <span>{formatDate(news.publishedAt)}</span>
              </div>

              <div className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-emerald-700"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    d="M12 7v5l3 2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{readingTime} phút đọc</span>
              </div>

              {typeof news.viewCount === "number" && (
                <div className="flex items-center gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5 text-emerald-700"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>{news.viewCount.toLocaleString("vi-VN")} lượt xem</span>
                </div>
              )}
            </div>

            {/* Ảnh đại diện - hiển thị toàn bộ ảnh theo tỷ lệ gốc */}
            {news.thumbnailUrl && !imageError && (
              <figure className="mt-8 w-full overflow-hidden rounded-2xl bg-slate-50 sm:rounded-3xl">
                <img
                  src={news.thumbnailUrl}
                  alt={news.title || "Ảnh tin tức"}
                  loading="eager"
                  decoding="async"
                  className="block h-auto max-h-none w-full object-contain object-center"
                  onError={() => setImageError(true)}
                />
              </figure>
            )}

            {/* Nội dung bài viết */}
            <div className="mt-9">
              {safeContent ? (
                <div
                  className="
                    news-article-content
                    break-words text-base leading-8 text-slate-700
                    [&_p]:mb-5
                    [&_h2]:mb-4 [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-snug [&_h2]:text-slate-900
                    [&_h3]:mb-3 [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-slate-900
                    [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                    [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                    [&_li]:pl-1
                    [&_a]:font-medium [&_a]:text-emerald-700 [&_a]:underline [&_a]:underline-offset-4
                    [&_blockquote]:my-7 [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:bg-emerald-50 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:italic [&_blockquote]:text-slate-700
                    [&_img]:mx-auto [&_img]:my-7 [&_img]:block [&_img]:!h-auto [&_img]:!max-h-none [&_img]:!max-w-full [&_img]:object-contain [&_img]:rounded-xl
                    [&_figure]:my-7
                    [&_table]:my-7 [&_table]:w-full [&_table]:border-collapse
                    [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:p-3 [&_th]:text-left
                    [&_td]:border [&_td]:border-slate-200 [&_td]:p-3
                    [&_hr]:my-8 [&_hr]:border-slate-200
                  "
                  dangerouslySetInnerHTML={{ __html: safeContent }}
                />
              ) : (
                <p className="rounded-xl bg-slate-50 p-5 text-slate-500">
                  Bài viết chưa có nội dung.
                </p>
              )}
            </div>

            {/* Thông tin cuối bài */}
            <div className="mt-10 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z" />
                    <path
                      d="m8.5 12 2.3 2.3 4.7-5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Thư viện điện tử tỉnh Phú Thọ
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Cung cấp thông tin, hoạt động và các tin tức phục vụ bạn
                    đọc. Cảm ơn bạn đã theo dõi.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={() => router.push("/tin-tuc")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span aria-hidden="true">←</span>
                Quay lại danh sách tin tức
              </button>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-7">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Khám phá tin tức
                </h2>
                <span className="h-1 w-9 rounded-full bg-emerald-600" />
              </div>

              <p className="text-sm leading-6 text-slate-600">
                Cập nhật các hoạt động, sự kiện và thông tin mới nhất từ thư
                viện.
              </p>

              <Link
                href="/tin-tuc"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Xem tất cả tin tức
                <span aria-hidden="true">→</span>
              </Link>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Tin cùng chuyên mục
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Có thể bạn quan tâm
                  </p>
                </div>
                <span className="h-1 w-8 rounded-full bg-emerald-600" />
              </div>

              <div className="p-4">
                {relatedLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="flex gap-3 animate-pulse">
                        <div className="h-20 w-24 shrink-0 rounded-xl bg-slate-100" />
                        <div className="flex-1 space-y-2 py-1">
                          <div className="h-3 rounded bg-slate-100" />
                          <div className="h-3 w-4/5 rounded bg-slate-100" />
                          <div className="h-3 w-2/5 rounded bg-slate-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : articles.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {articles.map((item) => (
                      <Link
                        key={item.id || item.slug}
                        href={`/tin-tuc/${item.slug}`}
                        className="group flex gap-3 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title || "Tin tức"}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-2xl text-slate-300">
                              ▤
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="mb-1.5 text-xs text-slate-400">
                            {formatDate(item.publishedAt)}
                          </p>
                          <h3 className="line-clamp-3 text-sm font-semibold leading-5 text-slate-800 transition group-hover:text-emerald-700">
                            {item.title}
                          </h3>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-sm leading-6 text-slate-500">
                    Chưa có bài viết liên quan.
                  </p>
                )}

                <Link
                  href="/tin-tuc"
                  className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900"
                >
                  Khám phá thêm
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
