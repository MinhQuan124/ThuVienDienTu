"use client";

import { useEffect, useState } from "react";
import useCategories from "@/hooks/useCategories";
import useCategoryBooks from "@/hooks/useCategoryBooks";
import { slugify } from "@/utils/slugify";
import BookCard from "@/components/book/BookCard";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import BouncingDots from "@/components/BouncingDots";

export default function CategoryPage({ params }) {
  const { slug } = params;
  const { categories, loading: loadingCategories } = useCategories();

  const [categoryId, setCategoryId] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [page, setPage] = useState(1); //
  const pageSize = 10;

  // Khi đã có danh sách category, tìm theo slug để lấy id
  useEffect(() => {
    if (!loadingCategories && categories.length > 0) {
      const matched = categories.find((c) => slugify(c.name) === slug);
      if (matched) {
        setCategoryId(matched.id);
        setCategoryName(matched.name);
      }
    }
  }, [slug, categories, loadingCategories]);

  // Gọi API backend bằng ID + phân trang
  const { books, pagination, loading, error } = useCategoryBooks(
    categoryId,
    page,
    pageSize,
  );

  if (loadingCategories || loading)
    return (
      <div className="h-screen flex items-center justify-center">
        <BouncingDots />
      </div>
    );

  if (error)
    return <p className="text-center text-red-500 py-10">Lỗi: {error}</p>;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Tiêu đề */}
      <h1 className="text-3xl font-bold mb-6 text-blue-700 text-center">
        Thể loại: {categoryName}
      </h1>

      {/* Danh sách sách */}
      {!books || books.length === 0 ? (
        <p className="text-center text-gray-500">
          Không có sách trong thể loại này.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {books.map((book, index) => (
            <Link href={`/books/${book.type}/${book.slug}`}>
              <BookCard book={book} />
            </Link>
          ))}
        </div>
      )}

      {/* Phân trang thực tế */}
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
