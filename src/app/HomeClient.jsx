  "use client";

  import { useEffect, useState } from "react";
  import { useRouter } from "next/navigation";

  import Link from "next/link";

  import MenuBookIcon from "@mui/icons-material/MenuBook";

  import SchoolIcon from "@mui/icons-material/School";

  import NewspaperIcon from "@mui/icons-material/Newspaper";

  import GroupsIcon from "@mui/icons-material/Groups";

  import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

  import SearchIcon from "@mui/icons-material/Search";

  import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

  import AccountBalanceIcon from "@mui/icons-material/AccountBalance";

  import ForumPreview from "@/components/ForumPreview";

  import HomeNewsSection from "@/components/HomeNewsSection";

  import BookRankingTabs from "@/components/book/BookRankingTab";

  import BookSection from "@/components/book/BookSection";

  import useNews from "@/hooks/news/useNews";

  import useSiteConfiguration from "@/hooks/useSiteConfiguration";

  const NEWS_POPUP_SESSION_KEY = "home-featured-news-dismissed";

  // Đọc giá trị cấu hình không phân biệt PascalCase/camelCase.

  function getConfigValue(config, keys, fallback = "") {
    if (!config || typeof config !== "object") return fallback;

    for (const key of keys) {
      const actualKey = Object.keys(config).find(
        (item) => item.toLowerCase() === key.toLowerCase(),
      );

      const value = actualKey ? config[actualKey] : undefined;

      if (typeof value === "string" && value.trim())
        return value.trim().normalize("NFC");

      if (typeof value === "number") return String(value);
    }

    return fallback;
  }

  function normalizeImageUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";

    const url = value.trim();

    if (/^(https?:)?\/\//i.test(url)) return url;

    const backendBaseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "")

      .trim()

      .replace(/\/api\/?$/i, "")

      .replace(/\/+$/, "");

    const normalizedPath = `/${url.replace(/^\.\//, "").replace(/^\/+/, "")}`;

    if (/^\/uploads\//i.test(normalizedPath) && backendBaseUrl) {
      return `${backendBaseUrl}${normalizedPath}`;
    }

    return normalizedPath;
  }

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



  function FeaturedNewsModal() {
    const {
      news = [],
      loading,
      error,
    } = useNews({
      page: 1,
      pageSize: 8,
      featured: true,
    });

    const featuredNews = news.find((item) => item?.isFeatured);

    const [open, setOpen] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
      if (loading || error || !featuredNews?.slug) return;

      try {
        if (window.sessionStorage.getItem(NEWS_POPUP_SESSION_KEY) === "1") {
          return;
        }
      } catch {}

      const timer = window.setTimeout(() => setOpen(true), 2500);
      return () => window.clearTimeout(timer);
    }, [loading, error, featuredNews?.slug]);

    useEffect(() => {
      setImageFailed(false);
    }, [featuredNews?.thumbnailUrl]);

    useEffect(() => {
      if (!open) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (event) => {
        if (event.key === "Escape") closeModal();
      };

      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleKeyDown);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    function closeModal() {
      setOpen(false);

      try {
        window.sessionStorage.setItem(NEWS_POPUP_SESSION_KEY, "1");
      } catch {}
    }

    if (!open || !featuredNews) return null;

    const detailUrl = `/tin-tuc/${encodeURIComponent(featuredNews.slug)}`;

    return (
      <div
        className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-4"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}
      >
        <section
          aria-labelledby="featured-news-modal-title"
          aria-modal="true"
          role="dialog"
          className="relative h-[min(620px,calc(100dvh-32px))] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-950/30 sm:rounded-3xl"
        >
          {/* NÚT ĐÓNG */}
          <button
            type="button"
            onClick={closeModal}
            aria-label="Đóng thông báo tin nổi bật"
            className="absolute right-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/70 bg-white/95 text-slate-700 shadow-lg transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-200"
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
                d="m6 6 12 12M18 6 6 18"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className="grid h-full min-h-0 grid-cols-1 grid-rows-[minmax(180px,38%)_minmax(0,1fr)] overflow-hidden md:grid-cols-[0.95fr_1.05fr] md:grid-rows-1">

            {/* ẢNH TIN NỔI BẬT */}
            <Link
              href={detailUrl}
              onClick={closeModal}
              className="group relative block h-full min-h-0 overflow-hidden bg-slate-50"
              aria-label={`Đọc tin: ${featuredNews.title}`}
            >
              {featuredNews.thumbnailUrl && !imageFailed ? (
                <img
                  src={featuredNews.thumbnailUrl}
                  alt={featuredNews.title || "Ảnh tin nổi bật"}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-contain object-center p-2 transition-transform duration-300 group-hover:scale-[1.01]"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-blue-900/60">
                  <NewspaperIcon sx={{ fontSize: 56 }} />
                  <span className="text-sm font-semibold">
                    Tin tức thư viện
                  </span>
                </div>
              )}

              <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-slate-950 shadow-md">
                <span aria-hidden="true">★</span>
                Tin nổi bật
              </span>
            </Link>

            {/* NỘI DUNG TIN */}
            <div className="flex h-full min-h-0 flex-col justify-start overflow-y-auto overscroll-contain p-5 pt-14 sm:p-6 sm:pt-14 md:p-7 md:pt-14 lg:p-8 lg:pt-14">

              {/* TÊN THƯ VIỆN */}
              <p className="mb-2 shrink-0 text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-800 sm:text-[11px]">
                Thư viện tỉnh Phú Thọ
              </p>

              {/* TIÊU ĐỀ */}
              <h2
                id="featured-news-modal-title"
                className="shrink-0 break-words text-xl font-extrabold leading-[1.2] tracking-tight text-slate-950 sm:text-2xl lg:text-[27px]"
              >
                {featuredNews.title}
              </h2>

              {/* DANH MỤC VÀ NGÀY ĐĂNG */}
              <div className="mt-3 flex shrink-0 flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
                {featuredNews.categoryName && (
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 font-semibold text-blue-800">
                    {featuredNews.categoryName}
                  </span>
                )}

                {featuredNews.publishedAt && (
                  <time dateTime={featuredNews.publishedAt}>
                    {formatNewsDate(featuredNews.publishedAt)}
                  </time>
                )}
              </div>

              {/* TÓM TẮT - KHÔNG CẮT NỘI DUNG */}
              {featuredNews.summary?.trim() && (
                <div className="mt-4 shrink-0">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <span className="h-1 w-5 rounded-full bg-blue-700" />
                    Giới thiệu nội dung
                  </div>

                  <p className="whitespace-pre-line break-words text-sm leading-6 text-slate-600 sm:text-[14px] sm:leading-6 [overflow-wrap:anywhere]">
                    {featuredNews.summary.trim()}
                  </p>
                </div>
              )}

              {/* NÚT ĐIỀU HƯỚNG */}
              <div className="mt-5 flex shrink-0 flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                <Link
                  href={detailUrl}
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Đọc tin nổi bật
                  <ArrowForwardIcon fontSize="small" />
                </Link>

                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
                >
                  Để sau
                </button>
              </div>

              {/* GHI CHÚ */}
              <p className="mt-3 shrink-0 text-[11px] leading-5 text-slate-400">
                Bạn có thể xem thêm tin tức và hoạt động mới nhất trên cổng thông
                tin thư viện.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }



  function SectionHeading({ eyebrow, title, href, linkText = "Xem tất cả" }) {
    return (
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && (
            <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#9a7545]">
              {eyebrow}
            </p>
          )}

          <h2 className="font-sans text-xl font-bold leading-tight text-[#18365e] sm:text-2xl">
            {title}
          </h2>
        </div>

        {href && (
          <Link
            href={href}
            className="shrink-0 text-xs font-semibold text-blue-700 transition hover:text-blue-900"
          >
            {linkText} →
          </Link>
        )}
      </div>
    );
  }

  export default function Home() {
    const router = useRouter();
    const [keyword, setKeyword] = useState("");

    const {
      data: homepageConfig,

      loading: homepageConfigLoading,

      error: homepageConfigError,
    } = useSiteConfiguration("Homepage");

    // Giá trị mặc định giúp trang chủ vẫn hiển thị nếu chưa cấu hình hoặc API lỗi.

    const heroEyebrow = getConfigValue(
      homepageConfig,

      ["HeroEyebrow", "HeroSubtitle", "Eyebrow", "Subtitle", "Tagline"],

      "Tri thức kết nối cộng đồng",
    );

    const heroTitle = getConfigValue(
      homepageConfig,

      ["HeroTitle", "Title", "HomepageTitle", "MainTitle"],

      "Thư viện điện tử tỉnh Phú Thọ",
    );

    const heroDescription = getConfigValue(
      homepageConfig,

      [
        "HeroDescription",

        "HeroText",

        "Description",

        "HomepageDescription",

        "IntroText",
      ],

      "Tìm kiếm, đọc và khai thác kho tài liệu số phong phú, phục vụ học tập, nghiên cứu và đời sống cộng đồng.",
    );

    // Giữ nguyên ảnh banner lấy từ cấu hình Homepage.

    // Nếu cấu hình là GIF động, background-image vẫn phát hoạt ảnh như banner hiện tại.

    const heroImageUrl = normalizeImageUrl(
      getConfigValue(
        homepageConfig,

        ["HeroImageUrl", "HeroImage", "BannerImageUrl", "BannerUrl", "ImageUrl"],

        "",
      ),
    );

    const popularKeywordsValue =
      homepageConfig?.PopularKeywords ??
      homepageConfig?.popularKeywords ??
      homepageConfig?.SearchKeywords ??
      homepageConfig?.searchKeywords ??
      homepageConfig?.PopularSearchKeywords ??
      homepageConfig?.popularSearchKeywords ??
      "";

    const popularKeywords = Array.isArray(popularKeywordsValue)
      ? popularKeywordsValue

          .map((item) =>
            String(item ?? "")
              .trim()

              .normalize("NFC"),
          )

          .filter(Boolean)
      : String(popularKeywordsValue)
          .split(/[\n\r,;|]+/)

          .map((item) => item.trim().normalize("NFC"))

          .filter(Boolean);

    const quickLinks = [
      {
        title: "Kho tài liệu",

        description: "Tra cứu và khai thác tài liệu số",

        href: "/kho-tai-lieu",

        Icon: MenuBookIcon,

        tone: "bg-blue-600",
      },

      {
        title: "Tác giả",

        description: "Thông tin tác giả, học giả",

        href: "/tac-gia",

        Icon: SchoolIcon,

        tone: "bg-emerald-600",
      },

      {
        title: "Tin tức",

        description: "Hoạt động và sự kiện mới nhất",

        href: "/tin-tuc",

        Icon: NewspaperIcon,

        tone: "bg-orange-500",
      },

      {
        title: "Diễn đàn",

        description: "Trao đổi, chia sẻ tri thức",

        href: "/dien-dan",

        Icon: GroupsIcon,

        tone: "bg-violet-600",
      },

      {
        title: "Hướng dẫn",

        description: "Hỗ trợ khai thác thư viện",

        href: "/huong-dan",

        Icon: HelpOutlineIcon,

        tone: "bg-red-500",
      },
    ];

    const handleSearch = (event) => {
      event.preventDefault();

      const value = keyword.trim();

      if (value.length < 2) return;

      const params = new URLSearchParams();

      params.set("keyword", value);

      params.set("mode", "all");

      params.set("page", "1");

      params.set("pageSize", "20");

      router.push(`/tim-kiem?${params.toString()}`);
    };

    return (
      <main className="min-h-screen w-full bg-white text-slate-800">
        <FeaturedNewsModal />

        {/* HERO: giữ banner động/ảnh nền và nội dung cấu hình từ Homepage */}

        <section className="relative isolate min-h-[340px] overflow-hidden border-b border-blue-100/50 bg-[#082b61] sm:min-h-[360px] lg:min-h-[390px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage: [
              "linear-gradient(90deg, rgba(4,24,59,.65) 0%, rgba(5,30,72,.45) 34%, rgba(6,39,91,.15) 62%, rgba(5,25,64,.02) 100%)",

                heroImageUrl ? `url(${JSON.stringify(heroImageUrl)})` : "",
              ]

                .filter(Boolean)

                .join(", "),
            }}
          />

          <div
            aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-[#061b42]/5 via-transparent to-[#061b42]/15"
          />

          <div className="mx-auto flex min-h-[340px] max-w-[1440px] items-center px-5 py-7 sm:min-h-[360px] sm:px-8 sm:py-8 lg:min-h-[390px] lg:px-12">
            <div className="w-full max-w-[690px] py-2 sm:py-3">
              <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white drop-shadow-[0_1px_5px_rgba(0,0,0,.55)] sm:text-xs">
                {heroEyebrow}
              </p>

              <h1 className="max-w-[660px] whitespace-pre-line font-sans text-[2rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-white drop-shadow-[0_3px_10px_rgba(0,0,0,.55)] sm:text-4xl lg:text-[40px] xl:text-[44px]">
                {heroTitle}
              </h1>

              <p className="mt-3 max-w-[640px] whitespace-pre-line text-sm leading-6 text-white drop-shadow-[0_1px_5px_rgba(0,0,0,.65)] sm:text-[14px] sm:leading-6">
                {heroDescription}
              </p>

              {homepageConfigLoading && (
                <span className="sr-only" aria-live="polite">
                  Đang tải cấu hình trang chủ
                </span>
              )}

              {homepageConfigError && (
                <span className="sr-only">
                  Đang sử dụng nội dung mặc định của trang chủ
                </span>
              )}

              <form
                onSubmit={handleSearch}
                role="search"
                className="mt-5 flex max-w-[650px] flex-col gap-2 sm:flex-row sm:items-center"
              >
                <label htmlFor="library-home-search" className="sr-only">
                  Tìm kiếm tài liệu
                </label>

                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/90 bg-white px-3 shadow-[0_5px_18px_rgba(2,16,43,.16)] sm:px-3">
                  <SearchIcon
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-blue-600"
                  />

                  <input
                    id="library-home-search"
                    type="search"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder={getConfigValue(
                      homepageConfig,

                      [
                        "HeroSearchPlaceholder",

                        "SearchPlaceholder",

                        "SearchInputPlaceholder",
                      ],

                      "Tên sách, tác giả, từ khóa, chủ đề...",
                    )}
                    className="h-10 min-w-0 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-bold text-white shadow-[0_5px_16px_rgba(0,45,130,.25)] transition duration-200 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  {getConfigValue(
                    homepageConfig,

                    [
                      "HeroSearchButtonText",

                      "SearchButtonText",

                      "SearchButtonLabel",
                    ],

                    "Tra cứu tài liệu",
                  )}

                  <ArrowForwardIcon aria-hidden="true" className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,.65)]">
                  Từ khóa phổ biến:
                </span>

                {popularKeywords.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setKeyword(item)}
                    className="rounded-full border border-white/60 bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold text-[#233d61] transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-800"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* GIỚI THIỆU: chuyển lên ngay sau banner, giữ nguyên nội dung gốc */}

        <section className="bg-[#f5f8fd] py-7 sm:py-8">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6 lg:px-8">
              <div className="min-w-0 max-w-4xl">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white">
                    <AccountBalanceIcon fontSize="small" />
                  </span>
                  Giới thiệu
                </div>

                <h2 className="mt-3 font-sans text-xl font-bold text-[#15345f] sm:text-2xl">
                  Thư viện tỉnh Phú Thọ
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Là trung tâm lưu trữ, bảo tồn và phát triển nguồn tài nguyên tri
                  thức, phục vụ học tập, nghiên cứu và đời sống văn hóa của nhân
                  dân; góp phần xây dựng xã hội học tập và phát triển văn hóa đọc
                  trong cộng đồng.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/gioi-thieu"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-xs font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Tìm hiểu thêm
                  <ArrowForwardIcon aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* LỐI TẮT CHỨC NĂNG: giữ nguyên 5 mục và liên kết */}

        <section className="relative z-10 mx-auto max-w-[1440px] px-4 py-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group flex min-h-[92px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-100 sm:px-4"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tone} text-white shadow-sm transition duration-200 group-hover:scale-[1.04]`}
                  aria-hidden="true"
                >
                  <item.Icon fontSize="small" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold tracking-[-0.01em] text-[#15345f]">
                    {item.title}
                  </span>

                  <span className="mt-1 hidden text-[11px] leading-4 text-slate-500 sm:block">
                    {item.description}
                  </span>
                </span>

                <ArrowForwardIcon
                  aria-hidden="true"
                  className="hidden h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-700 sm:block"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* BẢNG XẾP HẠNG: component tự quản lý khung giao diện */}

        <section className="mx-auto max-w-[1440px] px-4 pb-5 pt-3 sm:px-8 lg:px-12">
          <BookRankingTabs />
        </section>

        {/* TÀI LIỆU MỚI CẬP NHẬT: dùng BookSection và API sortBy=newest */}

        <section className="mx-auto max-w-[1440px] px-4 pb-10 pt-3 sm:px-8 lg:px-12">
          <BookSection />
        </section>

        {/* TIN TỨC NỔI BẬT: component riêng, vẫn lấy dữ liệu động từ useNews */}

        <HomeNewsSection />

        {/* DIỄN ĐÀN: độc lập, không ghép chung với phần giới thiệu */}

        <section className="bg-white py-9 sm:py-11">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <ForumPreview />
          </div>
        </section>
      </main>
    );
  }
