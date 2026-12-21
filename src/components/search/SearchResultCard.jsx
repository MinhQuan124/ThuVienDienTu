"use client";

import Link from "next/link";

import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Divider,
  Rating,
  Stack,
  Typography,
} from "@mui/material";

import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import HeadphonesRoundedIcon from "@mui/icons-material/HeadphonesRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalLibraryOutlinedIcon from "@mui/icons-material/LocalLibraryOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

const TYPE_CONFIG = {
  ebook: {
    label: "Sách điện tử",
    icon: <MenuBookRoundedIcon />,
    color: "primary",
  },
  physical: {
    label: "Sách giấy",
    icon: <MenuBookRoundedIcon />,
    color: "info",
  },
  audiobook: {
    label: "Sách nói",
    icon: <HeadphonesRoundedIcon />,
    color: "secondary",
  },
};

const formatNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number) ? number.toLocaleString("vi-VN") : "0";
};

export default function SearchResultCard({ book }) {
  if (!book) return null;

  const typeConfig = TYPE_CONFIG[book.type] || {
    label: "Tài liệu",
    icon: <LocalLibraryOutlinedIcon />,
    color: "default",
  };

  const isAvailable = Boolean(book.isAvailable);

  const image = book.image || "/images/no-book.png";

  const detailUrl =
    book.slug && book.type ? `/books/${book.type}/${book.slug}` : null;

  const summary = book.summary || book.description || "Chưa có mô tả tài liệu.";

  const rating = Math.min(5, Math.max(0, Number(book.averageRating) || 0));

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
        transition: "all .25s ease",
        bgcolor: "background.paper",

        "&:hover": {
          borderColor: "primary.main",
          transform: "translateY(-2px)",
          boxShadow: "0 10px 28px rgba(15,23,42,.08)",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: "column",
            md: "row",
          },
          minWidth: 0,
        }}
      >
        {/* COVER */}
        <Box
          sx={{
            p: 2.5,
            bgcolor: "#fafafa",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            flexShrink: 0,
          }}
        >
          <CardMedia
            component="img"
            image={image}
            alt={book.title || "Ảnh bìa tài liệu"}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/no-book.png";
            }}
            sx={{
              width: {
                xs: 145,
                md: 150,
              },
              height: {
                xs: 205,
                md: 215,
              },
              objectFit: "cover",
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "#fff",
              boxShadow: "0 3px 10px rgba(0,0,0,.05)",
            }}
          />
        </Box>

        {/* CONTENT */}
        <CardContent
          sx={{
            flex: 1,
            minWidth: 0,
            px: {
              xs: 2,
              sm: 3,
            },
            py: 2.5,
            "&:last-child": {
              pb: 2.5,
            },
          }}
        >
          {/* BADGES */}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2}>
            <Chip
              color={typeConfig.color}
              size="small"
              icon={typeConfig.icon}
              label={typeConfig.label}
            />

            <Chip
              size="small"
              color={isAvailable ? "success" : "default"}
              icon={
                isAvailable ? (
                  <CheckCircleRoundedIcon />
                ) : (
                  <CancelOutlinedIcon />
                )
              }
              label={isAvailable ? "Có sẵn" : "Hết tài liệu"}
            />

            {book.publishYear && (
              <Chip
                size="small"
                variant="outlined"
                icon={<CalendarMonthOutlinedIcon />}
                label={book.publishYear}
              />
            )}
          </Stack>

          {/* TITLE */}
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{
              lineHeight: 1.35,
              mb: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              overflowWrap: "anywhere",
            }}
          >
            {book.title || "Chưa có tiêu đề"}
          </Typography>

          {/* AUTHOR */}
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              mb: 2,
            }}
          >
            <strong>Tác giả:</strong> {book.author || "Đang cập nhật"}
          </Typography>

          {/* PUBLISHER AND VIEWS */}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2}>
            {book.publisher && <Chip size="small" label={book.publisher} />}

            <Chip
              size="small"
              icon={<VisibilityOutlinedIcon />}
              label={`${formatNumber(book.views)} lượt xem`}
            />
          </Stack>

          {/* RATING */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{
              mb: 2,
            }}
          >
            <Rating size="small" readOnly precision={0.5} value={rating} />

            <Typography variant="body2" color="text.secondary">
              {rating.toFixed(1)}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              ({formatNumber(book.ratingCount)} đánh giá)
            </Typography>
          </Stack>

          {/* SUMMARY */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2.5,
              lineHeight: 1.8,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {summary}
          </Typography>

          {/* SUBJECT */}
          {book.subject && (
            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              sx={{
                mb: 2.5,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                Chủ đề:
              </Typography>

              <Chip size="small" variant="outlined" label={book.subject} />
            </Stack>
          )}

          <Divider
            sx={{
              my: 2.5,
            }}
          />

          {/* CATALOG INFORMATION */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 1fr))",
              },
              gap: 1.25,
              mb: 3,
            }}
          >
            {book.isbn && (
              <Typography variant="body2">
                <strong>ISBN:</strong> {book.isbn}
              </Typography>
            )}

            {book.deweyCode && (
              <Typography variant="body2">
                <strong>DDC:</strong> {book.deweyCode}
              </Typography>
            )}

            {book.accessionNumber && (
              <Typography variant="body2">
                <strong>Số ĐKCB:</strong> {book.accessionNumber}
              </Typography>
            )}

            {book.callNumber && (
              <Typography variant="body2">
                <strong>Ký hiệu xếp giá:</strong> {book.callNumber}
              </Typography>
            )}

            {book.publisher && (
              <Typography variant="body2">
                <strong>Nhà xuất bản:</strong> {book.publisher}
              </Typography>
            )}

            {book.publishYear && (
              <Typography variant="body2">
                <strong>Năm XB:</strong> {book.publishYear}
              </Typography>
            )}
          </Box>

          {/* AVAILABILITY */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              mb: 3,
            }}
          >
            <Inventory2OutlinedIcon
              color={isAvailable ? "success" : "disabled"}
              fontSize="small"
            />

            <Typography
              variant="body2"
              color={isAvailable ? "success.main" : "text.secondary"}
              fontWeight={600}
            >
              {isAvailable
                ? `Hiện còn ${formatNumber(book.quantity)} bản`
                : "Hiện chưa có bản khả dụng"}
            </Typography>
          </Stack>

          {/* ACTIONS */}
          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{
              xs: "stretch",
              sm: "center",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {book.lastUpdated && <>Cập nhật: {book.lastUpdated}</>}
            </Typography>

            <Stack direction="row" spacing={1.5} justifyContent="flex-end">
              <Button
                component={detailUrl ? Link : "button"}
                href={detailUrl || undefined}
                variant="outlined"
                startIcon={<LocalLibraryOutlinedIcon />}
                disabled={!detailUrl}
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Chi tiết
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Box>
    </Card>
  );
}
