"use client";

import { useMemo } from "react";

import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  InputAdornment,
  Radio,
  TextField,
  Typography,
} from "@mui/material";

import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";

const normalizeId = (value) => {
  if (value === null || value === undefined) return "";

  return String(value).trim();
};

export default function SearchFilterList({
  type = "checkbox",
  placeholder = "Tìm kiếm...",
  keyword = "",
  onKeywordChange,
  items = [],
  value = "",
  onChange,
  showAll = false,
  onToggleShowAll,
  maxHeight = 260,
  maxVisibleItems = 10,
}) {
  const safeItems = Array.isArray(items) ? items : [];

  const visibleItems = useMemo(() => {
    return showAll ? safeItems : safeItems.slice(0, maxVisibleItems);
  }, [safeItems, showAll, maxVisibleItems]);

  const hasMore = safeItems.length > maxVisibleItems;

  const checkedValues = useMemo(() => {
    if (Array.isArray(value)) {
      return value.map(normalizeId);
    }

    return [normalizeId(value)];
  }, [value]);

  const isChecked = (itemId) => {
    const normalizedItemId = normalizeId(itemId);

    if (!normalizedItemId) return false;

    return checkedValues.includes(normalizedItemId);
  };

  const handleChange = (itemId) => {
    onChange?.(itemId);
  };

  return (
    <Box>
      {/* SEARCH */}
      <TextField
        fullWidth
        size="small"
        autoComplete="off"
        placeholder={placeholder}
        value={keyword}
        onChange={(e) => onKeywordChange?.(e.target.value)}
        sx={{
          mb: 2,
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlinedIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
        }}
      />

      {/* EMPTY */}
      {safeItems.length === 0 && (
        <Box
          sx={{
            py: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Không tìm thấy kết quả phù hợp với từ khóa.
          </Typography>
        </Box>
      )}

      {/* LIST */}
      {safeItems.length > 0 && (
        <>
          <Box
            sx={{
              maxHeight,
              overflowY: "auto",
              overflowX: "hidden",
              pr: 0.5,
              scrollbarWidth: "thin",
              scrollbarGutter: "stable",

              "&::-webkit-scrollbar": {
                width: 6,
              },

              "&::-webkit-scrollbar-track": {
                background: "transparent",
              },

              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#CBD5E1",
                borderRadius: 999,
              },

              "&::-webkit-scrollbar-thumb:hover": {
                backgroundColor: "#94A3B8",
              },
            }}
          >
            <FormGroup
              sx={{
                gap: 0.5,
              }}
            >
              {visibleItems.map((item, index) => {
                const checked = isChecked(item.id);

                const itemKey =
                  item.id !== null && item.id !== undefined
                    ? String(item.id)
                    : `filter-item-${index}`;

                return (
                  <FormControlLabel
                    key={itemKey}
                    sx={{
                      mx: 0,
                      px: 1,
                      py: 0.35,
                      borderRadius: 2,
                      cursor: "pointer",
                      transition: "all .2s ease",
                      bgcolor: checked ? "#EFF6FF" : "transparent",

                      "&:hover": {
                        bgcolor: checked ? "#DBEAFE" : "#F8FAFC",
                      },

                      "& .MuiFormControlLabel-label": {
                        flex: 1,
                        minWidth: 0,
                      },
                    }}
                    control={
                      type === "radio" ? (
                        <Radio
                          size="small"
                          checked={checked}
                          onChange={() => handleChange(item.id)}
                        />
                      ) : (
                        <Checkbox
                          size="small"
                          checked={checked}
                          onChange={() => handleChange(item.id)}
                        />
                      )
                    }
                    label={
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                          pr: 1,
                          gap: 1,
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            userSelect: "none",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            minWidth: 0,
                          }}
                        >
                          {item.name}
                        </Typography>

                        {item.count !== null && item.count !== undefined && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              minWidth: 28,
                              textAlign: "right",
                              fontWeight: 600,
                              flexShrink: 0,
                            }}
                          >
                            {item.count}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                );
              })}
            </FormGroup>
          </Box>

          {/* MORE */}
          {hasMore && (
            <Button
              fullWidth
              variant="text"
              size="small"
              onClick={onToggleShowAll}
              sx={{
                mt: 1,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              {showAll
                ? "Thu gọn"
                : `Hiện thêm (${safeItems.length - maxVisibleItems})`}
            </Button>
          )}
        </>
      )}
    </Box>
  );
}

SearchFilterList.displayName = "SearchFilterList";
