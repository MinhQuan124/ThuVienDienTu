"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { LogoutIcon } from "@/icons";
import { MenuBook, Person } from "@mui/icons-material";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function UserLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout, isLoading, isAuthenticated } = useAuth();

  /*
   * =========================================
   * AUTHORIZATION GUARD
   * =========================================
   *
   * Chỉ cho phép người dùng đã đăng nhập
   * truy cập các trang /user/*
   */
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/auth/login?returnUrl=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  /*
   * Không render nội dung protected route
   * trong lúc đang kiểm tra authentication
   * hoặc khi người dùng chưa đăng nhập.
   */
  if (isLoading || !isAuthenticated) {
    return null;
  }

  // Đồng bộ với menu tài khoản trên desktop và mobile.
  // Các mục xu/thành viên và lịch sử giao dịch tạm thời được ẩn.
  const menu = [
    {
      name: "Tài khoản",
      href: "/user/profile",
      icon: <Person fontSize="small" />,
    },
    {
      name: "Thư viện cá nhân",
      href: "/user/thu-vien-ca-nhan",
      icon: <MenuBook fontSize="small" />,
    },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="py-10 mt-5 flex justify-center px-4">
      <div className="w-full max-w-7xl flex flex-col lg:flex-row gap-6">
        {/* ================= SIDEBAR ================= */}
        <aside className="w-full lg:w-[300px] flex-shrink-0">
          <div className="bg-gray-200 p-6 rounded-2xl flex flex-col justify-between">
            {/* MENU */}
            <div>
              <h2 className="text-lg font-bold mb-6">Quản lý tài khoản</h2>

              <ul className="space-y-3">
                {menu.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-2 py-2 px-3 rounded-lg transition
                          hover:text-blue-500 hover:bg-white
                          ${
                            isActive
                              ? "text-blue-600 bg-white font-medium"
                              : "text-gray-700"
                          }`}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* ACCOUNT INFO */}
            <div className="mt-10">
              {user && (
                <>
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        user.avatar || user.avatarUrl || "/default-avatar.png"
                      }
                      alt="Ảnh đại diện"
                      className="w-12 h-12 rounded-full object-cover"
                    />

                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {user.fullName || "Người dùng"}
                      </p>

                      <p className="text-sm text-gray-500 truncate">
                        {user.phoneNumber || "Chưa có số điện thoại"}
                      </p>
                    </div>
                  </div>

                  {/* LOGOUT */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-4 flex items-center gap-2 text-red-500 hover:text-red-600 cursor-pointer"
                  >
                    <LogoutIcon />
                    Đăng xuất
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
