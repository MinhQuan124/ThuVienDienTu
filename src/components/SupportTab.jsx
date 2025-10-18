import { FacebookIcon, PhoneIcon, ZaloIcon } from "@/icons";
import { EmailRounded, PhonelinkLock } from "@mui/icons-material";
import React from "react";

export default function SupportTab({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose} // click nền để đóng
    >
      <div
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          width: "90%",
          maxWidth: "500px",
          padding: "24px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()} // ngăn đóng khi click vào nội dung
      >
        {/* Nút đóng */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            fontSize: "20px",
            fontWeight: "bold",
            color: "#999",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          ×
        </button>

        <div className="text-black px-6 py-4">
          {/* Tiêu đề */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold">Bạn cần hỗ trợ</h2>
            <p className="text-sm text-gray-600">Liên hệ với chúng tôi qua</p>
          </div>

          {/* Thông tin liên hệ */}
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition duration-200">
              <PhoneIcon className="text-green-600" />
              <span>0975022123</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition duration-200">
              <EmailRounded className="text-red-500" />
              <span>support@gmail.com</span>
            </div>
          </div>

          {/* Separator */}
          <div className="text-center text-gray-500 text-sm my-4">hoặc</div>

          {/* Mạng xã hội */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 px-4 py-2 rounded-lg transition duration-200"
            >
              <FacebookIcon className="text-blue-600" />
              <span>Facebook</span>
            </a>
            <a
              href="https://zalo.me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-cyan-100 hover:bg-cyan-200 px-4 py-2 rounded-lg transition duration-200"
            >
              <ZaloIcon className="text-cyan-600 " />
              <span>Zalo</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
