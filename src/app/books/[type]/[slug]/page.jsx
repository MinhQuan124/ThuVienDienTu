import BookDetailClient from "./BookDetailClient";

const SITE_URL = "https://thuvien.phutho.gov.vn";
const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

const API_BASE_URL = (
  process.env.SEO_API_BASE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  ""
).replace(/\/+$/, "");

function getText(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value, maxLength = 160) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trim()}…`;
}

function slugToTitle(slug) {
  return (
    getText(decodeURIComponent(slug || "").replace(/[-_]+/g, " ")) ||
    "Tài liệu thư viện"
  );
}

function getAbsoluteImageUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") {
    return undefined;
  }

  try {
    return new URL(imageUrl, SITE_URL).toString();
  } catch {
    return undefined;
  }
}

async function getBook(type, slug) {
  if (!type || !slug || !API_BASE_URL) {
    console.error("SEO: Thiếu cấu hình API hoặc thông tin tài liệu.");

    return { book: null, notFound: false };
  }

  const apiUrl =
    `${API_BASE_URL}/api/books/` +
    `${encodeURIComponent(type)}/${encodeURIComponent(slug)}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 300,
      },
      signal: AbortSignal.timeout(10000),
    });

    if (response.status === 404) {
      return { book: null, notFound: true };
    }

    if (!response.ok) {
      console.error("SEO: API sách trả về HTTP:", response.status);
      return { book: null, notFound: false };
    }

    const rawData = await response.json();

    const book =
      rawData?.data && typeof rawData.data === "object"
        ? rawData.data
        : rawData;

    if (
      !book ||
      typeof book !== "object" ||
      Array.isArray(book) ||
      book.success === false
    ) {
      console.error("SEO: Dữ liệu sách không hợp lệ.");
      return { book: null, notFound: false };
    }

    return { book, notFound: false };
  } catch (error) {
    console.error("SEO: Không thể lấy dữ liệu sách:", error);
    return { book: null, notFound: false };
  }
}

export async function generateMetadata({ params }) {
  const { type, slug } = await params;

  const result = await getBook(type, slug);

  const canonicalUrl = `${SITE_URL}/books/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`;

  // Chỉ noindex khi API xác nhận tài liệu không tồn tại.
  if (result.notFound) {
    return {
      title: "Không tìm thấy tài liệu",
      description: "Tài liệu này không tồn tại trong thư viện.",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const book = result.book;

  // API tạm thời lỗi: vẫn tạo metadata dự phòng.
  if (!book) {
    const fallbackTitle = slugToTitle(slug);

    return {
      title: fallbackTitle,
      description: `Tra cứu thông tin tài liệu ${fallbackTitle} tại ${SITE_NAME}.`,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        siteName: SITE_NAME,
        title: fallbackTitle,
        description: `Tra cứu tài liệu tại ${SITE_NAME}.`,
        url: canonicalUrl,
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  }

  const title = getText(book.title || book.Title) || slugToTitle(slug);

  const authors = book.authors ?? book.Authors;

  const authorValue = Array.isArray(authors)
    ? authors
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.name || item?.fullName || item?.Name || "",
        )
        .filter(Boolean)
        .join(", ")
    : typeof book.author === "string"
      ? book.author
      : book.author?.name || book.author?.fullName || "";

  const author = getText(authorValue);

  const fullTitle = author ? `${title} - ${author}` : title;

  const description = getText(
    book.descriptionShort ||
      book.description ||
      book.summary ||
      `Khám phá tài liệu ${title} tại ${SITE_NAME}.`,
  );

  const seoDescription = truncate(description || title);

  const image = getAbsoluteImageUrl(
    book.imageUrl || book.ImageUrl || book.coverImage || book.CoverImage,
  );

  return {
    // RootLayout có title.template nên không nối SITE_NAME tại đây.
    title: fullTitle,
    description: seoDescription,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: SITE_NAME,
      title: fullTitle,
      description: seoDescription,
      url: canonicalUrl,
      ...(image && {
        images: [
          {
            url: image,
            alt: `Bìa sách ${title}`,
          },
        ],
      }),
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: fullTitle,
      description: seoDescription,
      ...(image && {
        images: [image],
      }),
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function BookDetailPage() {
  return <BookDetailClient />;
}
