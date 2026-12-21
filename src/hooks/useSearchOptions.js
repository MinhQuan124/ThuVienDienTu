"use client";

import { useCallback, useEffect, useState } from "react";

import { getSearchOptions } from "@/api/booksApi";

const EMPTY_OPTIONS = {
  categories: [],
  authors: [],
  publishers: [],
  subjects: [],
  languages: [],
  documentTypes: [],
};

export default function useSearchOptions() {
  const [options, setOptions] = useState(EMPTY_OPTIONS);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadOptions = useCallback(async (isMounted = () => true) => {
    setLoading(true);

    setError("");

    try {
      const data = await getSearchOptions();

      if (!isMounted()) {
        return;
      }

      setOptions({
        categories: data.categories ?? [],
        authors: data.authors ?? [],
        publishers: data.publishers ?? [],
        subjects: data.subjects ?? [],
        languages: data.languages ?? [],
        documentTypes: data.documentTypes ?? [],
      });
    } catch (err) {
      console.error("Load search options failed:", err);

      if (!isMounted()) {
        return;
      }

      setError("Không thể tải dữ liệu bộ lọc.");

      setOptions(EMPTY_OPTIONS);
    } finally {
      if (isMounted()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    loadOptions(() => mounted);

    return () => {
      mounted = false;
    };
  }, [loadOptions]);

  const reload = useCallback(() => {
    return loadOptions(() => true);
  }, [loadOptions]);

  return {
    options,
    loading,
    error,
    reload,
  };
}
