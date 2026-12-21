"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Fade,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import HistoryEduOutlinedIcon from "@mui/icons-material/HistoryEduOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import NumbersOutlinedIcon from "@mui/icons-material/NumbersOutlined";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import ClearRoundedIcon from "@mui/icons-material/ClearRounded";

const MIN_KEYWORD_LENGTH = 2;

const SEARCH_OPTIONS = [
  {
    value: "all",
    label: "Tra cứu nhanh",
    description: "Tìm trên toàn bộ dữ liệu thư viện",
    icon: <SearchOutlinedIcon fontSize="small" />,
  },
  {
    value: "title",
    label: "Nhan đề",
    description: "Tra cứu theo tên tài liệu",
    icon: <AutoStoriesOutlinedIcon fontSize="small" />,
  },
  {
    value: "author",
    label: "Tác giả",
    description: "Tra cứu theo tên tác giả",
    icon: <PersonOutlineOutlinedIcon fontSize="small" />,
  },
  {
    value: "subject",
    label: "Chủ đề",
    description: "Tra cứu theo chủ đề",
    icon: <LocalOfferOutlinedIcon fontSize="small" />,
  },
  {
    value: "isbn",
    label: "ISBN / ISSN",
    description: "Tra cứu theo ISBN hoặc ISSN",
    icon: <NumbersOutlinedIcon fontSize="small" />,
  },
  {
    value: "accession",
    label: "Số đăng ký cá biệt (ĐKCB)",
    description: "Tra cứu theo số đăng ký cá biệt",
    icon: <HistoryEduOutlinedIcon fontSize="small" />,
  },
  {
    value: "ddc",
    label: "Phân loại DDC",
    description: "Tra cứu theo mã phân loại Dewey",
    icon: <ClassOutlinedIcon fontSize="small" />,
  },
];

const SEARCH_PLACEHOLDERS = {
  all: "Nhập nhan đề, tác giả, chủ đề, ISBN...",
  title: "Ví dụ: Địa chí Phú Thọ",
  author: "Ví dụ: Nguyễn Nhật Ánh",
  subject: "Ví dụ: Văn học Việt Nam",
  isbn: "Ví dụ: 978604...",
  accession: "Ví dụ: DKCB000123",
  ddc: "Ví dụ: 959.71",
};

const SEARCH_GUIDE = [
  "Tra cứu nhanh trên toàn bộ dữ liệu thư viện.",
  "Có thể tìm theo nhan đề, tác giả, chủ đề, ISBN, ĐKCB hoặc phân loại DDC.",
  "Kết quả được sắp xếp theo mức độ phù hợp.",
];

const SEARCH_EXAMPLES = [
  "Địa chí Phú Thọ",
  "Hùng Vương",
  "Văn học Việt Nam",
  "959.71",
  "978604...",
];

export default function SearchDialog({ open, onClose }) {
  const router = useRouter();

  const [keyword, setKeyword] = useState("");

  const [mode, setMode] = useState("all");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const placeholder = useMemo(() => {
    return SEARCH_PLACEHOLDERS[mode];
  }, [mode]);

  // =====================================================
  // DERIVED DATA
  // =====================================================

  // =====================================================
  // RESET
  // =====================================================

  const resetState = useCallback(() => {
    setKeyword("");
    setMode("all");
    setError("");
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open, resetState]);

  // =====================================================
  // VALIDATION
  // =====================================================

  const validate = useCallback(() => {
    const value = keyword.trim();

    if (value.length < MIN_KEYWORD_LENGTH) {
      setError("Vui lòng nhập tối thiểu 02 ký tự để thực hiện tra cứu.");
      return false;
    }

    setError("");
    return true;
  }, [keyword]);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = useCallback(async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const params = new URLSearchParams();

      params.set("keyword", keyword.trim());
      params.set("mode", mode);

      params.set("page", "1");
      params.set("pageSize", "20");

      router.push(`/tim-kiem?${params.toString()}`);

      onClose?.();
    } finally {
      setLoading(false);
    }
  }, [keyword, mode, router, validate, onClose]);

  // =====================================================
  // ENTER SEARCH
  // =====================================================

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key !== "Enter") return;

      event.preventDefault();

      handleSearch();
    },
    [handleSearch],
  );

  // =====================================================
  // EXAMPLE CLICK
  // =====================================================

  const handleExampleClick = useCallback((value) => {
    setKeyword(value);
    setError("");
  }, []);

  // =====================================================
  // MODE CHANGE
  // =====================================================

  const handleModeChange = useCallback((event) => {
    setMode(event.target.value);
    setError("");
  }, []);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Fade}
      transitionDuration={250}
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <DialogTitle
        sx={{
          p: 0,
        }}
      >
        <Box
          sx={{
            px: 3,
            py: 2,

            color: "#fff",

            background: "linear-gradient(135deg,#0F4C81 0%,#2563EB 100%)",

            borderBottom: "1px solid rgba(255,255,255,.15)",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Tra cứu tài liệu thư viện
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  opacity: 0.9,
                  mt: 0.5,
                }}
              >
                Thư viện điện tử tỉnh Phú Thọ
              </Typography>
            </Box>

            <Tooltip title="Đóng">
              <IconButton
                onClick={onClose}
                sx={{
                  color: "#fff",
                }}
              >
                <CloseOutlinedIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </DialogTitle>

      {/* =====================================================
          BODY
      ===================================================== */}

      <DialogContent
        sx={{
          p: 3.5,

          "&::-webkit-scrollbar": {
            width: 6,
          },
        }}
      >
        {error && (
          <Alert
            severity="warning"
            sx={{
              mb: 3,
            }}
          >
            {error}
          </Alert>
        )}

        <Stack spacing={3}>
          {/* SEARCH MODE */}

          <FormControl fullWidth>
            <TextField
              select
              size="small"
              InputLabelProps={{
                shrink: true,
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
                mt: 3,
              }}
              label="Hình thức tra cứu"
              value={mode}
              onChange={handleModeChange}
            >
              {SEARCH_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    {item.icon}

                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {item.label}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
          </FormControl>

          {/* KEYWORD */}

          <TextField
            autoFocus
            fullWidth
            size="medium"
            label="Từ khóa tra cứu"
            placeholder={placeholder}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);

              if (error) {
                setError("");
              }
            }}
            onKeyDown={handleKeyDown}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                fontSize: 15,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlinedIcon color="action" />
                </InputAdornment>
              ),

              endAdornment: keyword && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setKeyword("");
                      setError("");
                    }}
                  >
                    <ClearRoundedIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* =====================================================
              HƯỚNG DẪN
          ===================================================== */}

          <Box
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: "#F8FAFC",
              border: "1px solid #E2E8F0",
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
              <InfoOutlinedIcon color="info" />

              <Typography variant="subtitle1" fontWeight={700}>
                Hướng dẫn tra cứu
              </Typography>
            </Stack>

            <Stack spacing={1}>
              {SEARCH_GUIDE.map((item) => (
                <Typography key={item} variant="body2" color="text.secondary">
                  ✓ {item}
                </Typography>
              ))}
            </Stack>
          </Box>

          {/* =====================================================
              VÍ DỤ
          ===================================================== */}

          <Box>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Ví dụ tra cứu
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {SEARCH_EXAMPLES.map((item) => (
                <Button
                  key={item}
                  variant="outlined"
                  size="small"
                  onClick={() => handleExampleClick(item)}
                  sx={{
                    borderRadius: 999,

                    textTransform: "none",

                    fontWeight: 600,
                  }}
                >
                  {item}
                </Button>
              ))}
            </Stack>
          </Box>

          {/* =====================================================
              ACTIONS
          ===================================================== */}

          <Stack
            direction={{
              xs: "column-reverse",
              sm: "row",
            }}
            spacing={2}
            justifyContent="flex-end"
            pt={2}
          >
            <Button
              color="inherit"
              variant="outlined"
              onClick={onClose}
              sx={{
                minWidth: 120,

                textTransform: "none",

                fontWeight: 600,
              }}
            >
              Đóng
            </Button>

            <Button
              variant="contained"
              startIcon={<SearchOutlinedIcon />}
              disabled={loading}
              onClick={handleSearch}
              sx={{
                minWidth: 180,

                textTransform: "none",

                fontWeight: 700,
              }}
            >
              {loading ? "Đang tra cứu..." : "Tra cứu"}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
