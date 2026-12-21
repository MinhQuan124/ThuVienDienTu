
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

/**
 * =========================================================
 * useReadingProgress
 * =========================================================
 *
 * Chỉ quản lý tiến độ đọc Word/PDF:
 * - GET tiến độ đọc.
 * - POST tiến độ đọc.
 * - Tuần tự hóa request lưu tiến độ.
 * - Ưu tiên tiến độ mới nhất.
 * - Cho phép cập nhật lùi trang.
 * - Không để request sách cũ cập nhật state sách mới.
 * - Không để GET cũ ghi đè tiến độ vừa lưu.
 * - Hỗ trợ flush tiến độ trước khi kết thúc phiên đọc.
 *
 * Không quản lý:
 * - Bắt đầu phiên đọc.
 * - Kết thúc phiên đọc.
 * - Giải phóng BookReadingSlot.
 * =========================================================
 */

export const useReadingProgress = (bookId) => {
  const [lastPage, setLastPage] = useState(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  // Tiến độ cuối cùng server xác nhận.
  const lastSavedRef = useRef({
    page: null,
    offset: 0,
  });

  // Queue chỉ giữ tiến độ mới nhất đang chờ.
  const pendingRef = useRef(null);

  // Worker lưu tiến độ.
  const inFlightRef = useRef(false);
  const workerPromiseRef = useRef(null);

  // Nhận diện sách và phiên render hiện tại.
  const bookIdRef = useRef(bookId);
  const generationRef = useRef(0);

  // Theo dõi các request GET.
  const fetchRequestRef = useRef(0);

  // Phát hiện có thao tác lưu mới sau khi GET bắt đầu.
  const mutationVersionRef = useRef(0);

  // Luôn cập nhật bookId mới nhất.
  bookIdRef.current = bookId;

  /**
   * Chuẩn hóa số trang.
   */
  const normalizePage = useCallback((value) => {
    const page = Number(value);

    if (!Number.isFinite(page) || page < 1) {
      return null;
    }

    return Math.floor(page);
  }, []);

  /**
   * Chuẩn hóa vị trí cuộn.
   */
  const normalizeOffset = useCallback((value) => {
    const offset = Number(value);

    if (!Number.isFinite(offset) || offset < 0) {
      return 0;
    }

    return offset;
  }, []);

  /**
   * =========================================================
   * RESET KHI CHUYỂN SÁCH
   * =========================================================
   */
  useEffect(() => {
    generationRef.current += 1;

    // Vô hiệu hóa các request GET cũ.
    fetchRequestRef.current += 1;

    // Vô hiệu hóa kết quả GET đang chờ.
    mutationVersionRef.current += 1;

    setLastPage(null);
    setScrollOffset(0);

    lastSavedRef.current = {
      page: null,
      offset: 0,
    };

    // Xóa tiến độ đang chờ của sách cũ.
    // Request đang chạy vẫn được phép hoàn thành.
    pendingRef.current = null;
  }, [bookId]);

  /**
   * =========================================================
   * FETCH PROGRESS
   * =========================================================
   */
  const fetchProgress = useCallback(async () => {
    if (!bookId) {
      return null;
    }

    const requestBookId = bookId;
    const requestGeneration = generationRef.current;
    const requestId = ++fetchRequestRef.current;
    const requestMutationVersion = mutationVersionRef.current;

    try {
      const response = await axiosClient.get(
        `/api/books/${requestBookId}/status`
      );

      // Bỏ qua kết quả nếu đã chuyển sách.
      if (
        bookIdRef.current !== requestBookId ||
        generationRef.current !== requestGeneration
      ) {
        return null;
      }

      // Bỏ qua GET cũ nếu đã có GET mới hơn.
      if (fetchRequestRef.current !== requestId) {
        return null;
      }

      // Bỏ qua GET nếu trong lúc chờ đã có thao tác lưu.
      if (
        mutationVersionRef.current !== requestMutationVersion
      ) {
        return null;
      }

      const data = response?.data ?? {};

      const serverPage = normalizePage(data.lastPage);
      const serverOffset = normalizeOffset(data.scrollOffset);

      setLastPage(serverPage);
      setScrollOffset(serverOffset);

      lastSavedRef.current = {
        page: serverPage,
        offset: serverOffset,
      };

      if (process.env.NODE_ENV === "development") {
        console.debug("[ReadingProgress] FETCH", {
          bookId: requestBookId,
          lastPage: serverPage,
          scrollOffset: serverOffset,
        });
      }

      return {
        ...data,
        lastPage: serverPage,
        scrollOffset: serverOffset,
      };
    } catch (error) {
      if (error?.code !== "ERR_CANCELED") {
        console.error("[ReadingProgress] FETCH FAIL:", error);
      }

      return null;
    }
  }, [bookId, normalizeOffset, normalizePage]);

  /**
   * =========================================================
   * PROCESS QUEUE
   * =========================================================
   *
   * Một worker duy nhất xử lý lần lượt các request.
   *
   * Queue chỉ giữ tiến độ mới nhất đang chờ.
   * Nếu có nhiều thao tác lưu liên tiếp, worker sẽ ưu tiên
   * tiến độ mới nhất thay vì gửi toàn bộ request cũ.
   * =========================================================
   */
  const processQueue = useCallback(() => {
    if (inFlightRef.current) {
      return workerPromiseRef.current ?? Promise.resolve(false);
    }

    if (!pendingRef.current) {
      return Promise.resolve(true);
    }

    inFlightRef.current = true;

    const worker = (async () => {
      let lastAttemptSucceeded = true;

      try {
        while (pendingRef.current) {
          const item = pendingRef.current;

          // Lấy item khỏi queue trước khi gửi request.
          pendingRef.current = null;

          if (!item?.bookId || !item.page) {
            continue;
          }

          if (process.env.NODE_ENV === "development") {
            console.debug("[ReadingProgress] SAVE", {
              bookId: item.bookId,
              page: item.page,
              offset: item.offset,
            });
          }

          try {
            const response = await axiosClient.post(
              `/api/books/${item.bookId}/progress`,
              {
                lastPage: item.page,
                scrollOffset: item.offset,
              }
            );

            lastAttemptSucceeded = true;

            // Chỉ cập nhật state nếu vẫn là sách hiện tại.
            const isCurrentBook =
              bookIdRef.current === item.bookId &&
              generationRef.current === item.generation;

            if (!isCurrentBook) {
              continue;
            }

            const responseData = response?.data ?? {};

            const confirmedPage =
              normalizePage(responseData.lastPage) ?? item.page;

            const confirmedOffset = normalizeOffset(
              responseData.scrollOffset ?? item.offset
            );

            lastSavedRef.current = {
              page: confirmedPage,
              offset: confirmedOffset,
            };

            // Không ghi đè state nếu đang có tiến độ mới hơn.
            if (!pendingRef.current) {
              setLastPage(confirmedPage);
              setScrollOffset(confirmedOffset);
            }

            if (process.env.NODE_ENV === "development") {
              console.debug("[ReadingProgress] SAVE SUCCESS", {
                bookId: item.bookId,
                requestedPage: item.page,
                confirmedPage,
              });
            }
          } catch (error) {
            lastAttemptSucceeded = false;

            console.error("[ReadingProgress] SAVE FAIL:", {
              bookId: item.bookId,
              page: item.page,
              error,
            });

            /**
             * Giữ lại item lỗi nếu:
             * - Đây vẫn là sách hiện tại.
             * - Chưa có tiến độ mới hơn đang chờ.
             *
             * Không tự retry vô hạn.
             */
            const isCurrentBook =
              bookIdRef.current === item.bookId &&
              generationRef.current === item.generation;

            if (!pendingRef.current && isCurrentBook) {
              pendingRef.current = item;
              break;
            }

            /**
             * Nếu đã có item mới hơn:
             * Tiếp tục xử lý item mới nhất.
             *
             * Nếu item lỗi thuộc sách cũ:
             * Không giữ lại để retry.
             */
          }
        }
      } finally {
        inFlightRef.current = false;
        workerPromiseRef.current = null;
      }

      return lastAttemptSucceeded && !pendingRef.current;
    })();

    workerPromiseRef.current = worker;

    return worker;
  }, [normalizeOffset, normalizePage]);

  /**
   * =========================================================
   * SAVE PROGRESS
   * =========================================================
   */
  const saveProgress = useCallback(
    async (page, offset = 0) => {
      if (!bookId) {
        return false;
      }

      const normalizedPage = normalizePage(page);

      if (normalizedPage === null) {
        return false;
      }

      const normalizedOffset = normalizeOffset(offset);

      const currentGeneration = generationRef.current;

      // Đánh dấu có thao tác lưu mới.
      // Các GET đang chờ sẽ không được phép ghi đè state.
      mutationVersionRef.current += 1;

      /**
       * Bỏ qua nếu giá trị đã được lưu và không có request chờ.
       */
      if (
        lastSavedRef.current.page === normalizedPage &&
        lastSavedRef.current.offset === normalizedOffset &&
        !pendingRef.current &&
        !inFlightRef.current
      ) {
        return true;
      }

      /**
       * Chỉ giữ tiến độ mới nhất.
       */
      pendingRef.current = {
        bookId,
        generation: currentGeneration,
        page: normalizedPage,
        offset: normalizedOffset,
      };

      return await processQueue();
    },
    [
      bookId,
      normalizeOffset,
      normalizePage,
      processQueue,
    ]
  );

  /**
   * =========================================================
   * FLUSH PROGRESS
   * =========================================================
   *
   * Chờ request đang chạy và lưu hết tiến độ còn chờ.
   *
   * Nếu lần lưu trước thất bại, thử lại một lần.
   *
   * Không gọi API /finish tại đây.
   * Việc kết thúc phiên đọc do useBookReading quản lý.
   * =========================================================
   */
  const flushProgress = useCallback(async () => {
    try {
      // Chờ worker hiện tại hoàn thành.
      const worker = workerPromiseRef.current;

      if (worker) {
        await worker;
      }

      // Nếu vẫn còn item lỗi hoặc item mới đang chờ,
      // thực hiện thêm một lần lưu.
      if (pendingRef.current) {
        const flushed = await processQueue();

        if (!flushed) {
          return false;
        }
      }

      return !pendingRef.current;
    } catch (error) {
      console.error("[ReadingProgress] FLUSH FAIL:", error);
      return false;
    }
  }, [processQueue]);

  return {
    lastPage,
    scrollOffset,
    fetchProgress,
    saveProgress,
    flushProgress,
  };
};

export default useReadingProgress;
