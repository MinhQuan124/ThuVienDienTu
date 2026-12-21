"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";

import {
  Box,
  Drawer,
  IconButton,
  List,
  Avatar,
  Typography,
  Divider,
  Button,
  Collapse,
  CircularProgress,
  ListItemButton,
  ListItemText,
} from "@mui/material";

import {
  Menu as MenuIcon,
  ExpandLess,
  ExpandMore,
  AutoStories,
  Headphones,
  AccountBalance,
  Description,
  School,
  Person,
  MenuBook,
  Newspaper,
} from "@mui/icons-material";

import Link from "next/link";
import { toast } from "react-hot-toast";

import routes from "@/routes";
import useCategories from "@/hooks/useCategories";
import { slugify } from "@/utils/slugify";

export default function MobileNavbar({
  user,
  onLogout,
  onLoginOpen,
}) {
  const [open, setOpen] = useState(false);
  const [openKhoTaiLieu, setOpenKhoTaiLieu] = useState(false);
  const [openTheLoai, setOpenTheLoai] = useState(false);

  const pathname = usePathname();
  const { categories, loading } = useCategories();

  const isActiveRoute = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const navItemSx = (href) => ({
    borderRadius: 1.5,
    mb: 0.3,
    color: isActiveRoute(href) ? "#0f4c81" : "inherit",
    backgroundColor: isActiveRoute(href) ? "#eff6ff" : "transparent",
    "&:hover": { backgroundColor: isActiveRoute(href) ? "#dbeafe" : "#f8fafc" },
    "& .MuiListItemText-primary": {
      fontWeight: isActiveRoute(href) ? 700 : 500,
    },
  });

  // =========================
  // DRAWER
  // =========================

  const toggleDrawer = (state) => () => {
    setOpen(state);
  };

  const closeDrawer = () => {
    setOpen(false);
  };

  // =========================
  // CHỨC NĂNG ĐANG CẬP NHẬT
  // =========================

  const notifyUpdating = (e) => {
    e?.preventDefault();

    toast("Chức năng đang được cập nhật!", {
      icon: "🚧",
    });
  };

  // =========================
  // HƯỚNG DẪN
  // =========================

  const handleSupport = () => {
    closeDrawer();
    onSupportOpen?.();
  };

  // =========================
  // ĐĂNG NHẬP
  // =========================

  const handleLogin = () => {
    closeDrawer();
    onLoginOpen?.();
  };

  // =========================
  // ĐĂNG XUẤT
  // =========================

  const handleLogout = () => {
    closeDrawer();
    onLogout?.();
  };

  return (
    <>
      {/* =====================================================
          MOBILE MENU BUTTON
      ===================================================== */}

      <IconButton
        onClick={toggleDrawer(true)}
        aria-label="Mở menu"
        sx={{
          color: "#1976d2",
          width: 42,
          height: 42,
        }}
      >
        <MenuIcon />
      </IconButton>

      {/* =====================================================
          DRAWER
      ===================================================== */}

      <Drawer
        anchor="right"
        open={open}
        onClose={toggleDrawer(false)}
        PaperProps={{
          sx: {
            width: {
              xs: "88vw",
              sm: 360,
            },
            maxWidth: 380,
          },
        }}
      >
        <Box
          sx={{
            width: "100%",
            px: 2,
            py: 2,
            boxSizing: "border-box",
          }}
        >
          {/* =================================================
              USER HEADER
          ================================================= */}

          {user ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                p: 1.5,
                borderRadius: 2,
                backgroundColor: "#f8fafc",
                border: "1px solid #e5e7eb",
              }}
            >
              <Avatar
                src={user?.avatar || "/default-avatar.png"}
                alt={user?.fullName || "Người dùng"}
                sx={{
                  width: 48,
                  height: 48,
                  flexShrink: 0,
                }}
              />

              <Box
                sx={{
                  ml: 1.5,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Typography
                  fontWeight={700}
                  fontSize={15}
                  noWrap
                  sx={{ maxWidth: "190px" }}
                >
                  {user?.fullName || "Bạn đọc"}
                </Typography>

                <Typography fontSize={13} color="#64748b" sx={{ mt: 0.3 }}>
                  Tài khoản thư viện điện tử
                </Typography>

                {/* HỒ SƠ */}

                <Link
                  href="/user/profile"
                  onClick={closeDrawer}
                  style={{
                    textDecoration: "none",
                  }}
                >
                  <Typography
                    fontSize={13}
                    color="primary"
                    sx={{
                      cursor: "pointer",
                      mt: 0.3,
                      display: "inline-block",
                    }}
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
              onClick={handleLogin}
              sx={{
                mb: 2,
                py: 1.1,
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Đăng nhập
            </Button>
          )}

          {/* =================================================
              MENU CHÍNH
          ================================================= */}

          <List disablePadding>
            {/* TRANG CHỦ */}

            <ListItemButton
              component={Link}
              href="/"
              onClick={closeDrawer}
              sx={navItemSx("/")}
            >
              <ListItemText
                primary="Trang chủ"
                primaryTypographyProps={{
                  fontWeight: 500,
                }}
              />
            </ListItemButton>

            {/* =================================================
                KHO TÀI LIỆU
            ================================================= */}

            <ListItemButton
              onClick={() => setOpenKhoTaiLieu(!openKhoTaiLieu)}
              sx={{
                borderRadius: 1.5,
                mb: 0.3,
              }}
            >
              <ListItemText
                primary="Kho tài liệu"
                primaryTypographyProps={{
                  fontWeight: 600,
                }}
              />

              {openKhoTaiLieu ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openKhoTaiLieu} timeout="auto" unmountOnExit>
              <Box
                sx={{
                  ml: 1,
                  pl: 1,
                  borderLeft: "2px solid #e2e8f0",
                }}
              >
                {/* ===============================
                    SÁCH ĐIỆN TỬ
                =============================== */}

                <ListItemButton
                  component={Link}
                  href={routes.ebook}
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <AutoStories
                    sx={{
                      mr: 1.5,
                      fontSize: 20,
                      color: "#2563eb",
                    }}
                  />

                  <ListItemText primary="Sách điện tử" />
                </ListItemButton>

                {/* ===============================
                    SÁCH NÓI
                =============================== */}

                <ListItemButton
                  component={Link}
                  href={routes.sachNoi}
                  onClick={(e) => {
                    notifyUpdating(e);
                    closeDrawer();
                  }}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <Headphones
                    sx={{
                      mr: 1.5,
                      fontSize: 20,
                      color: "#7c3aed",
                    }}
                  />

                  <ListItemText primary="Sách nói" />
                </ListItemButton>

                {/* ===============================
                    ĐỊA CHÍ PHÚ THỌ
                =============================== */}

                <ListItemButton
                  component={Link}
                  href="/dia-chi-phu-tho"
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <AccountBalance
                    sx={{
                      mr: 1.5,
                      fontSize: 20,
                      color: "#dc2626",
                    }}
                  />

                  <ListItemText primary="Địa chí Phú Thọ" />
                </ListItemButton>

                {/* ===============================
                    TÀI LIỆU SỐ
                =============================== */}

                <ListItemButton
                  component={Link}
                  href="/tai-lieu-so"
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <Description
                    sx={{
                      mr: 1.5,
                      fontSize: 20,
                      color: "#0891b2",
                    }}
                  />

                  <ListItemText primary="Tài liệu số" />
                </ListItemButton>

                {/* ===============================
                    LUẬN VĂN - LUẬN ÁN
                =============================== */}

                <ListItemButton
                  component={Link}
                  href="/luan-van"
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <School
                    sx={{
                      mr: 1.5,
                      fontSize: 20,
                      color: "#16a34a",
                    }}
                  />

                  <ListItemText primary="Luận văn - Luận án" />
                </ListItemButton>

                <Divider
                  sx={{
                    my: 1,
                  }}
                />

                {/* ===============================
                    THỂ LOẠI
                =============================== */}

                <ListItemButton
                  onClick={() => setOpenTheLoai(!openTheLoai)}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <ListItemText
                    primary="Thể loại sách"
                    primaryTypographyProps={{
                      fontWeight: 600,
                      color: "#64748b",
                      fontSize: 13,
                    }}
                  />

                  {openTheLoai ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>

                <Collapse in={openTheLoai} timeout="auto" unmountOnExit>
                  <Box sx={{ pl: 1 }}>
                    {loading ? (
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          py: 2,
                        }}
                      >
                        <CircularProgress size={20} />
                      </Box>
                    ) : !categories || categories.length === 0 ? (
                      <Box
                        sx={{
                          px: 2,
                          py: 1.5,
                        }}
                      >
                        <Typography fontSize={13} color="#94a3b8">
                          Không có thể loại
                        </Typography>
                      </Box>
                    ) : (
                      categories.map((cat) => (
                        <ListItemButton
                          key={cat.id}
                          component={Link}
                          href={`/sach-dien-tu?category=${encodeURIComponent(slugify(cat.name))}`}
                          onClick={closeDrawer}
                          sx={{
                            pl: 2,
                            borderRadius: 1.5,
                            minHeight: 42,
                          }}
                        >
                          <ListItemText
                            primary={cat.name}
                            primaryTypographyProps={{
                              fontSize: 14,
                            }}
                          />
                        </ListItemButton>
                      ))
                    )}
                  </Box>
                </Collapse>
              </Box>
            </Collapse>

            {/* =================================================
                TÁC GIẢ
            ================================================= */}

            <ListItemButton
              component={Link}
              href={routes.tacGia}
              onClick={closeDrawer}
              sx={navItemSx(routes.tacGia)}
            >
              <ListItemText
                primary="Tác giả"
                primaryTypographyProps={{
                  fontWeight: 500,
                }}
              />
            </ListItemButton>

            {/* =================================================
                DIỄN ĐÀN
            ================================================= */}

            <ListItemButton
              component={Link}
              href={routes.dienDan}
              onClick={closeDrawer}
              sx={navItemSx(routes.dienDan)}
            >
              <ListItemText
                primary="Diễn đàn"
                primaryTypographyProps={{
                  fontWeight: 500,
                }}
              />
            </ListItemButton>

            {/* =================================================
                TIN TỨC
            ================================================= */}

            <ListItemButton
              component={Link}
              href="/tin-tuc"
              onClick={closeDrawer}
              sx={navItemSx("/tin-tuc")}
            >
              <Newspaper
                sx={{
                  mr: 1.5,
                  fontSize: 21,
                  color: isActiveRoute("/tin-tuc") ? "#0f4c81" : "#64748b",
                }}
              />
              <ListItemText primary="Tin tức" />
            </ListItemButton>

            {/* =================================================
                HƯỚNG DẪN
            ================================================= */}

            <ListItemButton
              onClick={handleSupport}
              sx={{
                borderRadius: 1.5,
                mb: 0.3,
              }}
            >
              <ListItemText
                primary="Hướng dẫn"
                primaryTypographyProps={{
                  fontWeight: 500,
                }}
              />
            </ListItemButton>
          </List>

          <Divider
            sx={{
              my: 2,
            }}
          />

          {/* =================================================
              USER MENU
          ================================================= */}

          {user && (
            <>
              <Typography
                sx={{
                  px: 1.5,
                  mb: 0.5,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                }}
              >
                Tài khoản
              </Typography>

              <List disablePadding>
                {/* TÀI KHOẢN */}

                <ListItemButton
                  component={Link}
                  href="/user/profile"
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <Person
                    sx={{
                      mr: 1.5,
                      fontSize: 21,
                      color: "#64748b",
                    }}
                  />

                  <ListItemText primary="Tài khoản" />
                </ListItemButton>

                {/* THƯ VIỆN CÁ NHÂN */}

                <ListItemButton
                  component={Link}
                  href="/user/thu-vien-ca-nhan"
                  onClick={closeDrawer}
                  sx={{
                    borderRadius: 1.5,
                  }}
                >
                  <MenuBook
                    sx={{
                      mr: 1.5,
                      fontSize: 21,
                      color: "#2563eb",
                    }}
                  />

                  <ListItemText primary="Thư viện cá nhân" />
                </ListItemButton>
              </List>

              {/* =================================================
                  ĐĂNG XUẤT
              ================================================= */}

              <Button
                variant="outlined"
                fullWidth
                color="error"
                onClick={handleLogout}
                sx={{
                  mt: 2,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                }}
              >
                Đăng xuất
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </>
  );
}
