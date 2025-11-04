"use client";

import React, { useState } from "react";
import {
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Typography,
  Divider,
  Button,
  Collapse,
  CircularProgress,
} from "@mui/material";
import { Menu as MenuIcon, ExpandLess, ExpandMore } from "@mui/icons-material";
import Link from "next/link";

import routes from "@/routes";
import UserBadge from "./UserBadge";
import useCategories from "@/hooks/useCategories";

export default function MobileNavbar({
  user,
  onLogout,
  onLoginOpen,
  onSupportOpen,
}) {
  const [open, setOpen] = useState(false);
  const [openTheLoai, setOpenTheLoai] = useState(false);
  const toggleDrawer = (state) => () => setOpen(state);

  const { categories, loading } = useCategories();

  return (
    <>
      <IconButton onClick={toggleDrawer(true)} sx={{ color: "#1976d2" }}>
        <MenuIcon />
      </IconButton>

      <Drawer anchor="right" open={open} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 320, px: 2.5, py: 2 }}>
          {/* Header: avatar + name + badge */}
          {user ? (
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Avatar
                src="/default-avatar.png"
                sx={{ width: 48, height: 48 }}
              />
              <Box sx={{ ml: 2, flex: 1 }}>
                <Box sx={{ mt: 0.5 }}>
                  <UserBadge type={user.badge || "free"} />
                  <Typography fontWeight="700" fontSize="16px" noWrap>
                    {user.fullName}
                  </Typography>
                </Box>
                <Link href="/user/profile" legacyBehavior passHref>
                  <Typography
                    component="a"
                    variant="body2"
                    color="primary"
                    sx={{ mt: 0.5, display: "inline-block", cursor: "pointer" }}
                  >
                    Xem hồ sơ
                  </Typography>
                </Link>
              </Box>
            </Box>
          ) : (
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                onLoginOpen();
                toggleDrawer(false)();
              }}
              sx={{
                mb: 2,
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 1,
              }}
            >
              Đăng nhập
            </Button>
          )}

          {/* Nâng cấp */}
          <Link href="/goi-thanh-vien" passHref legacyBehavior>
            <Button
              fullWidth
              variant="contained"
              component="a"
              sx={{
                mb: 2,
                borderRadius: 1,
                background: "linear-gradient(90deg,#0099FF 0%,#00CCFF 100%)",
                color: "#fff",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": {
                  background: "linear-gradient(90deg,#007ACC 0%,#00BFFF 100%)",
                },
              }}
              onClick={toggleDrawer(false)}
            >
              Nâng cấp thành viên
            </Button>
          </Link>

          {/* Main links */}
          <List disablePadding>
            {[
              { label: "Trang chủ", href: "/" },
              // Thể Loại sẽ là collapse, đưa vào bên dưới
              { label: "Tác Giả", href: routes.tacGia },
              { label: "Diễn Đàn", href: routes.dienDan },
              { label: "Gói thành viên", href: "/goi-thanh-vien" },
              { label: "Đơn hàng điện tử", href: "/don-hang-dien-tu" },
              { label: "Thông báo", href: "/thong-bao" },
              { label: "Ưu đãi HOT", href: "/uu-dai" },
            ].map((item) => (
              <Link href={item.href} key={item.label} passHref legacyBehavior>
                <ListItem
                  button
                  component="a"
                  onClick={toggleDrawer(false)}
                  sx={{
                    py: 1.1,
                    px: 2,
                    borderRadius: 1,
                    "&:hover": { backgroundColor: "#f5f6f8" },
                  }}
                >
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
              </Link>
            ))}

            {/* Thể Loại (collapse) */}
            <ListItem
              button
              onClick={() => setOpenTheLoai((s) => !s)}
              sx={{
                py: 1.1,
                px: 2,
                borderRadius: 1,
                mt: 0.5,
                "&:hover": { backgroundColor: "#f5f6f8" },
              }}
            >
              <ListItemText
                primary="Thể Loại"
                primaryTypographyProps={{ fontWeight: 700 }}
              />
              {openTheLoai ? <ExpandLess /> : <ExpandMore />}
            </ListItem>

            <Collapse in={openTheLoai} timeout="auto" unmountOnExit>
              <Box sx={{ pl: 3, pr: 1 }}>
                {loading ? (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 2 }}
                  >
                    <CircularProgress size={20} />
                  </Box>
                ) : categories.length === 0 ? (
                  <ListItem sx={{ py: 1 }}>
                    <ListItemText primary="Chưa có thể loại" />
                  </ListItem>
                ) : (
                  categories.map((cat) => (
                    <Link
                      href={`/the-loai/${cat.id}`}
                      key={cat.id}
                      passHref
                      legacyBehavior
                    >
                      <ListItem
                        button
                        component="a"
                        onClick={toggleDrawer(false)}
                        sx={{
                          py: 1,
                          px: 1,
                          borderRadius: 1,
                          "&:hover": { backgroundColor: "#f0f0f0" },
                        }}
                      >
                        <ListItemText
                          primary={cat.name}
                          primaryTypographyProps={{ fontSize: 14 }}
                        />
                      </ListItem>
                    </Link>
                  ))
                )}
              </Box>
            </Collapse>

            {/* Hỗ trợ */}
            <ListItem
              button
              onClick={() => {
                onSupportOpen();
                toggleDrawer(false)();
              }}
              sx={{
                py: 1.1,
                px: 2,
                borderRadius: 1,
                mt: 1,
                "&:hover": { backgroundColor: "#f5f6f8" },
              }}
            >
              <ListItemText
                primary="Hỗ Trợ"
                primaryTypographyProps={{ fontWeight: 600 }}
              />
            </ListItem>
          </List>

          <Divider sx={{ my: 2 }} />

          {/* Danh mục ngắn */}
          <Typography variant="subtitle2" fontWeight="700" gutterBottom>
            Danh mục
          </Typography>
          <List disablePadding>
            {[
              { label: "Sách điện tử", href: routes.ebook },
              { label: "Sách nói", href: routes.sachNoi },
            ].map((item) => (
              <Link href={item.href} key={item.label} passHref legacyBehavior>
                <ListItem
                  button
                  component="a"
                  onClick={toggleDrawer(false)}
                  sx={{
                    py: 1,
                    px: 2,
                    borderRadius: 1,
                    "&:hover": { backgroundColor: "#f5f6f8" },
                  }}
                >
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
              </Link>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          {/* Tài khoản cá nhân */}
          {user && (
            <List disablePadding>
              {[
                { label: "Yêu thích", href: "/user/favorites" },
                { label: "Đọc tiếp", href: "/user/doc-tiep" },
                { label: "Lịch sử giao dịch", href: "/user/lich-su-giao-dich" },
                { label: "Nạp xu", href: "/nap-xu" },
              ].map((item) => (
                <Link href={item.href} key={item.label} passHref legacyBehavior>
                  <ListItem
                    button
                    component="a"
                    onClick={toggleDrawer(false)}
                    sx={{
                      py: 1,
                      px: 2,
                      borderRadius: 1,
                      "&:hover": { backgroundColor: "#f5f6f8" },
                    }}
                  >
                    <ListItemText primary={item.label} />
                  </ListItem>
                </Link>
              ))}
            </List>
          )}

          {/* Đăng xuất */}
          {user && (
            <Button
              variant="outlined"
              fullWidth
              color="error"
              onClick={() => {
                onLogout();
                toggleDrawer(false)();
              }}
              sx={{
                mt: 2,
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 1,
                "&:hover": { backgroundColor: "#fff0f0" },
              }}
            >
              Đăng xuất
            </Button>
          )}
        </Box>
      </Drawer>
    </>
  );
}
