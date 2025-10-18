"use client";
import UserBadge from "@/components/UserBadge";
import {
  DocumentIcon,
  HeartIcon,
  LogoutIcon,
  PlayIcon,
  UserIcon,
} from "@/icons";
import { Notifications } from "@mui/icons-material";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function UserLayout({ children }) {
  const pathname = usePathname();

  const menu = [
    { name: "Tài khoản", href: "/user/profile", icon: <UserIcon /> },
    {
      name: "Yêu thích",
      href: "/user/favorites",
      icon: <HeartIcon css={"size-6"} />,
    },
    {
      name: "Đọc tiếp",
      href: "/user/doc-tiep",
      icon: <PlayIcon css={"size-6"} />,
    },
    {
      name: "Lịch sử giao dịch",
      href: "/user/lich-su-giao-dich",
      icon: <DocumentIcon />,
    },
    {
      name: "Thông báo",
      href: "/user/thong-bao",
      icon: <Notifications size={18} />,
    },
  ];

  return (
    <div className="min-h-screen py-10 mt-30 flex justify-center">
      {/* Container chia flex */}
      <div className="container mx-auto flex gap-6">
        <div className="">
          {/* Sidebar chiếm 3 phần */}
          <aside className="basis-2.5/10 w-[300px] bg-gray-200 p-6 rounded-2xl flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold mb-6">Quản lý tài khoản</h2>
              <ul className="space-y-4">
                {menu.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-2 hover:text-blue-400 ${
                        pathname === item.href ? "text-blue-400" : ""
                      }`}
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* User info + logout */}
            <div className="mt-20 pr-2">
              <div className="flex items-center gap-3">
                <img
                  src="/default-avatar.png"
                  alt="avatar"
                  className="w-13 h-13 rounded-full"
                />
                <div className="py-10">
                  <div className="font-medium flex flex-col">
                    <div className="ml-0">
                      <UserBadge type="diamond" />
                    </div>{" "}
                    <span>Đinh Minh Quân</span>
                  </div>
                  <p className="text-sm text-gray-400 truncate max-w-[200px]">
                    dminhquan2003@gmail.com
                  </p>
                </div>
              </div>
              <button className="mt-4 flex items-center gap-2 text-red-400 hover:text-red-500 cursor-pointer">
                <LogoutIcon css={18} /> Đăng xuất
              </button>
            </div>
          </aside>
        </div>

        <div>
          <main className="flex-1">
            <div className="w-full">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
