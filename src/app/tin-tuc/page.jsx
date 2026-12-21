import NewsClient from "./NewsClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";
const SITE_URL = "https://thuvien.phutho.gov.vn";

export const metadata = {
  title: "Tin tức và hoạt động thư viện",
  description:
    "Cập nhật tin tức, hoạt động, sự kiện và các thông tin mới nhất về Thư viện điện tử tỉnh Phú Thọ và lĩnh vực văn hóa, đọc sách, phát triển tri thức.",

  alternates: {
    canonical: `${SITE_URL}/tin-tuc`,
  },

  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: `Tin tức và hoạt động thư viện | ${SITE_NAME}`,
    description:
      "Theo dõi tin tức, sự kiện và các hoạt động nổi bật của Thư viện điện tử tỉnh Phú Thọ.",
    url: `${SITE_URL}/tin-tuc`,
  },

  twitter: {
    card: "summary",
    title: `Tin tức và hoạt động thư viện | ${SITE_NAME}`,
    description:
      "Cập nhật tin tức, sự kiện và hoạt động mới nhất của thư viện.",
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

export default function NewsPage() {
  return <NewsClient />;
}
