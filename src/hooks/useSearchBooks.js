import { useState, useEffect, useRef } from "react";
import { searchBooks } from "@/api/booksApi";

export default function useSearchBooks(searchText) {
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceTimer = useRef(null);

  useEffect(() => {
    if (!searchText.trim()) {
      setResults([]);
      return;
    }

    if (searchText.trim().length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      try {
        const data = await searchBooks(searchText.trim());
        setResults(data);
      } catch (error) {
        console.error("Lỗi khi gọi searchBooks:", error);
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer.current);
  }, [searchText]);

  return { results, searching };
}
