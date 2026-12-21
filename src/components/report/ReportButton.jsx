"use client";

import FlagIcon from "@mui/icons-material/Flag";

export default function ReportButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-gray-400 hover:text-red-500 transition"
      title="Báo cáo nội dung"
    >
      <FlagIcon fontSize="small" />
    </button>
  );
}
