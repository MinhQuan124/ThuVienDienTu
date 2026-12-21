"use client";

import { useMemo, useEffect, useState } from "react";

import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Switch,
  FormControlLabel,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";

import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import SearchFilterList from "./SearchFilterList";
import SearchFilterSection from "./SearchFilterSection";

// ===========================================
// CONSTANTS
// ===========================================

const TYPE_LABELS = {
  ebook: "Sách điện tử",
  physical: "Sách giấy",
  audiobook: "Sách nói",
};

const DOCUMENT_TYPE_LABELS = {
  TaiLieuDiaChi: "Tài liệu địa chí",
};

const EMPTY_FILTERS = {
  categoryId: "",
  subjectId: "",
  authorId: "",
  publisherId: "",
  documentType: "",
  language: "",
  type: "",
  fromYear: "",
  toYear: "",
  onlyAvailable: false,
  onlyOnline: false,
};

const CURRENT_YEAR = new Date().getFullYear();

// ===========================================
// HELPERS
// ===========================================

const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .toLocaleLowerCase("vi");

const normalizeId = (value) =>
  value === null || value === undefined ? "" : String(value);

const getDocumentTypeLabel = (value) => {
  const text = String(value ?? "").trim();

  return DOCUMENT_TYPE_LABELS[text] ?? text;
};

// Hỗ trợ documentTypes dạng string, number hoặc object
const normalizeDocumentTypes = (items) => {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        return {
          id: String(item),
          name: getDocumentTypeLabel(item),
          count: undefined,
        };
      }

      if (!item || typeof item !== "object") return null;

      const id = item.id ?? item.value ?? item.name;

      const rawName = item.name ?? item.label ?? item.value ?? item.id;

      if (id === undefined || id === null || !rawName) {
        return null;
      }

      return {
        id: String(id),
        name: getDocumentTypeLabel(rawName),
        count: item.count,
      };
    })
    .filter(Boolean);
};

// ===========================================
// COMPONENT
// ===========================================

export default function SearchFilter({ value = {}, options = {}, onChange }) {
  // ===========================================
  // OPTIONS
  // ===========================================

  const categories = Array.isArray(options.categories)
    ? options.categories
    : [];

  const subjects = Array.isArray(options.subjects) ? options.subjects : [];

  const authors = Array.isArray(options.authors) ? options.authors : [];

  const publishers = Array.isArray(options.publishers)
    ? options.publishers
    : [];

  const languages = Array.isArray(options.languages) ? options.languages : [];

  const documentTypes = useMemo(
    () => normalizeDocumentTypes(options.documentTypes),
    [options.documentTypes],
  );

  // ===========================================
  // LOCAL SEARCH
  // ===========================================

  const [categoryKeyword, setCategoryKeyword] = useState("");
  const [subjectKeyword, setSubjectKeyword] = useState("");
  const [authorKeyword, setAuthorKeyword] = useState("");
  const [publisherKeyword, setPublisherKeyword] = useState("");

  // ===========================================
  // SHOW MORE
  // ===========================================

  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllSubjects, setShowAllSubjects] = useState(false);
  const [showAllAuthors, setShowAllAuthors] = useState(false);
  const [showAllPublishers, setShowAllPublishers] = useState(false);

  // ===========================================
  // YEAR INPUT
  // ===========================================

  const [fromYearInput, setFromYearInput] = useState(value.fromYear ?? "");

  const [toYearInput, setToYearInput] = useState(value.toYear ?? "");

  const [yearError, setYearError] = useState("");

  useEffect(() => {
    setFromYearInput(value.fromYear ?? "");
  }, [value.fromYear]);

  useEffect(() => {
    setToYearInput(value.toYear ?? "");
  }, [value.toYear]);

  // ===========================================
  // FILTERED DATA
  // ===========================================

  const filteredCategories = useMemo(() => {
    const keyword = normalizeText(categoryKeyword);

    if (!keyword) return categories;

    return categories.filter((item) =>
      normalizeText(item.name).includes(keyword),
    );
  }, [categories, categoryKeyword]);

  const filteredSubjects = useMemo(() => {
    const keyword = normalizeText(subjectKeyword);

    if (!keyword) return subjects;

    return subjects.filter((item) =>
      normalizeText(item.name).includes(keyword),
    );
  }, [subjects, subjectKeyword]);

  const filteredAuthors = useMemo(() => {
    const keyword = normalizeText(authorKeyword);

    if (!keyword) return authors;

    return authors.filter((item) => normalizeText(item.name).includes(keyword));
  }, [authors, authorKeyword]);

  const filteredPublishers = useMemo(() => {
    const keyword = normalizeText(publisherKeyword);

    if (!keyword) return publishers;

    return publishers.filter((item) =>
      normalizeText(item.name).includes(keyword),
    );
  }, [publishers, publisherKeyword]);

  // ===========================================
  // FILTER LIST CONFIG
  // ===========================================

  const filterLists = [
    {
      id: "categories",
      title: "Danh mục",
      placeholder: "Tìm danh mục...",
      items: filteredCategories,
      keyword: categoryKeyword,
      setKeyword: setCategoryKeyword,
      value: value.categoryId ?? "",
      field: "categoryId",
      showAll: showAllCategories,
      toggleShowAll: () => setShowAllCategories((x) => !x),
    },
    {
      id: "subjects",
      title: "Chủ đề",
      placeholder: "Tìm chủ đề...",
      items: filteredSubjects,
      keyword: subjectKeyword,
      setKeyword: setSubjectKeyword,
      value: value.subjectId ?? "",
      field: "subjectId",
      showAll: showAllSubjects,
      toggleShowAll: () => setShowAllSubjects((x) => !x),
    },
    {
      id: "authors",
      title: "Tác giả",
      placeholder: "Tìm tác giả...",
      items: filteredAuthors,
      keyword: authorKeyword,
      setKeyword: setAuthorKeyword,
      value: value.authorId ?? "",
      field: "authorId",
      showAll: showAllAuthors,
      toggleShowAll: () => setShowAllAuthors((x) => !x),
    },
    {
      id: "publishers",
      title: "Nhà xuất bản",
      placeholder: "Tìm nhà xuất bản...",
      items: filteredPublishers,
      keyword: publisherKeyword,
      setKeyword: setPublisherKeyword,
      value: value.publisherId ?? "",
      field: "publisherId",
      showAll: showAllPublishers,
      toggleShowAll: () => setShowAllPublishers((x) => !x),
    },
  ];

  // ===========================================
  // ACTIVE FILTERS
  // ===========================================

  const activeFilterCount =
    [
      value.categoryId,
      value.subjectId,
      value.authorId,
      value.publisherId,
      value.documentType,
      value.language,
      value.type,
      value.fromYear,
      value.toYear,
    ].filter((item) => item !== undefined && item !== null && item !== "")
      .length +
    Number(Boolean(value.onlyAvailable)) +
    Number(Boolean(value.onlyOnline));

  // ===========================================
  // HANDLERS
  // ===========================================

  const handleSelect = (field, selectedValue) => {
    onChange?.({
      ...value,
      [field]:
        normalizeId(value[field]) === normalizeId(selectedValue)
          ? ""
          : selectedValue,
    });
  };

  const handleInput = (field) => (event) => {
    onChange?.({
      ...value,
      [field]: event.target.value,
    });
  };

  const handleBoolean = (field) => (event) => {
    onChange?.({
      ...value,
      [field]: event.target.checked,
    });
  };

  const handleReset = () => {
    setCategoryKeyword("");
    setSubjectKeyword("");
    setAuthorKeyword("");
    setPublisherKeyword("");

    setShowAllCategories(false);
    setShowAllSubjects(false);
    setShowAllAuthors(false);
    setShowAllPublishers(false);

    setFromYearInput("");
    setToYearInput("");
    setYearError("");

    onChange?.({ ...EMPTY_FILTERS });
  };

  // ===========================================
  // YEAR VALIDATION
  // ===========================================

  const handleApplyYear = () => {
    const from = fromYearInput === "" ? undefined : Number(fromYearInput);

    const to = toYearInput === "" ? undefined : Number(toYearInput);

    if (
      (from !== undefined &&
        (!Number.isInteger(from) || from < 1800 || from > CURRENT_YEAR)) ||
      (to !== undefined &&
        (!Number.isInteger(to) || to < 1800 || to > CURRENT_YEAR))
    ) {
      setYearError(`Năm xuất bản phải nằm trong khoảng 1800–${CURRENT_YEAR}.`);
      return;
    }

    if (from !== undefined && to !== undefined && from > to) {
      setYearError("Năm bắt đầu không được lớn hơn năm kết thúc.");
      return;
    }

    setYearError("");

    onChange?.({
      ...value,
      fromYear: from ?? "",
      toYear: to ?? "",
    });
  };

  // ===========================================
  // DOCUMENT TYPE LABEL
  // ===========================================

  const selectedDocumentType = documentTypes.find(
    (item) => normalizeId(item.id) === normalizeId(value.documentType),
  );

  // ===========================================
  // RENDER
  // ===========================================

  return (
    <Paper
      elevation={0}
      sx={{
        position: {
          lg: "sticky",
        },
        top: {
          lg: 96,
        },
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        maxHeight: {
          lg: "calc(100vh - 120px)",
        },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "#fff",
      }}
    >
      {/* HEADER */}

      <Box
        sx={{
          p: 2.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <FilterAltOutlinedIcon color="primary" />

            <Box flex={1} minWidth={0}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
              >
                <Typography variant="h6" fontWeight={800}>
                  Bộ lọc tìm kiếm
                </Typography>

                {activeFilterCount > 0 && (
                  <Chip
                    size="small"
                    color="primary"
                    label={`${activeFilterCount} bộ lọc`}
                  />
                )}
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Thu hẹp kết quả tra cứu
              </Typography>
            </Box>
          </Stack>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<RestartAltOutlinedIcon />}
            disabled={activeFilterCount === 0}
            onClick={handleReset}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              py: 1,
            }}
          >
            Đặt lại bộ lọc
          </Button>
        </Stack>
      </Box>

      {/* ACTIVE FILTERS */}

      {activeFilterCount > 0 && (
        <Box
          sx={{
            px: 2.5,
            py: 2,
            bgcolor: "#F8FAFC",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            BỘ LỌC ĐANG ÁP DỤNG
          </Typography>

          <Stack
            direction="row"
            spacing={0.75}
            mt={1.25}
            flexWrap="wrap"
            useFlexGap
          >
            {value.onlyAvailable && (
              <Chip
                color="success"
                size="small"
                label="Còn tài liệu"
                onDelete={() =>
                  onChange?.({
                    ...value,
                    onlyAvailable: false,
                  })
                }
              />
            )}

            {value.onlyOnline && (
              <Chip
                color="info"
                size="small"
                label="Trực tuyến"
                onDelete={() =>
                  onChange?.({
                    ...value,
                    onlyOnline: false,
                  })
                }
              />
            )}

            {value.type && (
              <Chip
                color="primary"
                size="small"
                label={TYPE_LABELS[value.type] ?? value.type}
                onDelete={() => handleSelect("type", "")}
              />
            )}

            {value.documentType && (
              <Chip
                color="secondary"
                size="small"
                label={
                  selectedDocumentType?.name ??
                  getDocumentTypeLabel(value.documentType)
                }
                onDelete={() => handleSelect("documentType", "")}
              />
            )}

            {value.language && (
              <Chip
                size="small"
                label={value.language}
                onDelete={() => handleSelect("language", "")}
              />
            )}

            {[
              {
                field: "categoryId",
                items: categories,
                label: "Danh mục",
              },
              {
                field: "subjectId",
                items: subjects,
                label: "Chủ đề",
              },
              {
                field: "authorId",
                items: authors,
                label: "Tác giả",
              },
              {
                field: "publisherId",
                items: publishers,
                label: "Nhà xuất bản",
              },
            ].map(({ field, items, label }) => {
              if (!value[field]) return null;

              const selected = items.find(
                (item) => normalizeId(item.id) === normalizeId(value[field]),
              );

              return (
                <Chip
                  key={field}
                  size="small"
                  label={selected?.name ?? label}
                  onDelete={() => handleSelect(field, "")}
                />
              );
            })}

            {value.fromYear && (
              <Chip
                size="small"
                label={`Từ ${value.fromYear}`}
                onDelete={() =>
                  onChange?.({
                    ...value,
                    fromYear: "",
                  })
                }
              />
            )}

            {value.toYear && (
              <Chip
                size="small"
                label={`Đến ${value.toYear}`}
                onDelete={() =>
                  onChange?.({
                    ...value,
                    toYear: "",
                  })
                }
              />
            )}
          </Stack>
        </Box>
      )}

      {/* BODY */}

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "thin",
          scrollbarGutter: "stable",

          "&::-webkit-scrollbar": {
            width: 6,
          },

          "&::-webkit-scrollbar-thumb": {
            background: "#CBD5E1",
            borderRadius: 999,
          },
        }}
      >
        {/* AVAILABILITY */}

        <SearchFilterSection
          id="availability"
          title="Tình trạng"
          subtitle="Khả năng sử dụng tài liệu"
          defaultExpanded
        >
          <Stack spacing={1}>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(value.onlyAvailable)}
                  onChange={handleBoolean("onlyAvailable")}
                  color="success"
                />
              }
              label={
                <Typography variant="body2">
                  Chỉ hiển thị tài liệu còn sẵn
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(value.onlyOnline)}
                  onChange={handleBoolean("onlyOnline")}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  Chỉ hiển thị tài liệu trực tuyến
                </Typography>
              }
            />
          </Stack>
        </SearchFilterSection>

        <Divider />

        {/* STORAGE FORMAT */}

        <SearchFilterSection
          id="type"
          title="Hình thức lưu trữ"
          subtitle="Lọc theo hình thức tài liệu"
        >
          <TextField
            select
            fullWidth
            size="small"
            value={value.type ?? ""}
            onChange={handleInput("type")}
          >
            <MenuItem value="">Tất cả</MenuItem>

            {Object.entries(TYPE_LABELS).map(([id, label]) => (
              <MenuItem key={id} value={id}>
                {label}
              </MenuItem>
            ))}
          </TextField>
        </SearchFilterSection>

        <Divider />

        {/* DOCUMENT TYPE */}

        {documentTypes.length > 0 && (
          <>
            <SearchFilterSection
              id="document-types"
              title="Dạng tài liệu"
              subtitle="Phân loại nội dung thư mục"
              count={documentTypes.length}
            >
              <TextField
                select
                fullWidth
                size="small"
                value={value.documentType ?? ""}
                onChange={handleInput("documentType")}
              >
                <MenuItem value="">Tất cả</MenuItem>

                {documentTypes.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      width="100%"
                      gap={2}
                    >
                      <span>{item.name}</span>

                      {item.count !== undefined && (
                        <Typography variant="caption" color="text.secondary">
                          {item.count}
                        </Typography>
                      )}
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
            </SearchFilterSection>

            <Divider />
          </>
        )}

        {/* CATEGORY / SUBJECT / AUTHOR / PUBLISHER */}

        {filterLists.map((section) => (
          <Box key={section.id}>
            <SearchFilterSection
              id={section.id}
              title={section.title}
              count={section.items.length}
            >
              <SearchFilterList
                type="radio"
                placeholder={section.placeholder}
                keyword={section.keyword}
                onKeywordChange={section.setKeyword}
                items={section.items}
                value={section.value}
                onChange={(id) => handleSelect(section.field, id)}
                showAll={section.showAll}
                onToggleShowAll={section.toggleShowAll}
              />
            </SearchFilterSection>

            <Divider />
          </Box>
        ))}

        {/* LANGUAGE */}

        <SearchFilterSection
          id="languages"
          title="Ngôn ngữ"
          count={languages.length}
        >
          <TextField
            fullWidth
            select
            size="small"
            value={value.language ?? ""}
            onChange={handleInput("language")}
          >
            <MenuItem value="">Tất cả</MenuItem>

            {languages.map((item) => {
              const languageValue =
                typeof item === "object" ? (item.value ?? item.name) : item;

              const languageLabel =
                typeof item === "object"
                  ? (item.name ?? item.label ?? item.value)
                  : item;

              if (!languageValue) return null;

              return (
                <MenuItem
                  key={String(languageValue)}
                  value={String(languageValue)}
                >
                  {languageLabel}
                </MenuItem>
              );
            })}
          </TextField>
        </SearchFilterSection>

        <Divider />

        {/* PUBLISH YEAR */}

        <SearchFilterSection
          id="years"
          title="Năm xuất bản"
          subtitle="Khoảng thời gian"
        >
          <Stack spacing={1.5}>
            <TextField
              label="Từ năm"
              fullWidth
              size="small"
              type="number"
              value={fromYearInput}
              onChange={(event) => {
                setFromYearInput(event.target.value);
                setYearError("");
              }}
              inputProps={{
                min: 1800,
                max: CURRENT_YEAR,
              }}
            />

            <TextField
              label="Đến năm"
              fullWidth
              size="small"
              type="number"
              value={toYearInput}
              onChange={(event) => {
                setToYearInput(event.target.value);
                setYearError("");
              }}
              inputProps={{
                min: 1800,
                max: CURRENT_YEAR,
              }}
            />

            {yearError && (
              <Typography variant="caption" color="error" role="alert">
                {yearError}
              </Typography>
            )}

            <Button
              variant="contained"
              fullWidth
              onClick={handleApplyYear}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 2,
              }}
            >
              Áp dụng
            </Button>
          </Stack>
        </SearchFilterSection>

        {/* FOOTER */}

        <Divider />

        <Box
          sx={{
            p: 2.5,
            bgcolor: "#F8FAFC",
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <InfoOutlinedIcon color="info" fontSize="small" sx={{ mt: 0.25 }} />

            <Box>
              <Typography variant="body2" fontWeight={700} gutterBottom>
                Mẹo tìm kiếm
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
              >
                • Kết hợp từ khóa với bộ lọc để thu hẹp phạm vi tra cứu.
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
              >
                • Có thể tìm theo danh mục, chủ đề, tác giả hoặc nhà xuất bản.
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
              >
                • Sử dụng khoảng năm xuất bản để tìm tài liệu theo thời gian.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Box>
    </Paper>
  );
}

SearchFilter.displayName = "SearchFilter";
