"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DOMPurify from "dompurify";
import useSitePage from "@/hooks/site-pages/useSitePage";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

function LoadingState() {
  return (
    <main className="min-h-[60vh] bg-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="mb-6 h-4 w-40 rounded bg-slate-200" />
        <div className="mb-4 h-10 max-w-2xl rounded bg-slate-200" />
        <div className="mb-8 h-5 max-w-xl rounded bg-slate-200" />
        <div className="space-y-4">
          <div className="h-4 rounded bg-slate-100" />
          <div className="h-4 rounded bg-slate-100" />
          <div className="h-4 w-4/5 rounded bg-slate-100" />
        </div>
      </div>
    </main>
  );
}

function NotFoundState() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl"
        >
          📄
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Không tìm thấy trang
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          Trang này không tồn tại hoặc chưa được xuất bản.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <h1 className="text-2xl font-bold text-slate-900">
          Chưa tải được nội dung
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          {error || "Có thể máy chủ đang bận hoặc kết nối API gặp sự cố."}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-7 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Thử lại
        </button>
      </div>
    </main>
  );
}

export default function SiteContentPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const { page, loading, error, notFound, refetch } = useSitePage(slug);

  // Cập nhật tên tab theo từng trang nội dung.
  useEffect(() => {
    if (loading) return;

    if (page?.title) {
      const pageTitle = page.metaTitle?.trim() || page.title;
      document.title = `${pageTitle} | ${SITE_NAME}`;
    } else if (notFound) {
      document.title = `Không tìm thấy trang | ${SITE_NAME}`;
    } else if (error) {
      document.title = `Lỗi tải nội dung | ${SITE_NAME}`;
    }

    return () => {
      // Khôi phục tiêu đề mặc định khi rời trang.
      document.title = `Trang chủ | ${SITE_NAME}`;
    };
  }, [page, loading, notFound, error]);

  const safeContent = useMemo(() => {
    if (!page?.content || typeof window === "undefined") return "";

    return DOMPurify.sanitize(page.content, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form"],
      FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "style"],
    });
  }, [page?.content]);

  if (loading) return <LoadingState />;
  if (notFound) return <NotFoundState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!page) return <NotFoundState />;

  return (
    <main className="min-h-[60vh] bg-white text-slate-800">
      <div className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-slate-500"
          >
            <Link href="/" className="transition hover:text-emerald-700">
              Trang chủ
            </Link>

            <span aria-hidden="true">/</span>

            <span className="font-medium text-slate-700">{page.title}</span>
          </nav>
        </div>
      </div>

      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <header className="mb-8 border-b border-slate-100 pb-7">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {page.title}
          </h1>

          {page.summary && (
            <p className="mt-5 border-l-4 border-emerald-600 pl-4 text-lg leading-8 text-slate-600">
              {page.summary}
            </p>
          )}
        </header>

        {safeContent ? (
          <div
            className={[
              "site-page-content break-words text-base leading-8 text-slate-700",
              "[&_p]:mb-5",
              "[&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-slate-950",
              "[&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900",
              "[&_h3]:mb-3 [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-slate-900",
              "[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6",
              "[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
              "[&_a]:font-medium [&_a]:text-emerald-700 [&_a]:underline [&_a]:underline-offset-4",
              "[&_blockquote]:my-7 [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:bg-emerald-50 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:italic",
              "[&_img]:mx-auto [&_img]:my-7 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl",
              "[&_figure]:my-7",
              "[&_table]:my-7 [&_table]:w-full [&_table]:border-collapse",
              "[&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:p-3 [&_th]:text-left",
              "[&_td]:border [&_td]:border-slate-200 [&_td]:p-3",
              "[&_hr]:my-8 [&_hr]:border-slate-200",
            ].join(" ")}
            dangerouslySetInnerHTML={{ __html: safeContent }}
          />
        ) : (
          <p className="rounded-xl bg-slate-50 p-5 text-slate-500">
            Trang chưa có nội dung.
          </p>
        )}
      </article>
    </main>
  );
}
