import KhoTaiLieuClient from "./KhoTaiLieuClient";

export const metadata = {
  title: "Kho tài liệu",
  description:
    "Khám phá kho sách điện tử của Thư viện điện tử tỉnh Phú Thọ. Tra cứu sách theo thể loại, tìm kiếm tài liệu và tiếp cận nguồn tri thức phục vụ học tập, nghiên cứu.",
  alternates: {
    canonical: "/kho-tai-lieu",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://thuvien.phutho.gov.vn/kho-tai-lieu",
    siteName: "Thư viện điện tử tỉnh Phú Thọ",
    title: "Kho tài liệu | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá kho sách điện tử phong phú, tra cứu theo thể loại và tìm kiếm tài liệu tại Thư viện điện tử tỉnh Phú Thọ.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kho tài liệu | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá kho sách điện tử và các thể loại sách tại Thư viện điện tử tỉnh Phú Thọ.",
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

export default function KhoTaiLieuPage() {
  return <KhoTaiLieuClient />;
}
