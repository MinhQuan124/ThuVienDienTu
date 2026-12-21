"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

import {
  Badge,
  IconButton,
  Typography,
  Box,
  Button,
  Stack,
  Popper,
  Paper,
  Divider,
  Skeleton,
} from "@mui/material";

import NotificationsIcon from "@mui/icons-material/Notifications";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RedeemIcon from "@mui/icons-material/Redeem";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";

import { useNotifications } from "@/contexts/NotificationContext";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

/*
================================
config
================================
*/

const PREVIEW_LIMIT = 12;
const BADGE_LIMIT_SMALL = 9;
const BADGE_LIMIT_LARGE = 99;

/*
================================
time format
================================
*/

function formatTime(dateString) {
  const date = dayjs.utc(dateString).local();
  const now = dayjs();
  const diff = now.diff(date, "second");

  if (diff < 60) return "vừa xong";
  if (diff < 3600) return Math.floor(diff / 60) + " phút trước";
  if (diff < 86400) return Math.floor(diff / 3600) + " giờ trước";
  if (diff < 172800) return "hôm qua";
  if (diff < 604800) return Math.floor(diff / 86400) + " ngày trước";

  return date.format("DD/MM/YYYY");
}

/*
================================
icon mapping
================================
*/

function getIcon(type) {
  switch (type) {
    case "borrow":
      return <MenuBookIcon color="primary" />;

    case "return":
      return <AssignmentReturnIcon color="info" />;

    case "reserve":
      return <AccessTimeIcon color="warning" />;

    case "queue_ready":
      return <NotificationsIcon color="success" />;

    case "rent":
      return <RedeemIcon color="secondary" />;

    case "rent_extend":
      return <RedeemIcon color="primary" />;

    case "membership_subscribed":
      return <RedeemIcon color="success" />;

    case "membership_extended":
      return <AccessTimeIcon color="info" />;

    case "membership_upgraded":
      return <RedeemIcon color="primary" />;

    case "membership_downgrade_scheduled":
      return <AccessTimeIcon color="warning" />;

    case "membership_auto_renew_cancelled":
      return <WarningAmberIcon color="warning" />;

    default:
      return <NotificationsIcon />;
  }
}

/*
================================
helpers
================================
*/

function formatBadge(count) {
  if (count > BADGE_LIMIT_LARGE) return "99+";
  if (count > BADGE_LIMIT_SMALL) return "9+";
  return count;
}

/*
================================
component
================================
*/

export default function NotificationBell() {
  const router = useRouter();

  const { notifications, unreadCount, loading, markRead, markAllRead } =
    useNotifications();

  const [anchorEl, setAnchorEl] = useState(null);
  const timeoutRef = useRef(null);

  const open = Boolean(anchorEl);

  const openMenu = (el) => {
    clearTimeout(timeoutRef.current);
    setAnchorEl(el);
  };

  const closeMenu = () => {
    timeoutRef.current = setTimeout(() => {
      setAnchorEl(null);
    }, 120);
  };

  const previewNotifications = notifications.slice(0, PREVIEW_LIMIT);

  return (
    <>
      <IconButton
        onMouseEnter={(e) => openMenu(e.currentTarget)}
        onMouseLeave={closeMenu}
        sx={{
          backgroundColor: "#f3f4f6",
          "&:hover": {
            backgroundColor: "#e5e7eb",
          },
        }}
      >
        <Badge badgeContent={formatBadge(unreadCount)} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="bottom-end"
        disablePortal
        modifiers={[
          {
            name: "offset",
            options: {
              offset: [0, 8],
            },
          },
        ]}
      >
        <Paper
          onMouseEnter={() => openMenu(anchorEl)}
          onMouseLeave={closeMenu}
          sx={{
            width: 360,
            borderRadius: 3,
            boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
            overflow: "hidden",
          }}
        >
          {/* header */}

          <Box
            sx={{
              px: 2,
              py: 1.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #eee",
            }}
          >
            <Typography fontWeight={700}>Thông báo</Typography>

            {unreadCount > 0 && (
              <Button size="small" onClick={markAllRead}>
                Đọc hết
              </Button>
            )}
          </Box>

          {/* list */}

          <Box
            sx={{
              maxHeight: 420,
              overflowY: "auto",
            }}
          >
            {/* loading */}

            {loading && (
              <Box sx={{ p: 2 }}>
                {[...Array(5)].map((_, i) => (
                  <Stack key={i} direction="row" spacing={1.5} sx={{ mb: 2 }}>
                    <Skeleton variant="circular" width={28} height={28} />

                    <Box sx={{ flex: 1 }}>
                      <Skeleton width="70%" height={18} />

                      <Skeleton width="90%" height={16} />

                      <Skeleton width="40%" height={14} />
                    </Box>
                  </Stack>
                ))}
              </Box>
            )}

            {/* empty */}

            {!loading && previewNotifications.length === 0 && (
              <Typography textAlign="center" py={3}>
                Không có thông báo
              </Typography>
            )}

            {/* list */}

            {!loading &&
              previewNotifications.map((n) => (
                <Box
                  key={n.id}
                  onClick={() => {
                    markRead(n.id);

                    if (n.url) router.push(n.url);
                  }}
                  sx={{
                    px: 2,
                    py: 1.5,
                    cursor: "pointer",
                    bgcolor: n.isRead ? "#fff" : "#f5f8ff",

                    "&:hover": {
                      bgcolor: "#eef4ff",
                    },
                  }}
                >
                  <Stack direction="row" spacing={1.5}>
                    {getIcon(n.type)}

                    <Box>
                      <Typography fontWeight={600}>{n.title}</Typography>

                      <Typography fontSize={13}>{n.content}</Typography>

                      <Typography fontSize={12} color="text.secondary">
                        {formatTime(n.createdAt)}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              ))}
          </Box>

          <Divider />

          {/* footer */}

          <Box
            sx={{
              p: 1,
              textAlign: "center",
              background: "#fafafa",
            }}
          >
            <Button
              fullWidth
              onClick={() => {
                setAnchorEl(null);

                router.push("/user/thong-bao");
              }}
            >
              Xem tất cả thông báo
            </Button>
          </Box>
        </Paper>
      </Popper>
    </>
  );
}
