"use client";

import { useState } from "react";
import Link from "next/link";
import { slugify } from "@/utils/slugify";
import { useAuthors } from "@/hooks/useAuthors";
import Pagination from "@/components/Pagination";

import {
  Box,
  Avatar,
  Paper,
  Skeleton,
  Typography,
  Container,
  Stack,
  Button,
} from "@mui/material";

import {
  MenuBookRounded,
  PersonSearchRounded,
  AutoStoriesRounded,
  ArrowForwardRounded,
  GroupsRounded,
  RefreshRounded,
} from "@mui/icons-material";

const PAGE_SIZE = 20;

function AuthorSkeleton() {
  return (
    <Box
      sx={{
        display: "grid",
        width: "100%",
        minWidth: 0,
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(3, minmax(0, 1fr))",
          md: "repeat(4, minmax(0, 1fr))",
          lg: "repeat(5, minmax(0, 1fr))",
        },
        gap: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <Paper
          key={index}
          elevation={0}
          sx={{
            minWidth: 0,
            overflow: "hidden",
            border: "1px solid #edf0f4",
            borderRadius: 3,
          }}
        >
          <Skeleton
            variant="rectangular"
            sx={{ width: "100%", aspectRatio: "1 / 1" }}
          />

          <Box sx={{ p: 2 }}>
            <Skeleton width="75%" height={25} sx={{ mx: "auto" }} />
            <Skeleton width="55%" height={20} sx={{ mx: "auto" }} />
          </Box>
        </Paper>
      ))}
    </Box>
  );
}

function EmptyAuthors() {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: "1px dashed #cbd5e1",
        backgroundColor: "#fff",
        py: 8,
        textAlign: "center",
      }}
    >
      <Avatar
        sx={{
          width: 76,
          height: 76,
          mx: "auto",
          mb: 2,
          bgcolor: "#eff6ff",
          color: "#2563eb",
        }}
      >
        <GroupsRounded sx={{ fontSize: 38 }} />
      </Avatar>

      <Typography variant="h6" fontWeight={700}>
        Chưa có thông tin tác giả
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Danh sách tác giả hiện chưa có dữ liệu.
      </Typography>
    </Paper>
  );
}

export default function AuthorsPage() {
  const [page, setPage] = useState(1);

  const { authors, pageInfo, loading, error } = useAuthors(page, PAGE_SIZE);

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getAuthorImage = (author) => {
    return author.avatarUrl || "/default-author.jpg";
  };

  const handleImageError = (event) => {
    if (!event.currentTarget.dataset.fallback) {
      event.currentTarget.dataset.fallback = "true";
      event.currentTarget.src = "/default-author.jpg";
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <Container
        maxWidth="xl"
        sx={{
          py: { xs: 3, md: 5 },
          minWidth: 0,
        }}
      >
        {/* PHẦN GIỚI THIỆU */}
        <section className="relative mb-9 overflow-hidden rounded-3xl bg-gradient-to-br from-[#123b70] via-[#18518c] to-[#2674a9] px-6 py-10 md:px-12 md:py-14">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/5" />
          <div className="absolute -bottom-28 right-1/4 h-72 w-72 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-3xl">
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 2 }}
            >
              <AutoStoriesRounded sx={{ color: "#bfdbfe" }} />

              <Typography
                variant="overline"
                sx={{
                  color: "#bfdbfe",
                  fontWeight: 700,
                  letterSpacing: 2,
                }}
              >
                KHÔNG GIAN TRI THỨC
              </Typography>
            </Stack>

            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 30, md: 40 },
                fontWeight: 800,
                color: "#fff",
                mb: 2,
              }}
            >
              Tác giả
            </Typography>

            <Typography
              sx={{
                color: "#dbeafe",
                fontSize: { xs: 15, md: 18 },
                lineHeight: 1.8,
                maxWidth: 650,
              }}
            >
              Khám phá những tác giả và hành trình sáng tạo nên các tác phẩm giá
              trị trong kho tàng tri thức của thư viện.
            </Typography>

            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white">
              <GroupsRounded fontSize="small" />
              <span>
                {pageInfo?.totalItems ?? authors?.length ?? 0} tác giả
              </span>
            </div>
          </div>

          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/15 bg-white/10">
              <PersonSearchRounded
                sx={{
                  fontSize: 100,
                  color: "rgba(255,255,255,0.8)",
                }}
              />
            </div>
          </div>
        </section>

        {/* TIÊU ĐỀ DANH SÁCH */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <MenuBookRounded sx={{ color: "#2563eb" }} />

            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 800,
                color: "#2563eb",
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              Kho tàng tác giả
            </Typography>
          </Stack>

          <Typography
            component="h2"
            sx={{
              fontSize: { xs: 24, md: 30 },
              fontWeight: 800,
              color: "#111827",
            }}
          >
            Danh sách tác giả
          </Typography>

          <Typography sx={{ mt: 1, fontSize: 14, color: "#64748b" }}>
            Tìm hiểu thông tin và các tác phẩm của từng tác giả.
          </Typography>
        </Box>

        {/* NỘI DUNG */}
        {error ? (
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #fee2e2",
              backgroundColor: "#fff",
              p: 5,
              textAlign: "center",
            }}
          >
            <Typography color="error" fontWeight={600}>
              Không thể tải dữ liệu tác giả.
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              Vui lòng thử lại sau.
            </Typography>

            <Button
              variant="outlined"
              startIcon={<RefreshRounded />}
              onClick={() => window.location.reload()}
            >
              Tải lại trang
            </Button>
          </Paper>
        ) : loading ? (
          <AuthorSkeleton />
        ) : authors?.length > 0 ? (
          <Box
            sx={{
              display: "grid",
              width: "100%",
              minWidth: 0,
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
                md: "repeat(4, minmax(0, 1fr))",
                lg: "repeat(5, minmax(0, 1fr))",
              },
              gap: { xs: 2, sm: 2.5, md: 3 },
            }}
          >
            {authors.map((author) => (
              <Link
                href={`/tac-gia/${slugify(author.name)}`}
                key={author.id}
                className="group block min-w-0"
                style={{ textDecoration: "none" }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    height: "100%",
                    minWidth: 0,
                    overflow: "hidden",
                    border: "1px solid #edf0f4",
                    borderRadius: 3,
                    backgroundColor: "#fff",
                    transition: "all .25s ease",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      borderColor: "#bfdbfe",
                      boxShadow: "0 12px 28px rgba(15,45,85,0.10)",
                    },
                  }}
                >
                  {/* ẢNH TÁC GIẢ */}
                  <Box
                    sx={{
                      width: "100%",
                      aspectRatio: "1 / 1",
                      overflow: "hidden",
                      backgroundColor: "#f1f5f9",
                    }}
                  >
                    <Box
                      component="img"
                      src={getAuthorImage(author)}
                      alt={author.name || "Tác giả"}
                      loading="lazy"
                      onError={handleImageError}
                      sx={{
                        display: "block",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform .4s ease",
                        ".group:hover &": {
                          transform: "scale(1.05)",
                        },
                      }}
                    />
                  </Box>

                  {/* THÔNG TIN */}
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      textAlign: "center",
                    }}
                  >
                    <Typography
                      component="h3"
                      sx={{
                        minHeight: 44,
                        fontSize: { xs: 13, sm: 14 },
                        lineHeight: 1.5,
                        fontWeight: 700,
                        color: "#1e293b",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        overflowWrap: "anywhere",
                        transition: "color .2s",
                        ".group:hover &": {
                          color: "#1d4ed8",
                        },
                      }}
                    >
                      {author.name}
                    </Typography>

                    <Stack
                      direction="row"
                      justifyContent="center"
                      alignItems="center"
                      spacing={0.7}
                      sx={{
                        mt: 1,
                        color: "#64748b",
                      }}
                    >
                      <MenuBookRounded
                        sx={{
                          fontSize: 17,
                          color: "#2563eb",
                          flexShrink: 0,
                        }}
                      />

                      <Typography
                        sx={{
                          fontSize: { xs: 12, sm: 13 },
                          whiteSpace: "nowrap",
                        }}
                      >
                        {author.bookCount ?? 0} cuốn sách
                      </Typography>
                    </Stack>

                    <Typography
                      sx={{
                        mt: 1.5,
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#2563eb",
                        opacity: 0,
                        transition: "opacity .2s",
                        ".group:hover &": {
                          opacity: 1,
                        },
                      }}
                    >
                      Xem thông tin →
                    </Typography>
                  </Box>
                </Paper>
              </Link>
            ))}
          </Box>
        ) : (
          <EmptyAuthors />
        )}

        {/* PHÂN TRANG */}
        {!loading && !error && pageInfo?.totalPages > 1 && (
          <Box
            sx={{
              mt: 5,
              display: "flex",
              justifyContent: "center",
              width: "100%",
            }}
          >
            <Pagination
              page={pageInfo.page}
              totalPages={pageInfo.totalPages}
              onPageChange={handlePageChange}
            />
          </Box>
        )}
      </Container>
    </main>
  );
}
