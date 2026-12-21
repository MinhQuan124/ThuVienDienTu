"use client";

import { Box, Pagination } from "@mui/material";

export default function SearchPagination({
  page = 1,
  totalPages = 1,
  onChange,
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        mt: 5,
      }}
    >
      <Pagination
        page={page}
        count={totalPages}
        color="primary"
        size="large"
        shape="rounded"
        siblingCount={1}
        boundaryCount={1}
        showFirstButton
        showLastButton
        onChange={onChange}
      />
    </Box>
  );
}
