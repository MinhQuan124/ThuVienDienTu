"use client";

import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useAuthorDetail(slug) {
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;

    setLoading(true);

    axiosClient
      .get(`/api/authors/slug/${slug}`)
      .then((res) => {
        setAuthor(res.data);
        setError(false);

        console.log("AUTHOR DATA:", res.data);
      })
      .catch((err) => {
        setError(true);
        console.error("AUTHOR ERROR:", err);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return { author, loading, error };
}
