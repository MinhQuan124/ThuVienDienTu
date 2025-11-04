"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  InputBase,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  CircularProgress,
} from "@mui/material";
import { Search, Close } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { searchBooks } from "@/api/booksApi"; // ← API bạn tạo ở trên

export default function SearchBox() {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const router = useRouter();
  const boxRef = useRef(null);
  let debounceTimer = useRef(null);

  // Tự động đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Gọi API có debounce
  useEffect(() => {
    if (!searchText.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setSearching(true);
    setShowDropdown(true);

    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      try {
        const data = await searchBooks(searchText.trim());
        console.log("🔍 Dữ liệu API trả về:", data);
        setResults(data);
      } catch (err) {
        console.error("Lỗi tìm kiếm:", err);
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
  }, [searchText]);

  return (
    <Box
      ref={boxRef}
      sx={{
        display: "flex",
        alignItems: "center",
        position: "relative",
        border: "1px solid #c3b0b0",
        borderRadius: "999px",
        px: 1,
        py: 0.1,
        bgcolor: "white",
        transition: "all 0.2s ease-in-out",
        "&:focus-within": {
          border: "1px solid #1976d2",
          boxShadow: "0 0 0 2px rgba(25, 118, 210, 0.2)",
        },
      }}
    >
      <InputBase
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Nhập tên sách, tác giả..."
        sx={{ ml: 1, flex: 1 }}
        inputProps={{ "aria-label": "search books" }}
        onFocus={() => searchText && setShowDropdown(true)}
      />

      {searchText && (
        <IconButton
          size="small"
          onClick={() => {
            setSearchText("");
            setShowDropdown(false);
          }}
          sx={{ color: "gray" }}
        >
          <Close fontSize="small" />
        </IconButton>
      )}

      <IconButton sx={{ p: "7px", color: "#1976d2" }}>
        <Search />
      </IconButton>

      {/* 🔍 Dropdown gợi ý */}
      {showDropdown && !searching && (
        <Paper
          elevation={3}
          sx={{
            position: "absolute",
            top: "48px",
            left: 0,
            right: 0,
            zIndex: 9999,
            maxHeight: 300,
            overflowY: "auto",
            borderRadius: 2,
          }}
        >
          {results.length > 0 ? (
            <List dense>
              {results.map((book) => (
                <ListItem
                  key={book.id || `${book.slug}-${book.title}`} // key an toàn
                  onClick={() => {
                    router.push(`/books/${book.type}/${book.slug}`); // dùng field viết thường
                    setShowDropdown(false);
                    setSearchText("");
                  }}
                  sx={{
                    cursor: "pointer",
                    "&:hover": { backgroundColor: "#f5f5f5" },
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      src={
                        book.imageUrl ||
                        "https://via.placeholder.com/60x80?text=No+Cover"
                      }
                      variant="square"
                      sx={{ width: 40, height: 55, mr: 1 }}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={book.title} // sửa Title -> title
                    secondary={`Tác giả: ${book.author || "Không rõ"}`} // sửa Author -> author
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Box p={2} textAlign="center" color="gray">
              Không tìm thấy kết quả phù hợp
            </Box>
          )}
        </Paper>
      )}

      {/* Loader nhỏ khi đang tìm */}
      {searching && (
        <Box
          sx={{
            position: "absolute",
            top: "48px",
            left: "50%",
            transform: "translateX(-50%)",
            bgcolor: "white",
            borderRadius: 1,
            p: 1,
            zIndex: 10000,
          }}
        >
          <CircularProgress size={20} />
        </Box>
      )}
    </Box>
  );
}
