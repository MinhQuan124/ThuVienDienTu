import axiosClient from "./axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

// ===========================================
// GET BOOKS
// ===========================================

export const getBooks = async ({
  page = 1,
  limit = 10,
  type,
  vip,
  sortBy,
  category,
} = {}) => {
  const params = new URLSearchParams();

  params.append("page", page);
  params.append("pageSize", limit);

  if (type) params.append("type", type);
  if (vip !== undefined) params.append("vip", vip);
  if (sortBy) params.append("sortBy", sortBy);
  if (category) params.append("category", category);

  const res = await axiosClient.get(`/api/books?${params.toString()}`);

  return convertKeysToCamelCase(res.data);
};

// ===========================================
// DETAIL
// ===========================================

export const getBookByTypeAndSlug = async (type, slug) => {
  const res = await axiosClient.get(`/api/books/${type}/${slug}`);

  return convertKeysToCamelCase(res.data);
};

// ===========================================
// BOOK PAGES
// ===========================================

export const getPagesByBook = async (type, slug) => {
  const res = await axiosClient.get(`/api/books/${type}/${slug}/pages`);

  return convertKeysToCamelCase(res.data);
};

// ===========================================
// GET BOOKS BY TYPE
// ===========================================

export async function getBooksByType(type, limit = 10) {
  try {
    const res = await axiosClient.get("/api/books", {
      params: {
        type,
        page: 1,
        pageSize: limit,
      },
    });

    return convertKeysToCamelCase(res.data);
  } catch (err) {
    console.error("Lỗi khi lấy sách theo type:", err);

    return {
      books: [],
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
    };
  }
}

// ===========================================
// SEARCH OPTIONS
// ===========================================

export async function getSearchOptions() {
  try {
    const res = await axiosClient.get("/api/books/search/options");

    const data = convertKeysToCamelCase(res.data);

    return {
      categories: Array.isArray(data?.categories) ? data.categories : [],
      authors: Array.isArray(data?.authors) ? data.authors : [],
      publishers: Array.isArray(data?.publishers) ? data.publishers : [],
      subjects: Array.isArray(data?.subjects) ? data.subjects : [],
      languages: Array.isArray(data?.languages) ? data.languages : [],
      documentTypes: Array.isArray(data?.documentTypes)
        ? data.documentTypes
        : [],
    };
  } catch (err) {
    console.error("Lỗi lấy bộ lọc tìm kiếm:", err);

    throw err;
  }
}

// ===========================================
// SEARCH BOOKS
// ===========================================

export async function searchBooks({
  keyword = "",
  mode = "all",

  page = 1,
  pageSize = 20,

  sort = "relevance",

  categoryId,
  authorId,
  publisherId,
  subjectId,

  language,
  documentType,
  type,

  onlyAvailable,
  onlyOnline,

  fromYear,
  toYear,
} = {}) {
  const normalizedKeyword = String(keyword ?? "").trim();

  // Không gọi API khi không có từ khóa
  if (!normalizedKeyword) {
    return {
      page,
      pageSize,
      totalCount: 0,
      totalPages: 0,
      items: [],
      facets: {
        categories: [],
        subjects: [],
        authors: [],
        publishers: [],
        languages: [],
        documentTypes: [],
      },
    };
  }

  const params = {
    keyword: normalizedKeyword,
    mode,
    page,
    pageSize,
    sort,
  };

  // ===========================================
  // FILTERS
  // ===========================================

  if (categoryId) params.categoryId = categoryId;
  if (authorId) params.authorId = authorId;
  if (publisherId) params.publisherId = publisherId;
  if (subjectId) params.subjectId = subjectId;

  if (language) params.language = language;
  if (documentType) params.documentType = documentType;
  if (type) params.type = type;

  if (onlyAvailable) params.onlyAvailable = true;
  if (onlyOnline) params.onlyOnline = true;

  if (fromYear !== undefined && fromYear !== null && fromYear !== "") {
    params.fromYear = fromYear;
  }

  if (toYear !== undefined && toYear !== null && toYear !== "") {
    params.toYear = toYear;
  }

  try {
    const res = await axiosClient.get("/api/books/search", {
      params,
    });

    const data = convertKeysToCamelCase(res.data);

    return {
      page: data?.page ?? page,
      pageSize: data?.pageSize ?? pageSize,
      totalCount: data?.totalCount ?? 0,
      totalPages: data?.totalPages ?? 0,

      items: Array.isArray(data?.items) ? data.items : [],

      facets: {
        categories: Array.isArray(data?.facets?.categories)
          ? data.facets.categories
          : [],
        subjects: Array.isArray(data?.facets?.subjects)
          ? data.facets.subjects
          : [],
        authors: Array.isArray(data?.facets?.authors)
          ? data.facets.authors
          : [],
        publishers: Array.isArray(data?.facets?.publishers)
          ? data.facets.publishers
          : [],
        languages: Array.isArray(data?.facets?.languages)
          ? data.facets.languages
          : [],
        documentTypes: Array.isArray(data?.facets?.documentTypes)
          ? data.facets.documentTypes
          : [],
      },
    };
  } catch (err) {
    console.error("Lỗi tìm kiếm tài liệu:", err);

    // Để SearchPage nhận biết lỗi và hiển thị thông báo phù hợp
    throw err;
  }
}
