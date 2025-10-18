// components/UserBadge.jsx
"use client";

import { Chip } from "@mui/material";
import DiamondIcon from "@mui/icons-material/Diamond";
import StarIcon from "@mui/icons-material/Star";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";

const badgeConfig = {
  free: {
    label: "Miễn phí",
    color: "default",
    icon: <EmojiEmotionsIcon fontSize="small" />,
  },
  silver: {
    label: "Bạc",
    color: "default",
    icon: <WorkspacePremiumIcon fontSize="small" />,
    sx: {
      backgroundColor: "#c0c0c0",
      color: "#333",
    },
  },
  gold: {
    label: "Vàng",
    color: "default",
    icon: <StarIcon fontSize="small" color="white" />,
    sx: {
      backgroundColor: "#e9c539",
      color: "#fff",
    },
  },
  diamond: {
    label: "Kim cương",
    color: "default",
    icon: <DiamondIcon fontSize="small" color="white" />,
    sx: {
      backgroundColor: "#0000FF",
      color: "#fff",
    },
  },
};

export default function UserBadge({ type }) {
  const badge = badgeConfig[type] || badgeConfig["free"];
  return (
    <Chip
      icon={badge.icon}
      label={badge.label}
      color={badge.color}
      size="small"
      sx={{
        fontWeight: "bold",
        "& .MuiChip-icon": { fontSize: "16px" },
        ...badge.sx,
      }}
    />
  );
}
