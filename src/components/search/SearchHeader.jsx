"use client";

import Link from "next/link";

import { Box, Breadcrumbs, Chip, Stack, Typography } from "@mui/material";

import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";

export default function SearchHeader({ keyword, totalCount }) {
  return (
    <Box
      sx={{
        mb: 5,
        p: 4,
        borderRadius: 4,
        border: "1px solid #e5e7eb",
        background: "linear-gradient(180deg,#f8fbff,#ffffff)",
      }}
    >
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        sx={{
          mb: 2,
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <HomeOutlinedIcon fontSize="small" />
          Trang chủ
        </Link>

        <Typography color="text.secondary">Tra cứu tài liệu</Typography>

        {keyword && (
          <Typography color="text.primary">Kết quả tìm kiếm</Typography>
        )}
      </Breadcrumbs>

      <Typography
        sx={{
          fontWeight: 700,
          fontSize: {
            xs: 28,
            md: 36,
          },
        }}
      >
        Kết quả tìm kiếm
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mt: 1,
        }}
      >
        Tra cứu tài liệu theo nhan đề, tác giả, ISBN, chủ đề, phân loại DDC và
        nhiều tiêu chí khác.
      </Typography>

      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        sx={{
          mt: 3,
        }}
      >
        <Chip
          color="primary"
          label={`${Number(totalCount).toLocaleString("vi-VN")} tài liệu`}
          sx={{
            fontWeight: 700,
          }}
        />

        {keyword ? (
          <Typography color="text.secondary">
            Kết quả cho từ khóa{" "}
            <Box
              component="span"
              sx={{
                color: "primary.main",
                fontWeight: 700,
              }}
            >
              "{keyword}"
            </Box>
          </Typography>
        ) : (
          <Typography color="text.secondary">
            Nhập từ khóa để bắt đầu tìm kiếm.
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
