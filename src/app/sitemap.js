
/**
 * SEO SITEMAP
 * Thư viện điện tử tỉnh Phú Thọ
 */

const SITE_URL = "https://thuvien.phutho.gov.vn";

const API_BASE_URL = (
  process.env.SEO_API_BASE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://quanlythuvien.phutho.gov.vn"
).replace(/\/+$/, "");

const PAGE_SIZE = 100;
const FORUM_PAGE_SIZE = 50;
const MAX_SITEMAP_URLS = 50000;
const MAX_API_PAGES = 1000;

export const revalidate = 3600;

/**
 * Chuẩn hóa URL.
 */
function buildUrl(path) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Chuyển dữ liệu ngày thành Date hợp lệ.
 */
function safeDate(value) {
  if (!value) return undefined;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Slugify giống frontend.
 */
function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Gọi API backend.
 */
async function fetchApi(path) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 3600 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      console.error(
        `[SITEMAP] API lỗi ${response.status}: ${API_BASE_URL}${path}`
      );
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(
      `[SITEMAP] Không thể gọi API: ${API_BASE_URL}${path}`,
      error
    );
    return null;
  }
}

/**
 * Đọc dữ liệu phân trang.
 */
async function fetchPaginated({
  path,
  pageSize,
  getItems,
  getTotalPages,
}) {
  const allItems = [];

  for (let page = 1; page <= MAX_API_PAGES; page++) {
    const separator = path.includes("?") ? "&" : "?";

    const result = await fetchApi(
      `${path}${separator}page=${page}&pageSize=${pageSize}`
    );

    if (!result) break;

    const items = getItems(result);

    if (!Array.isArray(items) || items.length === 0) {
      break;
    }

    allItems.push(...items);

    const totalPages = Number(getTotalPages(result));

    if (!Number.isFinite(totalPages) || page >= totalPages) {
      break;
    }

    if (allItems.length >= MAX_SITEMAP_URLS) {
      break;
    }
  }

  return allItems.slice(0, MAX_SITEMAP_URLS);
}

/**
 * 1. SÁCH
 * GET /api/books
 */
async function getBookPages() {
  const books = await fetchPaginated({
    path: "/api/books?sortBy=newest",
    pageSize: PAGE_SIZE,
    getItems: (result) => result.books,
    getTotalPages: (result) => result.totalPages,
  });

  return books
    .filter(
      (book) =>
        book &&
        typeof book.type === "string" &&
        book.type.trim() &&
        typeof book.slug === "string" &&
        book.slug.trim()
    )
    .map((book) => ({
      url: buildUrl(
        `/books/${encodeURIComponent(book.type)}/${encodeURIComponent(book.slug)}`
      ),
      lastModified: safeDate(book.updatedAt) || safeDate(book.createdAt),
      changeFrequency: "monthly",
      priority: 0.8,
    }));
}

/**
 * 2. TIN TỨC
 * GET /api/news
 */
async function getNewsPages() {
  const articles = await fetchPaginated({
    path: "/api/news",
    pageSize: PAGE_SIZE,
    getItems: (result) => result.items ?? result.Items,
    getTotalPages: (result) => result.totalPages ?? result.TotalPages,
  });

  return articles
    .filter(
      (article) =>
        article &&
        typeof article.slug === "string" &&
        article.slug.trim()
    )
    .map((article) => ({
      url: buildUrl(`/tin-tuc/${encodeURIComponent(article.slug)}`),
      lastModified:
        safeDate(article.updatedAt) ||
        safeDate(article.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    }));
}

/**
 * 3. TÁC GIẢ
 * GET /api/authors
 */
async function getAuthorPages() {
  const authors = await fetchPaginated({
    path: "/api/authors",
    pageSize: PAGE_SIZE,
    getItems: (result) => result.data,
    getTotalPages: (result) => result.totalPages,
  });

  return authors
    .filter(
      (author) =>
        author &&
        typeof author.slug === "string" &&
        author.slug.trim()
    )
    .map((author) => ({
      url: buildUrl(`/tac-gia/${encodeURIComponent(author.slug)}`),
      changeFrequency: "monthly",
      priority: 0.6,
    }));
}

/**
 * 4. THỂ LOẠI
 * GET /api/CategoryApi
 */
async function getCategoryPages() {
  const categories = await fetchApi("/api/CategoryApi");

  if (!Array.isArray(categories)) {
    return [];
  }

  return categories
    .filter(
      (category) =>
        category &&
        typeof category.name === "string" &&
        category.name.trim()
    )
    .map((category) => {
      const slug = slugify(category.name);

      if (!slug) return null;

      return {
        url: buildUrl(`/the-loai/${encodeURIComponent(slug)}`),
        changeFrequency: "weekly",
        priority: 0.7,
      };
    })
    .filter(Boolean);
}

/**
 * 5. TRANG NỘI DUNG
 * GET /api/pages
 */
async function getSitePages() {
  const pages = await fetchApi("/api/pages");

  if (!Array.isArray(pages)) {
    return [];
  }

  return pages
    .filter(
      (page) =>
        page &&
        typeof page.slug === "string" &&
        /^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(page.slug)
    )
    .map((page) => ({
      url: buildUrl(`/${encodeURIComponent(page.slug)}`),
      lastModified:
        safeDate(page.updatedAt) ||
        safeDate(page.publishedAt),
      changeFrequency: "yearly",
      priority: 0.5,
    }));
}

/**
 * 6. DIỄN ĐÀN
 * GET /api/forum/topics
 */
async function getForumPages() {
  const topics = await fetchPaginated({
    path: "/api/forum/topics",
    pageSize: FORUM_PAGE_SIZE,
    getItems: (result) => result.data,
    getTotalPages: (result) => {
      const total = Number(result.total || 0);
      const size = Number(result.pageSize || FORUM_PAGE_SIZE);

      return size > 0 ? Math.ceil(total / size) : 0;
    },
  });

  return topics
    .filter(
      (topic) =>
        topic &&
        topic.id !== undefined &&
        topic.id !== null &&
        String(topic.id).trim()
    )
    .map((topic) => ({
      url: buildUrl(
        `/dien-dan/topic/${encodeURIComponent(String(topic.id))}`
      ),
      lastModified: safeDate(topic.updatedAt) || safeDate(topic.createdAt),
      changeFrequency: "weekly",
      priority: 0.6,
    }));
}

/**
 * SITEMAP MAIN
 */
export default async function sitemap() {
  const staticPages = [
    {
      url: buildUrl("/"),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: buildUrl("/books"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: buildUrl("/tin-tuc"),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: buildUrl("/tac-gia"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: buildUrl("/the-loai"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: buildUrl("/dien-dan"),
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  const [
    bookPages,
    newsPages,
    authorPages,
    categoryPages,
    sitePages,
    forumPages,
  ] = await Promise.all([
    getBookPages(),
    getNewsPages(),
    getAuthorPages(),
    getCategoryPages(),
    getSitePages(),
    getForumPages(),
  ]);

  const groups = [
    ["Sách", bookPages],
    ["Tin tức", newsPages],
    ["Tác giả", authorPages],
    ["Thể loại", categoryPages],
    ["Trang nội dung", sitePages],
    ["Diễn đàn", forumPages],
  ];

  for (const [name, pages] of groups) {
    console.info(`[SITEMAP] ${name}: ${pages.length} URL`);
  }

  const uniquePages = new Map();

  for (const item of [
    ...staticPages,
    ...bookPages,
    ...newsPages,
    ...authorPages,
    ...categoryPages,
    ...sitePages,
    ...forumPages,
  ]) {
    if (!item?.url) continue;

    uniquePages.set(item.url, item);

    if (uniquePages.size >= MAX_SITEMAP_URLS) {
      break;
    }
  }

  console.info(`[SITEMAP] Tổng cộng: ${uniquePages.size} URL`);

  return Array.from(uniquePages.values());
}
