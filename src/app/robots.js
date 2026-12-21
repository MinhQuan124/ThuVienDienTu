
const SITE_URL = "https://thuvien.phutho.gov.vn";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/quan-tri/",
          "/login",
          "/register",
          "/api/",
          "/tai-khoan/",
          "/lich-su-doc/",
        ],
      },
    ],

    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
