import AuthorsClient from "./AuthorsClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";
const SITE_URL = "https://thuvien.phutho.gov.vn";

export const metadata = {
  // layout.js đã có title.template nên không nối tên website tại đây.
  title: "Danh sách tác giả",

  description:
    "Khám phá danh sách tác giả, thông tin tiểu sử và các cuốn sách, tài liệu được biên soạn và xuất bản tại Thư viện điện tử tỉnh Phú Thọ.",

  alternates: {
    canonical: `${SITE_URL}/tac-gia`,
  },

  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: "Danh sách tác giả",
    description:
      "Tra cứu thông tin tác giả và khám phá các cuốn sách trong kho tàng tri thức của Thư viện điện tử tỉnh Phú Thọ.",
    url: `${SITE_URL}/tac-gia`,
  },

  twitter: {
    card: "summary_large_image",
    title: "Danh sách tác giả",
    description:
      "Khám phá danh sách tác giả và các cuốn sách tại Thư viện điện tử tỉnh Phú Thọ.",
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

export default function AuthorsPage() {
  return <AuthorsClient />;
}
