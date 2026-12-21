"use client";

import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useForumPosts(topicId, page = 1, pageSize = 20) {
  const [posts, setPosts] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    total: 0,
    pageSize: 20,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!topicId) return;

    let cancel = false;
    setLoading(true);

    axiosClient
      .get("/api/forum/posts", {
        params: { topicId, page, pageSize },
      })
      .then((res) => {
        if (cancel) return;

        const api = res.data || {};
        const rawPosts = api.data || api.items || api.posts || [];

        // normalize data để đảm bảo id đúng
        const normalized = rawPosts.map((p) => ({
          ...p,
          id: p.id ?? p.postId ?? p.post_id,
          parentId: p.parentId ?? p.parent_id ?? null,
          likeCount: p.likeCount ?? p.likes ?? 0,
          isLiked: p.isLiked ?? false,
        }));

        setPosts(normalized);

        setPageInfo({
          page: api.page ?? 1,
          total: api.total ?? 0,
          pageSize: api.pageSize ?? pageSize,
        });

        setError(false);
      })
      .catch(() => {
        if (!cancel) setError(true);
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });

    return () => {
      cancel = true;
    };
  }, [topicId, page, pageSize]);

  return { posts, pageInfo, loading, error };
}
