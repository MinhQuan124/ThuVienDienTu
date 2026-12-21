import DienDanClient from "./DienDanClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";
const SITE_URL = "https://thuvien.phutho.gov.vn";

const PAGE_TITLE = "Diễn đàn trao đổi tri thức";

const PAGE_DESCRIPTION =
  "Tham gia diễn đàn Thư viện điện tử tỉnh Phú Thọ để trao đổi kiến thức, chia sẻ kinh nghiệm đọc sách, thảo luận tài liệu và kết nối cộng đồng bạn đọc.";

export const metadata = {
  title: {
    absolute: `${PAGE_TITLE} | ${SITE_NAME}`,
  },
  description: PAGE_DESCRIPTION,

  alternates: {
    canonical: `${SITE_URL}/dien-dan`,
  },

  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}/dien-dan`,
  },

  twitter: {
    card: "summary",
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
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

export default function ForumPage() {
  return <DienDanClient />;
}
