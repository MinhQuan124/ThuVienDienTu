import axiosClient from "./axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

export const getBooks = async ({ limit, type, vip } = {}) => {
  const params = new URLSearchParams();
  if (limit) params.append("limit", limit);
  if (type) params.append("type", type);
  if (vip !== undefined) params.append("vip", vip);

  const res = await axiosClient.get(`/api/books?${params.toString()}`);
  return convertKeysToCamelCase(res.data);
};

// ==============================
//  Lấy chi tiết 1 cuốn sách theo type + slug
// ==============================
export const getBookByTypeAndSlug = async (type, slug) => {
  const res = await axiosClient.get(`/api/books/${type}/${slug}`);
  return convertKeysToCamelCase(res.data);
};

// ==============================
//  Lấy danh sách trang của 1 cuốn sách
// ==============================
export const getPagesByBook = async (type, slug) => {
  const res = await axiosClient.get(`/api/books/${type}/${slug}/pages`);
  return convertKeysToCamelCase(res.data);
};

// ==============================
// Lấy danh sách sách theo type (có giới hạn)
// ==============================
export async function getBooksByType(type, limit = 10) {
  try {
    const res = await axiosClient.get(`/api/books?type=${type}&limit=${limit}`);
    return convertKeysToCamelCase(res.data);
  } catch (err) {
    console.error("Lỗi khi lấy sách theo type:", err);
    return [];
  }
}

// ==============================
//Tìm kiếm sách
// ==============================
export async function searchBooks(query) {
  const res = await fetch(
    `https://localhost:7095/api/books/search?query=${encodeURIComponent(query)}`
  );
  const data = await res.json();
  return convertKeysToCamelCase(data);
}
