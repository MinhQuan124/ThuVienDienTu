"use client";

import { useMemo } from "react";
import Link from "next/link";

import { useBooks } from "@/hooks/useBooks";
import useSiteConfiguration from "@/hooks/useSiteConfiguration";
import useFooterStatistics from "@/hooks/useFooterStatistics";

import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LanguageIcon from "@mui/icons-material/Language";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import VisibilityIcon from "@mui/icons-material/Visibility";
import GroupsIcon from "@mui/icons-material/Groups";
import PersonIcon from "@mui/icons-material/Person";

const DEFAULT_FOOTER = {
  logoUrl: "/logo-pt.jpg",
  libraryName: "THƯ VIỆN TỈNH PHÚ THỌ",
  description:
    "Kho tri thức số phục vụ học tập, nghiên cứu và phát triển cộng đồng. Cung cấp tài liệu điện tử, sách nói, địa chí và nguồn học liệu phục vụ người dân tỉnh Phú Thọ.",

  aboutLinksTitle: "Về thư viện",
  aboutLinks: [
    { label: "Giới thiệu", href: "/gioi-thieu" },
    { label: "Cơ cấu tổ chức", href: "/co-cau-to-chuc" },
    { label: "Hướng dẫn sử dụng", href: "/huong-dan" },
    { label: "Liên hệ", href: "/lien-he" },
  ],

  resourceLinksTitle: "Hỗ trợ bạn đọc",
  resourceLinks: [
    { label: "Hướng dẫn tra cứu", href: "/huong-dan" },
    { label: "Hướng dẫn sử dụng", href: "/huong-dan" },
    { label: "Chính sách bảo mật", href: "/chinh-sach-bao-mat" },
    { label: "Liên hệ thư viện", href: "/lien-he" },
  ],

  address: "Đường Trần Phú, Phường Việt Trì, tỉnh Phú Thọ",
  phone: "0210 3846 055",
  email: "thuvien@phutho.gov.vn",
  website: "thuvien.phutho.gov.vn",

  copyrightText:
    "© BẢN QUYỀN THUỘC VỀ SỞ VĂN HÓA THỂ THAO VÀ DU LỊCH TỈNH PHÚ THỌ",
  developerText:
    "DO CÔNG TY TNHH TƯ VẤN ĐẦU TƯ VÀ PHÁT TRIỂN TÂM VIỆT PHÁT TRIỂN",

  showBookCount: true,
  showOnlineBadge: false,
  showContact: true,
};

function getConfigValue(config, pascalKey, camelKey, fallback) {
  const value = config?.[pascalKey] ?? config?.[camelKey];

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  return value ?? fallback;
}

function getBooleanValue(config, pascalKey, camelKey, fallback) {
  const value = config?.[pascalKey] ?? config?.[camelKey];

  if (typeof value === "boolean") return value;

  return fallback;
}

// NEXT_PUBLIC_BASE_URL phải trỏ tới backend/API, ví dụ:
// https://quanlythuvien.phutho.gov.vn
// Không nối thêm /api vì ảnh được phục vụ tại /uploads/...
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "";

function getLogoUrl(value) {
  const fallback = DEFAULT_FOOTER.logoUrl;

  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  const logoPath = value.trim();

  // Cho phép URL HTTPS tuyệt đối.
  if (/^https:\/\//i.test(logoPath)) {
    return logoPath;
  }

  // Chỉ chấp nhận đường dẫn nội bộ hợp lệ.
  if (
    !logoPath.startsWith("/") ||
    logoPath.startsWith("//") ||
    logoPath.includes("\\") ||
    logoPath
      .split("/")
      .some((segment) => segment === "." || segment === "..") ||
    /[\s"'<>]/.test(logoPath)
  ) {
    return fallback;
  }

  // Logo tải lên được lưu trên backend trong /uploads/...
  if (logoPath.startsWith("/uploads/")) {
    try {
      if (!API_BASE_URL.trim()) return fallback;
      const apiOrigin = new URL(API_BASE_URL).origin;
      return `${apiOrigin}${logoPath}`;
    } catch {
      return fallback;
    }
  }

  // Ảnh tĩnh như /logo-pt.jpg nằm trong public của frontend.
  return logoPath;
}
function normalizeLinks(value, fallback) {
  if (Array.isArray(value)) {
    const links = value
      .map((item) => {
        if (!item || typeof item !== "object") return null;

        const label =
          item.label ??
          item.Label ??
          item.title ??
          item.Title ??
          item.name ??
          item.Name;

        const href =
          item.href ??
          item.Href ??
          item.url ??
          item.Url ??
          item.path ??
          item.Path;

        if (
          typeof label !== "string" ||
          !label.trim() ||
          typeof href !== "string" ||
          !href.startsWith("/") ||
          href.startsWith("//") ||
          href.includes("\\") ||
          href.includes("..")
        ) {
          return null;
        }

        return {
          label: label.trim(),
          href,
        };
      })
      .filter(Boolean);

    return links.length ? links : fallback;
  }

  // Hỗ trợ cấu hình dạng nhiều dòng:
  // Giới thiệu|/gioi-thieu
  if (typeof value === "string" && value.trim()) {
    const links = value
      .split(/\r?\n/)
      .map((line) => {
        const separator = line.indexOf("|");

        if (separator < 1) return null;

        const label = line.slice(0, separator).trim();
        const href = line.slice(separator + 1).trim();

        if (
          !label ||
          !href.startsWith("/") ||
          href.startsWith("//") ||
          href.includes("\\") ||
          href.includes("..")
        ) {
          return null;
        }

        return { label, href };
      })
      .filter(Boolean);

    return links.length ? links : fallback;
  }

  return fallback;
}

function formatStatistic(value) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number.toLocaleString("vi-VN") : "0";
}

function FooterLinkList({ title, links }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-5 text-base font-bold tracking-wide text-white">
        {title}
      </h3>

      <ul className="space-y-3">
        {links.map((link, index) => (
          <li key={`${link.href}-${index}`}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-2 text-sm leading-6 text-slate-300 transition-colors duration-200 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <ArrowForwardIcon
                aria-hidden="true"
                className="!text-base opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100"
              />
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { data: config } = useSiteConfiguration("Footer");

  const {
    statistics,
    loading: statisticsLoading,
  } = useFooterStatistics();

  const { data: booksData, loading: booksLoading } = useBooks(1, {
    page: 1,
  });

  const footer = useMemo(() => {
    const aboutLinks = getConfigValue(config, "AboutLinks", "aboutLinks", null);

    const resourceLinks = getConfigValue(
      config,
      "ResourceLinks",
      "resourceLinks",
      null,
    );

    return {
      logoUrl: getLogoUrl(
        getConfigValue(config, "LogoUrl", "logoUrl", DEFAULT_FOOTER.logoUrl),
      ),

      libraryName: getConfigValue(
        config,
        "LibraryName",
        "libraryName",
        DEFAULT_FOOTER.libraryName,
      ),

      description: getConfigValue(
        config,
        "Description",
        "description",
        DEFAULT_FOOTER.description,
      ),

      aboutLinksTitle: getConfigValue(
        config,
        "AboutLinksTitle",
        "aboutLinksTitle",
        DEFAULT_FOOTER.aboutLinksTitle,
      ),

      aboutLinks: normalizeLinks(aboutLinks, DEFAULT_FOOTER.aboutLinks),

      resourceLinksTitle: getConfigValue(
        config,
        "ResourceLinksTitle",
        "resourceLinksTitle",
        DEFAULT_FOOTER.resourceLinksTitle,
      ),

      resourceLinks: normalizeLinks(
        resourceLinks,
        DEFAULT_FOOTER.resourceLinks,
      ),

      address: getConfigValue(
        config,
        "Address",
        "address",
        DEFAULT_FOOTER.address,
      ),

      phone: getConfigValue(config, "Phone", "phone", DEFAULT_FOOTER.phone),

      email: getConfigValue(config, "Email", "email", DEFAULT_FOOTER.email),

      website: getConfigValue(
        config,
        "Website",
        "website",
        DEFAULT_FOOTER.website,
      ),

      copyrightText: getConfigValue(
        config,
        "CopyrightText",
        "copyrightText",
        DEFAULT_FOOTER.copyrightText,
      ),

      developerText: getConfigValue(
        config,
        "DeveloperText",
        "developerText",
        DEFAULT_FOOTER.developerText,
      ),

      showBookCount: getBooleanValue(
        config,
        "ShowBookCount",
        "showBookCount",
        DEFAULT_FOOTER.showBookCount,
      ),

      showOnlineBadge: getBooleanValue(
        config,
        "ShowOnlineBadge",
        "showOnlineBadge",
        DEFAULT_FOOTER.showOnlineBadge,
      ),

      showContact: getBooleanValue(
        config,
        "ShowContact",
        "showContact",
        DEFAULT_FOOTER.showContact,
      ),
    };
  }, [config]);

  const totalBooks = Number(booksData?.totalItems ?? 0);

  const formattedTotalBooks = Number.isFinite(totalBooks)
    ? totalBooks.toLocaleString("vi-VN")
    : "0";

  return (
    <footer className="relative overflow-hidden bg-slate-950 text-white">
      {/* Nền trang trọng, không phụ thuộc ảnh hoặc CDN bên ngoài */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Cột 1: Thông tin thư viện */}
          <div className="lg:col-span-4">
            <div className="mb-5 flex items-center gap-4">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-lg shadow-black/10 ring-1 ring-white/15">
                <img
                  src={footer.logoUrl}
                  alt={`Logo ${footer.libraryName}`}
                  width="68"
                  height="68"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    // Nếu logo tải lên không truy cập được, thử logo mặc định.
                    if (
                      event.currentTarget.src !==
                      window.location.origin + DEFAULT_FOOTER.logoUrl
                    ) {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = DEFAULT_FOOTER.logoUrl;
                    }
                  }}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                  Cổng thông tin điện tử
                </p>

                <h2 className="text-lg font-extrabold leading-snug tracking-wide text-white sm:text-xl">
                  {footer.libraryName}
                </h2>
              </div>
            </div>

            <p className="max-w-md text-sm leading-7 text-slate-300">
              {footer.description}
            </p>

            {footer.showBookCount && (
              <div className="mt-6 inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-400/10 text-sky-300">
                  <MenuBookIcon aria-hidden="true" />
                </div>

                <div>
                  <p className="text-xs text-slate-400">Tổng tài liệu số</p>

                  <p
                    className="mt-0.5 text-sm font-bold text-white"
                    aria-live="polite"
                  >
                    {booksLoading
                      ? "Đang cập nhật..."
                      : `${formattedTotalBooks} tài liệu`}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Cột 2: Về thư viện */}
          <div className="lg:col-span-2">
            <FooterLinkList
              title={footer.aboutLinksTitle}
              links={footer.aboutLinks}
            />
          </div>

          {/* Cột 3: Hỗ trợ bạn đọc */}
          <div className="lg:col-span-2">
            <FooterLinkList
              title={footer.resourceLinksTitle}
              links={footer.resourceLinks}
            />

            {footer.showOnlineBadge && (
              <div className="mt-6 inline-flex max-w-full items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-2.5 text-xs font-medium text-emerald-300">
                <AccessTimeIcon
                  aria-hidden="true"
                  className="!text-base shrink-0"
                />
                <span>Phục vụ tra cứu trực tuyến 24/7</span>
              </div>
            )}
          </div>

          {/* Cột 4: Thông tin liên hệ */}
          {footer.showContact && (
            <div className="lg:col-span-4">
              <h3 className="mb-5 text-base font-bold tracking-wide text-white">
                Thông tin liên hệ
              </h3>

              <address className="space-y-4 not-italic">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-sky-300">
                    <LocationOnIcon aria-hidden="true" fontSize="small" />
                  </span>

                  <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                      Địa chỉ
                    </p>

                    <p className="break-words text-sm leading-6 text-slate-200">
                      {footer.address}
                    </p>
                  </div>
                </div>

                {footer.phone && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-sky-300">
                      <PhoneIcon aria-hidden="true" fontSize="small" />
                    </span>

                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Điện thoại
                      </p>

                      <a
                        href={`tel:${footer.phone.replace(/[^\d+]/g, "")}`}
                        className="break-all text-sm leading-6 text-slate-200 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                      >
                        {footer.phone}
                      </a>
                    </div>
                  </div>
                )}

                {footer.email && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-sky-300">
                      <EmailIcon aria-hidden="true" fontSize="small" />
                    </span>

                    <div className="min-w-0">
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Email
                      </p>

                      <a
                        href={`mailto:${footer.email}`}
                        className="break-all text-sm leading-6 text-slate-200 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                      >
                        {footer.email}
                      </a>
                    </div>
                  </div>
                )}

                {footer.website && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-sky-300">
                      <LanguageIcon aria-hidden="true" fontSize="small" />
                    </span>

                    <div className="min-w-0">
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Website
                      </p>

                      <p className="break-all text-sm leading-6 text-slate-200">
                        {footer.website}
                      </p>
                    </div>
                  </div>
                )}
              </address>
            </div>
          )}
        </div>

        {/* Thống kê truy cập website */}
        <section
          aria-label="Thống kê truy cập website"
          className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3"
        >
          <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
              <VisibilityIcon aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Tổng lượt truy cập</p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums" aria-live="polite">
                {statisticsLoading || !statistics ? "Đang tải..." : formatStatistic(statistics.totalVisits)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <GroupsIcon aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Đang truy cập</p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums" aria-live="polite">
                {statisticsLoading || !statistics ? "Đang tải..." : formatStatistic(statistics.onlineVisitors)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
              <PersonIcon aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Đang hoạt động</p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums" aria-live="polite">
                {statisticsLoading || !statistics ? "Đang tải..." : formatStatistic(statistics.activeMembers)}
              </p>
            </div>
          </div>
        </section>

        {/* Phần chân trang: bản quyền và đơn vị phát triển */}
        <div className="mt-10 border-t border-white/10 pt-6 sm:mt-12 sm:pt-7">
          <div className="flex flex-col gap-3 text-center sm:gap-4 lg:flex-row lg:items-start lg:justify-between lg:text-left">
            <div className="flex min-w-0 items-start justify-center gap-2 text-slate-300 lg:max-w-[58%] lg:justify-start">
              <AccountBalanceIcon
                aria-hidden="true"
                className="mt-0.5 !text-lg shrink-0 text-sky-300"
              />

              <p className="min-w-0 text-xs leading-6 sm:text-sm">
                {footer.copyrightText}
              </p>
            </div>

            {footer.developerText && (
              <p className="mx-auto max-w-3xl text-xs leading-6 text-slate-400 [overflow-wrap:anywhere] lg:mx-0 lg:max-w-[38%] lg:text-right">
                {footer.developerText}
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
