"use client";

import { useEffect, useState } from "react";

import {
  Box,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

const SORTS = [
  { value: "relevance", label: "Mức độ phù hợp" },
  { value: "title", label: "Nhan đề A-Z" },
  { value: "title_desc", label: "Nhan đề Z-A" },
  { value: "year", label: "Năm xuất bản mới nhất" },
  { value: "year_asc", label: "Năm xuất bản cũ nhất" },
  { value: "views", label: "Lượt xem nhiều nhất" },
  { value: "rating", label: "Đánh giá cao nhất" },
  { value: "favorite", label: "Yêu thích nhiều nhất" },
  { value: "available", label: "Còn nhiều bản" },
  { value: "newest", label: "Mới cập nhật" },
];

const PAGE_SIZES = [10, 20];

const normalizePage = (value) => {
  const number = Number(value);

  return Number.isFinite(number) && number >= 1 ? Math.floor(number) : 1;
};

const normalizePageSize = (value) => {
  const number = Number(value);

  return PAGE_SIZES.includes(number) ? number : 20;
};

const normalizeTotalCount = (value) => {
  const number = Number(value);

  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
};

export default function SearchToolbar({
  totalCount = 0,
  page = 1,
  pageSize = 20,
  sort = "relevance",
  onSortChange,
  onPageSizeChange,
}) {
  const [sortValue, setSortValue] = useState(sort);

  const [currentPageSize, setCurrentPageSize] = useState(
    normalizePageSize(pageSize),
  );

  useEffect(() => {
    const validSort = SORTS.some((item) => item.value === sort)
      ? sort
      : "relevance";

    setSortValue(validSort);
  }, [sort]);

  useEffect(() => {
    setCurrentPageSize(normalizePageSize(pageSize));
  }, [pageSize]);

  const safePage = normalizePage(page);
  const safePageSize = normalizePageSize(currentPageSize);
  const safeTotalCount = normalizeTotalCount(totalCount);

  const start = safeTotalCount === 0 ? 0 : (safePage - 1) * safePageSize + 1;

  const end = Math.min(safePage * safePageSize, safeTotalCount);

  const handleSortChange = (event) => {
    const nextSort = event.target.value;

    setSortValue(nextSort);
    onSortChange?.(nextSort);
  };

  const handlePageSizeChange = (event) => {
    const nextPageSize = normalizePageSize(event.target.value);

    setCurrentPageSize(nextPageSize);
    onPageSizeChange?.(nextPageSize);
  };

  return (
    <Box>
      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{
          xs: "stretch",
          md: "center",
        }}
      >
        {/* LEFT: RESULT COUNT */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          <Typography variant="h6" fontWeight={700}>
            Kết quả
          </Typography>

          <Typography color="text.secondary">•</Typography>

          <Typography variant="body1" color="text.secondary">
            {start}-{end} trong{" "}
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
          </Typography>
        </Stack>

        {/* RIGHT: CONTROLS */}
        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          spacing={2}
          alignItems={{
            xs: "stretch",
            sm: "center",
          }}
          flexWrap="wrap"
          useFlexGap
        >
          {/* PAGE SIZE */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" fontWeight={600} whiteSpace="nowrap">
              Hiển thị
            </Typography>

            <TextField
              select
              size="small"
              value={safePageSize}
              onChange={handlePageSizeChange}
              sx={{
                width: 90,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: "background.paper",
                },
              }}
            >
              {PAGE_SIZES.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {/* SORT */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" fontWeight={600} whiteSpace="nowrap">
              Sắp xếp
            </Typography>

            <TextField
              select
              size="small"
              value={sortValue}
              onChange={handleSortChange}
              sx={{
                minWidth: {
                  xs: 0,
                  sm: 220,
                },
                width: {
                  xs: "100%",
                  sm: 240,
                },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: "background.paper",
                },
              }}
            >
              {SORTS.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Stack>
      </Stack>

      <Divider
        sx={{
          mt: 2,
          mb: 3,
        }}
      />
    </Box>
  );
}

SearchToolbar.displayName = "SearchToolbar";
