import TopicDetailClient from "./TopicDetailClient";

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

// Lấy thông tin chủ đề từ Backend API.
async function getTopic(id) {
  if (!id || !API_BASE_URL) {
    return { topic: null, notFound: false };
  }

  const apiUrl =
    `${API_BASE_URL.replace(/\/+$/, "")}` +
    `/api/forum/topics/${encodeURIComponent(id)}`;

  try {
    console.log("SEO TOPIC: Đang lấy dữ liệu:", apiUrl);

    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 300,
      },
    });

    if (response.status === 404) {
      return { topic: null, notFound: true };
    }

    if (!response.ok) {
      console.error("SEO TOPIC: API trả về HTTP:", response.status);
      return { topic: null, notFound: false };
    }

    const rawData = await response.json();

    const topic =
      rawData?.data && typeof rawData.data === "object"
        ? rawData.data
        : rawData;

    if (!topic || typeof topic !== "object" || topic.success === false) {
      return { topic: null, notFound: false };
    }

    if (!topic.title) {
      console.error("SEO TOPIC: Dữ liệu không có tiêu đề:", rawData);
      return { topic: null, notFound: false };
    }

    console.log("SEO TOPIC: Đã lấy chủ đề:", topic.title);

    return { topic, notFound: false };
  } catch (error) {
    console.error("SEO TOPIC: Không thể lấy dữ liệu:", error);

    return { topic: null, notFound: false };
  }
}

// Tạo SEO động cho từng chủ đề.
export async function generateMetadata({ params }) {
  const { id } = await params;

  const result = await getTopic(id);

  if (result.notFound) {
    return {
      title: "Không tìm thấy chủ đề",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const topic = result.topic;

  // API lỗi tạm thời: sử dụng metadata mặc định.
  if (!topic) {
    return {
      title: "Chi tiết chủ đề diễn đàn",
      description:
        "Tham gia trao đổi kiến thức và chia sẻ kinh nghiệm tại diễn đàn Thư viện điện tử tỉnh Phú Thọ.",
    };
  }

  const title = getText(topic.title) || "Chủ đề diễn đàn";

  const content = getText(
    topic.content || topic.description || topic.body || "",
  );

  const description = truncate(
    content ||
      `Thảo luận và trao đổi về chủ đề "${title}" tại diễn đàn ${SITE_NAME}.`,
  );

  const authorName = getText(
    topic.user?.fullName || topic.author?.fullName || topic.authorName || "",
  );

  const canonicalUrl = `${SITE_URL}/dien-dan/topic/${encodeURIComponent(id)}`;

  const seoTitle = authorName ? `${title} - ${authorName}` : title;

  return {
    // Không nối SITE_NAME tại đây vì layout có thể đã sử dụng title.template.
    title: seoTitle,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      locale: "vi_VN",
      siteName: SITE_NAME,
      title: seoTitle,
      description,
      url: canonicalUrl,
    },

    twitter: {
      card: "summary",
      title: seoTitle,
      description,
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
      },
    },
  };
}

// Giữ nguyên giao diện và chức năng phía Client.
export default function TopicDetailPage() {
  return <TopicDetailClient />;
}
