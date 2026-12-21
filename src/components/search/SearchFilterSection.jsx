"use client";

import { useEffect, useState } from "react";

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Typography,
} from "@mui/material";

import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";

export default function SearchFilterSection({
  id,
  title,
  subtitle,
  count,
  defaultExpanded = false,
  children,
}) {
  const storageKey = id ? `search-filter-${id}` : null;

  const [expanded, setExpanded] = useState(defaultExpanded);

  // Khôi phục trạng thái mở/đóng đã lưu
  useEffect(() => {
    if (!storageKey) return;

    try {
      const saved = window.localStorage.getItem(storageKey);

      if (saved === "true" || saved === "false") {
        setExpanded(saved === "true");
      }
    } catch (error) {
      console.warn("Không thể đọc trạng thái bộ lọc từ localStorage:", error);
    }
  }, [storageKey]);

  // Xử lý đóng/mở Accordion
  const handleChange = (_, isExpanded) => {
    setExpanded(isExpanded);

    if (!storageKey) return;

    try {
      window.localStorage.setItem(storageKey, String(isExpanded));
    } catch (error) {
      console.warn("Không thể lưu trạng thái bộ lọc vào localStorage:", error);
    }
  };

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={expanded}
      onChange={handleChange}
      sx={{
        bgcolor: "transparent",

        "&::before": {
          display: "none",
        },

        "&.Mui-expanded": {
          m: 0,
        },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreOutlinedIcon />}
        sx={{
          px: 2.5,
          minHeight: 54,
          transition: ".2s",

          "& .MuiAccordionSummary-content": {
            my: 1.25,
            minWidth: 0,
          },

          "&:hover": {
            bgcolor: "#FAFAFA",
          },
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          width="100%"
          gap={2}
          minWidth={0}
        >
          <Box minWidth={0}>
            <Typography
              variant="body1"
              fontWeight={700}
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </Typography>

            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>

          {typeof count === "number" && (
            <Chip
              size="small"
              variant="outlined"
              label={count}
              sx={{
                minWidth: 36,
                fontWeight: 600,
                flexShrink: 0,
              }}
            />
          )}
        </Box>
      </AccordionSummary>

      <AccordionDetails
        sx={{
          px: 2.5,
          pt: 0.5,
          pb: 2.5,
        }}
      >
        {children}
      </AccordionDetails>
    </Accordion>
  );
}

SearchFilterSection.displayName = "SearchFilterSection";
