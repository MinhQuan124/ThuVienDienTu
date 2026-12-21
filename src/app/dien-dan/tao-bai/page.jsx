import CreateTopicClient from "./CreateTopicClient";

const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

export const metadata = {
  title: "Tạo chủ đề mới",
  description:
    "Tạo chủ đề thảo luận, đặt câu hỏi và chia sẻ kiến thức với cộng đồng bạn đọc trên diễn đàn Thư viện điện tử tỉnh Phú Thọ.",

  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

export default function CreateTopicPage() {
  return <CreateTopicClient />;
}
