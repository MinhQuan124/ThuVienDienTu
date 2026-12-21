"use client";

import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginSuccessPage() {
  const router = useRouter();
  const [message, setMessage] = useState("⏳ Đang xử lý đăng nhập...");

  useEffect(() => {
    const processLogin = () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");

      if (!token) {
        setMessage(" Không tìm thấy token. Đang chuyển hướng...");
        return setTimeout(() => (window.location.href = "/login"), 600);
      }

      try {
        // Lưu token
        localStorage.setItem("token", token);

        // Decode user
        const user = jwtDecode(token);
        localStorage.setItem("user", JSON.stringify(user));

        setMessage(" Đăng nhập thành công! Đang chuyển hướng...");

        // 👉 Dùng reload toàn trang để FE load đúng AuthContext
        setTimeout(() => {
          window.location.href = "/";
        }, 500);
      } catch (err) {
        console.error("Decode token error:", err);
        setMessage(" Token không hợp lệ. Đang chuyển hướng...");
        setTimeout(() => (window.location.href = "/login"), 600);
      }
    };

    try {
      processLogin();
    } catch (e) {
      console.error("Login callback error:", e);
      setMessage(" Có lỗi xảy ra. Đang chuyển hướng...");
      setTimeout(() => (window.location.href = "/login"), 600);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center">
      <p className="text-lg font-medium animate-pulse">{message}</p>
    </div>
  );
}
