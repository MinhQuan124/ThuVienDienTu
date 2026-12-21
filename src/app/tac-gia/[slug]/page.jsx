import AuthorDetailClient from "./AuthorDetailClient";

const SITE_URL = "https://thuvien.phutho.gov.vn";
const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

const API_BASE_URL =
  process.env.SEO_API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL;

// Loại bỏ HTML và chuẩn hóa văn bản.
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

// Giới hạn độ dài mô tả SEO.
function truncate(value, maxLength = 160) {
  if (value.length <= maxLength) return value;

  return `${value.slice(0, maxLength - 1).trim()}…`;
}

// Chuyển ảnh tương đối thành URL tuyệt đối.
function getAbsoluteImageUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return undefined;

  try {
    return new URL(imageUrl, SITE_URL).toString();
  } catch {
    return undefined;
  }
}

// Lấy thông tin tác giả từ Backend API.
async function getAuthor(slug) {
  if (!slug || !API_BASE_URL) {
    return { author: null, notFound: false };
  }

  const apiUrl =
    `${API_BASE_URL.replace(/\/+$/, "")}` +
    `/api/authors/slug/${encodeURIComponent(slug)}`;

  try {
    console.log("SEO AUTHOR: Đang lấy dữ liệu:", apiUrl);

    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 3600,
      },
    });

    console.log("SEO AUTHOR: API HTTP status:", response.status);

    if (response.status === 404) {
      return { author: null, notFound: true };
    }

    if (!response.ok) {
      console.error("SEO AUTHOR: API trả về HTTP:", response.status);
      return { author: null, notFound: false };
    }

    const rawData = await response.json();

    const author =
      rawData?.data && typeof rawData.data === "object"
        ? rawData.data
        : rawData;

    if (!author || typeof author !== "object" || author.success === false) {
      return { author: null, notFound: false };
    }

    if (!author.name) {
      console.error("SEO AUTHOR: Dữ liệu không có trường name:", rawData);
      return { author: null, notFound: false };
    }

    console.log("SEO AUTHOR: Đã lấy tác giả:", author.name);

    return {
      author,
      notFound: false,
    };
  } catch (error) {
    console.error("SEO AUTHOR: Không thể lấy dữ liệu:", error);

    return {
      author: null,
      notFound: false,
    };
  }
}

// Tạo SEO động cho từng tác giả.
export async function generateMetadata({ params }) {
  const { slug } = await params;

  const result = await getAuthor(slug);

  // Chỉ noindex khi API xác nhận không tìm thấy.
  if (result.notFound) {
    return {
      title: "Không tìm thấy tác giả",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const author = result.author;

  // API lỗi tạm thời: không đánh dấu noindex nhầm.
  if (!author) {
    return {
      title: "Thông tin tác giả",
      description:
        "Khám phá thông tin tác giả và các tác phẩm tại Thư viện điện tử tỉnh Phú Thọ.",
    };
  }

  const name = getText(author.name) || "Tác giả";

  const bio = getText(
    author.bio ||
      `Khám phá thông tin và các tác phẩm của ${name} tại ${SITE_NAME}.`,
  );

  const description = truncate(bio || name);

  const image = getAbsoluteImageUrl(author.avatarUrl);

  const canonicalUrl = `${SITE_URL}/tac-gia/${encodeURIComponent(slug)}`;

  const title = `${name} - Tác giả`;

  return {
    // layout.js tự nối tên website thông qua title.template.
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "profile",
      locale: "vi_VN",
      siteName: SITE_NAME,
      title,
      description,
      url: canonicalUrl,

      ...(image && {
        images: [
          {
            url: image,
            alt: `Ảnh tác giả ${name}`,
          },
        ],
      }),
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,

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
      },
    },
  };
}

// Giữ nguyên giao diện và logic phía Client.
export default function AuthorDetailPage() {
  return <AuthorDetailClient />;
}
