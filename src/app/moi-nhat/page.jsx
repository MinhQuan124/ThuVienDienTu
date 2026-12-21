import NewestClient from "./NewestClient";

const SITE_URL = "https://thuvien.phutho.gov.vn";

export const metadata = {
  title: "Sách mới nhất",
  description:
    "Khám phá những cuốn sách điện tử mới nhất được cập nhật tại Thư viện điện tử tỉnh Phú Thọ. Tra cứu và tiếp cận các tài liệu, ấn phẩm mới phục vụ học tập, nghiên cứu và phát triển văn hóa đọc.",
  alternates: {
    canonical: "/moi-nhat",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/moi-nhat`,
    siteName: "Thư viện điện tử tỉnh Phú Thọ",
    title: "Sách mới nhất | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Cập nhật những cuốn sách và tài liệu mới nhất tại Thư viện điện tử tỉnh Phú Thọ.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sách mới nhất | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá những cuốn sách mới được cập nhật tại Thư viện điện tử tỉnh Phú Thọ.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function NewestPage() {
  return <NewestClient />;
}
