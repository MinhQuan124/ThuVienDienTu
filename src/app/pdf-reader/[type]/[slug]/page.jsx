
"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import PdfReader from "@/components/book/PdfReader";

const ANONYMOUS_PREVIEW_PAGE_LIMIT = 5;

/**
 * Kiểm tra token đăng nhập.
 */
function hasAccessToken() {
  if (typeof window === "undefined") return false;

  return Boolean(localStorage.getItem("token"));
}

/**
 * Kiểm tra lỗi xác thực.
 */
function isUnauthorized(error) {
  return (
    error?.response?.status === 401 ||
    error?.response?.status === 403
  );
}

/**
 * Chuẩn hóa giá trị Boolean từ API.
 * Hỗ trợ true, false, 1, 0, "true", "false".
 */
function toBoolean(value) {
  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    String(value).toLowerCase() === "true"
  );
}

export default function PdfReaderPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const type = params?.type;
  const slug = params?.slug;

  // Có yêu cầu tạo phiên đọc mới hay không.
  const shouldStartReading = searchParams.get("start") === "1";

  // Trang cần khôi phục.
  const requestedInitialPage = Math.max(
    1,
    Number(searchParams.get("last")) || 1,
  );

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  /**
   * ==========================================
   * LẤY THÔNG TIN TÀI LIỆU VÀ KHỞI TẠO PHIÊN ĐỌC
   * ==========================================
   */
  useEffect(() => {
    if (!type || !slug) return;

    const controller = new AbortController();
    let cancelled = false;

    async function fetchBook() {
      setLoading(true);
      setError(false);
      setBook(null);
      setIsPreview(false);

      try {
        // 1. Lấy thông tin tài liệu.
        const response = await axiosClient.get(
          `/api/books/${type}/${slug}`,
          {
            signal: controller.signal,
          },
        );

        if (cancelled) return;

        const data = response.data;

        if (!data?.id) {
          throw new Error("Không tìm thấy thông tin tài liệu.");
        }

        if (!toBoolean(data.hasPdfContent)) {
          throw new Error("Tài liệu này không có file PDF.");
        }

        // 2. Kiểm tra đăng nhập.
        let authenticatedRead = hasAccessToken();

        // 3. Chỉ tạo phiên đọc đối với tài khoản đã đăng nhập.
        // Khách không gọi API /read và không chiếm slot đọc.
        if (shouldStartReading && authenticatedRead) {
          try {
            const readResponse = await axiosClient.post(
              `/api/books/${data.id}/read`,
              {
                format: "pdf",
              },
              {
                signal: controller.signal,
              },
            );

            if (cancelled) return;

            const actualFormat = String(
              readResponse.data?.readingFormat || "pdf",
            )
              .trim()
              .toLowerCase();

            if (actualFormat !== "pdf") {
              throw new Error(
                "Bạn đang có phiên đọc Text. Vui lòng tiếp tục bằng trình đọc Text.",
              );
            }
          } catch (readError) {
            if (
              readError?.code === "ERR_CANCELED" ||
              readError?.name === "CanceledError"
            ) {
              throw readError;
            }

            // Token hết hạn hoặc không còn hợp lệ:
            // chuyển sang chế độ xem thử.
            if (isUnauthorized(readError)) {
              authenticatedRead = false;
            } else {
              // Những lỗi nghiệp vụ khác, ví dụ hết lượt đọc,
              // vẫn phải hiển thị lỗi thay vì chuyển sang xem thử.
              throw readError;
            }
          }
        }

        if (cancelled) return;

        // 4. Xác định chế độ xem thử.
        const previewMode = !authenticatedRead;

        setIsPreview(previewMode);

        // 5. Lưu thông tin tài liệu.
        setBook({
          ...data,
          isPreview: previewMode,
          previewPageLimit: previewMode
            ? ANONYMOUS_PREVIEW_PAGE_LIMIT
            : null,
        });
      } catch (err) {
        if (
          cancelled ||
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError"
        ) {
          return;
        }

        console.error("PDF READER ERROR:", err);

        setError(true);

        const message =
          err?.response?.data?.message ||
          err?.response?.data?.title ||
          err?.message;

        toast.error(
          message || "Không thể mở tài liệu PDF.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [type, slug, shouldStartReading]);

  /**
   * ==========================================
   * LOADING
   * ==========================================
   */
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="mb-5 h-12 w-12 animate-spin rounded-full border-4 border-slate-600 border-t-blue-500" />

        <p className="text-base font-medium">
          Đang chuẩn bị tài liệu PDF...
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Vui lòng chờ trong giây lát
        </p>
      </div>
    );
  }

  /**
   * ==========================================
   * ERROR
   * ==========================================
   */
  if (error || !book) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-950 p-6 text-white">
        <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center text-slate-900 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-600">
            !
          </div>

          <h1 className="text-xl font-bold">
            Không thể mở PDF
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Tài liệu không tồn tại, không có file PDF hoặc phiên đọc không hợp lệ.
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  /**
   * ==========================================
   * CẤU HÌNH GIỚI HẠN SỐ TRANG
   * ==========================================
   */
  const isPageLimitEnabled = toBoolean(
    book.isPageLimitEnabled,
  );

  const parsedMaxReadablePages = Number(
    book.maxReadablePages,
  );

  const hasValidPageLimit =
    isPageLimitEnabled &&
    Number.isInteger(parsedMaxReadablePages) &&
    parsedMaxReadablePages > 0;

  const configuredPageLimit = hasValidPageLimit
    ? parsedMaxReadablePages
    : Number.POSITIVE_INFINITY;

  /**
   * ==========================================
   * GIỚI HẠN XEM THỬ
   * ==========================================
   */
  const effectivePreviewLimit = isPreview
    ? Math.max(
        1,
        Math.min(
          ANONYMOUS_PREVIEW_PAGE_LIMIT,
          configuredPageLimit,
        ),
      )
    : Number.POSITIVE_INFINITY;

  /**
   * ==========================================
   * TRANG BẮT ĐẦU
   * ==========================================
   */
  const initialPage = isPreview
    ? 1
    : Math.min(
        requestedInitialPage,
        configuredPageLimit,
      );

  /**
   * ==========================================
   * CẤU HÌNH GIỚI HẠN NGƯỜI ĐỌC ĐỒNG THỜI
   * ==========================================
   */
  const isConcurrentReadLimitEnabled = toBoolean(
    book.isConcurrentReadLimitEnabled,
  );

  /**
   * ==========================================
   * ĐIỀU KIỆN CHO PHÉP TẢI PDF
   *
   * - Có file PDF.
   * - Đã đăng nhập, không phải khách xem thử.
   * - Không bật giới hạn người đọc đồng thời.
   * - Không bật giới hạn số trang.
   *
   * Backend vẫn kiểm tra lại tất cả điều kiện.
   * ==========================================
   */
  const canDownloadPdf =
    !isPreview &&
    toBoolean(book.hasPdfContent) &&
    !isConcurrentReadLimitEnabled &&
    !isPageLimitEnabled;

  /**
   * ==========================================
   * RENDER PDF READER
   * ==========================================
   */
  return (
    <PdfReader
      book={book}
      initialPage={initialPage}
      isPreview={isPreview}
      previewPageLimit={effectivePreviewLimit}
      canDownloadPdf={canDownloadPdf}
    />
  );
}
