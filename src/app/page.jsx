import HomeClient from "./HomeClient";

export const metadata = {
  title: "Trang chủ thư viện tỉnh Phú Thọ",
  description:
    "Thư viện điện tử tỉnh Phú Thọ – Khám phá, tra cứu và đọc sách điện tử, sách nói, tài liệu số và các ấn phẩm phục vụ học tập, nghiên cứu và phát triển văn hóa đọc.",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    url: "/",
    title: "Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá, tra cứu và đọc sách điện tử, sách nói và tài liệu số tại Thư viện điện tử tỉnh Phú Thọ.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Thư viện điện tử tỉnh Phú Thọ",
    description: "Không gian tra cứu, khai thác và đọc tài liệu số trực tuyến.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return <HomeClient />;
}
