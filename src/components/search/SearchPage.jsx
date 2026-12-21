"use client";

import { useCallback, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { Box, Container, Skeleton } from "@mui/material";

import SearchHeader from "./SearchHeader";
import SearchToolbar from "./SearchToolbar";
import SearchFilter from "./SearchFilter";
import SearchResultList from "./SearchResultList";
import SearchPagination from "./SearchPagination";
import SearchEmpty from "./SearchEmpty";

import { searchBooks } from "@/api/booksApi";

// ===========================================
// CONSTANTS
// ===========================================

const EMPTY_FACETS = {
  categories: [],
  subjects: [],
  authors: [],
  publishers: [],
  languages: [],
  documentTypes: [],
};

const VALID_PAGE_SIZES = [10, 20];

// ===========================================
// HELPERS
// ===========================================

const getPositiveNumber = (value, fallback) => {
  const number = Number(value);

  return Number.isInteger(number) && number > 0 ? number : fallback;
};

const getOptionalYear = (value) => {
  if (value === null || value === "") {
    return undefined;
  }

  const number = Number(value);

  return Number.isInteger(number) ? number : undefined;
};

// ===========================================
// LOADING SKELETON
// ===========================================

function SearchResultSkeleton() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
      aria-label="Đang tải kết quả tìm kiếm"
      aria-busy="true"
    >
      {[1, 2, 3].map((item) => (
        <Box
          key={item}
          sx={{
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            gap: 2.5,
            p: {
              xs: 2,
              sm: 2.5,
            },
            border: "1px solid #e2e8f0",
            borderRadius: 3,
            bgcolor: "#fff",
          }}
        >
          <Skeleton
            variant="rounded"
            width={130}
            height={190}
            sx={{
              width: {
                xs: "100%",
                sm: 130,
              },
              flexShrink: 0,
              alignSelf: {
                xs: "center",
                sm: "flex-start",
              },
            }}
          />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Skeleton width="45%" height={25} />
            <Skeleton width="75%" height={34} sx={{ mt: 1 }} />
            <Skeleton width="60%" height={22} sx={{ mt: 1 }} />
            <Skeleton width="90%" height={22} />
            <Skeleton width="35%" height={22} sx={{ mt: 2 }} />
            <Skeleton width="100%" height={1} sx={{ mt: 2 }} />
            <Skeleton width="70%" height={22} sx={{ mt: 2 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

// ===========================================
// MAIN COMPONENT
// ===========================================

export default function SearchPage() {
  const router = useRouter();

  const searchParams = useSearchParams();

  // ===========================================
  // URL PARAMETERS
  // ===========================================

  const keyword = searchParams.get("keyword") ?? "";

  const mode = searchParams.get("mode") || "all";

  const sort = searchParams.get("sort") || "relevance";

  const page = getPositiveNumber(searchParams.get("page"), 1);

  const requestedPageSize = getPositiveNumber(searchParams.get("pageSize"), 20);

  const pageSize = VALID_PAGE_SIZES.includes(requestedPageSize)
    ? requestedPageSize
    : 20;

  const onlyAvailable = searchParams.get("onlyAvailable") === "true";

  const onlyOnline = searchParams.get("onlyOnline") === "true";

  const documentType = searchParams.get("documentType") ?? "";

  const categoryId = searchParams.get("categoryId") ?? "";

  const subjectId = searchParams.get("subjectId") ?? "";

  const authorId = searchParams.get("authorId") ?? "";

  const publisherId = searchParams.get("publisherId") ?? "";

  const type = searchParams.get("type") ?? "";

  const language = searchParams.get("language") ?? "";

  const fromYear = getOptionalYear(searchParams.get("fromYear"));

  const toYear = getOptionalYear(searchParams.get("toYear"));

  // ===========================================
  // STATES
  // ===========================================

  const [loading, setLoading] = useState(Boolean(keyword.trim()));

  const [error, setError] = useState("");

  const [books, setBooks] = useState([]);

  const [facets, setFacets] = useState(EMPTY_FACETS);

  const [totalCount, setTotalCount] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  // ===========================================
  // UPDATE URL
  // ===========================================

  const updateQuery = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          value === false
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      router.push(`/tim-kiem?${params.toString()}`, {
        scroll: false,
      });
    },
    [router, searchParams],
  );

  // ===========================================
  // LOAD SEARCH RESULTS
  // ===========================================

  useEffect(() => {
    let isActive = true;

    const loadBooks = async () => {
      const normalizedKeyword = keyword.trim();

      if (!normalizedKeyword) {
        setBooks([]);
        setTotalCount(0);
        setTotalPages(0);
        setError("");
        setLoading(false);
        setFacets(EMPTY_FACETS);

        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await searchBooks({
          keyword: normalizedKeyword,

          mode,

          sort,

          page,

          pageSize,

          categoryId,

          subjectId,

          authorId,

          publisherId,

          onlyAvailable,

          onlyOnline,

          documentType,

          type,

          language,

          fromYear,

          toYear,
        });

        // Không cập nhật nếu request đã cũ
        if (!isActive) return;

        const resultBooks = Array.isArray(result.items) ? result.items : [];

        setBooks(resultBooks);

        setFacets({
          categories: result.facets?.categories ?? [],
          subjects: result.facets?.subjects ?? [],
          authors: result.facets?.authors ?? [],
          publishers: result.facets?.publishers ?? [],
          languages: result.facets?.languages ?? [],
          documentTypes: result.facets?.documentTypes ?? [],
        });

        setTotalCount(result.totalCount ?? 0);

        setTotalPages(result.totalPages ?? 0);
      } catch (err) {
        if (!isActive) return;

        console.error("Không thể tải kết quả tìm kiếm:", err);

        setBooks([]);

        setTotalCount(0);

        setTotalPages(0);

        setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadBooks();

    return () => {
      isActive = false;
    };
  }, [
    keyword,
    mode,
    sort,
    page,
    pageSize,
    categoryId,
    subjectId,
    authorId,
    publisherId,
    onlyAvailable,
    onlyOnline,
    documentType,
    type,
    language,
    fromYear,
    toYear,
  ]);

  // ===========================================
  // HANDLERS
  // ===========================================

  const handlePageChange = (_, value) => {
    updateQuery({
      page: value,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handlePageSizeChange = (value) => {
    updateQuery({
      pageSize: value,
      page: 1,
    });
  };

  const handleModeChange = (value) => {
    updateQuery({
      mode: value,
      page: 1,
    });
  };

  const handleSortChange = (value) => {
    updateQuery({
      sort: value,
      page: 1,
    });
  };

  const handleFilterChange = (filters) => {
    updateQuery({
      ...filters,
      page: 1,
    });
  };

  // ===========================================
  // FILTER VALUE
  // ===========================================

  const filterValue = {
    categoryId,
    subjectId,
    authorId,
    publisherId,

    onlyAvailable,
    onlyOnline,

    documentType,

    type,

    language,

    fromYear,

    toYear,
  };

  // ===========================================
  // RENDER
  // ===========================================

  return (
    <Container
      maxWidth="xl"
      sx={{
        py: {
          xs: 2.5,
          sm: 3.5,
          md: 5,
        },

        px: {
          xs: 2,
          sm: 3,
        },
      }}
    >
      {/* =======================================
          HEADER
      ======================================= */}

      <SearchHeader keyword={keyword} totalCount={totalCount} />

      {/* =======================================
          MAIN LAYOUT
      ======================================= */}

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "1fr",
            lg: "300px minmax(0, 1fr)",
            xl: "320px minmax(0, 1fr)",
          },

          gap: {
            xs: 2.5,
            md: 3,
            lg: 3.5,
          },

          alignItems: "start",

          mt: {
            xs: 2.5,
            md: 3.5,
          },
        }}
      >
        {/* =======================================
            SIDEBAR FILTER
        ======================================= */}

        <Box
          sx={{
            position: {
              lg: "sticky",
            },

            top: {
              lg: 20,
            },

            alignSelf: "start",

            maxHeight: {
              lg: "calc(100vh - 40px)",
            },

            overflowY: {
              lg: "auto",
            },

            pr: {
              lg: 0.5,
            },

            scrollbarWidth: "thin",

            scrollbarColor: "#cbd5e1 transparent",

            "&::-webkit-scrollbar": {
              width: 6,
            },

            "&::-webkit-scrollbar-thumb": {
              borderRadius: 999,
              backgroundColor: "#cbd5e1",
            },
          }}
        >
          <SearchFilter
            options={facets}
            value={filterValue}
            onChange={handleFilterChange}
          />
        </Box>

        {/* =======================================
            SEARCH RESULTS
        ======================================= */}

        <Box
          sx={{
            minWidth: 0,
          }}
        >
          {/* TOOLBAR */}

          <SearchToolbar
            keyword={keyword}
            mode={mode}
            sort={sort}
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            onModeChange={handleModeChange}
            onSortChange={handleSortChange}
            onPageSizeChange={handlePageSizeChange}
          />

          {/* CONTENT */}

          <Box
            sx={{
              mt: 2.5,
              minHeight: 300,
            }}
          >
            {loading ? (
              <SearchResultSkeleton />
            ) : error ? (
              <SearchEmpty error={error} keyword={keyword} />
            ) : books.length === 0 ? (
              <SearchEmpty keyword={keyword} />
            ) : (
              <>
                <SearchResultList books={books} totalCount={totalCount} />

                {/* PAGINATION */}

                {totalPages > 1 && (
                  <SearchPagination
                    page={page}
                    totalPages={totalPages}
                    onChange={handlePageChange}
                  />
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
