import EbookPageClient from "./EbookPageClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

export const metadata = {
  title: "Sách điện tử",
  description:
    "Khám phá kho sách điện tử của Thư viện điện tử tỉnh Phú Thọ. Đọc sách trực tuyến, tìm hiểu nhiều lĩnh vực kiến thức và cập nhật những đầu sách mới nhất.",

  alternates: {
    canonical: "/sach-dien-tu",
  },

  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: "Sách điện tử",
    description:
      "Khám phá và đọc trực tuyến kho sách điện tử phong phú tại Thư viện điện tử tỉnh Phú Thọ.",
    url: "/sach-dien-tu",
  },

  twitter: {
    card: "summary_large_image",
    title: "Sách điện tử",
    description:
      "Khám phá kho sách điện tử và đọc trực tuyến tại Thư viện điện tử tỉnh Phú Thọ.",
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

export default function EbookPage() {
  return <EbookPageClient />;
}
