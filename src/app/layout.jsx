
import "@/styles/globals.css";

import localFont from "next/font/local";

import ThemeRegistry from "@/components/ThemeRegistry";
import ClientLayout from "./ClientLayout";
import Providers from "./Providers";
import AuthProviderWrapper from "@/contexts/AuthProviderWrapper";

import { Toaster } from "react-hot-toast";

import { CartProvider } from "@/contexts/CartContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { FriendProvider } from "@/contexts/FriendContext";
import { ChatProvider } from "@/features/chat/ChatContext";

import GlobalReaderOverlays from "@/components/GlobalReaderOverlays";

// ===============================
// LOCAL FONT: BE VIETNAM PRO
// ===============================

const beVietnamPro = localFont({
  src: [
    {
      path: "./fonts/BeVietnamPro-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
    {
      path: "./fonts/BeVietnamPro-Black.ttf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-be-vietnam-pro",
  display: "swap",
  preload: true,
});


// ===============================
// SEO CONFIGURATION
// ===============================
const SITE_NAME = "Thư viện điện tử tỉnh Phú Thọ";

const SITE_URL = "https://thuvien.phutho.gov.vn";

const SITE_DESCRIPTION =
  "Khám phá, tra cứu và đọc sách điện tử, sách nói, tài liệu và các ấn phẩm tại Thư viện điện tử tỉnh Phú Thọ.";

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },

  description: SITE_DESCRIPTION,

  applicationName: SITE_NAME,

  generator: "Next.js",

  referrer: "strict-origin-when-cross-origin",

  icons: {
    icon: [
      {
        url: "/logo-tv-vp.webp",
        type: "image/webp",
      },
    ],
    shortcut: "/logo-tv-vp.webp",
  },

  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description:
      "Thư viện điện tử tỉnh Phú Thọ – Không gian tra cứu và đọc sách trực tuyến.",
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

// ===============================
// ROOT LAYOUT
// ===============================
export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={beVietnamPro.variable}>
        <ThemeRegistry>
          <Providers>
            <AuthProviderWrapper>
              <CartProvider>
                <NotificationProvider>
                  <FriendProvider>
                    <ChatProvider>
                      <ClientLayout>
                        {children}

                        <Toaster
                          position="top-right"
                          toastOptions={{
                            duration: 3000,
                            style: {
                              fontSize: "14px",
                            },
                          }}
                        />
                      </ClientLayout>

                      <GlobalReaderOverlays />
                    </ChatProvider>
                  </FriendProvider>
                </NotificationProvider>
              </CartProvider>
            </AuthProviderWrapper>
          </Providers>
        </ThemeRegistry>
      </body>
    </html>
  );
}
