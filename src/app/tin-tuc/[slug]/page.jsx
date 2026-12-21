import NewsDetailClient from "./NewsDetailClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";
const SITE_URL = "https://thuvien.phutho.gov.vn";

const API_BASE_URL =
  process.env.SEO_API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL;

function getText(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value, maxLength = 160) {
  if (value.length <= maxLength) return value;

  return `${value.slice(0, maxLength - 1).trim()}…`;
}

function getAbsoluteImageUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return undefined;

  try {
    return new URL(imageUrl, SITE_URL).toString();
  } catch {
    return undefined;
  }
}

async function getNews(slug) {
  if (!slug || !API_BASE_URL) {
    return { news: null, notFound: false };
  }

  const apiUrl =
    `${API_BASE_URL.replace(/\/+$/, "")}` +
    `/api/news/${encodeURIComponent(slug)}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 300,
      },
    });

    if (response.status === 404) {
      return { news: null, notFound: true };
    }

    if (!response.ok) {
      console.error("SEO NEWS: API trả về HTTP:", response.status);
      return { news: null, notFound: false };
    }

    const rawData = await response.json();

    const news =
      rawData?.data && typeof rawData.data === "object"
        ? rawData.data
        : rawData;

    if (!news || typeof news !== "object" || news.success === false) {
      return { news: null, notFound: false };
    }

    return { news, notFound: false };
  } catch (error) {
    console.error("SEO NEWS: Không thể lấy dữ liệu:", error);
    return { news: null, notFound: false };
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await getNews(slug);

  if (result.notFound) {
    return {
      title: "Không tìm thấy tin tức",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const news = result.news;

  // Không đánh dấu noindex nếu API tạm thời gặp lỗi.
  if (!news) {
    return {
      title: "Tin tức",
      description: `Cập nhật tin tức và hoạt động tại ${SITE_NAME}.`,
    };
  }

  const title = getText(news.title || news.Title) || "Tin tức";

  const content = getText(
    news.descriptionShort ||
      news.summary ||
      news.description ||
      news.content ||
      news.Content ||
      "",
  );

  const description = truncate(
    content || `Đọc tin tức "${title}" tại ${SITE_NAME}.`,
  );

  const image = getAbsoluteImageUrl(
    news.imageUrl ||
      news.thumbnailUrl ||
      news.thumbnail ||
      news.coverImage ||
      news.ImageUrl,
  );

  const canonicalUrl = `${SITE_URL}/tin-tuc/${encodeURIComponent(slug)}`;

  return {
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      locale: "vi_VN",
      siteName: SITE_NAME,
      title,
      description,
      url: canonicalUrl,
      ...(image && {
        images: [
          {
            url: image,
            alt: title,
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
        "max-snippet": -1,
      },
    },
  };
}

export default function NewsDetailPage() {
  return <NewsDetailClient />;
}
