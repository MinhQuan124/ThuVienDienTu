import BangXepHangClient from "./BangXepHangClient";

const SITE_URL = "https://thuvien.phutho.gov.vn";

export const metadata = {
  title: "Bảng xếp hạng sách",
  description:
    "Khám phá bảng xếp hạng sách tại Thư viện điện tử tỉnh Phú Thọ. Cập nhật những cuốn sách điện tử được đọc nhiều, sách nói được nghe nhiều và sách được độc giả yêu thích nhất.",
  alternates: {
    canonical: "/bang-xep-hang",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/bang-xep-hang`,
    siteName: "Thư viện điện tử tỉnh Phú Thọ",
    title: "Bảng xếp hạng sách | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá những cuốn sách được đọc nhiều, nghe nhiều và yêu thích nhất tại Thư viện điện tử tỉnh Phú Thọ.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bảng xếp hạng sách | Thư viện điện tử tỉnh Phú Thọ",
    description:
      "Khám phá những cuốn sách được độc giả đọc nhiều, nghe nhiều và yêu thích nhất.",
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

export default function BangXepHangPage() {
  return <BangXepHangClient />;
}
