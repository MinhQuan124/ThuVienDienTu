"use client";

import React, { useState } from "react";
import {
  Box,
  InputBase,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  CircularProgress,
} from "@mui/material";
import { Search, Close } from "@mui/icons-material";
import { useRouter } from "next/navigation";

import useSearchBooks from "@/hooks/useSearchBooks";

export default function SearchBoxMobile({ onClose }) {
  const [searchText, setSearchText] = useState("");
  const { results, searching } = useSearchBooks(searchText);
  const router = useRouter();

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "white",
        display: { xs: "flex", md: "none" },
        flexDirection: "column",
        px: 2,
        py: 1,
        zIndex: 2000,
      }}
    >
      {/* Ô input */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#f5f5f5",
          borderRadius: "8px",
          px: 2,
          py: 1,
        }}
      >
        <Search sx={{ color: "#666", mr: 1 }} />
        <InputBase
          placeholder="Tìm kiếm sách, tác giả..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ flex: 1, fontSize: "16px" }}
          autoFocus
        />
        <IconButton
          onClick={() => {
            setSearchText("");
            onClose();
          }}
          sx={{ color: "#666", ml: 1 }}
        >
          <Close />
        </IconButton>
      </Box>

      {/* Kết quả tìm kiếm */}
      <Box sx={{ mt: 2, maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}>
        {searching ? (
          <Box textAlign="center" py={2}>
            <CircularProgress size={24} />
          </Box>
        ) : searchText.trim() === "" ? null : results.length > 0 ? (
          <List dense>
            {results.slice(0, 20).map((book) => (
              <ListItem
                key={book.id || `${book.slug}-${book.title}`}
                onClick={() => {
                  router.push(`/books/${book.type}/${book.slug}`);
                  setSearchText("");
                  onClose();
                }}
                sx={{
                  alignItems: "flex-start",
                  py: 1.5,
                  px: 1,
                  cursor: "pointer",
                  "&:hover": { backgroundColor: "#f0f0f0" },
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    src={
                      book.imageUrl ||
                      "https://via.placeholder.com/60x80?text=No+Cover"
                    }
                    variant="square"
                    sx={{ width: 48, height: 64, mr: 2 }}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={book.title}
                  secondary={`Tác giả: ${book.author || "Không rõ"}`}
                  primaryTypographyProps={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#000",
                  }}
                  secondaryTypographyProps={{
                    fontSize: "14px",
                    color: "#555",
                  }}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Box textAlign="center" py={2} color="gray">
            Không tìm thấy kết quả phù hợp
          </Box>
        )}
      </Box>
    </Box>
  );
}
