
"use client";

import {
  Visibility,
  Favorite,
  PictureAsPdf,
  ArrowOutward,
  Groups,
} from "@mui/icons-material";

function BookCard({ book }) {
  const title = book?.title?.trim() || "Chưa có tiêu đề";
  const imageUrl = book?.imageUrl || "/default-book.jpg";

  const views = Number(book?.views ?? 0);
  const favoriteCount = Number(book?.favoriteCount ?? 0);

  const hasFavoriteCount =
    book?.favoriteCount !== undefined &&
    book?.favoriteCount !== null;

  const hasPdf = book?.hasPdfContent === true;

  // Chỉ hiển thị giới hạn khi sách thực sự bật tính năng này.
  const hasConcurrentLimit =
    book?.isConcurrentReadLimitEnabled === true;

  const maxConcurrentReaders = Number(
    book?.maxConcurrentReaders ?? 0
  );

  const showConcurrentLimit =
    hasConcurrentLimit && maxConcurrentReaders > 0;

  return (
    <article className="group flex h-full w-full min-w-0 flex-col rounded-xl px-1 pb-2 pt-1 transition-all duration-300 hover:bg-slate-50/80 motion-reduce:transition-none">
      {/* Bìa tài liệu */}
      <div className="mx-auto w-full max-w-[220px]">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-blue-200 group-hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none">
          <img
            src={imageUrl}
            alt={`Bìa sách ${title}`}
            loading="lazy"
            decoding="async"
            className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
            onError={(event) => {
              const img = event.currentTarget;

              if (img.dataset.fallbackApplied === "true") return;

              img.dataset.fallbackApplied = "true";
              img.src = "/default-book.jpg";
            }}
          />

          {/* Badge PDF */}
          {hasPdf && (
            <span
              title="Tài liệu có bản PDF"
              className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/95 px-2 py-1 text-[10px] font-bold text-red-600 shadow-sm backdrop-blur-sm sm:text-xs"
            >
              <PictureAsPdf sx={{ fontSize: 15 }} />
              PDF
            </span>
          )}

          {/* Badge giới hạn người đọc */}
          {showConcurrentLimit && (
            <span
              title={`Tối đa ${maxConcurrentReaders.toLocaleString("vi-VN")} người đọc đồng thời`}
              className={`absolute ${
                hasPdf ? "left-2.5 top-10" : "left-2.5 top-2.5"
              } inline-flex items-center gap-1 rounded-lg border border-white/80 bg-blue-600/95 px-2 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur-sm sm:text-xs`}
            >
              <Groups sx={{ fontSize: 15 }} />
              Tối đa {maxConcurrentReaders.toLocaleString("vi-VN")} người
            </span>
          )}

          {/* Hiệu ứng mở tài liệu */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full border border-white/70 bg-white/95 text-slate-700 opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <ArrowOutward sx={{ fontSize: 17 }} />
          </span>

          {/* Lớp phủ nhẹ khi hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
      </div>

      {/* Thông tin tài liệu */}
      <div className="mx-auto flex w-full max-w-[220px] flex-1 flex-col pt-3">
        <h3
          title={title}
          className="line-clamp-2 min-h-[40px] text-center text-xs font-semibold leading-5 text-slate-800 transition-colors group-hover:text-blue-700 sm:min-h-[44px] sm:text-sm sm:leading-[1.4rem] motion-reduce:transition-none"
        >
          {title}
        </h3>

        {/* Thống kê */}
        <div className="mt-2.5 flex min-h-6 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[10px] text-slate-500 sm:gap-x-4 sm:text-xs">
          {/* Lượt xem */}
          <span
            className="inline-flex items-center gap-1 whitespace-nowrap"
            title="Lượt xem"
          >
            <Visibility
              aria-hidden="true"
              sx={{ fontSize: 16, color: "#64748b" }}
            />
            <span className="tabular-nums">
              {views.toLocaleString("vi-VN")}
            </span>
          </span>

          {/* Lượt yêu thích */}
          {hasFavoriteCount && (
            <span
              className="inline-flex items-center gap-1 whitespace-nowrap"
              title="Lượt yêu thích"
            >
              <Favorite
                aria-hidden="true"
                sx={{ fontSize: 15, color: "#e05260" }}
              />
              <span className="tabular-nums">
                {favoriteCount.toLocaleString("vi-VN")}
              </span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default BookCard;
