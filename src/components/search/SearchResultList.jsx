"use client";

import { memo, useMemo } from "react";

import { Box, Divider, Stack, Typography } from "@mui/material";

import SearchResultCard from "./SearchResultCard";

function SearchResultList({ books = [], totalCount = 0 }) {
  const safeBooks = Array.isArray(books) ? books : [];

  const safeTotalCount = Number.isFinite(Number(totalCount))
    ? Math.max(0, Number(totalCount))
    : 0;

  const displayCount = useMemo(() => {
    return safeBooks.length;
  }, [safeBooks]);

  if (safeBooks.length === 0) {
    return null;
  }

  return (
    <Box>
      {/* HEADER DANH SÁCH */}
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mb: 2,
          fontWeight: 500,
        }}
      >
        Hiển thị{" "}
        <Box
          component="strong"
          sx={{
            color: "text.primary",
            fontWeight: 700,
          }}
        >
          {displayCount}
        </Box>
        {safeTotalCount > 0 && (
          <>
            {" "}
            /{" "}
            <Box
              component="strong"
              sx={{
                color: "text.primary",
                fontWeight: 700,
              }}
            >
              {safeTotalCount.toLocaleString("vi-VN")}
            </Box>{" "}
            tài liệu
          </>
        )}
      </Typography>

      {/* DANH SÁCH KẾT QUẢ */}
      <Stack
        spacing={0}
        divider={
          <Divider
            flexItem
            sx={{
              opacity: 0.6,
            }}
          />
        }
        role="list"
      >
        {safeBooks.map((book, index) => (
          <Box
            key={
              book.id !== null && book.id !== undefined
                ? book.id
                : `search-result-${index}`
            }
            role="listitem"
            sx={{
              py: 2,
              minWidth: 0,
            }}
          >
            <SearchResultCard book={book} />
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export default memo(SearchResultList);

SearchResultList.displayName = "SearchResultList";
