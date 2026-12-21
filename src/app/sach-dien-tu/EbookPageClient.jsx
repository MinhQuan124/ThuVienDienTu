"use client";

import { useMemo, useState, useCallback, useEffect } from "react";

import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  Box,
  FormControl,
  Select,
  MenuItem,
  ListItemIcon,
  ListItemText,
  InputAdornment,
} from "@mui/material";

import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LibraryBooksRoundedIcon from "@mui/icons-material/LibraryBooksRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import SortRoundedIcon from "@mui/icons-material/SortRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";

import { useBooks } from "@/hooks/useBooks";
import useCategories from "@/hooks/useCategories";

import Pagination from "@/components/Pagination";
import BookCard from "@/components/book/BookCard";
import BouncingDots from "@/components/BouncingDots";

import { slugify } from "@/utils/slugify";

const PAGE_SIZE = 18;

const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Mới cập nhật",
    description: "Ưu tiên tài liệu mới",
    icon: CalendarMonthRoundedIcon,
  },
  {
    value: "views",
    label: "Được đọc nhiều",
    description: "Ưu tiên tài liệu nổi bật",
    icon: VisibilityRoundedIcon,
  },
];

const SELECT_SX = {
  height: 46,
  borderRadius: "12px",
  backgroundColor: "#fff",
  fontSize: "14px",
  fontWeight: 600,
  color: "#334155",

  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#e2e8f0",
  },

  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#93c5fd",
  },

  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#2563eb",
    borderWidth: "1.5px",
  },

  "& .MuiSelect-select": {
    display: "flex",
    alignItems: "center",
    padding: "10px 14px",
  },

  "& .MuiSelect-icon": {
    color: "#64748b",
    right: 10,
  },
};

const MENU_PROPS = {
  PaperProps: {
    sx: {
      mt: 1,
      border: "1px solid #e2e8f0",
      borderRadius: "14px",
      boxShadow: "0 12px 35px rgba(15, 23, 42, 0.12)",
      overflow: "hidden",

      "& .MuiMenuItem-root": {
        minHeight: 48,
        margin: "4px 6px",
        borderRadius: "9px",
        fontSize: "13px",
      },

      "& .MuiMenuItem-root.Mui-selected": {
        backgroundColor: "#eff6ff",
        color: "#1d4ed8",
      },

      "& .MuiMenuItem-root.Mui-selected:hover": {
        backgroundColor: "#dbeafe",
      },
    },
  },
};

function CategorySkeleton() {
  return (
    <div className="space-y-2 px-2 py-3">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="h-11 animate-pulse rounded-xl bg-slate-100"
        />
      ))}
    </div>
  );
}

function LoadingBooks() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white">
      <BouncingDots />
      <p className="mt-5 text-sm font-medium text-slate-500">
        Đang tải danh sách tài liệu...
      </p>
    </div>
  );
}

function EmptyBooks({ selectedCategory, onReset }) {
  return (
    <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
          <MenuBookRoundedIcon sx={{ fontSize: 40 }} />
        </div>

        <h2 className="text-xl font-bold text-slate-800">
          {selectedCategory
            ? "Chưa có tài liệu thuộc thể loại này"
            : "Chưa có tài liệu"}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {selectedCategory
            ? `Hiện chưa tìm thấy sách điện tử thuộc thể loại ${selectedCategory.name}. Bạn có thể chọn thể loại khác để tiếp tục khám phá.`
            : "Hiện chưa có tài liệu phù hợp trong thư viện. Vui lòng quay lại sau."}
        </p>

        {selectedCategory && (
          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
          >
            <FilterAltOffRoundedIcon fontSize="small" />
            Xem tất cả tài liệu
          </button>
        )}
      </div>
    </div>
  );
}

function ErrorBooks({ onRetry }) {
  return (
    <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-red-100 bg-white px-5 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ErrorOutlineRoundedIcon sx={{ fontSize: 36 }} />
        </div>

        <h2 className="text-xl font-bold text-slate-800">
          Không thể tải danh sách tài liệu
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Đã xảy ra sự cố trong quá trình kết nối. Vui lòng thử lại sau.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
        >
          <RefreshRoundedIcon fontSize="small" />
          Thử tải lại
        </button>
      </div>
    </div>
  );
}

export default function EbookPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");

  // =========================================================
  // ĐỌC THAM SỐ TRÊN ĐƯỜNG DẪN
  // =========================================================

  const currentPage = useMemo(() => {
    const value = Number(searchParams.get("page"));

    if (!Number.isFinite(value) || value < 1) {
      return 1;
    }

    return Math.floor(value);
  }, [searchParams]);

  const currentSort = searchParams.get("sort") || "newest";

  const currentCategorySlug = searchParams.get("category") || "";

  useEffect(() => {
    setSortBy(currentSort);
  }, [currentSort]);

  // =========================================================
  // DANH SÁCH THỂ LOẠI
  // =========================================================

  const { categories, loading: categoriesLoading } = useCategories();

  const normalizedCategories = useMemo(() => {
    if (!Array.isArray(categories)) return [];

    return categories
      .map((category) => ({
        id: category.id ?? category.Id,
        name: category.name ?? category.Name,
      }))
      .filter(
        (category) =>
          category.id !== null && category.id !== undefined && category.name,
      )
      .map((category) => ({
        ...category,
        slug: slugify(category.name),
      }));
  }, [categories]);

  const selectedCategory = useMemo(() => {
    if (!currentCategorySlug) return null;

    return (
      normalizedCategories.find(
        (category) => category.slug === currentCategorySlug,
      ) || null
    );
  }, [normalizedCategories, currentCategorySlug]);

  // =========================================================
  // LẤY DANH SÁCH SÁCH
  // =========================================================

  const { data, loading, error } = useBooks(PAGE_SIZE, {
    type: "ebook",
    sortBy,
    page: currentPage,
    category: selectedCategory?.name,
  });

  const books = Array.isArray(data?.books) ? data.books : [];

  const totalItems = Number(data?.totalItems || 0);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  // =========================================================
  // CẬP NHẬT ĐƯỜNG DẪN
  // =========================================================

  const updateQueryParams = useCallback(
    (updates = {}) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const queryString = params.toString();

      router.replace(
        queryString ? `/sach-dien-tu?${queryString}` : "/sach-dien-tu",
        {
          scroll: false,
        },
      );
    },
    [router, searchParams],
  );

  // =========================================================
  // CHỌN THỂ LOẠI
  // =========================================================

  const handleCategoryChange = useCallback(
    (slug) => {
      updateQueryParams({
        category: slug || null,
        page: null,
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    [updateQueryParams],
  );

  // =========================================================
  // CHUYỂN TRANG
  // =========================================================

  const handlePageChange = useCallback(
    (newPage) => {
      const safePage = Math.min(Math.max(1, Number(newPage) || 1), totalPages);

      updateQueryParams({
        page: safePage,
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    [totalPages, updateQueryParams],
  );

  // =========================================================
  // SẮP XẾP
  // =========================================================

  const handleSortChange = useCallback(
    (event) => {
      const value = event.target.value;

      setSortBy(value);

      updateQueryParams({
        sort: value === "newest" ? null : value,
        page: null,
      });
    },
    [updateQueryParams],
  );

  // =========================================================
  // TẢI LẠI DỮ LIỆU
  // =========================================================

  const handleRetry = useCallback(() => {
    window.location.reload();
  }, []);

  // =========================================================
  // GIAO DIỆN
  // =========================================================

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-slate-800">
      <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* =====================================================
            PHẦN GIỚI THIỆU
        ===================================================== */}

        <section className="mb-7">
          <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/70 to-indigo-50/80 px-5 py-7 shadow-sm sm:px-8 sm:py-9">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-200/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-indigo-200/20 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm">
                  <AutoStoriesRoundedIcon sx={{ fontSize: 17 }} />
                  THƯ VIỆN ĐIỆN TỬ TỈNH PHÚ THỌ
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                  Sách điện tử
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                  Khám phá kho sách điện tử phong phú của thư viện. Tra cứu, lựa
                  chọn và đọc những tài liệu hữu ích mọi lúc, mọi nơi.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white/80 px-3 py-2 font-medium text-slate-600">
                    <LibraryBooksRoundedIcon
                      sx={{ fontSize: 19, color: "#2563eb" }}
                    />
                    <span>{totalItems.toLocaleString("vi-VN")} tài liệu</span>
                  </div>

                  {selectedCategory && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 font-semibold text-blue-700">
                      <CategoryRoundedIcon sx={{ fontSize: 17 }} />
                      {selectedCategory.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="hidden shrink-0 lg:flex">
                <div className="flex h-36 w-36 items-center justify-center rounded-[32px] border border-white bg-white/70 shadow-lg shadow-blue-100/60">
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200">
                    <MenuBookRoundedIcon sx={{ fontSize: 54 }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            THANH CÔNG CỤ
        ===================================================== */}

        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Danh sách sách điện tử
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Lựa chọn thể loại và cách sắp xếp phù hợp.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <SortRoundedIcon sx={{ fontSize: 20 }} />
              <span>Sắp xếp:</span>
            </div>

            <FormControl size="small" sx={{ width: { xs: "100%", sm: 220 } }}>
              <Select
                id="ebook-sort"
                value={sortBy}
                onChange={handleSortChange}
                IconComponent={ExpandMoreRoundedIcon}
                sx={SELECT_SX}
                MenuProps={MENU_PROPS}
                inputProps={{
                  "aria-label": "Sắp xếp sách điện tử",
                }}
                renderValue={(value) => {
                  const option = SORT_OPTIONS.find(
                    (item) => item.value === value,
                  );

                  const Icon = option?.icon || CalendarMonthRoundedIcon;

                  return (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.2,
                      }}
                    >
                      <Icon sx={{ fontSize: 19, color: "#2563eb" }} />
                      <span>{option?.label || "Mới cập nhật"}</span>
                    </Box>
                  );
                }}
              >
                {SORT_OPTIONS.map((option) => {
                  const Icon = option.icon;

                  return (
                    <MenuItem key={option.value} value={option.value}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Icon
                          sx={{
                            fontSize: 20,
                            color:
                              sortBy === option.value ? "#2563eb" : "#64748b",
                          }}
                        />
                      </ListItemIcon>

                      <ListItemText
                        primary={option.label}
                        secondary={option.description}
                        primaryTypographyProps={{
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                        secondaryTypographyProps={{
                          fontSize: 11,
                        }}
                      />

                      {sortBy === option.value && (
                        <CheckRoundedIcon
                          sx={{
                            ml: 1,
                            fontSize: 19,
                            color: "#2563eb",
                          }}
                        />
                      )}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </div>
        </section>

        {/* =====================================================
            CHỌN THỂ LOẠI TRÊN ĐIỆN THOẠI
        ===================================================== */}

        <section className="mb-5 lg:hidden">
          <div className="mb-2 flex items-center gap-2">
            <CategoryRoundedIcon sx={{ fontSize: 20, color: "#2563eb" }} />

            <label
              htmlFor="ebook-category-mobile"
              className="text-sm font-bold text-slate-700"
            >
              Lọc theo thể loại
            </label>
          </div>

          <FormControl fullWidth size="small">
            <Select
              id="ebook-category-mobile"
              value={selectedCategory?.slug || ""}
              onChange={(event) => handleCategoryChange(event.target.value)}
              disabled={categoriesLoading}
              displayEmpty
              IconComponent={ExpandMoreRoundedIcon}
              sx={{
                ...SELECT_SX,
                height: 52,
                borderRadius: "14px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
              }}
              MenuProps={{
                ...MENU_PROPS,
                PaperProps: {
                  ...MENU_PROPS.PaperProps,
                  sx: {
                    ...MENU_PROPS.PaperProps.sx,
                    maxHeight: 360,
                  },
                },
              }}
              renderValue={(value) => {
                const category = normalizedCategories.find(
                  (item) => item.slug === value,
                );

                return (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 34,
                        height: 34,
                        borderRadius: "10px",
                        backgroundColor: "#eff6ff",
                        color: "#2563eb",
                      }}
                    >
                      {category ? (
                        <AutoStoriesRoundedIcon fontSize="small" />
                      ) : (
                        <LibraryBooksRoundedIcon fontSize="small" />
                      )}
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Box
                        sx={{
                          fontSize: 10,
                          color: "#94a3b8",
                          lineHeight: 1.3,
                        }}
                      >
                        Thể loại đang xem
                      </Box>

                      <Box
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#334155",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {category?.name || "Tất cả sách điện tử"}
                      </Box>
                    </Box>
                  </Box>
                );
              }}
            >
              <MenuItem value="">
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <LibraryBooksRoundedIcon sx={{ fontSize: 20 }} />
                </ListItemIcon>
                <ListItemText
                  primary="Tất cả sách điện tử"
                  primaryTypographyProps={{
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                />
                {!selectedCategory && (
                  <CheckRoundedIcon sx={{ color: "#2563eb", fontSize: 19 }} />
                )}
              </MenuItem>

              {normalizedCategories.map((category) => (
                <MenuItem key={category.id} value={category.slug}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <AutoStoriesRoundedIcon sx={{ fontSize: 20 }} />
                  </ListItemIcon>

                  <ListItemText
                    primary={category.name}
                    primaryTypographyProps={{
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  />

                  {selectedCategory?.slug === category.slug && (
                    <CheckRoundedIcon sx={{ color: "#2563eb", fontSize: 19 }} />
                  )}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </section>

        {/* =====================================================
            BỐ CỤC CHÍNH
        ===================================================== */}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)] xl:gap-8">
          {/* ===================================================
              DANH MỤC BÊN TRÁI
          =================================================== */}

          <aside className="hidden lg:block">
            <div className="sticky top-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* ĐẦU DANH MỤC */}

              <div className="border-b border-slate-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200">
                    <CategoryRoundedIcon sx={{ fontSize: 24 }} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-800">Danh mục sách</h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Khám phá theo chủ đề
                    </p>
                  </div>
                </div>
              </div>

              {/* NỘI DUNG DANH MỤC */}

              <div className="max-h-[calc(100vh-240px)] overflow-y-auto p-3 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]">
                {/* TẤT CẢ */}

                <button
                  type="button"
                  onClick={() => handleCategoryChange("")}
                  aria-current={!currentCategorySlug ? "page" : undefined}
                  className={`group mb-2 flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                    !currentCategorySlug
                      ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        !currentCategorySlug
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600"
                      }`}
                    >
                      <LibraryBooksRoundedIcon sx={{ fontSize: 20 }} />
                    </span>

                    <span className="text-sm font-semibold">Tất cả sách</span>
                  </span>

                  {!currentCategorySlug && (
                    <CheckRoundedIcon sx={{ fontSize: 19 }} />
                  )}
                </button>

                <div className="mb-3 border-t border-slate-100" />

                <div className="mb-2 flex items-center justify-between px-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Thể loại
                  </span>

                  {!categoriesLoading && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      {normalizedCategories.length}
                    </span>
                  )}
                </div>

                {categoriesLoading ? (
                  <CategorySkeleton />
                ) : normalizedCategories.length === 0 ? (
                  <div className="px-3 py-7 text-center">
                    <CategoryRoundedIcon
                      sx={{ fontSize: 30, color: "#cbd5e1" }}
                    />

                    <p className="mt-2 text-xs text-slate-400">
                      Chưa có thể loại nào.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {normalizedCategories.map((category) => {
                      const isActive = currentCategorySlug === category.slug;

                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => handleCategoryChange(category.slug)}
                          aria-current={isActive ? "page" : undefined}
                          className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                            isActive
                              ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                              : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                                isActive
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600"
                              }`}
                            >
                              <AutoStoriesRoundedIcon sx={{ fontSize: 19 }} />
                            </span>

                            <span className="truncate text-[13px] font-medium">
                              {category.name}
                            </span>
                          </span>

                          {isActive ? (
                            <CheckRoundedIcon sx={{ fontSize: 18 }} />
                          ) : (
                            <ChevronRightRoundedIcon
                              sx={{
                                fontSize: 18,
                                color: "#cbd5e1",
                                transition: "transform 0.2s",
                                ".group:hover &": {
                                  color: "#2563eb",
                                  transform: "translateX(2px)",
                                },
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* CHÂN DANH MỤC */}

              <div className="border-t border-slate-100 bg-slate-50/80 px-5 py-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <MenuBookRoundedIcon sx={{ fontSize: 16 }} />

                  <span>Chọn thể loại để lọc tài liệu</span>
                </div>
              </div>
            </div>
          </aside>

          {/* ===================================================
              DANH SÁCH SÁCH
          =================================================== */}

          <section className="min-w-0">
            {/* THÔNG TIN KẾT QUẢ */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {selectedCategory
                    ? selectedCategory.name
                    : "Tất cả sách điện tử"}
                </h2>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Tìm thấy{" "}
                  <span className="font-bold text-blue-700">
                    {totalItems.toLocaleString("vi-VN")}
                  </span>{" "}
                  tài liệu
                </p>
              </div>

              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange("")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <FilterAltOffRoundedIcon sx={{ fontSize: 16 }} />
                  Bỏ lọc
                </button>
              )}
            </div>

            {/* ĐANG TẢI */}

            {loading ? (
              <LoadingBooks />
            ) : error ? (
              <ErrorBooks onRetry={handleRetry} />
            ) : books.length === 0 ? (
              <EmptyBooks
                selectedCategory={selectedCategory}
                onReset={() => handleCategoryChange("")}
              />
            ) : (
              <>
                {/* LƯỚI SÁCH */}

                <div
                  className="
                    grid
                    grid-cols-2
                    gap-x-3
                    gap-y-7

                    sm:grid-cols-3
                    sm:gap-x-5
                    sm:gap-y-8

                    md:grid-cols-4
                    md:gap-x-5

                    lg:grid-cols-3
                    lg:gap-x-5

                    xl:grid-cols-4
                    xl:gap-x-6
                    xl:gap-y-9

                    2xl:grid-cols-5
                    2xl:gap-x-7
                    2xl:gap-y-10
                  "
                >
                  {books.map((book) => (
                    <Link
                      key={book.id}
                      href={`/books/${book.type}/${book.slug}`}
                      className="group block min-w-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    >
                      <BookCard book={book} />
                    </Link>
                  ))}
                </div>

                {/* PHÂN TRANG */}

                {totalPages > 1 && (
                  <div className="mt-10 flex flex-col items-center gap-3 border-t border-slate-200 pt-7 sm:mt-12 sm:pt-8">
                    <p className="text-xs text-slate-400">
                      Trang {currentPage} / {totalPages}
                    </p>

                    <Pagination
                      page={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
