"use client";

import { Chip } from "@mui/material";

import DiamondIcon from "@mui/icons-material/Diamond";
import StarIcon from "@mui/icons-material/Star";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import SchoolIcon from "@mui/icons-material/School";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const badgeConfig = {
  free: {
    label: "Miễn phí",
    icon: <EmojiEmotionsIcon fontSize="small" />,
    color: "#9ca3af",
  },

  student: {
    label: "Học sinh",
    icon: <MenuBookIcon fontSize="small" />,
    color: "#22c55e",
  },

  silver: {
    label: "Bạc",
    icon: <WorkspacePremiumIcon fontSize="small" />,
    color: "#c0c0c0",
  },

  gold: {
    label: "Vàng",
    icon: <StarIcon fontSize="small" />,
    color: "#eab308",
  },

  diamond: {
    label: "Kim cương",
    icon: <DiamondIcon fontSize="small" />,
    color: "#06b6d4",
  },

  teacher: {
    label: "Giáo viên",
    icon: <SchoolIcon fontSize="small" />,
    color: "#6366f1",
  },

  organization: {
    label: "Tổ chức",
    icon: <SchoolIcon fontSize="small" />,
    color: "#7c3aed",
  },

  daypass: {
    label: "24h",
    icon: <AccessTimeIcon fontSize="small" />,
    color: "#f97316",
  },
};

export default function UserBadge({ type = "free", color }) {
  /*
  normalize key
  */

  const key = type?.toLowerCase()?.replace(/\s+/g, "") || "free";

  /*
  fallback nếu plan mới
  */

  const badge = badgeConfig[key] || badgeConfig.free;

  const backgroundColor = color || badge.color || "#9ca3af";

  return (
    <Chip
      icon={badge.icon}
      label={badge.label}
      size="small"
      sx={{
        fontWeight: 600,

        height: 22,

        backgroundColor,

        color: "#fff",

        "& .MuiChip-icon": {
          fontSize: 16,

          color: "#fff",
        },
      }}
    />
  );
}
