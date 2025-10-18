import axiosClient from "./axiosClient";

export const getAllBooks = async () => {
  const res = await axiosClient.get("/books");
  return res.data;
};

export const getBookByTypeAndSlug = async (type, slug) => {
  const res = await axiosClient.get(`/books/${type}/${slug}`);
  return res.data;
};

export const getPagesByBook = async (type, slug) => {
  const res = await axiosClient.get(`/books/${type}/${slug}/pages`);
  return res.data;
};

export async function getBooksByType(type) {
  try {
    const all = await getAllBooks();
    return all.filter((b) => b.type === type);
  } catch {
    return [];
  }
}
