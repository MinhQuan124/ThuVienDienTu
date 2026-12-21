import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useFavorites(userId) {
  const [favorites, setFavorites] = useState([]);

  const fetchFavorites = async () => {
    if (!userId) return;
    try {
      const res = await axiosClient.get(`/api/favoriteapi/${userId}`);

      // API đã trả về thông tin sách + favoriteCount
      setFavorites(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải danh sách yêu thích:", err);
    }
  };

  const addFavorite = async (bookId) => {
    if (!userId || !bookId) return;

    setFavorites((prev) => [...prev, { bookId }]); // update ngay

    try {
      await axiosClient.post(`/api/favoriteapi`, { userId, bookId });
    } catch (err) {
      // rollback nếu lỗi
      setFavorites((prev) => prev.filter((f) => f.bookId !== bookId));
      throw err;
    }
  };

  const removeFavorite = async (bookId) => {
    if (!userId || !bookId) return;

    const old = favorites;

    setFavorites((prev) => prev.filter((f) => f.bookId !== bookId));

    try {
      await axiosClient.delete(`/api/favoriteapi/${userId}/${bookId}`);
    } catch (err) {
      setFavorites(old); // rollback
      throw err;
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [userId]);

  return { favorites, addFavorite, removeFavorite, fetchFavorites };
}
