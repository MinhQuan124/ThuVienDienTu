import { useCallback, useEffect, useRef, useState } from "react";

import { searchBooks } from "@/api/booksApi";

const MIN_KEYWORD_LENGTH = 2;
const DEBOUNCE_DELAY = 400;
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;

export default function useSearchBooks(searchText) {
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  const resetState = useCallback(() => {
    setResults([]);
    setSearching(false);
    setError("");

    setPage(DEFAULT_PAGE);
    setPageSize(DEFAULT_PAGE_SIZE);

    setTotalCount(0);
    setTotalPages(0);
  }, []);

  const executeSearch = useCallback(async () => {
    const keyword = searchText.trim();

    if (keyword.length < MIN_KEYWORD_LENGTH) {
      resetState();
      return;
    }

    const requestId = ++requestIdRef.current;

    setSearching(true);
    setError("");

    try {
      const response = await searchBooks({
        keyword,
        mode: "all",
        page: DEFAULT_PAGE,
        pageSize: DEFAULT_PAGE_SIZE,
      });

      if (requestId !== requestIdRef.current) {
        return;
      }

      setResults(response.items ?? []);
      setPage(response.page ?? DEFAULT_PAGE);
      setPageSize(response.pageSize ?? DEFAULT_PAGE_SIZE);
      setTotalCount(response.totalCount ?? 0);
      setTotalPages(response.totalPages ?? 0);
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      console.error("Search books failed:", err);

      setError("Không thể tìm kiếm tài liệu.");

      setResults([]);
      setPage(DEFAULT_PAGE);
      setPageSize(DEFAULT_PAGE_SIZE);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      if (requestId === requestIdRef.current) {
        setSearching(false);
      }
    }
  }, [searchText, resetState]);

  useEffect(() => {
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      executeSearch();
    }, DEBOUNCE_DELAY);

    return () => {
      clearTimeout(debounceRef.current);
    };
  }, [executeSearch]);

  return {
    results,
    searching,
    error,

    page,
    pageSize,
    totalCount,
    totalPages,

    reload: executeSearch,
  };
}
