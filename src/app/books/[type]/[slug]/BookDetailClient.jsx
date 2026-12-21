"use client";

import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { ReloadIcon } from "@radix-ui/react-icons";
import StarIcon from "@mui/icons-material/Star";
import DescriptionIcon from "@mui/icons-material/Description";

import { useNotifications } from "@/contexts/NotificationContext";
import { AuthContext } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useBookDetail } from "@/hooks/useBookDetail";
import { useRentBook } from "@/hooks/useRentBook";
import { useSimilarBooks } from "@/hooks/useSimilarBooks";

import CommentSection from "@/components/book/CommentSection";
import RatingSection from "@/components/book/RatingSection";
import RelatedBooksSection from "@/components/book/RelatedBooksSection";

import {
  BookIcon,
  CoinIcon,
  CommentIcon,
  DocumentIcon,
  HeartIcon,
  ShareIcon,
} from "@/icons";

const DEFAULT_PAGE = 1;
const RENTAL_PLAN_FALLBACK = "plan-7days";

function getApiError(error, fallback) {
  const payload = error?.response?.data;
  const code = payload?.code;

  const knownErrors = {
    BOOK_READER_LIMIT_REACHED:
      "Số người đọc đồng thời của tài liệu đã đạt giới hạn. Vui lòng thử lại sau.",
    BOOK_READING_SLOTS_NOT_CONFIGURED:
      "Tài liệu chưa được cấu hình đầy đủ vị trí đọc. Vui lòng liên hệ quản trị viên.",
    BOOK_READING_FORMAT_MISMATCH:
      "Bạn đang có phiên đọc ở định dạng khác. Hãy kết thúc phiên hiện tại trước.",
    BOOK_READING_SESSION_NOT_FOUND:
      "Không tìm thấy phiên đọc đang hoạt động. Vui lòng tải lại trang.",
  };

  if (code && knownErrors[code]) return knownErrors[code];

  const message =
    (typeof payload?.message === "string" && payload.message.trim()) ||
    (typeof payload?.title === "string" && payload.title.trim()) ||
    (typeof payload === "string" && payload.trim()) ||
    (typeof error?.message === "string" && error.message.trim());

  return message || fallback;
}
function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("vi-VN");
}

function getBookDescription(book) {
  if (!book) return "";

  const description =
    book.description || book.descriptionShort || book.summary || "";

  return typeof description === "string" ? description.trim() : "";
}

function splitDescriptionIntoParagraphs(value) {
  if (typeof value !== "string" || !value.trim()) return [];

  const normalized = value
    .replace(/\r\n?/g, "\n")
    .replace(/[\t\u00a0]+/g, " ")
    .trim();

  const blocks = normalized
    .split(/\n\s*\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (blocks.length > 1) return blocks;

  return normalized
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỹ“«])/u)
    .map((part) => part.trim())
    .filter(Boolean);
}

function DescriptionText({ value, className = "" }) {
  const paragraphs = splitDescriptionIntoParagraphs(value);

  if (!paragraphs.length) {
    return <p className="text-sm italic text-slate-400">Chưa có nội dung.</p>;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {paragraphs.map((paragraph, index) => (
        <p
          key={`${index}-${paragraph.slice(0, 24)}`}
          className="whitespace-pre-line break-words text-left text-[15px] leading-7 text-slate-700"
        >
          {paragraph}
        </p>
      ))}
    </div>
  );
}


function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Chưa cập nhật";
  }

  if (Array.isArray(value)) {
    return value.length > 0
      ? value.map(displayValue).join(", ")
      : "Chưa cập nhật";
  }

  return String(value);
}

// Chuẩn hóa mã loại hình tài liệu từ API/database sang nhãn tiếng Việt.
// Không dùng book.type vì trường này có thể là ebook/physical (kiểu lưu trữ).
function normalizeDocumentType(value) {
  if (value === null || value === undefined) return "";

  const raw = String(value).trim();
  if (!raw) return "";

  const key = raw
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[\\s_-]+/g, "");

  const labels = {
    sach: "Sách",
    book: "Sách",
    tapchi: "Tạp chí",
    tapchikhoahoc: "Tạp chí khoa học",
    journal: "Tạp chí",
    bao: "Báo",
    newspaper: "Báo",
    kyyeu: "Kỷ yếu hội thảo",
    kyyeuhoithao: "Kỷ yếu hội thảo",
    proceedings: "Kỷ yếu hội thảo",
    tailieudiachi: "Tài liệu địa chí",
    diachi: "Tài liệu địa chí",
    luanvan: "Luận văn",
    luanvanthacsi: "Luận văn thạc sĩ",
    luanan: "Luận án",
    luantiensi: "Luận án tiến sĩ",
    baocao: "Báo cáo",
    tailieuthamkhao: "Tài liệu tham khảo",
    bando: "Bản đồ",
    tranh: "Tranh, ảnh",
    tailieudientu: "Tài liệu điện tử",
  };

  return labels[key] || raw;
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();

        return (
          item?.name ||
          item?.title ||
          item?.fullName ||
          item?.value ||
          ""
        )
          .toString()
          .trim();
      })
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function DetailField({ label, value }) {
  const isMissing = value === null || value === undefined || value === "";

  return (
    <div className="min-w-0 border-b border-slate-100 py-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd
        className={`mt-2 break-words text-[15px] leading-6 font-medium ${
          isMissing ? "italic text-gray-400" : "text-gray-800"
        }`}
      >
        {displayValue(value)}
      </dd>
    </div>
  );
}

function DetailList({ title, items, emptyText }) {
  const values = normalizeList(items);

  return (
    <div className="py-3">
      <h3 className="mb-2 text-sm font-semibold text-gray-700">{title}</h3>

      {values.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {values.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm text-blue-700"
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm italic text-gray-400">
          {emptyText || "Chưa cập nhật"}
        </p>
      )}
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="container mx-auto my-10 animate-pulse px-4 md:px-8">
      <div className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex justify-center">
          <div className="h-[450px] w-[300px] rounded-lg bg-gray-200 sm:h-[480px] sm:w-[320px] md:h-[500px] md:w-[350px]" />
        </div>

        <div className="space-y-4 md:col-span-2">
          <div className="h-8 w-2/3 rounded bg-gray-200" />
          <div className="h-4 w-32 rounded bg-gray-200" />

          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-3 w-full rounded bg-gray-200" />
          ))}

          <div className="mt-6 flex gap-3">
            <div className="h-10 w-32 rounded-lg bg-gray-200" />
            <div className="h-10 w-32 rounded-lg bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TabSkeleton() {
  return (
    <div className="animate-pulse space-y-4 py-6">
      {[1, 2, 3].map((item) => (
        <div key={item} className="border-b border-slate-200 py-4">
          <div className="mb-2 h-4 w-1/3 rounded bg-gray-200" />
          <div className="mb-2 h-3 w-full rounded bg-gray-200" />
          <div className="h-3 w-2/3 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();

  const type = Array.isArray(params?.type) ? params.type[0] : params?.type;

  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const { refreshNow } = useNotifications();
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
  } = useContext(AuthContext);

  const { book, loading, error, refetch } = useBookDetail(type, slug);
  // ==========================================
  // LẤY DANH SÁCH SÁCH TƯƠNG ĐỒNG
  // ==========================================
  const {
    books: similarBooks,
    loading: similarBooksLoading,
    error: similarBooksError,
  } = useSimilarBooks(book?.id, 8);

  const { rentBook, loading: renting } = useRentBook();

  const userId = user?.id || null;
  const userCoins = Number(user?.coins) || 0;

  const { favorites = [], addFavorite, removeFavorite } = useFavorites(userId);

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);

  const [imageError, setImageError] = useState(false);

  const [isReading, setIsReading] = useState(false);
  const [readingFormat, setReadingFormat] = useState(null);

  const [isBorrowed, setIsBorrowed] = useState(false);
  const [borrowDueDate, setBorrowDueDate] = useState(null);
  const [borrowId, setBorrowId] = useState(null);

  const [isRented, setIsRented] = useState(false);
  const [rentalEnd, setRentalEnd] = useState(null);

  const [isReserved, setIsReserved] = useState(false);
  const [queuePosition, setQueuePosition] = useState(null);

  const [membership, setMembership] = useState(null);

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isOpeningBook, setIsOpeningBook] = useState(false);
  const [openingAction, setOpeningAction] = useState(null);
  const [isReturning, setIsReturning] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(null);

  // Tab nội dung thư mục sách
  const [infoTab, setInfoTab] = useState("overview");

  // Giữ riêng tab đánh giá và bình luận hiện tại
  const [activeTab, setActiveTab] = useState("reviews");
  const [tabLoading, setTabLoading] = useState(false);

  const isFavorite = useMemo(
    () => favorites.some((favorite) => favorite.bookId === book?.id),
    [favorites, book?.id],
  );

  const description = useMemo(
    () => getBookDescription(book),
    [book?.description, book?.descriptionShort, book?.summary],
  );

  const hasTextContent = Boolean(book?.hasTextContent);
  const hasPdfContent = Boolean(book?.hasPdfContent);
  const isEbook = book?.type === "ebook";

  const bibliographic = book?.bibliographic || {};

  // documentType là loại hình thư mục (Sách/Báo/Tạp chí...).
  // book.type thường là kiểu nội dung hệ thống (ebook...), không dùng thay thế.
  const documentType = normalizeDocumentType(
    bibliographic.documentType ??
      book?.documentType ??
      book?.documentTypeName ??
      book?.documentTypeLabel
  );

  const authors = normalizeList(
    bibliographic.authors ?? book?.authors ?? book?.author,
  );

  const publishers = normalizeList(
    bibliographic.publishers ?? book?.publishers ?? book?.publisher,
  );

  const categories = normalizeList(
    bibliographic.categories ?? book?.categories ?? book?.category,
  );

  const subjects = normalizeList(bibliographic.subjects ?? book?.subjects);

  const keywords = normalizeList(bibliographic.keywords ?? book?.keywords);

  const marcRecords = Array.isArray(book?.marc21) ? book.marc21 : [];

  const fullDescription =
    typeof book?.description === "string" ? book.description.trim() : "";


  const summary = typeof book?.summary === "string" ? book.summary.trim() : "";

  const canReadText = hasTextContent && isEbook;
  const canReadPdf = hasPdfContent;

  // ==========================================
// CẤU HÌNH GIỚI HẠN SỐ TRANG ĐỌC
// ==========================================
const isPageLimitEnabled =
  book?.isPageLimitEnabled === true ||
  book?.isPageLimitEnabled === 1 ||
  book?.isPageLimitEnabled === "true" ||
  book?.isPageLimitEnabled === "1";

const maxReadablePages = Number(book?.maxReadablePages);

const hasValidPageLimit =
  isPageLimitEnabled &&
  Number.isInteger(maxReadablePages) &&
  maxReadablePages > 0;

// ==========================================
// CẤU HÌNH GIỚI HẠN NGƯỜI ĐỌC ĐỒNG THỜI
// ==========================================
const isConcurrentReadLimitEnabled =
  book?.isConcurrentReadLimitEnabled === true ||
  book?.isConcurrentReadLimitEnabled === 1 ||
  book?.isConcurrentReadLimitEnabled === "true" ||
  book?.isConcurrentReadLimitEnabled === "1";

const parsedMaxConcurrentReaders = Number(book?.maxConcurrentReaders);
const parsedReadingDurationDays = Number(book?.readingDurationDays);

const hasValidConcurrentReadConfig =
  isConcurrentReadLimitEnabled &&
  Number.isInteger(parsedMaxConcurrentReaders) &&
  parsedMaxConcurrentReaders > 0 &&
  Number.isInteger(parsedReadingDurationDays) &&
  parsedReadingDurationDays > 0;

const maxConcurrentReaders = hasValidConcurrentReadConfig
  ? parsedMaxConcurrentReaders
  : null;

const readingDurationDays = hasValidConcurrentReadConfig
  ? parsedReadingDurationDays
  : null;

  // Số người đang đọc và số lượt đọc còn trống
const activeReaders = Math.max(
  0,
  Number(book?.activeReaders) || 0
);

const availableReadingSlots = Math.max(
  0,
  Number(book?.availableReadingSlots) || 0
);

  const requireLogin = useCallback(() => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để sử dụng tính năng này!");
      return false;
    }

    return true;
  }, [isAuthenticated]);

  // ==========================================
  // LẤY DANH SÁCH GÓI THUÊ
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const fetchPlans = async () => {
      setPlansLoading(true);

      try {
        const response = await axiosClient.get("/api/rental-plans");

        if (!cancelled) {
          setPlans(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setPlans([]);
          console.error("Không thể tải gói thuê:", err);
        }
      } finally {
        if (!cancelled) {
          setPlansLoading(false);
        }
      }
    };

    fetchPlans();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // LẤY TRẠNG THÁI ĐỌC, MƯỢN, THUÊ, ĐẶT TRƯỚC
  // ==========================================
  
const fetchReadingStatus = useCallback(
    async (signal) => {
      const isCancelled = () => Boolean(signal?.aborted);

      if (!book?.id || !isAuthenticated) {
        if (isCancelled()) return;

        setIsReading(false);
        setReadingFormat(null);

        setIsBorrowed(false);
        setBorrowDueDate(null);
        setBorrowId(null);

        setIsRented(false);
        setRentalEnd(null);

        setIsReserved(false);
        setQueuePosition(null);
        setMembership(null);

        setLoadingStatus(false);
        return;
      }

      setLoadingStatus(true);

      // Kiểm tra phiên đọc độc lập với trạng thái mượn/thuê.
      const readingTask = axiosClient
        .get(`/api/books/${book.id}/status`, { signal })
        .then((response) => {
          if (isCancelled()) return;

          const data = response.data || {};
          const active = Boolean(data.isReading);

          setIsReading(active);
          setReadingFormat(
            active ? String(data.readingFormat || "").toLowerCase() : null,
          );
        })
        .catch((err) => {
          if (isCancelled()) return;

          console.error("Không thể lấy trạng thái đọc:", err);
          toast.error(
            getApiError(err, "Không thể kiểm tra trạng thái đọc."),
          );
        })
        .finally(() => {
          if (!isCancelled()) setLoadingStatus(false);
        });

      // Giữ nguyên API và cấu trúc dữ liệu mượn/thuê hiện tại.
      const borrowTask = axiosClient
        .get(`/api/borrow/${book.id}/status`, { signal })
        .then((response) => {
          if (isCancelled()) return;

          const data = response.data || {};

          setIsBorrowed(Boolean(data.isBorrowed));
          setBorrowDueDate(data.borrowDueDate || null);
          setBorrowId(data.borrowId || null);

          setIsRented(Boolean(data.isRented));
          setRentalEnd(data.expiredAt || null);

          setIsReserved(Boolean(data.isReserved));
          setQueuePosition(data.queuePosition ?? null);

          setMembership(data.membership || null);
        })
        .catch((err) => {
          if (isCancelled()) return;

          console.error("Không thể lấy trạng thái mượn/thuê:", err);
          toast.error(
            getApiError(err, "Không thể tải trạng thái mượn/thuê."),
          );
        });

      await Promise.allSettled([readingTask, borrowTask]);
    },
    [book?.id, isAuthenticated],
  );

  useEffect(() => {
    if (authLoading) return;

    const controller = new AbortController();
    fetchReadingStatus(controller.signal);

    return () => controller.abort();
  }, [authLoading, fetchReadingStatus]);


  // ==========================================
  // LÀM MỚI DỮ LIỆU SAU THAO TÁC
  // ==========================================
  const refreshBookData = useCallback(async () => {
    await Promise.allSettled([fetchReadingStatus(), refetch(), refreshNow()]);
  }, [fetchReadingStatus, refetch, refreshNow]);

  // ==========================================
  // BẮT ĐẦU ĐỌC TEXT
  // Chỉ điều hướng sau khi backend xác nhận phiên đọc.
  // ==========================================
 
const handleStartReading = async () => {
  // Chờ xác định chính xác trạng thái đăng nhập.
  if (authLoading) return;
  if (isOpeningBook) return;

  if (!canReadText) {
    toast.error("Tài liệu này không có nội dung đọc Text.");
    return;
  }

  // Khách không cần có phiên đọc Text hoặc PDF.
  if (
    isAuthenticated &&
    isReading &&
    readingFormat === "pdf"
  ) {
    toast("Bạn đang đọc PDF. Hãy dừng phiên PDF trước khi đọc Text.");
    return;
  }

  setIsOpeningBook(true);
  setOpeningAction("text");

  try {
    // Khách: xem thử tối đa 5 trang.
    // Không gọi API /read, không tạo UserBookRead.
    if (!isAuthenticated) {
      router.push(
        `/reader/${book.type}/${book.slug}?preview=1`
      );
      return;
    }

    // Người đã đăng nhập: tạo phiên đọc như bình thường.
    const response = await axiosClient.post(
      `/api/books/${book.id}/read`,
      {
        format: "text",
      }
    );

    const confirmedFormat = String(
      response.data?.readingFormat || "text"
    ).toLowerCase();

    if (confirmedFormat !== "text") {
      throw new Error("Backend chưa xác nhận phiên đọc Text.");
    }

    setIsReading(true);
    setReadingFormat("text");

    router.push(`/reader/${book.type}/${book.slug}`);
  } catch (err) {
    toast.error(
      getApiError(
        err,
        "Không thể bắt đầu đọc sách. Vui lòng thử lại."
      )
    );
  } finally {
    setIsOpeningBook(false);
    setOpeningAction(null);
  }
};

  // ==========================================
  // TIẾP TỤC ĐỌC TEXT
  // ==========================================
  const handleContinue = async () => {
    if (!requireLogin()) return;
    if (isOpeningBook) return;

    if (!isReading || readingFormat !== "text") {
      toast("Không tìm thấy phiên đọc Text đang hoạt động. Vui lòng tải lại trang.");
      await fetchReadingStatus();
      return;
    }

    setIsOpeningBook(true);
    setOpeningAction("text");

    try {
      const response = await axiosClient.get(`/api/books/${book.id}/status`);
      const data = response.data || {};

      if (!data.isReading) {
        setIsReading(false);
        setReadingFormat(null);
        toast.error("Phiên đọc đã kết thúc hoặc hết hạn. Vui lòng bấm Đọc ngay.");
        return;
      }

      const currentFormat = String(data.readingFormat || "").toLowerCase();
      if (currentFormat !== "text") {
        setIsReading(true);
        setReadingFormat(currentFormat || null);
        toast.error(
          "Phiên đọc hiện tại không phải Text. Hãy kết thúc phiên hiện tại trước.",
        );
        return;
      }

      const page = Math.max(1, Number(data.lastPage) || DEFAULT_PAGE);
      router.push(`/reader/${book.type}/${book.slug}?last=${page}`);
    } catch (err) {
      toast.error(getApiError(err, "Không thể tiếp tục đọc sách."));
    } finally {
      setIsOpeningBook(false);
      setOpeningAction(null);
    }
  };

  // ==========================================
  // DỪNG PHIÊN ĐỌC
  // ==========================================
 const handleFinishReading = async () => {
  if (!requireLogin()) return;
  if (isOpeningBook) return;

  setIsOpeningBook(true);

  try {
    // Chỉ chờ backend xác nhận kết thúc phiên đọc.
    await axiosClient.post(`/api/books/${book.id}/finish`);

    // Cập nhật giao diện ngay, không chờ các API làm mới.
    setIsReading(false);
    setReadingFormat(null);

    toast.success("Đã dừng đọc.");

    // Làm mới thông tin sách và thông báo ở chế độ nền.
    // Không gọi lại API kiểm tra trạng thái đọc vì đã cập nhật state.
    void Promise.allSettled([
      refetch(),
      refreshNow(),
    ]);
  } catch (err) {
    toast.error(getApiError(err, "Không thể dừng đọc."));
  } finally {
    setIsOpeningBook(false);
  }
};

  // ==========================================
  // BẮT ĐẦU ĐỌC PDF
  // Chỉ điều hướng sau khi backend xác nhận phiên đọc.
  // ==========================================
  
const handleReadPDF = async () => {
  if (authLoading) return;
  if (isOpeningBook) return;

  if (!canReadPdf) {
    toast.error("Tài liệu này không có file PDF.");
    return;
  }

  if (
    isAuthenticated &&
    isReading &&
    readingFormat === "text"
  ) {
    toast("Bạn đang đọc Text. Hãy dừng phiên Text trước khi mở PDF.");
    return;
  }

  setIsOpeningBook(true);
  setOpeningAction("pdf");

  try {
    // Khách: xem thử PDF tối đa 5 trang.
    // Backend trả về PDF đã được cắt trang.
    // Không tạo phiên đọc và không chiếm slot.
    if (!isAuthenticated) {
      router.push(
        `/pdf-reader/${book.type}/${book.slug}?preview=1`
      );
      return;
    }

    // Người đã đăng nhập: tạo phiên đọc PDF.
    const response = await axiosClient.post(
      `/api/books/${book.id}/read`,
      {
        format: "pdf",
      }
    );

    const confirmedFormat = String(
      response.data?.readingFormat || "pdf"
    ).toLowerCase();

    if (confirmedFormat !== "pdf") {
      throw new Error("Backend chưa xác nhận phiên đọc PDF.");
    }

    setIsReading(true);
    setReadingFormat("pdf");

    router.push(`/pdf-reader/${book.type}/${book.slug}`);
  } catch (err) {
    toast.error(
      getApiError(err, "Không thể mở PDF. Vui lòng thử lại.")
    );
  } finally {
    setIsOpeningBook(false);
    setOpeningAction(null);
  }
};


  // ==========================================
  // MƯỢN SÁCH
  // ==========================================
  const handleBorrowBook = async () => {
    if (!requireLogin()) return;

    if (isOpeningBook) return;

    if (isReading && !isBorrowed && !isRented) {
      toast("Hãy dừng phiên đọc trước khi mượn sách.");
      return;
    }

    if (isRented) {
      toast("Bạn đang thuê sách này.");
      return;
    }

    if (isBorrowed) {
      toast("Bạn đã mượn sách này.");
      return;
    }

    const maxConcurrentReading = Number(membership?.maxConcurrentReading) || 0;

    const remainingReadingSlots =
      Number(membership?.remainingReadingSlots) || 0;

    const remainingBooksPerMonth =
      Number(membership?.remainingBooksPerMonth) || 0;

    if (maxConcurrentReading <= 0) {
      setShowBorrowModal(false);
      setShowUpgradeModal("borrow");
      return;
    }

    if (remainingReadingSlots <= 0) {
      toast.error("Bạn đã hết lượt đọc đồng thời.");
      return;
    }

    if (membership?.maxBooksPerMonth > 0 && remainingBooksPerMonth <= 0) {
      toast.error("Bạn đã hết lượt mượn trong tháng.");
      return;
    }

    setIsOpeningBook(true);

    try {
      await axiosClient.post("/api/borrow", {
        bookId: book.id,
        format: "ebook",
      });

      toast.success("Mượn sách thành công.");
      setShowBorrowModal(false);

      await refreshBookData();
    } catch (err) {
      toast.error(getApiError(err, "Không thể mượn sách."));
    } finally {
      setIsOpeningBook(false);
    }
  };

  // ==========================================
  // TRẢ SÁCH
  // ==========================================
  const handleReturnBook = async () => {
    if (!requireLogin()) return;

    if (!borrowId) {
      toast.error("Không tìm thấy thông tin lượt mượn.");
      return;
    }

    if (isReturning) return;

    setIsReturning(true);

    try {
      await axiosClient.post(`/api/borrow/return/${borrowId}`);

      toast.success("Đã trả sách thành công.");

      setIsBorrowed(false);
      setBorrowDueDate(null);
      setBorrowId(null);

      await refreshBookData();
    } catch (err) {
      toast.error(getApiError(err, "Không thể trả sách."));
    } finally {
      setIsReturning(false);
    }
  };

  // ==========================================
  // THUÊ SÁCH
  // ==========================================
  const handleRentBook = async (planId) => {
    if (!requireLogin()) return;

    if (isReading) {
      toast("Bạn đang đọc sách này. Hãy dừng đọc trước khi thuê.");
      return;
    }

    if (isBorrowed) {
      toast("Bạn đang mượn sách này, không thể thuê.");
      return;
    }

    if (isReserved) {
      toast("Bạn đang trong hàng chờ mượn sách.");
      return;
    }

    if (isOpeningBook || renting) return;

    try {
      const result = await rentBook(book.id, planId || RENTAL_PLAN_FALLBACK);

      toast.success(result?.message || "Thuê sách thành công.");

      setIsRented(true);
      setRentalEnd(result?.expireDate || null);

      setShowPlanModal(false);
      setSelectedPlan(null);

      await refreshBookData();
    } catch (err) {
      toast.error(getApiError(err, "Không thể thuê sách."));
    }
  };

  // ==========================================
  // ĐẶT TRƯỚC SÁCH
  // ==========================================
  const handleReserveBook = async () => {
    if (!requireLogin()) return;
    if (isReserving) return;

    setIsReserving(true);

    try {
      await axiosClient.post("/api/borrow/reserve", {
        bookId: book.id,
      });

      toast.success("Đặt trước sách thành công.");
      setShowReserveModal(false);

      await refreshBookData();
    } catch (err) {
      toast.error(getApiError(err, "Không thể đặt trước sách."));
    } finally {
      setIsReserving(false);
    }
  };

  // ==========================================
  // YÊU THÍCH
  // ==========================================
  const handleToggleFavorite = async () => {
    if (!requireLogin()) return;
    if (isTogglingFavorite) return;

    setIsTogglingFavorite(true);

    try {
      if (isFavorite) {
        await removeFavorite(book.id);
        toast.success("Đã xoá khỏi danh sách yêu thích.");
      } else {
        await addFavorite(book.id);
        toast.success("Đã thêm vào danh sách yêu thích.");
      }
    } catch (err) {
      toast.error(getApiError(err, "Không thể cập nhật yêu thích."));
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  const handleOpenBorrowModal = () => {
    if (!requireLogin()) return;

    if (isReading) {
      toast("Hãy dừng đọc trước khi mượn sách.");
      return;
    }

    if (isRented) {
      toast("Bạn đang thuê sách này.");
      return;
    }

    if (isBorrowed) {
      toast("Bạn đã mượn sách này.");
      return;
    }

    if (isReserved) {
      if (Number(queuePosition) === 1 && Number(book.quantity) > 0) {
        setShowBorrowModal(true);
        return;
      }

      if (Number(queuePosition) === 1 && Number(book.quantity) <= 0) {
        toast("Bạn đang đứng đầu hàng chờ. Vui lòng đợi sách được trả.");
        return;
      }

      toast("Bạn đang trong hàng chờ mượn sách.");
      return;
    }

    if (Number(book.quantity) <= 0) {
      const canReserve = Number(membership?.maxReservations) > 0;

      if (!canReserve) {
        setShowUpgradeModal("reserve");
        return;
      }

      setShowReserveModal(true);
      return;
    }

    const canBorrow = Number(membership?.maxBorrowPhysical) > 0;

    if (!canBorrow) {
      setShowUpgradeModal("borrow");
      return;
    }

    if (Number(membership?.remainingReadingSlots) <= 0) {
      toast.error("Bạn đã hết lượt mượn/đọc còn lại.");
      return;
    }

    setShowBorrowModal(true);
  };

  const handleShare = async () => {
    const shareData = {
      title: book?.title || "Tài liệu thư viện",
      url: typeof window !== "undefined" ? window.location.href : "",
    };

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (
        shareData.url &&
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(shareData.url);
        toast.success("Đã sao chép liên kết tài liệu.");
        return;
      }

      toast.error("Trình duyệt không hỗ trợ chia sẻ liên kết.");
    } catch (error) {
      if (error?.name !== "AbortError") {
        toast.error("Không thể chia sẻ tài liệu lúc này.");
      }
    }
  };

  const changeTab = (tab) => {
    if (activeTab === tab) return;

    setTabLoading(true);
    setActiveTab(tab);

    // Không cần setTimeout để giả lập tải dữ liệu.
    // Nội dung tab sẽ được hiển thị ngay sau lần render kế tiếp.
    setTabLoading(false);
  };

  if (loading || authLoading) {
    return <BookDetailSkeleton />;
  }

  if (error || !book) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <p className="text-red-500">
          Không tìm thấy sách hoặc sách đã bị gỡ khỏi hệ thống.
        </p>

        <button
          type="button"
          onClick={() => router.back()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Quay lại
        </button>
      </div>
    );
  }

  const imageUrl = !imageError ? book.imageUrl : null;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)] xl:gap-10">
        {/* ẢNH BÌA */}
        <div className="flex justify-center lg:sticky lg:top-24">
          <div className="relative inline-block w-full max-w-[280px]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Bìa sách ${book.title}`}
                loading="eager"
                decoding="async"
                onError={() => setImageError(true)}
                className="h-auto max-h-[520px] w-full rounded-xl border border-slate-200 bg-white object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-center text-slate-500">
                <div>
                  <DocumentIcon />
                  <p className="mt-2 text-sm">Chưa có ảnh bìa</p>
                </div>
              </div>
            )}

           
          </div>
        </div>

        {/* THÔNG TIN SÁCH */}
        <div className="min-w-0 text-left">
          {/* THÔNG TIN MƯỢN */}
          {isBorrowed && borrowDueDate && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-left text-sm">
              <div>
                <p className="font-semibold text-blue-700">
                  Bạn đang mượn sách này
                </p>

                <p className="mt-1 text-xs text-gray-600">
                  Hạn trả: {formatDate(borrowDueDate)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleReturnBook}
                disabled={isReturning}
                className="shrink-0 rounded-lg bg-slate-600 px-4 py-2 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isReturning ? "Đang trả..." : "Trả sách"}
              </button>
            </div>
          )}

          {/* THÔNG TIN ĐẶT TRƯỚC */}
          {isReserved && !isBorrowed && (
            <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-amber-700">
                  Bạn đã đặt trước sách này
                </p>

                <span className="rounded-full bg-amber-200 px-2 py-1 text-xs text-amber-800">
                  Đang chờ
                </span>
              </div>

              {queuePosition != null && (
                <p className="text-gray-700">
                  Vị trí hàng chờ: <b>#{queuePosition}</b>
                </p>
              )}

              {Number(queuePosition) === 1 && Number(book.quantity) <= 0 && (
                <p className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700">
                  Bạn đang đứng đầu hàng chờ. Hệ thống sẽ thông báo khi sách
                  được trả.
                </p>
              )}

              {Number(queuePosition) === 1 && Number(book.quantity) > 0 && (
                <p className="rounded-lg border border-green-200 bg-green-50 p-2 text-green-700">
                  Sách đã sẵn sàng. Bạn có thể tiến hành mượn.
                </p>
              )}

              {Number(queuePosition) > 1 && (
                <p className="text-xs text-gray-600">
                  Chúng tôi sẽ thông báo khi đến lượt bạn.
                </p>
              )}
            </div>
          )}

          {/* GIỚI THIỆU SÁCH */}
          {/* THÔNG TIN VÀ MÔ TẢ THƯ MỤC */}
          <section className="mb-8 mt-0 min-w-0 border-b border-slate-200 bg-white">
            {/* TÊN SÁCH VÀ ĐÁNH GIÁ: CÙNG MỘT KHUNG */}
            <div className="border-b border-slate-200 pb-6 pt-0 sm:pb-7">
              <h1 className="m-0 break-words text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                {book.title}
              </h1>

             
<div className="mt-3 flex flex-wrap items-center gap-2">
  <StarIcon sx={{ color: "#facc15", fontSize: 22 }} />

  <span className="font-semibold text-slate-900">
    {Number(book.averageRating || 0).toFixed(1)}
  </span>

  <span className="text-sm text-gray-500">
    ({Number(book.ratingCount || 0)} đánh giá)
  </span>
</div>

{/* THÔNG TIN GIỚI HẠN SỐ TRANG */}
{hasValidPageLimit && (
  <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
      <DocumentIcon />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-bold text-amber-900">
          Tài liệu có giới hạn số trang đọc
        </p>

        <span className="rounded-full bg-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800">
          Có giới hạn
        </span>
      </div>

      <p className="mt-1 text-sm leading-6 text-amber-800">
        Tài liệu này được cấu hình giới hạn tối đa{" "}
        <strong>
          {maxReadablePages.toLocaleString("vi-VN")} trang
        </strong>{" "}
        đọc.
      </p>
    </div>
  </div>
)}



{/* THÔNG TIN GIỚI HẠN NGƯỜI ĐỌC ĐỒNG THỜI */}
{hasValidConcurrentReadConfig && (
  <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
      <BookIcon css="size-5" />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-bold text-blue-900">
          Quy định lượt đọc trực tuyến
        </p>

        <span className="rounded-full bg-blue-200 px-2.5 py-1 text-xs font-semibold text-blue-800">
          Có giới hạn
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-blue-100 bg-white p-3">
          <p className="text-xs text-slate-500">
            Người đang đọc
          </p>
          <p className="mt-1 text-lg font-bold text-blue-700">
            {activeReaders.toLocaleString("vi-VN")}
            <span className="ml-1 text-sm font-medium text-slate-500">
              / {maxConcurrentReaders.toLocaleString("vi-VN")} người
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-blue-100 bg-white p-3">
          <p className="text-xs text-slate-500">
            Lượt đọc còn trống
          </p>
          <p
            className={`mt-1 text-lg font-bold ${
              availableReadingSlots > 0
                ? "text-emerald-600"
                : "text-red-600"
            }`}
          >
            {availableReadingSlots.toLocaleString("vi-VN")}
            <span className="ml-1 text-sm font-medium text-slate-500">
              lượt
            </span>
          </p>
        </div>

        <div className="sm:col-span-2">
          <p className="text-sm leading-6 text-blue-900">
            Thời hạn mỗi phiên đọc:{" "}
            <strong>
              {readingDurationDays.toLocaleString("vi-VN")} ngày
            </strong>
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            Khi hết thời hạn, phiên đọc sẽ tự động kết thúc
            và lượt đọc được giải phóng.
          </p>
        </div>
      </div>

      {availableReadingSlots <= 0 && (
        <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-700">
          Tài liệu hiện đã hết lượt đọc đồng thời. Vui lòng quay lại sau.
        </p>
      )}
    </div>
  </div>
)}


            </div>

            {/* CÁC TAB THÔNG TIN */}
            <div
              role="tablist"
              aria-label="Thông tin tài liệu"
              className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-0 scrollbar-thin"
            >
              {[
                { id: "overview", label: "Tổng quan" },
                { id: "description", label: "Mô tả chi tiết" },
                { id: "bibliographic", label: "Thông tin thư mục" },
                { id: "marc21", label: "MARC21" },
                { id: "subjects", label: "Tác giả & chủ đề" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`book-info-tab-${tab.id}`}
                  aria-selected={infoTab === tab.id}
                  aria-controls={`book-info-panel-${tab.id}`}
                  onClick={() => setInfoTab(tab.id)}
                  className={`shrink-0 border-b-[3px] px-4 py-4 text-sm font-semibold transition-colors ${
                    infoTab === tab.id
                      ? "border-blue-600 bg-white text-blue-700"
                      : "border-transparent text-gray-500 hover:text-blue-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              id={`book-info-panel-${infoTab}`}
              aria-labelledby={`book-info-tab-${infoTab}`}
              className="min-h-[180px] py-6 sm:py-8"
            >
              {/* TAB 1: TỔNG QUAN */}
              {infoTab === "overview" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="mb-2 text-base font-bold text-gray-900">
                      Giới thiệu
                    </h3>

                    {summary || fullDescription || description ? (
                      <DescriptionText
                        value={summary || fullDescription || description}
                      />
                    ) : (
                      <p className="text-sm italic text-gray-400">
                        Chưa có thông tin giới thiệu cho tài liệu này.
                      </p>
                    )}
                  </div>

                  {keywords.length > 0 && (
                    <DetailList title="Từ khóa" items={keywords} />
                  )}
                </div>
              )}

              {/* TAB 2: MÔ TẢ CHI TIẾT */}
              {infoTab === "description" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-3 text-base font-bold text-gray-900">
                      Mô tả tài liệu
                    </h3>

                    {fullDescription || description ? (
                      <DescriptionText
                        value={fullDescription || description}
                      />
                    ) : (
                      <p className="text-sm italic text-gray-400">
                        Chưa có mô tả chi tiết cho tài liệu này.
                      </p>
                    )}
                  </div>

                  {summary && (
                    <div className="border-t pt-5">
                      <h3 className="mb-3 text-base font-bold text-gray-900">
                        Nội dung tóm tắt
                      </h3>

                      <DescriptionText value={summary} />
                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: THÔNG TIN THƯ MỤC */}
              {infoTab === "bibliographic" && (
                <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  <DetailField label="Nhan đề" value={book?.title} />

                  <DetailField
                    label="Tác giả"
                    value={authors.length ? authors : book?.author}
                  />

                  <DetailField
                    label="Chủ đề / thể loại"
                    value={categories.length ? categories : book?.category}
                  />

                

                  <DetailField
                    label="ISBN"
                    value={bibliographic.isbn ?? book?.isbn}
                  />

                  <DetailField
                    label="Loại hình tài liệu"
                    value={documentType || undefined}
                  />

                  <DetailField
                    label="Ngôn ngữ"
                    value={bibliographic.language ?? book?.language}
                  />

                  <DetailField label="Nhà xuất bản" value={publishers} />

                  <DetailField
                    label="Nơi xuất bản"
                    value={
                      bibliographic.placeOfPublication ??
                      book?.placeOfPublication
                    }
                  />

                  <DetailField
                    label="Năm xuất bản"
                    value={bibliographic.publishYear ?? book?.publishYear}
                  />

                  <DetailField
                    label="Ngày phát hành"
                    value={
                      formatDate(
                        bibliographic.releaseDate ?? book?.releaseDate,
                      ) || undefined
                    }
                  />

                  <DetailField
                    label="Lần xuất bản"
                    value={bibliographic.edition ?? book?.edition}
                  />

                  <DetailField
                    label="Số trang"
                    value={bibliographic.totalPages ?? book?.totalPages}
                  />

                  <DetailField
                    label="Mô tả vật lý"
                    value={
                      bibliographic.physicalDescription ??
                      book?.physicalDescription
                    }
                  />

                  <DetailField
                    label="Mã phân loại Dewey"
                    value={bibliographic.deweyCode ?? book?.deweyCode}
                  />

                  <DetailField
                    label="Ký hiệu xếp giá"
                    value={bibliographic.callNumber ?? book?.callNumber}
                  />

                  <DetailField
                    label="Cutter"
                    value={bibliographic.cutterNumber ?? book?.cutterNumber}
                  />

                  <DetailField
                    label="Số đăng ký cá biệt"
                    value={
                      bibliographic.accessionNumber ?? book?.accessionNumber
                    }
                  />
                </dl>
              )}

              {/* TAB 4: MARC21 */}
              {infoTab === "marc21" && (
                <div>
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                      Bản ghi MARC21
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Các trường thư mục được sắp xếp theo thứ tự của bản ghi do
                      API cung cấp.
                    </p>
                  </div>

                  {marcRecords.length > 0 ? (
                    <div className="divide-y divide-slate-200">
                      {marcRecords.map((record, recordIndex) => {
                        const fields = Array.isArray(record.fields)
                          ? record.fields
                          : Array.isArray(record.subfields)
                            ? record.subfields
                            : [];

                        return (
                          <div
                            key={`${record.tag || "field"}-${record.sortOrder ?? recordIndex}-${recordIndex}`}
                            className="overflow-hidden py-2"
                          >
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-100 bg-transparent px-0 py-3">
                              <span className="rounded-md bg-blue-100 px-3 py-1 font-mono text-sm font-bold text-blue-800">
                                {displayValue(record.tag)}
                              </span>

                              <span className="text-xs text-gray-500">
                                Chỉ thị 1: {displayValue(record.indicator1)}
                              </span>

                              <span className="text-xs text-gray-500">
                                Chỉ thị 2: {displayValue(record.indicator2)}
                              </span>
                            </div>

                            {fields.length > 0 ? (
                              <div className="divide-y divide-slate-100">
                                {fields.map((field, fieldIndex) => (
                                  <div
                                    key={`${field.code || "subfield"}-${field.sortOrder ?? fieldIndex}-${fieldIndex}`}
                                    className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[70px_minmax(0,1fr)]"
                                  >
                                    <div>
                                      <span className="inline-block rounded bg-gray-100 px-2 py-1 font-mono text-sm font-semibold text-gray-700">
                                        ${displayValue(field.code)}
                                      </span>
                                    </div>

                                    <p className="whitespace-pre-line break-words text-sm leading-6 text-gray-700">
                                      {displayValue(field.value)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="px-4 py-3 text-sm italic text-gray-400">
                                Trường này chưa có trường con.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center">
                      <DocumentIcon />

                      <p className="mt-3 font-medium text-gray-700">
                        Chưa có dữ liệu MARC21
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Tài liệu chưa được bổ sung bản ghi MARC21 hoặc API chưa
                        trả về dữ liệu này.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: TÁC GIẢ VÀ CHỦ ĐỀ */}
              {infoTab === "subjects" && (
                <div className="divide-y divide-slate-100">
                  <DetailList
                    title="Tác giả"
                    items={authors}
                    emptyText="Chưa có thông tin tác giả."
                  />

                  <DetailList
                    title="Nhà xuất bản"
                    items={publishers}
                    emptyText="Chưa có thông tin nhà xuất bản."
                  />

                  <DetailList
                    title="Chủ đề / thể loại"
                    items={categories}
                    emptyText="Chưa có thông tin chủ đề hoặc thể loại."
                  />

                  <DetailList
                    title="Chủ đề"
                    items={subjects}
                    emptyText="Chưa có thông tin chủ đề."
                  />

                  <DetailList
                    title="Từ khóa"
                    items={keywords}
                    emptyText="Chưa có từ khóa."
                  />
                </div>
              )}
            </div>
          </section>

          <div className="my-6 h-px bg-gradient-to-r from-slate-200 via-slate-300 to-transparent" />

          {/* NÚT HÀNH ĐỘNG: mỗi nút chỉ hiển thị loading của chính nó */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            {/* ĐỌC TEXT */}
            {canReadText &&
              (loadingStatus ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-500"
                >
                  <ReloadIcon className="animate-spin" />
                  Đang kiểm tra...
                </button>
              ) : isReading && readingFormat === "text" ? (
                <>
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={isOpeningBook}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-wait disabled:opacity-60"
                  >
                    {openingAction === "text" ? (
                      <>
                        <ReloadIcon className="animate-spin" /> Đang mở...
                      </>
                    ) : (
                      "Tiếp tục đọc"
                    )}
                  </button>
                  {!isBorrowed && !isRented && (
                    <button
                      type="button"
                      onClick={handleFinishReading}
                      disabled={isOpeningBook}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60"
                    >
                      Dừng đọc
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStartReading}
                  disabled={isOpeningBook}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-wait disabled:opacity-60"
                >
                  {openingAction === "text" ? (
                    <>
                      <ReloadIcon className="animate-spin" /> Đang mở sách...
                    </>
                  ) : (
                    <>
                      <BookIcon css="size-5" /> Đọc ngay
                    </>
                  )}
                </button>
              ))}

            {/* MƯỢN / TRẢ SÁCH */}
            {isBorrowed && (
              <button
                type="button"
                onClick={handleReturnBook}
                disabled={isReturning}
                className="rounded-lg bg-slate-600 px-6 py-3 font-bold text-white shadow transition hover:bg-slate-700 disabled:opacity-50"
              >
                {isReturning ? "Đang trả..." : "Trả sách"}
              </button>
            )}

            {/* Nút MƯỢN SÁCH được ẩn tạm thời, giữ code để bật lại khi cần.
                <button
                  type="button"
                  onClick={handleOpenBorrowModal}
                  disabled={
                    isReading ||
                    isRented ||
                    (isReserved && Number(queuePosition) > 1) ||
                    (isReserved &&
                      Number(queuePosition) === 1 &&
                      Number(book.quantity) <= 0)
                  }
                  className={`inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-indigo-100 ${
                    isReading || isRented || isReserved
                      ? "cursor-not-allowed bg-gray-400 text-white"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  <BookIcon css="size-6" />
                  <div className="ml-2 flex flex-col text-left leading-tight">
                    <span>
                      {isReading
                        ? "Đang đọc"
                        : isRented
                          ? "Đang thuê"
                          : isReserved
                            ? "Đang chờ"
                            : Number(book.quantity) <= 0
                              ? "Đặt trước"
                              : "Mượn sách"}
                    </span>
                    {isReserved && queuePosition != null && (
                      <span className="text-xs opacity-80">
                        Vị trí #{queuePosition}
                      </span>
                    )}
                  </div>
                </button>
                */}

            {/* ĐỌC PDF */}
            {canReadPdf && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReadPDF}
                  disabled={isOpeningBook}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100 disabled:cursor-wait disabled:opacity-60"
                >
                  {openingAction === "pdf" ? (
                    <>
                      <ReloadIcon className="animate-spin" />
                      <span>Đang mở PDF...</span>
                    </>
                  ) : (
                    <>
                      <DocumentIcon />
                      <span>
                        {isReading && readingFormat === "pdf"
                          ? "Tiếp tục đọc PDF"
                          : "Đọc PDF"}
                      </span>
                    </>
                  )}
                </button>

                {isReading &&
                  readingFormat === "pdf" &&
                  !isBorrowed &&
                  !isRented && (
                    <button
                      type="button"
                      onClick={handleFinishReading}
                      disabled={isOpeningBook}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
                    >
                      Dừng đọc
                    </button>
                  )}
              </div>
            )}

            {/* Nút THUÊ SÁCH được ẩn tạm thời, giữ code để bật lại khi cần.
            <button
              type="button"
              onClick={() => {
                if (!requireLogin()) return;

                if (isReading) {
                  toast("Bạn đang đọc sách này, không thể thuê.");
                  return;
                }

                if (isBorrowed) {
                  toast("Bạn đang mượn sách này, không thể thuê.");
                  return;
                }

                if (isReserved) {
                  toast("Bạn đang trong hàng chờ mượn sách.");
                  return;
                }

                setShowPlanModal(true);
              }}
              disabled={isReading || isBorrowed || isReserved || renting}
              className={`inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-yellow-100 ${
                isReading || isBorrowed || isReserved
                  ? "cursor-not-allowed bg-gray-400 text-white"
                  : isRented
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-yellow-500 text-white hover:bg-yellow-600"
              }`}
            >
              <CoinIcon css="size-6" />

              <div className="ml-2 flex flex-col text-left leading-tight">
                <span>{isRented ? "Gia hạn" : "Thuê sách"}</span>

                {isRented && rentalEnd && (
                  <span className="text-xs opacity-80">
                    Hết hạn: {formatDate(rentalEnd)}
                  </span>
                )}
              </div>
            </button>
            */}

            {/* MẠNG XÃ HỘI */}
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={isTogglingFavorite}
                aria-pressed={isFavorite}
                className={`flex flex-col items-center rounded-xl px-2 py-1 transition disabled:opacity-50 ${
                  isFavorite
                    ? "bg-slate-100 text-red-500"
                    : "hover:bg-slate-100 hover:text-red-500"
                }`}
              >
                <HeartIcon css="size-6" />
                <span className="text-xs">
                  {isTogglingFavorite
                    ? "Đang xử lý..."
                    : isFavorite
                      ? "Đã thích"
                      : "Yêu thích"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex flex-col items-center rounded-xl px-2 py-1 transition hover:bg-slate-100 hover:text-blue-500"
              >
                <ShareIcon />
                <span className="text-xs">Chia sẻ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireLogin()) return;

                  document
                    .getElementById("interaction-section")
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });

                  changeTab("comments");
                }}
                className="flex flex-col items-center rounded-xl px-2 py-1 transition hover:bg-slate-100 hover:text-green-500"
              >
                <CommentIcon />
                <span className="text-xs">Bình luận</span>
              </button>
            </div>
          </div>

          {/* ĐÁNH GIÁ VÀ BÌNH LUẬN */}
          <section id="interaction-section" className="mt-8 scroll-mt-24">
            <div className="mb-6 flex border-b">
              <button
                type="button"
                onClick={() => changeTab("reviews")}
                className={`px-4 py-2 font-semibold transition ${
                  activeTab === "reviews"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-gray-500 hover:text-blue-600"
                }`}
              >
                Đánh giá
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireLogin()) return;
                  changeTab("comments");
                }}
                className={`px-4 py-2 font-semibold transition ${
                  activeTab === "comments"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-gray-500 hover:text-blue-600"
                }`}
              >
                Bình luận
              </button>
            </div>

            {tabLoading ? (
              <TabSkeleton />
            ) : activeTab === "reviews" ? (
              <RatingSection
                bookId={book.id}
                refetchBook={refetch}
                isRefreshing={false}
              />
            ) : (
              <CommentSection bookId={book.id} />
            )}
          </section>
        </div>
      </div>

      {/* TÀI LIỆU LIÊN QUAN */}
      <RelatedBooksSection
        books={similarBooks}
        loading={similarBooksLoading}
        error={similarBooksError}
        onSelect={(item) => {
          if (item?.type && item?.slug) {
            router.push(
              `/books/${encodeURIComponent(item.type)}/${encodeURIComponent(item.slug)}`,
            );
          }
        }}
      />

      {/* ======================================
          MODAL THUÊ SÁCH
      ====================================== */}
      {showPlanModal && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => {
            setShowPlanModal(false);
            setSelectedPlan(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rental-modal-title"
            className="flex max-h-[85vh] w-full max-w-sm flex-col rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b px-5 pb-3 pt-5 text-center">
              <p className="text-sm text-gray-500">Số dư hiện tại</p>

              <p className="text-xl font-bold text-yellow-600">
                {userCoins.toLocaleString("vi-VN")} xu
              </p>

              <h2 id="rental-modal-title" className="mt-2 font-semibold">
                {isRented ? "Gia hạn thuê" : "Chọn gói thuê"}
              </h2>
            </div>

            <div className="space-y-2 overflow-y-auto px-5 py-3">
              {plansLoading ? (
                <p className="py-5 text-center text-sm text-gray-500">
                  Đang tải gói thuê...
                </p>
              ) : plans.length === 0 ? (
                <p className="py-5 text-center text-sm text-gray-500">
                  Hiện chưa có gói thuê khả dụng.
                </p>
              ) : (
                plans.map((plan) => {
                  const coins = Number(plan.coins) || 0;
                  const enough = userCoins >= coins;
                  const selected = selectedPlan?.id === plan.id;

                  return (
                    <button
                      type="button"
                      key={plan.id}
                      disabled={!enough}
                      onClick={() => {
                        if (enough) setSelectedPlan(plan);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left text-sm transition ${
                        !enough
                          ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60"
                          : selected
                            ? "border-yellow-500 bg-yellow-50"
                            : "border-gray-200 hover:border-yellow-400"
                      }`}
                    >
                      <span>
                        {!enough && (
                          <span className="block text-[11px] text-red-500">
                            Không đủ xu
                          </span>
                        )}

                        <span className="block font-medium">{plan.name}</span>

                        <span className="block text-xs text-gray-500">
                          {plan.days} ngày
                        </span>
                      </span>

                      <span className="shrink-0 font-semibold text-yellow-600">
                        {coins.toLocaleString("vi-VN")} xu
                      </span>
                    </button>
                  );
                })
              )}

              {plans.length > 0 &&
                plans.every(
                  (plan) => userCoins < (Number(plan.coins) || 0),
                ) && (
                  <button
                    type="button"
                    onClick={() => router.push("/nap-xu")}
                    className="mt-2 w-full rounded-lg bg-green-600 py-2 text-sm font-medium text-white hover:bg-green-700"
                  >
                    Nạp xu
                  </button>
                )}
            </div>

            <div className="flex gap-2 border-t p-3">
              <button
                type="button"
                onClick={() => {
                  setShowPlanModal(false);
                  setSelectedPlan(null);
                }}
                className="flex-1 rounded-lg bg-gray-100 py-2 text-sm hover:bg-gray-200"
              >
                Huỷ
              </button>

              <button
                type="button"
                disabled={!selectedPlan || renting}
                onClick={() => handleRentBook(selectedPlan?.id)}
                className="flex-1 rounded-lg bg-yellow-500 py-2 text-sm font-semibold text-white hover:bg-yellow-600 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {renting ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================
          MODAL ĐẶT TRƯỚC
      ====================================== */}
      {showReserveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reserve-modal-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 id="reserve-modal-title" className="mb-1 text-lg font-bold">
              Sách tạm hết
            </h3>

            <p className="mb-3 text-xs text-gray-400">
              Chúng tôi sẽ thông báo khi sách sẵn sàng.
            </p>

            <p className="mb-4 text-sm text-gray-500">
              Bạn sẽ được xếp vào hàng chờ. Hệ thống sẽ thông báo khi đến lượt
              bạn.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowReserveModal(false)}
                disabled={isReserving}
                className="flex-1 rounded bg-gray-200 py-2 disabled:opacity-50"
              >
                Huỷ
              </button>

              <button
                type="button"
                onClick={handleReserveBook}
                disabled={isReserving}
                className="flex-1 rounded bg-indigo-600 py-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isReserving ? "Đang đặt..." : "Đặt trước"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================
          MODAL NÂNG CẤP GÓI
      ====================================== */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upgrade-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 id="upgrade-modal-title" className="mb-2 text-lg font-bold">
              {showUpgradeModal === "borrow"
                ? "Gói hiện tại không hỗ trợ mượn sách"
                : "Gói hiện tại không hỗ trợ đặt trước sách"}
            </h3>

            <p className="mb-5 text-sm text-gray-500">
              {showUpgradeModal === "borrow"
                ? "Hãy nâng cấp gói thành viên để sử dụng quyền mượn sách."
                : "Hãy nâng cấp gói thành viên để sử dụng quyền đặt trước sách."}
            </p>

            <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm">
              <p className="font-semibold">Quyền lợi thành viên</p>

              <ul className="mt-1 space-y-1 text-gray-600">
                <li>• Mượn sách điện tử</li>
                <li>• Mượn sách vật lý</li>
                <li>• Đặt trước khi hết sách</li>
              </ul>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(null)}
                className="flex-1 rounded-lg bg-gray-100 py-2 hover:bg-gray-200"
              >
                Để sau
              </button>

              <button
                type="button"
                onClick={() => router.push("/goi-thanh-vien")}
                className="flex-1 rounded-lg bg-blue-600 py-2 text-white hover:bg-blue-700"
              >
                Xem gói thành viên
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================
          MODAL MƯỢN SÁCH
      ====================================== */}
      {showBorrowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="borrow-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 id="borrow-modal-title" className="mb-1 text-lg font-bold">
              Mượn sách điện tử
            </h3>

            <p className="mb-4 text-xs text-gray-500">
              Mỗi lần mượn sẽ sử dụng lượt theo quyền lợi gói thành viên.
            </p>

            <div className="mb-4 flex items-start gap-2">
              <input
                type="radio"
                checked
                readOnly
                aria-label="Đọc online"
                className="mt-1"
              />

              <div>
                <p className="font-medium">Đọc online</p>
                <p className="text-xs text-gray-500">
                  Đọc trực tiếp trên trình đọc web.
                </p>
              </div>
            </div>

            <div className="rounded-xl border bg-slate-50 p-4">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Quyền lợi gói {membership?.planName || "Miễn phí"}
              </p>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-500">Đang đọc cùng lúc</span>

                  <span className="font-semibold">
                    {Number(membership?.maxConcurrentReading) > 0
                      ? `${Number(membership?.remainingReadingSlots) || 0}/${membership.maxConcurrentReading}`
                      : "Không hỗ trợ"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-500">Lượt mượn trong tháng</span>

                  <span className="font-semibold">
                    {Number(membership?.maxBooksPerMonth) > 0
                      ? `${Number(membership?.remainingBooksPerMonth) || 0}/${membership.maxBooksPerMonth}`
                      : "Không hỗ trợ"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-500">Thời hạn mượn</span>

                  <span className="font-semibold">
                    {Number(membership?.maxBorrowDays) > 0
                      ? `${membership.maxBorrowDays} ngày`
                      : "Không hỗ trợ"}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Sau khi mượn, sách sẽ hiển thị trong thư viện cá nhân.
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowBorrowModal(false)}
                disabled={isOpeningBook}
                className="flex-1 rounded-lg bg-gray-100 py-2 font-medium hover:bg-gray-200 disabled:opacity-50"
              >
                Huỷ
              </button>

              <button
                type="button"
                onClick={handleBorrowBook}
                disabled={
                  isOpeningBook ||
                  Number(membership?.maxConcurrentReading) <= 0 ||
                  Number(membership?.remainingReadingSlots) <= 0 ||
                  (Number(membership?.maxBooksPerMonth) > 0 &&
                    Number(membership?.remainingBooksPerMonth) <= 0)
                }
                className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isOpeningBook
                  ? "Đang xử lý..."
                  : Number(membership?.maxConcurrentReading) <= 0
                    ? "Cần nâng cấp"
                    : Number(membership?.remainingReadingSlots) <= 0
                      ? "Đã đạt giới hạn đọc"
                      : Number(membership?.maxBooksPerMonth) > 0 &&
                          Number(membership?.remainingBooksPerMonth) <= 0
                        ? "Đã hết lượt tháng"
                        : "Xác nhận mượn"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
