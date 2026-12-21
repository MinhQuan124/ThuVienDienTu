"use client";

import {
  ArrowBack,
  NoteAlt,
  Favorite,
  FavoriteBorder,
  MenuBook,
  WarningAmber,
  Search,
  ChevronLeft,
  ChevronRight,
  EditNote,
  ListAlt,
  Close,
  PlayArrow,
  KeyboardArrowDown,
} from "@mui/icons-material";

import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import Tooltip from "@/components/ui/Tooltip";
import RealPageFlipBook from "@/components/book/RealPageFlipBook";
import BookNotePanel from "./BookNotePannel";
import { useBookNotesActions } from "@/hooks/useBookNotesActions";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { useFavorites } from "@/hooks/useFavorites";
import { AuthContext } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import ReportModal from "@/components/report/ReportModal";
import BookSearchPanel from "./BookSearchPanel";

export default function BookReader({
  book,
  progress,
  loadPageBatch,
  totalContentPages: totalContentPagesProp,
  pageSize = 15,
}) {
  const router = useRouter();

  /* =========================================================
     AUTH / FAVORITE
  ========================================================= */

  // PHẢI KHAI BÁO TRƯỚC persistProgress
  const { user, isAuthenticated } = useContext(AuthContext);

  const userId = user?.id || null;

  const isGuestPreview = !isAuthenticated;
  const GUEST_PREVIEW_PAGE_LIMIT = 5;

  const { favorites = [], addFavorite, removeFavorite } =
    useFavorites(userId);

  /* =========================================================
     SAVE PROGRESS
  ========================================================= */

  const saveProgress = progress?.saveProgress;
  const flushProgress = progress?.flushProgress;

  const persistProgress = useCallback(
    async (pageNumber, offset = 0) => {
      if (
        !isAuthenticated ||
        !Number.isFinite(Number(pageNumber)) ||
        Number(pageNumber) <= 0 ||
        typeof saveProgress !== "function"
      ) {
        return false;
      }

      try {
        return await saveProgress(Number(pageNumber), offset);
      } catch (error) {
        console.error("[BookReader] SAVE PROGRESS FAIL:", error);
        return false;
      }
    },
    [isAuthenticated, saveProgress],
  );

  /* =========================================================
     REFS
  ========================================================= */

  const pageMenuRef = useRef(null);
  const notePanelRef = useRef(null);
  const noteRef = useRef(null);
  const noteMenuRef = useRef(null);

  const mobileScrollRef = useRef(null);
  const mobilePageRefs = useRef({});

  // Đánh dấu khi scroll được thực hiện bằng code.
  // Khi đang jump tới một trang, onScroll không được phép
  // tự tính lại currentPage và ghi đè target.
  const mobileProgrammaticScrollRef = useRef(false);

  // Lưu index trang mà code đang muốn jump tới.
  const mobileProgrammaticTargetRef = useRef(null);

  // Fallback timer trong trường hợp browser không hỗ trợ scrollend.
  const mobileScrollEndTimerRef = useRef(null);

  // Ref đồng bộ currentPage mà không làm effect scroll
  // phải đăng ký lại listener liên tục.
  const currentPageRef = useRef(0);

  // Trang nội dung cuối cùng đã được xác định từ thao tác
  // scroll của người dùng. Dùng để chống save lặp cùng một trang.
  const mobileLastDetectedPageRef = useRef(null);

  // Trang cuối cùng người dùng thực sự đang nhìn thấy.
  // Dùng để flush progress khi tab/app bị ẩn.
  const mobileLastVisiblePageRef = useRef(null);

 

  /* =========================================================
     STATE
  ========================================================= */

  const [currentPage, setCurrentPage] = useState(0);
  const [enteredBook, setEnteredBook] = useState(false);
  const [showPreviewGate, setShowPreviewGate] = useState(false);

  const [allPages, setAllPages] = useState([]);
  const [loadingPages, setLoadingPages] = useState(true);
  const [loadingMorePages, setLoadingMorePages] = useState(false);
  const [pageLoadError, setPageLoadError] = useState(false);

  // Dữ liệu đã tải và các request đang chạy được quản lý bằng ref
  // để tránh tải trùng khi người đọc thao tác nhanh.
  const loadedPagesRef = useRef([]);
  const loadedBatchRef = useRef(new Set());
  const loadingBatchRef = useRef(new Map());

  const [isMobile, setIsMobile] = useState(false);
  const [direction, setDirection] = useState(null);

  /* Note */
  const [showNoteMenu, setShowNoteMenu] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);

  /* Report */
  const [reportTarget, setReportTarget] = useState(null);

  /* Search */
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");

  /* Pages */
  const [showPageMenu, setShowPageMenu] = useState(false);

  /* Mobile */
  const [showMobileTools, setShowMobileTools] = useState(false);

  /* Notes */
  const [notesByPage, setNotesByPage] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

 const { deleteNote } = useBookNotesActions(
  book?.id ?? null,
  setNotesByPage,
);

  /* =========================================================
     DERIVED STATE
  ========================================================= */

  const isFavorite = Boolean(
    book?.id && favorites?.some((favorite) => favorite.bookId === book.id),
  );

  const maxLoadedPageIndex = Math.max(allPages.length - 1, 0);

  // API trả totalItems là tổng số trang nội dung; totalPages là số nhóm.
  const originalTotalPages = Math.max(
    0,
    Number(
      totalContentPagesProp ??
        book?.originalTotalPages ??
        book?.totalPages ??
        book?.totalPageCount ??
        book?.pageCount ??
        book?.pagesTotal ??
        0,
    ) || 0,
    allPages.reduce(
      (max, page) => Math.max(max, Number(page.pageNumber) || 0),
      0,
    ),
  );

  const maxContentPageNumber = originalTotalPages;
  const maxPage = maxLoadedPageIndex;

  const isPageLimitActive =
    Boolean(book?.isPageLimitEnabled) && Number(book?.maxReadablePages) > 0;

  const savedProgressPage = isGuestPreview
    ? 0
    : Math.min(
        Math.max(0, Number(progress?.lastPage) || 0),
        originalTotalPages,
      );

  const hasResume = currentPage === 0 && savedProgressPage > 0;
  const hasMorePages = maxContentPageNumber > maxLoadedPageIndex;

  /* =========================================================
     LOGIN
  ========================================================= */

  const requireLogin = useCallback(() => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập!");
      return false;
    }

    return true;
  }, [isAuthenticated]);

  const openLogin = useCallback(() => {
    router.push("/login");
  }, [router]);

  const handleGuestPreviewLimit = useCallback(() => {
    if (!isGuestPreview) return;
    setShowPreviewGate(true);
    toast("Bạn đã xem hết 5 trang đọc thử. Đăng nhập để tiếp tục đọc tài liệu.", {
      icon: "📖",
      duration: 4500,
    });
  }, [isGuestPreview]);

  /* =========================================================
     FAVORITE
  ========================================================= */

  const handleToggleFavorite = useCallback(async () => {
    if (!requireLogin() || !book?.id) {
      return;
    }

    try {
      if (isFavorite) {
        await removeFavorite(book.id);

        toast.success("Đã xoá khỏi yêu thích!");
      } else {
        await addFavorite(book.id);

        toast.success("Đã thêm vào yêu thích!");
      }
    } catch {
      toast.error("Lỗi khi thao tác yêu thích!");
    }
  }, [addFavorite, book?.id, isFavorite, removeFavorite, requireLogin]);

  /* =========================================================
     RESPONSIVE
  ========================================================= */

  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      const mobile = width < 768 || (width < 1024 && height > width);

      setIsMobile(mobile);
    };

    updateViewport();

    window.addEventListener("resize", updateViewport);

    window.addEventListener("orientationchange", updateViewport);

    return () => {
      window.removeEventListener("resize", updateViewport);

      window.removeEventListener("orientationchange", updateViewport);
    };
  }, []);

  /* =========================================================
     DESKTOP BODY SCROLL
  ========================================================= */

  useEffect(() => {
    if (isMobile) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow || "auto";
    };
  }, [isMobile]);

  /* =========================================================
     LOAD INITIAL PAGES
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function initializePages() {
      setLoadingPages(true);
      setPageLoadError(false);
      loadedBatchRef.current = new Set();
      loadingBatchRef.current.clear();

      const coverPage = {
        id: "cover",
        type: "cover",
        imageUrl: book?.imageUrl,
        pageNumber: null,
      };

      try {
        const initialItems = Array.isArray(book?.pages) ? book.pages : [];

        const contentPages = initialItems
          .filter((page) => {
            const pageNumber = Number(page.pageNumber);
            if (pageNumber < 1) return false;
            if (isGuestPreview) return pageNumber <= GUEST_PREVIEW_PAGE_LIMIT;
            return pageNumber <= originalTotalPages || originalTotalPages === 0;
          })
          .sort((a, b) => Number(a.pageNumber) - Number(b.pageNumber))
          .map((page) => ({
            id: page.id || `page-${page.pageNumber}`,
            type: "content",
            content: page.content ?? "",
            pageNumber: Number(page.pageNumber),
          }));

        const initialPages = [coverPage, ...contentPages];
        if (cancelled) return;

        loadedPagesRef.current = initialPages;
        setAllPages(initialPages);

        if (contentPages.length > 0) {
          loadedBatchRef.current.add(1);
        }
      } catch (error) {
        console.error("[BookReader] Initialize pages error:", error);
        if (!cancelled) setPageLoadError(true);
      } finally {
        if (!cancelled) setLoadingPages(false);
      }
    }

    initializePages();

    return () => {
      cancelled = true;
    };
  }, [book?.id, book?.imageUrl, book?.pages, isGuestPreview, originalTotalPages]);

  /* =========================================================
     LAZY LOAD PAGE BATCH
  ========================================================= */

  const loadBatch = useCallback(
    async (batchNumber) => {
      const batch = Math.max(1, Number(batchNumber) || 1);

      if (isGuestPreview) return false;
      if (loadedBatchRef.current.has(batch)) return true;
      if (typeof loadPageBatch !== "function") {
        console.error("[BookReader] Thiếu loadPageBatch từ ReaderPage.");
        return false;
      }

      const existingRequest = loadingBatchRef.current.get(batch);
      if (existingRequest) return existingRequest;

      const request = (async () => {
        setLoadingMorePages(true);
        setPageLoadError(false);

        try {
          const result = await loadPageBatch(batch);
          const items = Array.isArray(result) ? result : [];

          const normalizedPages = items
            .filter((item) => {
              const pageNumber = Number(item.pageNumber);
              return pageNumber > 0 && pageNumber <= originalTotalPages;
            })
            .map((item) => ({
              id: item.id || `page-${item.pageNumber}`,
              type: "content",
              content: item.content ?? "",
              pageNumber: Number(item.pageNumber),
            }))
            .sort((a, b) => a.pageNumber - b.pageNumber);

          const currentPages = loadedPagesRef.current;
          const existingNumbers = new Set(
            currentPages
              .filter((page) => page.type === "content")
              .map((page) => Number(page.pageNumber)),
          );

          const newPages = normalizedPages.filter(
            (page) => !existingNumbers.has(page.pageNumber),
          );

          const mergedPages = [...currentPages, ...newPages].sort((a, b) => {
            if (a.type === "cover") return -1;
            if (b.type === "cover") return 1;
            return Number(a.pageNumber) - Number(b.pageNumber);
          });

          loadedPagesRef.current = mergedPages;
          setAllPages(mergedPages);
          loadedBatchRef.current.add(batch);

          if (normalizedPages.length === 0) {
            setPageLoadError(true);
            return false;
          }

          return true;
        } catch (error) {
          console.error(`[BookReader] Không tải được nhóm trang ${batch}:`, error);
          setPageLoadError(true);
          toast.error("Không thể tải thêm trang. Vui lòng thử lại.");
          return false;
        } finally {
          loadingBatchRef.current.delete(batch);
          setLoadingMorePages(false);
        }
      })();

      loadingBatchRef.current.set(batch, request);
      return request;
    },
    [isGuestPreview, loadPageBatch, originalTotalPages],
  );

  const ensurePageLoaded = useCallback(
    async (targetPageNumber) => {
      const target = Math.max(1, Number(targetPageNumber) || 1);
      if (target > originalTotalPages) return false;

      if (isGuestPreview && target > GUEST_PREVIEW_PAGE_LIMIT) {
        handleGuestPreviewLimit();
        return false;
      }

      const getLoadedMax = () =>
        loadedPagesRef.current.reduce(
          (max, page) => Math.max(max, Number(page.pageNumber) || 0),
          0,
        );

      while (getLoadedMax() < target) {
        const nextBatch = Math.floor(getLoadedMax() / pageSize) + 1;
        const before = getLoadedMax();
        const success = await loadBatch(nextBatch);

        if (!success || getLoadedMax() <= before) return false;
      }

      return true;
    },
    [originalTotalPages, isGuestPreview, handleGuestPreviewLimit, pageSize, loadBatch],
  );

  const loadNextBatch = useCallback(async () => {
    if (isGuestPreview || loadingMorePages) return false;

    const loadedMax = loadedPagesRef.current.reduce(
      (max, page) => Math.max(max, Number(page.pageNumber) || 0),
      0,
    );

    if (loadedMax >= originalTotalPages) return false;

    const nextBatch = Math.floor(loadedMax / pageSize) + 1;
    return loadBatch(nextBatch);
  }, [isGuestPreview, loadingMorePages, originalTotalPages, pageSize, loadBatch]);

  /* =========================================================
     RESET READER
  ========================================================= */

  useEffect(() => {
    if (loadingPages) {
      return;
    }

    currentPageRef.current = 0;

    mobileLastDetectedPageRef.current = null;
    mobileLastVisiblePageRef.current = null;

    mobileProgrammaticScrollRef.current = false;

    mobileProgrammaticTargetRef.current = null;

    setCurrentPage(0);
    setEnteredBook(false);
    setShowPreviewGate(false);
  }, [loadingPages]);

  /* =========================================================
     MOBILE PAGE REF
  ========================================================= */

  const setMobilePageRef = useCallback((pageId, element) => {
    if (element) {
      mobilePageRefs.current[pageId] = element;
    } else {
      delete mobilePageRefs.current[pageId];
    }
  }, []);

  /* =========================================================
     SCROLL TO MOBILE PAGE
  ========================================================= */

  const scrollToMobilePage = useCallback(
    (page, options = {}) => {
      if (!page) {
        return;
      }

      const container = mobileScrollRef.current;

      const element = mobilePageRefs.current[page.id];

      if (!container || !element) {
        return;
      }

      const targetIndex = allPages.findIndex((item) => item.id === page.id);

      if (targetIndex < 0) {
        return;
      }

      if (mobileScrollEndTimerRef.current) {
        window.clearTimeout(mobileScrollEndTimerRef.current);

        mobileScrollEndTimerRef.current = null;
      }

      mobileProgrammaticScrollRef.current = true;

      mobileProgrammaticTargetRef.current = targetIndex;

      const containerRect = container.getBoundingClientRect();

      const elementRect = element.getBoundingClientRect();

      const targetTop = Math.max(
        0,
        container.scrollTop + (elementRect.top - containerRect.top) - 8,
      );

      const finishProgrammaticScroll = () => {
        if (mobileProgrammaticTargetRef.current !== targetIndex) {
          return;
        }

        mobileProgrammaticScrollRef.current = false;

        mobileProgrammaticTargetRef.current = null;

        currentPageRef.current = targetIndex;

        setCurrentPage(targetIndex);

        setEnteredBook(targetIndex > 0);

        const pageNumber = allPages[targetIndex]?.pageNumber;

        /*
         * Chỉ save nếu đây là thao tác
         * chuyển trang thực sự.
         *
         * Resume dùng saveProgress=false.
         */
        if (options.saveProgress !== false && pageNumber) {
          const normalizedPage = Number(pageNumber);

          mobileLastDetectedPageRef.current = normalizedPage;

          mobileLastVisiblePageRef.current = normalizedPage;

          void persistProgress(normalizedPage, 0);
        }
      };

      const behavior = options.behavior ?? "smooth";

      container.scrollTo({
        top: targetTop,
        behavior,
      });

      /*
       * Jump tức thời.
       */
      if (behavior === "auto") {
        requestAnimationFrame(finishProgrammaticScroll);

        return;
      }

      /*
       * Browser hỗ trợ scrollend.
       */
      const handleScrollEnd = () => {
        container.removeEventListener("scrollend", handleScrollEnd);

        if (mobileScrollEndTimerRef.current) {
          window.clearTimeout(mobileScrollEndTimerRef.current);

          mobileScrollEndTimerRef.current = null;
        }

        finishProgrammaticScroll();
      };

      if ("onscrollend" in container) {
        container.addEventListener("scrollend", handleScrollEnd, {
          once: true,
        });
      }

      /*
       * Fallback cho browser không hỗ trợ
       * scrollend hoặc trường hợp event không fire.
       */
      mobileScrollEndTimerRef.current = window.setTimeout(() => {
        container.removeEventListener("scrollend", handleScrollEnd);

        mobileScrollEndTimerRef.current = null;

        finishProgrammaticScroll();
      }, 1200);
    },
    [allPages, persistProgress],
  );

  /* =========================================================
     SAVE PROGRESS
  ========================================================= */

  const saveProgressSafe = useCallback(
    (index) => {
      const pageNumber = allPages[index]?.pageNumber;

      if (!pageNumber) {
        return;
      }

      void persistProgress(pageNumber);
    },
    [allPages, persistProgress],
  );

  /* =========================================================
     MOBILE PROGRESS
  ========================================================= */

  const saveMobileProgress = useCallback(
    (pageNumber) => {
      const normalizedPage = Number(pageNumber);

      if (
        !Number.isFinite(normalizedPage) ||
        normalizedPage <= 0
      ) {
        return;
      }

      // Không lưu trùng cùng một trang.
      if (mobileLastDetectedPageRef.current === normalizedPage) {
        return;
      }

      mobileLastDetectedPageRef.current = normalizedPage;
      mobileLastVisiblePageRef.current = normalizedPage;

      // Lưu ngay, hook sẽ tự tuần tự hóa request.
      void persistProgress(normalizedPage, 0);
    },
    [persistProgress],
  );

  /* =========================================================
     MOBILE SCROLL TRACKING
  ========================================================= */

  useEffect(() => {
    if (!isMobile || loadingPages) {
      return;
    }

    const container = mobileScrollRef.current;

    if (!container) {
      return;
    }

    let ticking = false;

    const updateCurrentPage = () => {
      /*
       * Đang jump bằng code thì tuyệt đối
       * không được ghi đè currentPage.
       */
      if (mobileProgrammaticScrollRef.current) {
        ticking = false;
        return;
      }

      const containerRect = container.getBoundingClientRect();

      /*
       * Điểm chuẩn để xác định trang đang đọc.
       *
       * 32% chiều cao vùng đọc.
       */
      const targetY = containerRect.top + container.clientHeight * 0.32;

      let activePage = null;
      let activeIndex = 0;

      allPages.forEach((page, index) => {
        /*
         * Bỏ qua cover.
         */
        if (page.type !== "content") {
          return;
        }

        const element = mobilePageRefs.current[page.id];

        if (!element) {
          return;
        }

        const rect = element.getBoundingClientRect();

        /*
         * Trang đang đọc là trang cuối cùng
         * đã đi qua targetY.
         */
        if (rect.top <= targetY) {
          if (!activePage || rect.top > activePage.rect.top) {
            activePage = {
              page,
              index,
              rect,
            };

            activeIndex = index;
          }
        }
      });

      /*
       * Chưa tới trang nội dung nào.
       * Nghĩa là vẫn đang ở cover.
       *
       * Không được save progress ở đây.
       */
      if (!activePage) {
        if (currentPageRef.current !== 0) {
          currentPageRef.current = 0;

          setCurrentPage(0);
          setEnteredBook(false);
        }

        ticking = false;
        return;
      }

      /*
       * Chỉ xử lý khi thực sự chuyển sang
       * trang khác.
       */
      const pageChanged = currentPageRef.current !== activeIndex;

      currentPageRef.current = activeIndex;

      if (pageChanged) {
        setCurrentPage(activeIndex);
      }

      setEnteredBook(true);

      /*
       * Chỉ lưu khi trang thực sự thay đổi.
       */
      if (pageChanged) {
        saveMobileProgress(activePage.page.pageNumber);
      }

      ticking = false;
    };

    const handleScroll = () => {
      // Tải trước nhóm tiếp theo khi người đọc gần cuối nội dung.
      const remaining =
        container.scrollHeight - container.scrollTop - container.clientHeight;

      if (remaining < 1200 && hasMorePages && !loadingMorePages) {
        void loadNextBatch();
      }

      /*
       * Scroll do jump bằng code.
       * Không xử lý.
       */
      if (mobileProgrammaticScrollRef.current) {
        return;
      }

      if (ticking) {
        return;
      }

      ticking = true;

      window.requestAnimationFrame(updateCurrentPage);
    };

    container.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    /*
     * Không gọi updateCurrentPage()
     * ngay khi mở sách.
     *
     * Nếu gọi sẽ có nguy cơ:
     *
     * mở sách
     * → nhận trang 1
     * → saveProgress(1)
     * → ghi đè progress thật.
     */
    return () => {
      container.removeEventListener("scroll", handleScroll);

      if (mobileScrollEndTimerRef.current) {
        window.clearTimeout(mobileScrollEndTimerRef.current);

        mobileScrollEndTimerRef.current = null;
      }

      mobileProgrammaticScrollRef.current = false;

      mobileProgrammaticTargetRef.current = null;

      mobileLastDetectedPageRef.current = null;
    };
  }, [
    allPages,
    isMobile,
    loadingPages,
    saveMobileProgress,
    hasMorePages,
    loadingMorePages,
    loadNextBatch,
  ]);

  /* =========================================================
     SAVE LATEST MOBILE PAGE ON HIDE / PAGEHIDE
  ========================================================= */

  useEffect(() => {
    if (!isMobile) {
      return;
    }

    const saveLatestVisiblePage = () => {
      const pageNumber = Number(mobileLastVisiblePageRef.current);

      if (
        !Number.isFinite(pageNumber) ||
        pageNumber <= 0
      ) {
        return;
      }

      // Lưu trang cuối cùng đang đọc.
      // Sau đó yêu cầu hook hoàn tất queue nếu trình duyệt còn thời gian.
      void persistProgress(pageNumber, 0).then(async (saved) => {
        if (saved && typeof flushProgress === "function") {
          await flushProgress();
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        saveLatestVisiblePage();
      }
    };

    const handlePageHide = () => {
      saveLatestVisiblePage();
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );

      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [flushProgress, isMobile, persistProgress]);

  /* =========================================================
     ENTER BOOK
  ========================================================= */

  const enterBook = useCallback(async () => {
    if (!allPages.length) return;

    const targetPageNumber = savedProgressPage > 0 ? savedProgressPage : 1;
    const loaded = await ensurePageLoaded(targetPageNumber);
    if (!loaded) return;

    const targetIndex = loadedPagesRef.current.findIndex(
      (page) => page.type === "content" && Number(page.pageNumber) === targetPageNumber,
    );
    if (targetIndex < 1) return;

    const targetPage = loadedPagesRef.current[targetIndex];
    setEnteredBook(true);
    setDirection("next");
    currentPageRef.current = targetIndex;
    setCurrentPage(targetIndex);

    if (isMobile) {
      requestAnimationFrame(() => {
        scrollToMobilePage(targetPage, { behavior: "auto", saveProgress: false });
      });
    }
  }, [allPages.length, savedProgressPage, ensurePageLoaded, isMobile, scrollToMobilePage]);

  /* =========================================================
     NEXT PAGE
  ========================================================= */

  const nextPage = useCallback(async () => {
    if (currentPage === 0 && savedProgressPage > 0) {
      await enterBook();
      return;
    }

    const currentContentPage = Number(allPages[currentPage]?.pageNumber) || 0;
    const targetPageNumber = Math.min(
      isMobile ? currentContentPage + 1 : currentPage + 2,
      originalTotalPages,
    );

    if (targetPageNumber > originalTotalPages) {
      if (isGuestPreview && currentContentPage >= GUEST_PREVIEW_PAGE_LIMIT) {
        handleGuestPreviewLimit();
      }
      return;
    }

    if (isGuestPreview && targetPageNumber > GUEST_PREVIEW_PAGE_LIMIT) {
      handleGuestPreviewLimit();
      return;
    }

    const loaded = await ensurePageLoaded(targetPageNumber);
    if (!loaded) return;

    const targetIndex = loadedPagesRef.current.findIndex(
      (page) => Number(page.pageNumber) === targetPageNumber,
    );
    if (targetIndex < 1) return;

    const targetPage = loadedPagesRef.current[targetIndex];
    setEnteredBook(true);
    setDirection("next");
    currentPageRef.current = targetIndex;
    setCurrentPage(targetIndex);

    if (isMobile) {
      requestAnimationFrame(() => scrollToMobilePage(targetPage));
    } else {
      void persistProgress(targetPageNumber);
    }
  }, [
    currentPage,
    allPages,
    savedProgressPage,
    enterBook,
    isMobile,
    originalTotalPages,
    isGuestPreview,
    handleGuestPreviewLimit,
    ensurePageLoaded,
    scrollToMobilePage,
    persistProgress,
  ]);

  /* =========================================================
     PREVIOUS PAGE
  ========================================================= */

  const prevPage = useCallback(() => {
    if (currentPage <= 0) {
      return;
    }

    /* =====================================================
       MOBILE
    ===================================================== */

    if (isMobile) {
      const previousIndex = Math.max(currentPage - 1, 0);

      const previous = allPages[previousIndex];

      if (!previous) {
        return;
      }

      setDirection("prev");

      currentPageRef.current = previousIndex;

      setCurrentPage(previousIndex);

      if (previousIndex === 0) {
        setEnteredBook(false);
      }

      requestAnimationFrame(() => {
        scrollToMobilePage(previous);
      });

      return;
    }

    /* =====================================================
       DESKTOP
    ===================================================== */

    setDirection("prev");

    requestAnimationFrame(() => {
      const previous = Math.max(currentPage - 2, 0);

      if (previous === 0) {
        setEnteredBook(false);
      }

      setCurrentPage(previous);

      saveProgressSafe(previous);
    });
  }, [allPages, currentPage, isMobile, saveProgressSafe, scrollToMobilePage]);

  /* =========================================================
     CURRENT CONTENT PAGES
  ========================================================= */

  const getCurrentContentPages = useCallback(() => {
    if (currentPage <= 0) {
      return [];
    }

    if (isMobile) {
      const page = allPages[currentPage];

      return page?.pageNumber ? [page.pageNumber] : [];
    }

    const pages = [];

    const left = allPages[currentPage - 1];

    const right = allPages[currentPage];

    if (left?.pageNumber) {
      pages.push(left.pageNumber);
    }

    if (right?.pageNumber) {
      pages.push(right.pageNumber);
    }

    return pages;
  }, [allPages, currentPage, isMobile]);

  /* =========================================================
     JUMP TO PAGE
  ========================================================= */

  const jumpToPage = useCallback(
    (page) => {
      if (!page) {
        return;
      }

      if (isGuestPreview && Number(page.pageNumber) > GUEST_PREVIEW_PAGE_LIMIT) {
        handleGuestPreviewLimit();
        return;
      }

      const index = allPages.findIndex((item) => item.id === page.id);

      if (index === -1) {
        return;
      }

      setDirection(index >= currentPage ? "next" : "prev");

      setEnteredBook(index > 0);

      setShowPageMenu(false);

      currentPageRef.current = index;

      setCurrentPage(index);

      if (isMobile) {
        requestAnimationFrame(() => {
          scrollToMobilePage(page);
        });
      } else if (page.pageNumber) {
        void persistProgress(page.pageNumber);
      }
    },
    [allPages, currentPage, isMobile, persistProgress, scrollToMobilePage, isGuestPreview, handleGuestPreviewLimit],
  );

  /* =========================================================
     REPORT
  ========================================================= */

  const openReport = useCallback(() => {
    if (!requireLogin()) {
      return;
    }

    setReportTarget({
      type: "book_page",
      id: book.id,
      pageNumber: allPages[currentPage]?.pageNumber ?? null,
    });
  }, [allPages, book?.id, currentPage, requireLogin]);

  /* =========================================================
     OUTSIDE CLICK
  ========================================================= */

  useEffect(() => {
    const handler = (event) => {
      if (
        showNoteMenu &&
        noteRef.current &&
        !noteRef.current.contains(event.target) &&
        !noteMenuRef.current?.contains(event.target)
      ) {
        setShowNoteMenu(false);
      }

      if (
        showPageMenu &&
        pageMenuRef.current &&
        !pageMenuRef.current.contains(event.target)
      ) {
        setShowPageMenu(false);
      }

      if (
        showNotePanel &&
        notePanelRef.current &&
        !notePanelRef.current.contains(event.target)
      ) {
        setShowNotePanel(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [showNoteMenu, showPageMenu, showNotePanel]);

  /* =========================================================
     CLEANUP
  ========================================================= */

  useEffect(() => {
    return () => {
      if (mobileScrollEndTimerRef.current) {
        window.clearTimeout(mobileScrollEndTimerRef.current);
      }
    };
  }, []);

  /* =========================================================
     LOADING
  ========================================================= */

  if (!book?.id) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white">
        Đang tải sách...
      </div>
    );
  }

  /* =========================================================
     EMPTY BOOK
  ========================================================= */

  if (!loadingPages && allPages.length <= 1) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-black px-6 text-center text-white">
        <MenuBook className="mb-4 text-6xl text-white/30" />

        <p className="text-base font-medium">
          Tài liệu chưa có nội dung để đọc.
        </p>

        <button
          type="button"
          onClick={() => router.back()}
          className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90 active:scale-95"
        >
          Quay lại
        </button>
      </div>
    );
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-black text-white">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="relative z-[120] flex min-h-14 shrink-0 items-center justify-between border-b border-white/10 bg-black/90 px-2 py-2 backdrop-blur-xl sm:px-4">
        {/* BACK */}

        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Quay lại"
          className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-2 text-white/90 transition hover:bg-white/10 active:scale-95"
        >
          <ArrowBack fontSize="small" />

          <span className="hidden md:inline">Quay lại</span>
        </button>

        {/* TITLE */}

        <div className="pointer-events-none min-w-0 flex-1 px-2 text-center">
          <h1
            title={book.title}
            className="mx-auto max-w-[70vw] truncate text-sm font-semibold sm:max-w-[760px] sm:text-base"
          >
            {book.title}
          </h1>

          <p className="mt-0.5 text-[10px] font-medium text-white/65 sm:text-xs">
            {isGuestPreview ? "Đang xem thử · tối đa 5 trang" : (originalTotalPages > 0
              ? `${originalTotalPages.toLocaleString("vi-VN")} trang`
              : `${maxContentPageNumber.toLocaleString("vi-VN")} trang`)}
            {isPageLimitActive && !isGuestPreview && (
              <span className="text-amber-300">
                {" · "}Giới hạn đọc{" "}
                {Math.min(
                  Number(book.maxReadablePages),
                  originalTotalPages || Number(book.maxReadablePages),
                ).toLocaleString("vi-VN")}{" "}
                trang
              </span>
            )}
          </p>

          {isMobile && (
            <p className="mt-0.5 truncate text-[10px] text-white/45">
              {currentPage > 0
                ? `Trang ${allPages[currentPage]?.pageNumber ?? ""}`
                : "Bìa tài liệu"}
            </p>
          )}
        </div>

        {/* ===================================================
            DESKTOP ACTIONS
        =================================================== */}

        <div
          ref={noteRef}
          className="hidden shrink-0 items-center gap-1 md:flex"
        >
          <Tooltip label="Tìm kiếm trong sách">
            <button
              type="button"
              onClick={() => setShowSearchPanel(true)}
              aria-label="Tìm kiếm trong sách"
              className="rounded-xl p-2 transition hover:bg-white/10 hover:text-green-400 active:scale-95"
            >
              <Search fontSize="small" />
            </button>
          </Tooltip>

          <Tooltip label="Ghi chú & Highlight">
            <button
              type="button"
              onClick={() => {
                if (!requireLogin()) return;
                setShowNoteMenu((value) => !value);
              }}
              aria-label="Ghi chú và highlight"
              className={`rounded-xl p-2 transition hover:bg-white/10 ${
                highlightMode ? "text-yellow-400" : "text-white/90"
              }`}
            >
              <NoteAlt fontSize="small" />
            </button>
          </Tooltip>

          <Tooltip label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}>
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              className={`rounded-xl p-2 transition hover:bg-white/10 active:scale-95 ${
                isFavorite ? "text-red-500" : "text-white/90 hover:text-red-400"
              }`}
            >
              {isFavorite ? (
                <Favorite fontSize="small" />
              ) : (
                <FavoriteBorder fontSize="small" />
              )}
            </button>
          </Tooltip>

          <Tooltip label="Danh sách trang">
            <button
              type="button"
              onClick={() => setShowPageMenu((value) => !value)}
              aria-label="Danh sách trang"
              className="rounded-xl p-2 transition hover:bg-white/10 hover:text-yellow-400 active:scale-95"
            >
              <MenuBook fontSize="small" />
            </button>
          </Tooltip>

          <Tooltip label="Báo lỗi">
            <button
              type="button"
              onClick={openReport}
              aria-label="Báo lỗi"
              className="rounded-xl p-2 transition hover:bg-white/10 hover:text-red-400 active:scale-95"
            >
              <WarningAmber fontSize="small" />
            </button>
          </Tooltip>
        </div>

        {/* ===================================================
            MOBILE MENU BUTTON
        =================================================== */}

        <button
          type="button"
          onClick={() => setShowMobileTools((value) => !value)}
          aria-label="Mở công cụ đọc sách"
          aria-expanded={showMobileTools}
          className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/10 active:scale-95 md:hidden"
        >
          {showMobileTools ? (
            <Close fontSize="small" />
          ) : (
            <MenuBook fontSize="small" />
          )}
        </button>

        {/* ===================================================
            MOBILE TOOLS
        =================================================== */}

        {showMobileTools && (
          <div className="absolute right-2 top-[calc(100%+8px)] z-[140] w-[calc(100vw-16px)] max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/98 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl md:hidden">
            <div className="grid grid-cols-2 gap-1">
              <MobileToolButton
                icon={<Search fontSize="small" />}
                label="Tìm trong sách"
                onClick={() => {
                  setShowMobileTools(false);

                  setShowSearchPanel(true);
                }}
              />

              <MobileToolButton
                icon={<MenuBook fontSize="small" />}
                label="Danh sách trang"
                onClick={() => {
                  setShowMobileTools(false);

                  setShowPageMenu(true);
                }}
              />

              <MobileToolButton
                icon={
                  isFavorite ? (
                    <Favorite fontSize="small" />
                  ) : (
                    <FavoriteBorder fontSize="small" />
                  )
                }
                label={isFavorite ? "Bỏ yêu thích" : "Yêu thích"}
                danger={isFavorite}
                onClick={() => {
                  setShowMobileTools(false);

                  handleToggleFavorite();
                }}
              />

              <MobileToolButton
                icon={<WarningAmber fontSize="small" />}
                label="Báo lỗi"
                danger
                onClick={() => {
                  setShowMobileTools(false);

                  openReport();
                }}
              />

              <MobileToolButton
                icon={<NoteAlt fontSize="small" />}
                label={highlightMode ? "Tắt highlight" : "Highlight"}
                active={highlightMode}
                onClick={() => {
                  setShowMobileTools(false);
                  if (!requireLogin()) return;
                  setHighlightMode((value) => !value);
                }}
              />

              <MobileToolButton
                icon={<ListAlt fontSize="small" />}
                label="Ghi chú"
                onClick={() => {
                  setShowMobileTools(false);
                  if (!requireLogin()) return;
                  setShowNotePanel(true);
                }}
              />
            </div>
          </div>
        )}

        {/* ===================================================
            DESKTOP NOTE MENU
        =================================================== */}

        {showNoteMenu && isAuthenticated && (
          <div
            ref={noteMenuRef}
            className="absolute right-2 top-[calc(100%+8px)] z-[140] hidden w-64 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl md:block"
          >
            <button
              type="button"
              onClick={() => setHighlightMode((value) => !value)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition hover:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <EditNote fontSize="small" />
                Highlight & ghi chú
              </span>

              <span
                className={`flex h-5 w-9 rounded-full p-0.5 transition ${
                  highlightMode ? "bg-yellow-400" : "bg-zinc-600"
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full bg-white transition ${
                    highlightMode ? "translate-x-4" : ""
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNoteMenu(false);

                setShowNotePanel(true);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-white/5"
            >
              <ListAlt fontSize="small" />
              Xem ghi chú
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNoteMenu(false);

                setHighlightMode(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <Close fontSize="small" />
              Đóng
            </button>
          </div>
        )}
      </header>

      {/* =====================================================
          SEARCH PANEL
      ===================================================== */}

      {showSearchPanel && (
        <div className="absolute inset-x-2 top-16 z-[150] sm:inset-x-auto sm:right-4 sm:w-[420px]">
          <BookSearchPanel
            allPages={allPages}
            onClose={() => {
              setShowSearchPanel(false);

              setSearchKeyword("");
            }}
            onJump={(result) => {
              setSearchKeyword(result.keyword);

              const page = allPages.find(
                (item) => item.pageNumber === result.pageNumber,
              );

              if (page) {
                jumpToPage(page);
              }

              setShowSearchPanel(false);
            }}
          />
        </div>
      )}

      {/* =====================================================
          CONTENT
      ===================================================== */}

      {loadingPages ? (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-zinc-950">
          <div className="text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-white" />

            <p className="text-sm text-white/60">Đang tải sách...</p>
          </div>
        </div>
      ) : isMobile ? (
        /* ===================================================
           MOBILE READER
        =================================================== */

       <main
  ref={mobileScrollRef}
  onCopy={(e) => e.preventDefault()}
  onCut={(e) => e.preventDefault()}
  onContextMenu={(e) => e.preventDefault()}
  className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-zinc-950 px-2 pb-24 pt-3 sm:px-4"
  style={{
    WebkitOverflowScrolling: "touch",
    WebkitUserSelect: "none",
    userSelect: "none",
  }}
>
          {/* =================================================
              MOBILE COVER
          ================================================= */}

          <section
            ref={(element) => setMobilePageRef("cover", element)}
            className="mx-auto mb-4 flex min-h-[calc(100svh-150px)] w-full max-w-2xl scroll-mt-2 flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900 to-black p-5 text-center shadow-2xl sm:p-8"
          >
            {book.imageUrl ? (
              <img
                src={book.imageUrl}
                alt={book.title || "Bìa tài liệu"}
                className="max-h-[52svh] w-auto max-w-[82%] rounded-lg object-contain shadow-2xl"
                loading="eager"
              />
            ) : (
              <div className="flex h-64 w-48 items-center justify-center rounded-lg bg-zinc-800 text-white/30">
                <MenuBook className="text-6xl" />
              </div>
            )}

            <h2 className="mt-5 line-clamp-3 max-w-xl text-base font-semibold leading-6 text-white sm:text-xl">
              {book.title}
            </h2>

            <button
              type="button"
              onClick={enterBook}
              className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg transition hover:bg-white/90 active:scale-[0.98]"
            >
              <PlayArrow fontSize="small" />

              {savedProgressPage > 0
                ? `Đọc tiếp · trang ${savedProgressPage}`
                : "Bắt đầu đọc"}
            </button>

            <p className="mt-4 max-w-sm text-xs leading-5 text-white/45">
              {isGuestPreview
                ? "Bạn có thể đọc thử 5 trang đầu. Đăng nhập để đọc tiếp và lưu tiến độ."
                : "Cuộn dọc để đọc. Tiến độ đọc sẽ được lưu tự động."}
            </p>
          </section>

          {/* =================================================
              CONTENT PAGES
          ================================================= */}

          {allPages
            .filter((page) => page.type === "content")
            .map((page) => (
              <article
                key={page.id}
                ref={(element) => setMobilePageRef(page.id, element)}
                className="
        mx-auto
        mb-4
        w-full
        max-w-3xl
        scroll-mt-2
        overflow-hidden
        rounded-2xl
        border
        border-black/10
        bg-[#fdf6e3]
        text-gray-900
        shadow-xl
      "
              >
                <div className="relative">
                  {/* =====================================================
            NỘI DUNG TRANG
            ===================================================== */}

                  <div
                    className="
            w-full
            overflow-x-auto
            overscroll-x-contain
            px-0
            [-webkit-overflow-scrolling:touch]
          "
                  >
                    <div
                      className="
              min-w-0
              px-4
              py-6
              text-[15px]
              leading-7
              sm:px-8
              sm:py-10
              sm:text-base
              sm:leading-8

              [&_img]:mx-auto
              [&_img]:h-auto
              [&_img]:max-w-full

              [&_table]:!table
              [&_table]:!w-max
              [&_table]:!min-w-full
              [&_table]:border-collapse
              [&_table]:align-middle

              [&_thead]:align-middle
              [&_tbody]:align-middle
              [&_tr]:align-middle

              [&_th]:border
              [&_th]:border-gray-300
              [&_th]:px-2
              [&_th]:py-2
              [&_th]:text-center
              [&_th]:align-middle

              [&_td]:border
              [&_td]:border-gray-300
              [&_td]:px-2
              [&_td]:py-2
              [&_td]:align-middle

              [&_pre]:max-w-full
              [&_pre]:overflow-x-auto

              [&_iframe]:max-w-full

              [&_p]:mb-4

              [&_h1]:mb-5
              [&_h1]:text-xl
              [&_h1]:font-bold

              [&_h2]:mb-4
              [&_h2]:text-lg
              [&_h2]:font-bold

              [&_h3]:mb-3
              [&_h3]:font-semibold

              [&_ul]:my-3
              [&_ul]:list-disc
              [&_ul]:pl-6

              [&_ol]:my-3
              [&_ol]:list-decimal
              [&_ol]:pl-6
            "
                      dangerouslySetInnerHTML={{
                        __html: page.content,
                      }}
                    />
                  </div>

                  {/* =====================================================
            SỐ TRANG
            ===================================================== */}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[#fdf6e3] via-[#fdf6e3]/80 to-transparent pb-3 pt-8">
                    <span className="rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white shadow">
                      Trang {page.pageNumber}
                    </span>
                  </div>
                </div>
              </article>
            ))}

          {loadingMorePages && (
            <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 py-6 text-xs text-white/60">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              Đang tải thêm nội dung...
            </div>
          )}

          {pageLoadError && !loadingMorePages && !isGuestPreview && (
            <div className="mx-auto mb-6 max-w-3xl text-center">
              <button
                type="button"
                onClick={() => void loadNextBatch()}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Tải lại nội dung
              </button>
            </div>
          )}

          {isGuestPreview && maxContentPageNumber >= GUEST_PREVIEW_PAGE_LIMIT ? (
            <div className="mx-auto mb-6 max-w-3xl rounded-2xl border border-blue-400/25 bg-blue-950/70 p-5 text-center shadow-xl">
              <p className="text-sm font-semibold text-white">Bạn đã xem hết 5 trang đọc thử</p>
              <p className="mt-1 text-xs leading-5 text-white/65">Đăng nhập để tiếp tục đọc toàn bộ tài liệu và lưu tiến độ.</p>
              <p  className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500">Đăng nhập để đọc tiếp</p>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl justify-center py-6 text-xs text-white/35">Hết tài liệu</div>
          )}
        </main>
      ) : (
        /* ===================================================
           DESKTOP READER
        =================================================== */

        <main
          className={`relative min-h-0 flex-1 overflow-hidden bg-zinc-900 ${
            highlightMode ? "highlightCursor" : "readOnlyCursor"
          }`}
        >
          {/* PREVIOUS */}

          <button
            type="button"
            onClick={prevPage}
            disabled={currentPage <= 0}
            aria-label="Trang trước"
            className="absolute left-3 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 shadow-lg backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-30 lg:left-[4%]"
          >
            <ChevronLeft />
          </button>

          {/* FLIPBOOK */}

          <div className="flex h-full w-full items-center justify-center">
            <RealPageFlipBook
              pages={allPages}
              bookId={book.id}
              currentPage={currentPage}
              direction={direction}
              highlightMode={highlightMode}
              searchKeyword={searchKeyword}
              onExitHighlight={() => setHighlightMode(false)}
              onNotesChange={(rawNotesByPage) => {
                const normalized = {};

                Object.entries(rawNotesByPage || {}).forEach(
                  ([pageIndex, notes]) => {
                    const page = allPages[Number(pageIndex)];

                    if (!page?.pageNumber) {
                      return;
                    }

                    normalized[page.pageNumber] = (notes || []).map((note) => ({
                      ...note,
                      pageNumber: page.pageNumber,
                    }));
                  },
                );

                setNotesByPage(normalized);
              }}
            />
          </div>

          {/* NEXT */}

          <div className="absolute right-3 top-1/2 z-50 flex -translate-y-1/2 flex-col items-center gap-2 lg:right-[4%]">
            <button
              type="button"
              onClick={nextPage}
              disabled={currentPage >= originalTotalPages || loadingMorePages}
              aria-label="Trang tiếp"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 shadow-lg backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight />
            </button>

            {hasResume && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -4,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="max-w-40 rounded-full bg-black/70 px-3 py-1 text-center text-[11px] text-white/90 shadow-lg"
              >
                Đọc tiếp từ trang {savedProgressPage}
              </motion.div>
            )}
          </div>

          {/* CURRENT PAGE */}

          {currentPage > 0 && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-[11px] text-white/75 backdrop-blur">
              Trang {allPages[currentPage]?.pageNumber}
            </div>
          )}

          
{isGuestPreview && showPreviewGate && (
  <div className="absolute inset-x-4 bottom-5 z-[110] mx-auto max-w-lg rounded-2xl border border-blue-400/30 bg-zinc-950/95 p-5 text-center shadow-2xl backdrop-blur">

    {/* NÚT ĐÓNG */}
    <button
      type="button"
      onClick={() => setShowPreviewGate(false)}
      aria-label="Đóng thông báo"
      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
    >
      <Close fontSize="small" />
    </button>

    <p className="text-base font-semibold text-white">
      Bạn đã xem hết 5 trang đọc thử
    </p>

    <p className="mt-1 text-sm text-white/65">
      Đăng nhập để tiếp tục đọc toàn bộ tài liệu và lưu tiến độ.
    </p>

    <button
      type="button"
      onClick={openLogin}
      className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
    >
      Đăng nhập để đọc tiếp
    </button>
  </div>
)}

        </main>
      )}

      {/* =====================================================
          MOBILE BOTTOM BAR
      ===================================================== */}

      {isMobile && (
        <nav className="fixed inset-x-0 bottom-0 z-[130] border-t border-white/10 bg-black/92 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl">
          <div className="mx-auto grid max-w-xl grid-cols-5 items-center gap-1">
            <MobileBottomButton
              icon={<ChevronLeft fontSize="small" />}
              label="Trước"
              disabled={currentPage <= 0}
              onClick={prevPage}
            />

            <MobileBottomButton
              icon={<MenuBook fontSize="small" />}
              label={
                currentPage > 0
                  ? `Trang ${allPages[currentPage]?.pageNumber ?? ""}`
                  : "Bìa"
              }
              onClick={() => setShowPageMenu(true)}
            />

            {/* CENTER NEXT */}

            <button
              type="button"
              onClick={nextPage}
              disabled={currentPage >= originalTotalPages || loadingMorePages}
              aria-label="Trang tiếp"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-lg transition active:scale-95 disabled:opacity-30"
            >
              <ChevronRight fontSize="small" />
            </button>

            <MobileBottomButton
              icon={<Search fontSize="small" />}
              label="Tìm"
              onClick={() => setShowSearchPanel(true)}
            />

            <MobileBottomButton
              icon={<KeyboardArrowDown fontSize="small" />}
              label="Công cụ"
              onClick={() => setShowMobileTools(true)}
            />
          </div>
        </nav>
      )}

      {/* =====================================================
          NOTE PANEL
      ===================================================== */}

      {showNotePanel && isAuthenticated && (
        <div
          ref={notePanelRef}
          className="pointer-events-none absolute inset-0 z-[200]"
        >
          <div className="pointer-events-auto absolute inset-y-0 right-0 w-full max-w-md">
            <BookNotePanel
              notesByPage={notesByPage}
              currentPages={
                isMobile
                  ? getCurrentContentPages().slice(0, 1)
                  : getCurrentContentPages()
              }
              onClose={() => setShowNotePanel(false)}
              onDelete={(id) => setConfirmDeleteId(id)}
              onJump={(note) => {
                const page = allPages.find(
                  (item) => item.pageNumber === note.pageNumber,
                );

                setShowNotePanel(false);

                if (page) {
                  jumpToPage(page);
                }
              }}
            />
          </div>
        </div>
      )}

      {/* =====================================================
          PAGE MENU
      ===================================================== */}

      {showPageMenu && (
        <div
          ref={pageMenuRef}
          className="absolute right-2 top-16 z-[180] w-[calc(100vw-16px)] max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl sm:right-4 sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h3 className="text-sm font-semibold text-yellow-400">
              Danh sách trang
            </h3>

            <button
              type="button"
              onClick={() => setShowPageMenu(false)}
              aria-label="Đóng danh sách trang"
              className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <Close fontSize="small" />
            </button>
          </div>

          <div className="max-h-[65vh] overflow-y-auto p-3">
            {/* COVER */}

            <button
              type="button"
              onClick={() => {
                const cover = allPages[0];

                setShowPageMenu(false);

                currentPageRef.current = 0;

                setCurrentPage(0);
                setEnteredBook(false);

                if (isMobile && cover) {
                  requestAnimationFrame(() => {
                    scrollToMobilePage(cover, {
                      behavior: "auto",
                      saveProgress: false,
                    });
                  });
                }
              }}
              className={`mb-2 w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                currentPage === 0
                  ? "bg-yellow-500 font-semibold text-black"
                  : "bg-white/5 hover:bg-white/10"
              }`}
            >
              Bìa tài liệu
            </button>

            {/* PAGES */}

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {allPages
                .filter((page) => page.type === "content")
                .map((page) => {
                  const active =
                    page.pageNumber === allPages[currentPage]?.pageNumber;

                  return (
                    <button
                      type="button"
                      key={page.id}
                      onClick={() => jumpToPage(page)}
                      className={`min-h-10 rounded-lg text-sm transition ${
                        active
                          ? "bg-yellow-500 font-semibold text-black"
                          : "bg-white/5 text-white/85 hover:bg-white/10"
                      }`}
                    >
                      {page.pageNumber}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          REPORT MODAL
      ===================================================== */}

      <ReportModal
        open={!!reportTarget}
        targetType="book_page"
        targetId={reportTarget?.id || book.id}
        pageNumber={reportTarget?.pageNumber}
        pages={allPages.filter((page) => page.type === "content")}
        onClose={() => setReportTarget(null)}
      />

      {/* =====================================================
          DELETE NOTE
      ===================================================== */}

      <ConfirmDeleteModal
        open={!!confirmDeleteId}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (!confirmDeleteId) return;

          try {
            await deleteNote(confirmDeleteId);
            toast.success("Đã xóa ghi chú thành công.");
          } catch (error) {
            console.error("Lỗi xóa ghi chú:", error);
            toast.error(
              error?.response?.data?.message ||
                "Không thể xóa ghi chú. Vui lòng thử lại.",
            );
          } finally {
            setConfirmDeleteId(null);
          }
        }}
      />
    </div>
  );
}

/* =========================================================
   MOBILE TOOL BUTTON
========================================================= */

function MobileToolButton({
  icon,
  label,
  onClick,
  active = false,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-left text-sm transition active:scale-[0.98] ${
        active
          ? "bg-yellow-400/15 text-yellow-300"
          : danger
            ? "text-red-300 hover:bg-red-500/10"
            : "text-white/85 hover:bg-white/5"
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
        {icon}
      </span>

      <span className="truncate">{label}</span>
    </button>
  );
}

/* =========================================================
   MOBILE BOTTOM BUTTON
========================================================= */

function MobileBottomButton({ icon, label, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] text-white/65 transition hover:bg-white/5 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-25"
    >
      {icon}

      <span className="max-w-full truncate">{label}</span>
    </button>
  );
}
