"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { useAuthorDetail } from "@/hooks/useAuthorDetail";

import { Container, Paper, Avatar, Typography, Skeleton } from "@mui/material";

import {
  MenuBookRounded,
  AutoStoriesRounded,
  PersonRounded,
  ArrowForwardRounded,
  LibraryBooksRounded,
} from "@mui/icons-material";

const DEFAULT_AUTHOR_IMAGE = "/default-author.jpg";

function AuthorDetailSkeleton() {
  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <Container maxWidth="xl" className="py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Paper elevation={0} className="rounded-3xl border p-6">
              <Skeleton
                variant="rectangular"
                className="aspect-[4/3] rounded-2xl"
              />
              <Skeleton height={36} className="mt-4" />
              <Skeleton height={22} width="60%" />
              <Skeleton height={100} />
            </Paper>
          </div>

          <div className="lg:col-span-8">
            <Skeleton height={40} width="50%" />

            <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rectangular"
                  className="aspect-[3/4] rounded-2xl"
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}

// Ảnh đại diện tác giả: tự chuyển sang ảnh mặc định nếu ảnh lỗi.
function AuthorAvatarImage({ src, name }) {
  const [imageError, setImageError] = useState(false);

  return (
    <img
      src={imageError ? DEFAULT_AUTHOR_IMAGE : src || DEFAULT_AUTHOR_IMAGE}
      alt={name || "Ảnh tác giả"}
      className="h-36 w-36 rounded-xl object-cover"
      onError={() => {
        if (!imageError) setImageError(true);
      }}
    />
  );
}

// Ảnh bìa sách: nếu không có ảnh hoặc ảnh lỗi thì hiển thị vùng thay thế.
function BookCover({ book }) {
  const [imageError, setImageError] = useState(false);

  const imageUrl =
    book.imageUrl ||
    book.ImageUrl ||
    book.coverImage ||
    book.CoverImage ||
    book.image ||
    book.Image ||
    "";

  return (
    <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-gray-100">
      {!imageError && imageUrl ? (
        <img
          src={imageUrl}
          alt={book.title || "Bìa sách"}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-gray-100 to-gray-200 px-3 text-center text-gray-400">
          <MenuBookRounded sx={{ fontSize: 54 }} />
          <span className="text-xs font-semibold">Chưa có ảnh bìa</span>
        </div>
      )}
    </div>
  );
}

export default function AuthorDetailClient() {
  const params = useParams();
  const slug = params?.slug;

  const { author, loading, error } = useAuthorDetail(slug);

  // Chỉ lấy các sách có đủ thông tin để tạo đường dẫn chi tiết.
  const books = useMemo(() => {
    if (!Array.isArray(author?.books)) return [];

    return author.books.filter((book) => {
      return book && typeof book === "object" && book.type && book.slug;
    });
  }, [author?.books]);

  if (loading) {
    return <AuthorDetailSkeleton />;
  }

  if (error || !author) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#f7f9fc] px-4">
        <Paper
          elevation={0}
          className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-10 text-center"
        >
          <Avatar
            sx={{
              width: 76,
              height: 76,
              mx: "auto",
              mb: 3,
              bgcolor: "#eff6ff",
              color: "#2563eb",
            }}
          >
            <PersonRounded sx={{ fontSize: 40 }} />
          </Avatar>

          <h1 className="text-xl font-bold text-gray-900">
            Không tìm thấy tác giả
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Thông tin tác giả không tồn tại hoặc đã được thay đổi.
          </p>

          <Link
            href="/tac-gia"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <ArrowForwardRounded className="rotate-180" fontSize="small" />
            Quay lại danh sách
          </Link>
        </Paper>
      </main>
    );
  }

  const authorName = author.name || author.Name || "Chưa cập nhật tên tác giả";

  const authorBio =
    author.bio ||
    author.Bio ||
    "Thông tin tiểu sử của tác giả đang được cập nhật.";

  const bookCount = author.bookCount ?? books.length;

  return (
    <main className="min-h-screen bg-[#f7f9fc]">
      <Container maxWidth="xl" className="py-8 md:py-12">
        {/* ĐƯỜNG DẪN */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="transition-colors hover:text-blue-700">
            Trang chủ
          </Link>

          <span>/</span>

          <Link
            href="/tac-gia"
            className="transition-colors hover:text-blue-700"
          >
            Tác giả
          </Link>

          <span>/</span>

          <span className="font-semibold text-gray-800">{authorName}</span>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* THÔNG TIN TÁC GIẢ */}
          <aside className="lg:col-span-4">
            <Paper
              elevation={0}
              className="overflow-hidden rounded-3xl border border-gray-100 bg-white"
            >
              <div className="h-28 bg-gradient-to-r from-[#123b70] to-[#2877ad]" />

              <div className="px-5 pb-7 sm:px-7">
                <div className="-mt-16 mb-5">
                  <div className="inline-block rounded-2xl border-4 border-white bg-white shadow-lg">
                    <AuthorAvatarImage
                      src={author.avatarUrl || author.AvatarUrl}
                      name={authorName}
                    />
                  </div>
                </div>

                <div className="mb-5">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-700">
                    <PersonRounded fontSize="small" />
                    Hồ sơ tác giả
                  </div>

                  <h1 className="text-2xl font-extrabold leading-tight text-gray-900 md:text-3xl">
                    {authorName}
                  </h1>
                </div>

                {/* TỔNG SỐ SÁCH */}
                <div className="mb-6 rounded-2xl bg-blue-50 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      sx={{
                        bgcolor: "#dbeafe",
                        color: "#1d4ed8",
                        width: 44,
                        height: 44,
                      }}
                    >
                      <MenuBookRounded />
                    </Avatar>

                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Tổng số sách
                      </p>

                      <p className="text-xl font-extrabold text-blue-800">
                        {bookCount}
                      </p>
                    </div>
                  </div>
                </div>

                {/* GIỚI THIỆU */}
                <div>
                  <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-gray-900">
                    <AutoStoriesRounded className="text-blue-700" />
                    Giới thiệu tác giả
                  </h2>

                  <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                    {authorBio}
                  </p>
                </div>
              </div>
            </Paper>
          </aside>

          {/* DANH SÁCH SÁCH */}
          <section className="lg:col-span-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-700">
                  <LibraryBooksRounded />
                  Sách
                </div>

                <h2 className="text-2xl font-extrabold text-gray-900 md:text-3xl">
                  Sách của tác giả
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Khám phá các đầu sách được biên soạn và xuất bản.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm ring-1 ring-gray-100">
                <MenuBookRounded sx={{ fontSize: 18, color: "#2563eb" }} />
                {books.length} sách
              </div>
            </div>

            {books.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                {books.map((book, index) => {
                  const bookTitle =
                    book.title || book.Title || "Chưa cập nhật tên sách";

                  const bookHref =
                    `/books/${encodeURIComponent(book.type)}` +
                    `/${encodeURIComponent(book.slug)}`;

                  return (
                    <Link
                      key={
                        book.id ||
                        book.Id ||
                        `${book.type}-${book.slug}-${index}`
                      }
                      href={bookHref}
                      className="group min-w-0"
                    >
                      <Paper
                        elevation={0}
                        className="h-full overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-blue-200 group-hover:shadow-xl"
                      >
                        <BookCover book={book} />

                        <div className="p-3 sm:p-4">
                          <h3 className="line-clamp-2 min-h-[44px] text-sm font-bold leading-5 text-gray-800 transition-colors group-hover:text-blue-700 sm:text-base">
                            {bookTitle}
                          </h3>

                          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs font-semibold text-blue-700">
                            <span>Xem sách</span>

                            <ArrowForwardRounded sx={{ fontSize: 17 }} />
                          </div>
                        </div>
                      </Paper>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Paper
                elevation={0}
                className="rounded-3xl border border-dashed border-gray-300 bg-white py-16 text-center"
              >
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    mx: "auto",
                    mb: 2,
                    bgcolor: "#eff6ff",
                    color: "#2563eb",
                  }}
                >
                  <MenuBookRounded sx={{ fontSize: 36 }} />
                </Avatar>

                <Typography variant="h6" fontWeight={700}>
                  Chưa có sách
                </Typography>

                <Typography color="text.secondary" className="!mt-2">
                  Tác giả hiện chưa có sách trong thư viện.
                </Typography>
              </Paper>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
