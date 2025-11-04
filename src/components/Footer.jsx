"use client";

import { Email, Phone } from "@mui/icons-material";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#33CCFF] text-black text-base">
      {/* Nội dung chính */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Logo & Contact */}
        <div className="flex flex-col gap-3 items-center sm:items-start text-center sm:text-left">
          <Image
            src="/logo-tv-vp.webp"
            alt="Logo"
            width={100}
            height={100}
            className="h-24 w-auto mx-auto sm:mx-0"
          />
          <h2 className="text-xl sm:text-2xl font-bold text-black mt-2">
            THƯ VIỆN ĐIỆN TỬ TỈNH VĨNH PHÚC
          </h2>
          <ul className="text-sm list-disc list-inside">
            <li>Số lượng sách: 100 cuốn</li>
            <li>Số lượng thư viện liên kết: 100 thư viện</li>
          </ul>
        </div>

        {/* Về chúng tôi */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-3 text-black text-lg">
            Về chúng tôi
          </h3>
          <ul className="space-y-2 text-sm">
            <li>Giới thiệu</li>
            <li>Cơ cấu tổ chức</li>
            <li>Lĩnh vực hoạt động</li>
            <li>Cơ hội đầu tư</li>
            <li>Tuyển dụng</li>
            <li>Liên hệ</li>
            <li>Dịch vụ xuất bản sách</li>
          </ul>
        </div>

        {/* Thông tin hữu ích */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-3 text-black text-lg">
            Thông tin hữu ích
          </h3>
          <ul className="space-y-2 text-sm">
            <li>Thỏa thuận sử dụng dịch vụ</li>
            <li>Quyền lợi</li>
            <li>Quy định riêng tư</li>
            <li>Quy chế hoạt động sàn TMĐT</li>
            <li>Câu hỏi thường gặp</li>
          </ul>
        </div>

        {/* Tin tức */}
        <div className="text-center sm:text-left">
          <h3 className="font-semibold mb-3 text-black text-lg">Tin tức</h3>
          <ul className="space-y-2 text-sm">
            <li>Tin dịch vụ</li>
            <li>Review sách</li>
            <li>Lịch phát hành</li>
          </ul>

          {/* Trạng thái online */}
          <div className="mt-4 flex justify-center sm:justify-start items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium shadow-sm w-fit mx-auto sm:mx-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span>20 đang online</span>
          </div>
        </div>
      </div>

      {/* Đường kẻ và bản quyền */}
      <div className="border-t border-gray-300 py-6 px-6 text-xs sm:text-sm leading-relaxed text-black max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left">
        <span className="mb-4 text-base md:mb-0">
          Bản quyền thuộc về <b>THƯ VIỆN TỈNH VĨNH PHÚC</b>
          <br />
          Địa chỉ: Số 16 đường Lạc Long Quân - Phường Khai Quang - TP. Vĩnh Yên
          - Tỉnh Vĩnh Phúc
          <br />
          Điện thoại: 0211.862.662 - 0211.847.182
          <br />
          Email: thuvienvinhphuc@gmail.com
        </span>
      </div>
    </footer>
  );
}
