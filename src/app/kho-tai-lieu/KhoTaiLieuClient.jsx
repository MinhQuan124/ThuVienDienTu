"use client";

import Link from "next/link";
import useCategories from "@/hooks/useCategories";
import { slugify } from "@/utils/slugify";

function Icon({ name, className = "h-6 w-6" }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "book":
      return (
        <svg {...common}>
          <path d="M12 7v14" />
          <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1h-4a4 4 0 0 0-4 2 4 4 0 0 0-4-2H4a1 1 0 0 1-1-1Z" />
        </svg>
      );

    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );

    case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
          <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" />
        </svg>
      );

    case "book-open":
      return (
        <svg {...common}>
          <path d="M12 7v14" />
          <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H9a3 3 0 0 1 3 3v15a3 3 0 0 0-3-3H5.5A2.5 2.5 0 0 0 3 20.5v-15Z" />
          <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H15a3 3 0 0 0-3 3v15a3 3 0 0 1 3-3h3.5a2.5 2.5 0 0 1 2.5 2.5v-15Z" />
        </svg>
      );

    case "layers":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </svg>
      );

    default:
      return null;
  }
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 sm:text-sm">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

export default function KhoTaiLieuClient() {
  const { categories = [], loading } = useCategories();

  const validCategories = categories.filter(
    (category) => category?.id && category?.name,
  );

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-800">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-blue-100/70 bg-white">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-[400px] w-[400px] rounded-full bg-indigo-100/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                <Icon name="sparkles" className="h-4 w-4" />
                Thư viện điện tử tỉnh Phú Thọ
              </div>

              <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Không gian
                <span className="block bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 bg-clip-text text-transparent">
                  tri thức số
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                Khám phá kho sách điện tử phong phú, tìm kiếm những cuốn sách
                yêu thích và mở rộng tri thức mọi lúc, mọi nơi.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/sach-dien-tu"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl"
                >
                  <Icon name="book-open" className="h-5 w-5" />
                  Khám phá sách
                  <Icon
                    name="arrow"
                    className="h-4 w-4 transition group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>

            {/* HERO VISUAL */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-blue-100/70 to-indigo-100/50 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2rem] border border-blue-100 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-7 text-white shadow-2xl shadow-blue-900/15 sm:p-9">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[28px] border-white/10" />

                <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-white/5 blur-2xl" />

                <div className="relative">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
                    <Icon name="book-open" className="h-9 w-9" />
                  </div>

                  <h2 className="mt-3 text-2xl font-extrabold leading-snug sm:text-3xl">
                    Tri thức trong tầm tay
                  </h2>

                  <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
                    Một không gian đọc và tra cứu thuận tiện, kết nối bạn với
                    nguồn sách điện tử của thư viện.
                  </p>

                  <div className="mt-8 flex items-center gap-3 border-t border-white/20 pt-5">
                    <div className="flex -space-x-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-blue-600 bg-white/20">
                        <Icon name="book" className="h-4 w-4" />
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-blue-600 bg-white/20">
                        <Icon name="search" className="h-4 w-4" />
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-blue-600 bg-white/20">
                        <Icon name="layers" className="h-4 w-4" />
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-bold">Kho sách điện tử</p>
                      <p className="text-xs text-blue-100">
                        Khám phá theo thể loại
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CATALOG */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Danh mục tài liệu"
            title="Khám phá kho sách"
            description="Lựa chọn kho sách điện tử hoặc tìm kiếm theo thể loại phù hợp với nhu cầu của bạn."
          />

          <Link
            href="/sach-dien-tu"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
          >
            Xem tất cả sách
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>

        {/* MAIN BOOK CATEGORY */}
        <div className="mt-8">
          <Link
            href="/sach-dien-tu"
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl md:flex-row"
          >
            <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-8 md:min-h-[300px] md:w-[38%]">
              <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full border-[32px] border-white/10" />

              <div className="absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-indigo-400/20 blur-2xl" />

              <div className="relative flex h-32 w-32 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm transition duration-500 group-hover:scale-110 sm:h-40 sm:w-40">
                <Icon
                  name="book-open"
                  className="h-16 w-16 text-white sm:h-20 sm:w-20"
                />
              </div>

              <div className="absolute bottom-5 left-6 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                Thư viện số
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center p-6 sm:p-9 md:p-10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Danh mục chính
              </span>

              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900 transition group-hover:text-blue-700 sm:text-3xl">
                Sách điện tử
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                Tiếp cận kho sách điện tử đa dạng với nhiều nội dung và chủ đề.
                Tra cứu, lựa chọn và khám phá những tài liệu phù hợp với nhu cầu
                đọc, học tập và nghiên cứu.
              </p>

              <div className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-600">
                Khám phá kho sách
                <Icon
                  name="arrow"
                  className="h-5 w-5 transition group-hover:translate-x-1"
                />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* GENRES FROM API */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Khám phá theo chủ đề"
              title="Thể loại sách"
              description="Tìm nhanh những cuốn sách thuộc lĩnh vực và chủ đề mà bạn quan tâm."
            />

            <Link
              href="/sach-dien-tu"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
            >
              Tất cả sách
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl border border-slate-100 bg-slate-50"
                />
              ))}
            </div>
          ) : validCategories.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {validCategories.map((category, index) => (
                <Link
                  key={category.id}
                  href={`/the-loai/${slugify(category.name)}`}
                  className="group flex min-h-[104px] items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/60 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm transition duration-300 group-hover:bg-blue-600 group-hover:text-white">
                    {index % 3 === 0 ? (
                      <Icon name="book" className="h-6 w-6" />
                    ) : index % 3 === 1 ? (
                      <Icon name="layers" className="h-6 w-6" />
                    ) : (
                      <Icon name="book-open" className="h-6 w-6" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-800 transition group-hover:text-blue-700">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Khám phá sách theo thể loại
                    </p>
                  </div>

                  <Icon
                    name="arrow"
                    className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                <Icon name="layers" className="h-7 w-7" />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Chưa có thể loại sách
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Danh mục thể loại sẽ được hiển thị tại đây khi có dữ liệu.
              </p>

              <Link
                href="/sach-dien-tu"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
              >
                Xem kho sách điện tử
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* DISCOVERY */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-700 px-6 py-10 text-white shadow-xl shadow-blue-900/10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-white/5 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
                <Icon name="sparkles" className="h-4 w-4" />
                Không gian tri thức số
              </div>

              <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
                Mở rộng tri thức mỗi ngày
              </h2>

              <p className="mt-3 text-sm leading-7 text-blue-100 sm:text-base">
                Khám phá những cuốn sách mới được cập nhật và tìm cảm hứng đọc
                từ cộng đồng độc giả thư viện.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/moi-nhat"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Sách mới nhất
                <Icon name="arrow" className="h-4 w-4" />
              </Link>

              <Link
                href="/bang-xep-hang"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Bảng xếp hạng
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
