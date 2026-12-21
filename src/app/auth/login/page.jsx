"use client";

import { Suspense, useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoginModal from "@/components/LoginModal";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);

  /**
   * Trang người dùng muốn quay lại sau khi đăng nhập.
   *
   * Chỉ cho phép internal path bắt đầu bằng "/"
   * và không cho phép "//..." để tránh open redirect.
   */
  const returnUrl = (() => {
    const value = searchParams.get("returnUrl");

    if (!value) {
      return "/";
    }

    if (!value.startsWith("/") || value.startsWith("//")) {
      return "/";
    }

    return value;
  })();

  const handleOpenLogin = useCallback(() => {
    setOpen(true);
  }, []);

  const handleCloseLogin = useCallback(() => {
    setOpen(false);
  }, []);

  const handleLoginSuccess = useCallback(() => {
    setOpen(false);

    /*
     * Không dùng router.back().
     *
     * returnUrl xác định chính xác nơi người dùng
     * cần quay lại sau khi đăng nhập.
     */
    router.replace(returnUrl);
  }, [router, returnUrl]);

  const handleGoHome = useCallback(() => {
    router.replace("/");
  }, [router]);

  return (
    <>
      <main className="min-h-[calc(100vh-205px)] flex items-center justify-center px-4 py-16">
        <section
          className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white px-6 py-10 text-center shadow-sm sm:px-10"
          aria-labelledby="login-required-title"
        >
          {/* Icon */}
          <div
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50"
            aria-hidden="true"
          >
            <span className="text-4xl">🔐</span>
          </div>

          {/* Heading */}
          <h1
            id="login-required-title"
            className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            Vui lòng đăng nhập
          </h1>

          {/* Description */}
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
            Bạn cần đăng nhập tài khoản để sử dụng chức năng này.
          </p>

          {/* Actions */}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleOpenLogin}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-[0.98]"
            >
              Đăng nhập
            </button>

            <button
              type="button"
              onClick={handleGoHome}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 bg-white px-7 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-[0.98]"
            >
              Về trang chủ
            </button>
          </div>

          {/* Security / UX hint */}
          <p className="mt-6 text-xs leading-5 text-gray-400">
            Sau khi đăng nhập thành công, bạn sẽ được đưa trở lại chức năng đang
            sử dụng.
          </p>
        </section>
      </main>

      <LoginModal
        open={open}
        onClose={handleCloseLogin}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}
