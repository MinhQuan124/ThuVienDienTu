"use client";

import Link from "next/link";

import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";

import SearchOffIcon from "@mui/icons-material/SearchOff";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";

export default function SearchEmpty({ keyword, error }) {
  const hasError = Boolean(error);

  return (
    <Paper
      elevation={0}
      sx={{
        p: {
          xs: 4,
          md: 8,
        },
        borderRadius: 3,
        border: "1px solid #e5e7eb",
        textAlign: "center",
      }}
    >
      {hasError ? (
        <ErrorOutlineIcon
          sx={{
            fontSize: 80,
            color: "error.main",
            mb: 2,
          }}
        />
      ) : (
        <SearchOffIcon
          sx={{
            fontSize: 80,
            color: "#94a3b8",
            mb: 2,
          }}
        />
      )}

      <Typography variant="h5" fontWeight={700} gutterBottom>
        {hasError ? "Không thể tải dữ liệu" : "Không tìm thấy tài liệu"}
      </Typography>

      {hasError ? (
        <Alert
          severity="error"
          sx={{
            mt: 2,
            textAlign: "left",
          }}
        >
          {error}
        </Alert>
      ) : (
        <>
          <Typography
            color="text.secondary"
            sx={{
              mt: 1,
            }}
          >
            Không tìm thấy tài liệu phù hợp với từ khóa
          </Typography>

          <Typography
            fontWeight={700}
            color="primary.main"
            sx={{
              mt: 1,
              wordBreak: "break-word",
            }}
          >
            "{keyword}"
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 3,
              lineHeight: 1.8,
            }}
          >
            Bạn có thể thử:
            <br />
            • Kiểm tra lại chính tả.
            <br />
            • Sử dụng từ khóa ngắn hơn.
            <br />
            • Tra cứu theo Nhan đề, Tác giả hoặc ISBN.
            <br />• Thay đổi điều kiện tìm kiếm.
          </Typography>
        </>
      )}

      <Stack
        direction={{
          xs: "column",
          sm: "row",
        }}
        spacing={2}
        justifyContent="center"
        sx={{
          mt: 5,
        }}
      >
        {!hasError && (
          <Button
            variant="outlined"
            startIcon={<SearchIcon />}
            onClick={() => window.history.back()}
          >
            Tìm kiếm lại
          </Button>
        )}

        <Button
          component={Link}
          href="/"
          variant="contained"
          startIcon={<HomeIcon />}
        >
          Về Trang chủ
        </Button>
      </Stack>
    </Paper>
  );
}
