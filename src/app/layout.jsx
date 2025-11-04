import "@/styles/globals.css";
import ThemeRegistry from "@/components/ThemeRegistry";
import ClientLayout from "./ClientLayout";
import Providers from "./Providers";
import AuthProviderWrapper from "@/contexts/AuthProviderWrapper";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Trang chủ - Thư viện điện tử tỉnh Vĩnh Phúc",
  description: "Trang chủ đọc sách điện tử Vĩnh Phúc",
  icons: {
    icon: "/logo-tv-vp.webp",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>

      <body>
        <ThemeRegistry>
          <Providers>
            <AuthProviderWrapper>
              <ClientLayout>
                {children}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3000,
                    style: { fontSize: "14px" },
                  }}
                />
              </ClientLayout>
            </AuthProviderWrapper>
          </Providers>
        </ThemeRegistry>
      </body>
    </html>
  );
}
