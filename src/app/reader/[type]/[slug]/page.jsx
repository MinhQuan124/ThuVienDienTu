
"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import BookReader from "@/components/book/BookReader";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useReadingProgress } from "@/hooks/useReadingProgress";

const ANONYMOUS_PREVIEW_PAGE_LIMIT = 5;
const READER_PAGE_SIZE = 15;

function hasAccessToken() {
  if (typeof window === "undefined") return false;
  return Boolean(localStorage.getItem("token"));
}

function isUnauthorized(error) {
  return error?.response?.status === 401 || error?.response?.status === 403;
}

function isCanceled(error) {
  return (
    error?.code === "ERR_CANCELED" ||
    error?.name === "CanceledError"
  );
}

export default function ReaderPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const type = params?.type;
  const slug = params?.slug;
  const shouldStartReading = searchParams.get("start") === "1";

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  // Khách xem thử không sử dụng API tiến độ.
  const progress = useReadingProgress(
    isPreview ? undefined : book?.id
  );

  const fetchProgress = progress.fetchProgress;

  const guestProgress = useMemo(
    () => ({
      lastPage: null,
      scrollOffset: 0,
      fetchProgress: async () => null,
      saveProgress: async () => false,
      flushProgress: async () => true,
    }),
    []
  );

  useEffect(() => {
    if (!type || !slug) return;

    const controller = new AbortController();
    let cancelled = false;

    // Cache các nhóm trang đã tải.
    // Tránh gọi API lặp lại khi người đọc quay lại trang cũ.
    const pageBatchCache = new Map();

    // Tránh nhiều thao tác đồng thời gọi cùng một nhóm trang.
    const pendingRequests = new Map();

    async function loadPageBatch(page) {
      const pageNumber = Math.max(1, Number(page) || 1);

      if (pageBatchCache.has(pageNumber)) {
        return pageBatchCache.get(pageNumber);
      }

      if (pendingRequests.has(pageNumber)) {
        return pendingRequests.get(pageNumber);
      }

      const request = axiosClient
        .get(
          `/api/books/${type}/${slug}/pages/paged`,
          {
            params: {
              page: pageNumber,
              pageSize: READER_PAGE_SIZE,
            },
            signal: controller.signal,
          }
        )
        .then((response) => {
          if (cancelled) {
            return [];
          }

          const items = Array.isArray(response.data?.items)
            ? response.data.items
            : [];

          pageBatchCache.set(pageNumber, items);

          return items;
        })
        .finally(() => {
          pendingRequests.delete(pageNumber);
        });

      pendingRequests.set(pageNumber, request);

      return request;
    }

    async function fetchBookAndPages() {
      setLoading(true);
      setError(false);
      setProgressLoaded(false);
      setBook(null);
      setIsPreview(false);

      try {
        // BƯỚC 1: Lấy thông tin tài liệu.
        const bookRes = await axiosClient.get(
          `/api/books/${type}/${slug}`,
          { signal: controller.signal }
        );

        if (cancelled) return;

        const bookData = bookRes.data;

        if (!bookData?.id) {
          throw new Error("Không tìm thấy thông tin sách hoặc ID sách.");
        }

        // BƯỚC 2: Chỉ người có access token mới được tạo phiên đọc.
        // Khách không gọi /read và không chiếm slot đọc.
        const hasToken = hasAccessToken();
        let authenticatedRead = hasToken;

        if (shouldStartReading && hasToken) {
          try {
            const readRes = await axiosClient.post(
              `/api/books/${bookData.id}/read`,
              { format: "text" },
              { signal: controller.signal }
            );

            if (cancelled) return;

            const actualFormat = String(
              readRes.data?.readingFormat || "text"
            )
              .trim()
              .toLowerCase();

            if (actualFormat !== "text") {
              throw new Error(
                "Bạn đang có phiên đọc PDF. Vui lòng tiếp tục bằng trình đọc PDF."
              );
            }
          } catch (readError) {
            if (isCanceled(readError)) {
              throw readError;
            }

            if (isUnauthorized(readError)) {
              authenticatedRead = false;
            } else {
              throw readError;
            }
          }
        }

        // BƯỚC 3: Chỉ tải nhóm 15 trang đầu tiên.
        // Backend vẫn tự kiểm tra phiên đọc và giới hạn trang.
        const firstBatchResponse = await axiosClient.get(
          `/api/books/${type}/${slug}/pages/paged`,
          {
            params: {
              page: 1,
              pageSize: READER_PAGE_SIZE,
            },
            signal: controller.signal,
          }
        );

        if (cancelled) return;

        const firstBatch = Array.isArray(firstBatchResponse.data?.items)
          ? firstBatchResponse.data.items
          : [];

        // Lưu nhóm đầu tiên vào cache.
        pageBatchCache.set(1, firstBatch);

        // BƯỚC 4: Xác định chế độ xem thử theo kết quả backend.
        const previewHeader = String(
          firstBatchResponse.headers?.["x-reading-preview"] ?? ""
        ).toLowerCase();

        const previewByServer =
          previewHeader === "true" ||
          firstBatchResponse.data?.isPreview === true;

        const previewMode = previewByServer || !authenticatedRead;

        // Phòng thủ bổ sung ở frontend.
        const visiblePages = previewMode
          ? firstBatch.filter(
              (item) =>
                Number(item.pageNumber) >= 1 &&
                Number(item.pageNumber) <= ANONYMOUS_PREVIEW_PAGE_LIMIT
            )
          : firstBatch;

        // totalItems là tổng số trang nội dung được phép đọc.
        // totalPages trong API là số nhóm phân trang, KHÔNG phải số trang sách.
        const totalContentPages = Math.max(
          0,
          Number(firstBatchResponse.data?.totalItems) || 0
        );

        const totalPageBatches = Math.max(
          0,
          Number(firstBatchResponse.data?.totalPages) || 0
        );

        if (cancelled) return;

        setIsPreview(previewMode);

        setBook({
          ...bookData,

          // Chỉ chứa nhóm trang đầu tiên.
          pages: visiblePages,

          // Metadata phục vụ lazy loading.
          originalTotalPages: previewMode
            ? Math.min(totalContentPages, ANONYMOUS_PREVIEW_PAGE_LIMIT)
            : totalContentPages,

          totalPageBatches,
          pageSize: READER_PAGE_SIZE,

          isPreview: previewMode,

          previewPageLimit: previewMode
            ? ANONYMOUS_PREVIEW_PAGE_LIMIT
            : null,
        });

        // Lưu hàm tải nhóm trang cho BookReader sử dụng.
        // BookReader sẽ gọi hàm này khi cần trang chưa được tải.
        window.__readerLoadPageBatch = loadPageBatch;
      } catch (err) {
        if (cancelled || isCanceled(err)) {
          return;
        }

        console.error("Lỗi khi tải sách:", err);

        setError(true);

        const message =
          err?.response?.data?.message ||
          err?.response?.data?.title ||
          err?.message;

        toast.error(message || "Không thể tải sách. Vui lòng thử lại!");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchBookAndPages();

    return () => {
      cancelled = true;
      controller.abort();

      // Không giữ lại hàm tải trang của sách cũ.
      delete window.__readerLoadPageBatch;
    };
  }, [type, slug, shouldStartReading]);

  // Chỉ khôi phục tiến độ cho người đã đăng nhập.
  useEffect(() => {
    if (!book?.id || isPreview) {
      setProgressLoaded(true);
      return;
    }

    let cancelled = false;

    setProgressLoaded(false);

    async function loadProgress() {
      try {
        await fetchProgress();
      } catch (err) {
        if (cancelled) return;

        console.error("Không thể tải tiến độ đọc:", err);

        toast.error(
          "Không thể khôi phục tiến độ đọc. Bạn vẫn có thể đọc sách."
        );
      } finally {
        if (!cancelled) {
          setProgressLoaded(true);
        }
      }
    }

    loadProgress();

    return () => {
      cancelled = true;
    };
  }, [book?.id, isPreview, fetchProgress]);

  if (loading || (book && !progressLoaded)) {
    const loadingText = loading
      ? "Đang chuẩn bị nội dung sách..."
      : "Đang khôi phục tiến độ đọc...";

    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white">
        <div className="mb-6 h-14 w-14 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />

        <p className="animate-pulse text-lg font-medium">
          {loadingText}
        </p>

        <p className="mt-2 text-sm text-gray-400">
          Vui lòng chờ trong giây lát
        </p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-950 px-4 text-center text-white">
        <h2 className="text-xl font-semibold">
          Không thể mở sách
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Sách không tồn tại, phiên đọc không hợp lệ hoặc đã xảy ra lỗi khi tải nội dung.
        </p>

        <button
          type="button"
          onClick={() => router.back()}
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 font-medium transition hover:bg-blue-500"
        >
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <>
      {isPreview && (
        <div className="fixed left-1/2 top-3 z-[60] -translate-x-1/2 -translate-x-1/2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-800 shadow-md sm:text-sm">
          Bạn đang xem thử{" "}
          {Math.min(
            book.pages?.length ?? 0,
            ANONYMOUS_PREVIEW_PAGE_LIMIT
          )}{" "}
          trang đầu. Đăng nhập để đọc đầy đủ.

          <button
            type="button"
            onClick={() => router.push("/dang-nhap")}
            className="ml-2 underline underline-offset-2"
          >
            Đăng nhập
          </button>
        </div>
      )}

      <BookReader
        book={book}
        progress={isPreview ? guestProgress : progress}
        loadPageBatch={window.__readerLoadPageBatch}
        totalContentPages={book.originalTotalPages}
        pageSize={READER_PAGE_SIZE}
      />
    </>
  );
}
