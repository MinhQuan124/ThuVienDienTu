"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import * as pdfjsLib from "pdfjs-dist";

// PDF.js worker chạy local từ node_modules.
// Không dùng CDN.
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
}

import axiosClient from "@/api/axiosClient";

/**
 * PDF Reader
 *
 * Props:
 * - book: object sách, bắt buộc có book.id
 * - initialPage: trang bắt đầu, mặc định 1
 */
export default function PdfReader({
  book,
  initialPage = 1,
  isPreview = false,
  canDownloadPdf = false,
}) {
  const router = useRouter();

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);

  const pdfRef = useRef(null);
  const objectUrlRef = useRef(null);
  const renderTaskRef = useRef(null);
  const loadingTaskRef = useRef(null);
  const loadAbortControllerRef = useRef(null);
  const loadRequestIdRef = useRef(0);
  const progressSavePromiseRef = useRef(null);

  const saveProgressTimeoutRef = useRef(null);
  const lastSavedPageRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(
    Math.max(1, Number(initialPage) || 1),
  );

  const [pageInput, setPageInput] = useState(
    String(Math.max(1, Number(initialPage) || 1)),
  );

  // numPages: số trang thực sự được tải/được phép điều hướng trong PDF trả về.
  // totalPages: tổng số trang của PDF gốc (backend gửi qua header X-PDF-Total-Pages).
  const [numPages, setNumPages] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Giới hạn phía FE là lớp bảo vệ giao diện bổ sung.
  // Backend vẫn phải trả PDF đã được cắt trang để không thể vượt giới hạn bằng cách gọi API trực tiếp.
  const configuredPageLimit = Number(book?.maxReadablePages);
  const configuredLimit =
    book?.isPageLimitEnabled === true &&
    Number.isFinite(configuredPageLimit) &&
    configuredPageLimit > 0
      ? configuredPageLimit
      : Number.POSITIVE_INFINITY;

  // Khách chỉ được xem tối đa 5 trang; nếu sách có giới hạn thấp hơn thì áp dụng giới hạn thấp hơn.
  const pageLimit = isPreview
    ? Math.min(5, configuredLimit)
    : configuredLimit;

  const [scale, setScale] = useState(1);

  const [fitWidth, setFitWidth] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return window.innerWidth < 768;
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [siteHeaderHeight, setSiteHeaderHeight] = useState(100);

  // Thông báo khi khách đã xem hết số trang PDF được phép đọc thử.
  const [showPreviewGate, setShowPreviewGate] = useState(false);

  /**
   * =========================
   * Cleanup PDF
   * =========================
   */
  const cleanupPdf = useCallback(() => {
    try {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    } catch {
      // Ignore
    }

    try {
      if (loadingTaskRef.current) {
        const task = loadingTaskRef.current;
        loadingTaskRef.current = null;
        task.destroy().catch(() => {});
      }
    } catch {
      // Ignore
    }

    try {
      if (pdfRef.current) {
        pdfRef.current.destroy();
        pdfRef.current = null;
      }
    } catch {
      // Ignore
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  /**
   * =========================
   * Lấy tiến độ đọc
   * =========================
   */
  const fetchReadingProgress = useCallback(async (signal) => {
    if (isPreview) return 1;

    if (!book?.id) {
      throw new Error("Không xác định được tài liệu.");
    }

    try {
      const response = await axiosClient.get(`/api/books/${book.id}/status`, {
        signal,
      });

      const data = response.data || {};
      const actualFormat = String(data.readingFormat || "")
        .trim()
        .toLowerCase();

      // Bắt buộc phải có phiên đang đọc và đúng định dạng PDF.
      if (data.isReading !== true) {
        throw new Error(
          "Bạn chưa có phiên đọc PDF đang hoạt động. Vui lòng quay lại trang tài liệu và chọn Đọc PDF.",
        );
      }

      if (actualFormat !== "pdf") {
        throw new Error(
          "Phiên đọc hiện tại không phải phiên đọc PDF. Vui lòng quay lại trang tài liệu.",
        );
      }

      const lastPage = Number(data.lastPage) || 1;

      return Math.max(1, lastPage);
    } catch (err) {
      console.warn("Không lấy được tiến độ đọc PDF:", err);

      throw err;
    }
  }, [book?.id, isPreview]);

  /**
   * =========================
   * Load PDF
   * =========================
   */
  const loadPdf = useCallback(async () => {
    if (!book?.id) {
      setError("Không xác định được tài liệu.");
      setLoading(false);
      return;
    }

    const requestId = ++loadRequestIdRef.current;

    if (loadAbortControllerRef.current) {
      loadAbortControllerRef.current.abort();
    }

    const controller = new AbortController();
    loadAbortControllerRef.current = controller;

    cleanupPdf();

    setLoading(true);
    setError(null);
    setNumPages(0);
    setTotalPages(0);

    try {
      // Khách không có phiên đọc; bắt đầu từ trang 1 và không gọi API status.
      const savedPage = isPreview
        ? 1
        : await fetchReadingProgress(controller.signal);
      if (requestId !== loadRequestIdRef.current) return;

      const response = await axiosClient.get(`/api/books/${book.id}/pdf`, {
        responseType: "arraybuffer",
        signal: controller.signal,
      });

      if (requestId !== loadRequestIdRef.current) return;

      console.log("PDF STATUS:", response.status);
      console.log("PDF CONTENT-TYPE:", response.headers?.["content-type"]);
      console.log("PDF DATA TYPE:", response.data?.constructor?.name);
      console.log("PDF BYTE LENGTH:", response.data?.byteLength);

      // =========================
      // Kiểm tra file thực sự là PDF
      // =========================
      const bytes = new Uint8Array(response.data);

      const header = new TextDecoder("ascii").decode(bytes.slice(0, 8));

      console.log("PDF HEADER:", header);

      if (!header.startsWith("%PDF-")) {
        const preview = new TextDecoder("utf-8").decode(bytes.slice(0, 1000));

        console.error("========== PDF DEBUG ==========");
        console.error("STATUS:", response.status);
        console.error("CONTENT-TYPE:", response.headers?.["content-type"]);
        console.error("DATA TYPE:", response.data?.constructor?.name);
        console.error("BYTE LENGTH:", response.data?.byteLength);
        console.error("HEADER:", JSON.stringify(header));
        console.error("RESPONSE PREVIEW:", preview);
        console.error("================================");

        throw new Error("Server không trả về file PDF hợp lệ.");
      }

      // =========================
      // Load PDF bằng PDF.js
      // =========================
      const loadingTask = pdfjsLib.getDocument({
        data: response.data,
        wasmUrl: "/pdfjs/wasm/",
      });
      loadingTaskRef.current = loadingTask;

      const pdf = await loadingTask.promise;

      if (requestId !== loadRequestIdRef.current) {
        await pdf.destroy();
        return;
      }

      loadingTaskRef.current = null;

      console.log("PDF LOAD SUCCESS:", pdf.numPages);

      pdfRef.current = pdf;

      // Backend nên gửi tổng số trang PDF gốc qua header X-PDF-Total-Pages.
      // Nếu header chưa được cấu hình, dùng book.totalPages hoặc số trang PDF nhận được.
      const totalPagesHeader = Number(
        response.headers?.["x-pdf-total-pages"] ??
          response.headers?.["X-PDF-Total-Pages"],
      );
      const bookTotalPages = Number(book?.totalPages);
      const originalPageCount =
        Number.isFinite(totalPagesHeader) && totalPagesHeader > 0
          ? Math.floor(totalPagesHeader)
          : Number.isFinite(bookTotalPages) && bookTotalPages > 0
            ? Math.floor(bookTotalPages)
            : pdf.numPages;
      setTotalPages(Math.max(pdf.numPages, originalPageCount));

      // PDF trả về từ Backend nên đã được cắt nếu bật giới hạn.
      // Đồng thời chặn UI theo metadata để tránh cho phép điều hướng vượt N trang.
      const readablePageCount = Math.max(
        1,
        Math.min(
          pdf.numPages,
          Number.isFinite(pageLimit) ? pageLimit : pdf.numPages,
        ),
      );

      setNumPages(readablePageCount);

      // =========================
      // Khôi phục trang cuối đã đọc
      // =========================
      const safePage = Math.min(
        Math.max(1, Number(savedPage) || 1),
        readablePageCount,
      );

      setCurrentPage(safePage);
      setPageInput(String(safePage));

      // Đánh dấu trang hiện tại đã đồng bộ
      lastSavedPageRef.current = safePage;
    } catch (err) {
      if (
        requestId !== loadRequestIdRef.current ||
        err?.code === "ERR_CANCELED" ||
        err?.name === "CanceledError" ||
        err?.name === "AbortError"
      ) {
        return;
      }

      console.error("PDF LOAD ERROR:", err);

      let message = "Không thể tải tài liệu PDF.";

      if (err?.response?.status === 401) {
        message = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
      } else if (err?.response?.status === 403) {
        message = "Bạn không có quyền đọc tài liệu PDF này.";
      } else if (err?.response?.status === 404) {
        message = "Không tìm thấy file PDF của tài liệu.";
      } else if (err?.message) {
        message = err.message;
      }

      setError(message);
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [book?.id, book?.totalPages, cleanupPdf, fetchReadingProgress, pageLimit, isPreview]);

  /**
   * =========================
   * Lưu tiến độ đọc PDF
   * =========================
   */
  const saveReadingProgress = useCallback(
    async (page) => {
      if (!book?.id || isPreview) return false;

      const requestedPage = Math.max(1, Number(page) || 1);
      const safePage = Math.min(
        requestedPage,
        numPages > 0
          ? numPages
          : Number.isFinite(pageLimit)
            ? pageLimit
            : requestedPage,
      );

      // Đợi lần lưu trước hoàn tất để tránh request cũ ghi đè trang mới.
      if (progressSavePromiseRef.current) {
        await progressSavePromiseRef.current;
      }

      if (lastSavedPageRef.current === safePage) {
        return;
      }

      const savePromise = axiosClient.post(`/api/books/${book.id}/progress`, {
        lastPage: safePage,
        scrollOffset: 0,
      });

      progressSavePromiseRef.current = savePromise;

      try {
        await savePromise;
        lastSavedPageRef.current = safePage;
        console.log("Đã lưu tiến độ PDF:", safePage);
      } catch (err) {
        console.warn("Không thể lưu tiến độ PDF:", err);
        throw err;
      } finally {
        if (progressSavePromiseRef.current === savePromise) {
          progressSavePromiseRef.current = null;
        }
      }
    },
    [book?.id, numPages, pageLimit, isPreview],
  );

  const handleFinishReading = useCallback(async () => {
    if (!book?.id) return;

    if (isPreview) {
      router.back();
      return;
    }

    try {
      // Hủy lịch lưu trễ để không gửi progress sau khi đã kết thúc phiên.
      clearTimeout(saveProgressTimeoutRef.current);
      saveProgressTimeoutRef.current = null;

      // Bắt buộc lưu thành công trang hiện tại trước khi kết thúc phiên.
      await saveReadingProgress(currentPage);

      // Kết thúc phiên đọc
      await axiosClient.post(`/api/books/${book.id}/finish`);

      toast.success("Đã dừng đọc tài liệu.");

      // Quay lại trang chi tiết sách
      router.back();
    } catch (err) {
      console.error("Lỗi dừng đọc:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể dừng đọc tài liệu.",
      );
    }
  }, [book?.id, currentPage, saveReadingProgress, router, isPreview]);


    /**
   * =========================
   * Tải tài liệu PDF
   * =========================
   */
  const handleDownloadPdf = useCallback(async () => {
    if (!canDownloadPdf || !book?.id) {
      return;
    }

    try {
      const response = await axiosClient.get(
        `/api/books/${book.id}/pdf/download`,
        {
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const safeTitle = String(book.title || "Tai-lieu")
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "_")
        .trim();

      link.href = objectUrl;
      link.download = `${safeTitle || "Tai-lieu"}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);

      toast.success("Đang tải tài liệu PDF.");
    } catch (err) {
      console.error("Lỗi tải PDF:", err);

      let message =
        err?.response?.data?.message ||
        "Không thể tải tài liệu PDF.";

      // Khi responseType là blob, nội dung lỗi JSON có thể nằm trong Blob.
      if (err?.response?.data instanceof Blob) {
        try {
          const errorText = await err.response.data.text();
          const errorData = JSON.parse(errorText);

          message =
            errorData.message ||
            errorData.title ||
            message;
        } catch {
          // Giữ thông báo mặc định nếu không đọc được nội dung lỗi.
        }
      }

      toast.error(message);
    }
  }, [book?.id, book?.title, canDownloadPdf]);

  /**
   * Load khi book.id thay đổi.
   */
  useEffect(() => {
    loadPdf();

    return () => {
      // Vô hiệu hóa mọi request đang chạy trước khi dọn PDF.
      loadRequestIdRef.current += 1;
      loadAbortControllerRef.current?.abort();
      loadAbortControllerRef.current = null;
      cleanupPdf();
    };
  }, [loadPdf, cleanupPdf]);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const header = document.querySelector("[data-site-header]");

      if (!header) {
        // Không tìm thấy Header thì giữ giá trị an toàn,
        // tuyệt đối không cho Reader nhảy lên top: 0.
        return;
      }

      const height = header.getBoundingClientRect().height;

      if (height > 0) {
        setSiteHeaderHeight(height);
      }
    };

    updateHeaderHeight();

    const observer = new ResizeObserver(() => {
      updateHeaderHeight();
    });

    const header = document.querySelector("[data-site-header]");

    if (header) {
      observer.observe(header);
    }

    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      observer.disconnect();

      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const handleMediaChange = (event) => {
      setFitWidth(event.matches);
    };

    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);
  /**
   * =========================
   * Calculate fit-width scale
   * =========================
   */
  const calculateFitWidthScale = useCallback(async (page) => {
    if (!containerRef.current || !page) {
      return 1;
    }

    const container = containerRef.current;

    const viewportAtOne = page.getViewport({
      scale: 1,
    });

    if (!viewportAtOne.width) {
      return 1;
    }

    const isMobile = window.innerWidth < 768;

    const horizontalPadding = isMobile ? 0 : 32;

    const availableWidth = Math.max(
      container.clientWidth - horizontalPadding,
      280,
    );

    const calculatedScale = availableWidth / viewportAtOne.width;

    return Math.min(Math.max(calculatedScale, 0.4), 3);
  }, []);

  /**
   * =========================
   * Render page
   * =========================
   */
  const renderPage = useCallback(
    async (pageNumber) => {
      const pdf = pdfRef.current;

      if (!pdf || !canvasRef.current) {
        return;
      }

      setRendering(true);

      try {
        /**
         * Cancel render trước đó nếu còn.
         */
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            // Ignore
          }

          renderTaskRef.current = null;
        }

        const page = await pdf.getPage(pageNumber);

        let finalScale = scale;

        if (fitWidth) {
          finalScale = await calculateFitWidthScale(page);
        }

        const viewport = page.getViewport({
          scale: finalScale,
        });

        const canvas = canvasRef.current;

        const context = canvas.getContext("2d", {
          alpha: false,
        });

        /**
         * Device Pixel Ratio giúp PDF nét hơn
         * trên màn hình Retina/high-DPI.
         */
        const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(viewport.width * devicePixelRatio);

        canvas.height = Math.floor(viewport.height * devicePixelRatio);

        canvas.style.width = `${viewport.width}px`;

        canvas.style.height = `${viewport.height}px`;

        /**
         * Scale context theo DPR.
         */
        context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

        context.fillStyle = "#ffffff";

        context.fillRect(0, 0, viewport.width, viewport.height);

        /**
         * Render PDF page.
         */
        const renderTask = page.render({
          canvasContext: context,
          viewport,
        });

        renderTaskRef.current = renderTask;

        await renderTask.promise;

        renderTaskRef.current = null;

        /**
         * =========================
         * Text Layer
         * =========================
         *
         * Cho phép chọn/copy text.
         */
        if (textLayerRef.current) {
          const textLayer = textLayerRef.current;

          textLayer.innerHTML = "";

          textLayer.style.width = `${viewport.width}px`;

          textLayer.style.height = `${viewport.height}px`;

          try {
            const textContent = await page.getTextContent();

            const textDivs = [];

            for (const item of textContent.items) {
              if (!item.str) {
                continue;
              }

              const div = document.createElement("span");

              div.textContent = item.str;

              div.className =
                "absolute whitespace-pre text-transparent select-text";

              textLayer.appendChild(div);

              textDivs.push({
                div,
                item,
              });
            }

            /**
             * PDF.js text positioning.
             *
             * Dùng transform của item để đặt text
             * gần đúng vị trí trên canvas.
             */
            for (const { div, item } of textDivs) {
              const tx = pdfjsLib.Util.transform(
                viewport.transform,
                item.transform,
              );

              const fontHeight = Math.sqrt(tx[2] * tx[2] + tx[3] * tx[3]);

              div.style.left = `${tx[4]}px`;

              div.style.top = `${tx[5] - fontHeight}px`;

              div.style.fontSize = `${fontHeight}px`;

              div.style.lineHeight = "1";

              div.style.transformOrigin = "left bottom";
            }
          } catch (textError) {
            console.warn("Không thể render text layer:", textError);
          }
        }
      } catch (err) {
        /**
         * Cancel render không phải lỗi thực sự.
         */
        if (err?.name === "RenderingCancelledException") {
          return;
        }

        console.error("PDF RENDER ERROR:", err);

        toast.error("Không thể hiển thị trang PDF.");
      } finally {
        setRendering(false);
      }
    },
    [scale, fitWidth, calculateFitWidthScale],
  );

  /**
   * Render khi trang / zoom thay đổi.
   */
  useEffect(() => {
    if (!loading && !error && pdfRef.current && currentPage) {
      renderPage(currentPage);
    }
  }, [currentPage, scale, fitWidth, loading, error, renderPage]);

  // Khách đến trang cuối cùng được phép xem thử thì hiển thị thông báo.
  // Đóng bằng nút X sẽ ẩn thông báo; chỉ hiện lại khi rời trang cuối
  // rồi quay lại trang cuối.
  useEffect(() => {
    if (!isPreview || loading || error || numPages <= 0) return;

    if (currentPage >= numPages) {
      setShowPreviewGate(true);
    } else {
      setShowPreviewGate(false);
    }
  }, [isPreview, loading, error, currentPage, numPages]);

  /**
   * =========================
   * Resize
   * =========================
   */
  useEffect(() => {
    if (!fitWidth) {
      return;
    }

    let timeoutId = null;

    const handleResize = () => {
      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        if (pdfRef.current) {
          renderPage(currentPage);
        }
      }, 200);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      clearTimeout(timeoutId);

      window.removeEventListener("resize", handleResize);
    };
  }, [fitWidth, currentPage, renderPage]);

  /**
   * =========================
   * Navigation
   * =========================
   */
  const goToPage = useCallback(
    (pageNumber) => {
      const upperBound = numPages || (Number.isFinite(pageLimit) ? pageLimit : 1);
      const page = Math.min(
        Math.max(1, Number(pageNumber) || 1),
        upperBound,
      );

      setCurrentPage(page);
      setPageInput(String(page));

      // =========================
      // Lưu tiến độ sau khi đổi trang
      // =========================

      clearTimeout(saveProgressTimeoutRef.current);

      saveProgressTimeoutRef.current = setTimeout(() => {
        saveReadingProgress(page).catch((err) => {
          console.warn("Không thể tự động lưu tiến độ PDF:", err);
        });
      }, 500);
    },
    [numPages, pageLimit, saveReadingProgress, isPreview],
  );

  useEffect(() => {
    return () => {
      clearTimeout(saveProgressTimeoutRef.current);
    };
  }, []);

  const goPrevious = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const goNext = () => {
    if (numPages && currentPage < numPages) {
      goToPage(currentPage + 1);
    }
  };

  const handlePageInputKeyDown = (event) => {
    if (event.key === "Enter") {
      goToPage(pageInput);
    }
  };

  /**
   * =========================
   * Zoom
   * =========================
   */
  const zoomOut = () => {
    setFitWidth(false);

    setScale((value) => Math.max(0.5, Number((value - 0.1).toFixed(2))));
  };

  const zoomIn = () => {
    setFitWidth(false);

    setScale((value) => Math.min(3, Number((value + 0.1).toFixed(2))));
  };

  const resetZoom = () => {
    setFitWidth(false);
    setScale(1);
  };

  const handleFitWidth = () => {
    setFitWidth(true);
  };

  /**
   * =========================
   * Fullscreen
   * =========================
   */
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.error("FULLSCREEN ERROR:", err);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  /**
   * =========================
   * Keyboard shortcuts
   * =========================
   */
  useEffect(() => {
    const handleKeyDown = (event) => {
      /**
       * Không xử lý phím khi đang nhập input.
       */
      const tag = event.target?.tagName;

      if (tag === "INPUT" || tag === "TEXTAREA") {
        return;
      }

      if (event.key === "ArrowLeft") {
        goPrevious();
      }

      if (event.key === "ArrowRight") {
        goNext();
      }

      if (event.key === "+" || event.key === "=") {
        zoomIn();
      }

      if (event.key === "-") {
        zoomOut();
      }

      if (event.key === "0") {
        resetZoom();
      }

      if (event.key === "f" || event.key === "F") {
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentPage, numPages]);

  /**
   * =========================
   * Loading
   * =========================
   */
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="mb-5 h-12 w-12 animate-spin rounded-full border-4 border-slate-600 border-t-blue-500" />

        <p className="px-4 text-center text-sm font-medium sm:text-base">
          Đang tải tài liệu PDF...
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Vui lòng chờ trong giây lát
        </p>
      </div>
    );
  }

  /**
   * =========================
   * Error
   * =========================
   */
  if (error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-slate-950 p-4 text-white sm:p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-5 text-center text-slate-900 shadow-2xl sm:p-7">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl">
            !
          </div>

          <h2 className="text-xl font-bold">Không thể mở PDF</h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">{error}</p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Quay lại
            </button>

            <button
              type="button"
              onClick={loadPdf}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  /**
   * =========================
   * Main Reader
   * =========================
   */
  return (
    <div
      ref={containerRef}
      className="fixed inset-x-0 bottom-0 z-40 flex min-h-0 flex-col overflow-hidden bg-slate-900 text-white"
      style={{
        top: isFullscreen ? 0 : `${siteHeaderHeight}px`,
      }}
    >
      {/* =========================
          HEADER
      ========================== */}
      <header className="order-1 flex h-12 min-h-12 shrink-0 items-center border-b border-slate-700 bg-slate-950 px-2 sm:h-14 sm:min-h-14 sm:px-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg leading-none text-slate-300 transition hover:bg-slate-800 hover:text-white sm:mr-3"
          title="Quay lại"
        >
          ←
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold sm:text-base">
            {book?.title || "Tài liệu PDF"}
          </h1>

          {numPages > 0 && (
            <p className="text-[11px] text-slate-400 sm:text-xs">
              {isPreview
                ? `Đang xem thử · ${numPages} trang miễn phí`
                : `${totalPages.toLocaleString("vi-VN")} trang${book?.isPageLimitEnabled && Number(book?.maxReadablePages) > 0
                    ? ` · Giới hạn đọc ${Math.min(Number(book.maxReadablePages), totalPages).toLocaleString("vi-VN")} trang`
                    : ""}`}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base leading-none text-slate-300 transition hover:bg-slate-800 hover:text-white"
          title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
          aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
        >
          ⛶
        </button>
      </header>

      {/* =========================
          TOOLBAR
      ========================== */}
      <div className="order-3 shrink-0 border-t border-slate-700 bg-slate-800 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:order-2 sm:border-b sm:border-t-0 sm:px-3 sm:py-2">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {/* Previous */}
          <button
            type="button"
            onClick={goPrevious}
            disabled={currentPage <= 1 || rendering}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-base leading-none transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            title="Trang trước"
            aria-label="Trang trước"
          >
            ←
          </button>

          {/* Page */}
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max={numPages || 1}
              value={pageInput}
              onChange={(event) => setPageInput(event.target.value)}
              onKeyDown={handlePageInputKeyDown}
              onBlur={() => goToPage(pageInput)}
              className="h-9 w-14 shrink-0 rounded-lg border border-slate-600 bg-slate-900 px-1 text-center text-sm text-white outline-none focus:border-blue-500 sm:w-16"
              aria-label="Số trang"
            />

            <span className="text-sm text-slate-300">
              / {totalPages || numPages || "-"}
            </span>
          </div>

          {/* Next */}
          <button
            type="button"
            onClick={goNext}
            disabled={!numPages || currentPage >= numPages || rendering}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-base leading-none transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            title="Trang sau"
            aria-label="Trang sau"
          >
            →
          </button>

          <div className="mx-1 hidden h-7 w-px bg-slate-600 sm:block" />

          {/* Zoom out */}
          <button
            type="button"
            onClick={zoomOut}
            disabled={rendering}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-lg leading-none transition hover:bg-slate-600 disabled:opacity-40"
            title="Thu nhỏ"
            aria-label="Thu nhỏ"
          >
            −
          </button>

          {/* Zoom */}
          <button
            type="button"
            onClick={resetZoom}
            disabled={rendering}
            className="flex h-10 min-w-16 shrink-0 items-center justify-center rounded-lg bg-slate-700 px-3 text-xs font-medium leading-none transition hover:bg-slate-600 disabled:opacity-40"
            title="Đặt lại về 100%"
          >
            {fitWidth ? "Chiều rộng" : `${Math.round(scale * 100)}%`}
          </button>

          {/* Zoom in */}
          <button
            type="button"
            onClick={zoomIn}
            disabled={rendering}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-lg leading-none transition hover:bg-slate-600 disabled:opacity-40"
            title="Phóng to"
            aria-label="Phóng to"
          >
            +
          </button>

          {/* Fit width */}
          <button
            type="button"
            onClick={handleFitWidth}
            disabled={rendering}
            className={`flex h-10 shrink-0 items-center justify-center rounded-lg px-3 text-xs font-medium leading-none transition disabled:opacity-40 ${
              fitWidth
                ? "bg-blue-600 text-white"
                : "bg-slate-700 text-slate-200 hover:bg-slate-600"
            }`}
          >
            Vừa chiều rộng
          </button>

                   {!isPreview && (
            <>
              {canDownloadPdf && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={loading || rendering}
                  className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 text-xs font-semibold leading-none text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                  title="Tải tài liệu PDF"
                >
                  <span aria-hidden="true">↓</span>
                  <span>Tải PDF</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleFinishReading}
                disabled={loading || rendering}
                className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-red-600 px-3 text-xs font-medium leading-none text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                title="Dừng đọc"
              >
                Dừng đọc
              </button>
            </>
          )}

         

          {/* Reload */}
          <button
            type="button"
            onClick={loadPdf}
            disabled={loading || rendering}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-sm leading-none transition hover:bg-slate-600 disabled:opacity-40"
            title="Tải lại PDF"
            aria-label="Tải lại PDF"
          >
            ↻
          </button>
        </div>
      </div>

      {/* =========================
    PDF AREA
========================== */}
      <main
        className="order-2 relative min-h-0 flex-1 overflow-x-auto overflow-y-auto bg-slate-700 overscroll-contain sm:order-3"
        style={{
          WebkitOverflowScrolling: "touch",
          touchAction: "pan-x pan-y",
        }}
      >
        <div className="flex min-h-full w-max min-w-full items-start px-0 py-3 sm:px-5 sm:py-8">
          <div className="relative mx-auto h-fit w-fit shrink-0 bg-white shadow-2xl">
            <canvas ref={canvasRef} className="block" />

            {/* Text layer */}
            <div
              ref={textLayerRef}
              className="pointer-events-auto absolute left-0 top-0 overflow-hidden"
              aria-hidden="true"
            />
          </div>
        </div>

        {rendering && (
          <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
            <div className="flex items-center gap-2 rounded-full bg-slate-950/90 px-4 py-2 text-xs text-white shadow-xl backdrop-blur">
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-500 border-t-white" />

              <span>Đang hiển thị trang...</span>
            </div>
          </div>
        )}

        {/* Thông báo hết số trang đọc thử - không có nút đăng nhập */}
        {isPreview && showPreviewGate && (
          <div className="fixed inset-x-4 bottom-5 z-[110] mx-auto max-w-lg rounded-2xl border border-blue-400/30 bg-zinc-950/95 p-5 text-center shadow-2xl backdrop-blur">
            <button
              type="button"
              onClick={() => setShowPreviewGate(false)}
              aria-label="Đóng thông báo"
              title="Đóng"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              <span className="text-xl leading-none">×</span>
            </button>

            <p className="text-base font-semibold text-white">
              Bạn đã xem hết {numPages} trang đọc thử
            </p>

            <p className="mt-1 text-sm text-white/65">
              Đăng nhập để tiếp tục đọc toàn bộ tài liệu và lưu tiến độ.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
