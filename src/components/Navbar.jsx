"use client";

import React from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Menu from "@mui/material/Menu";
import Container from "@mui/material/Container";
import MenuItem from "@mui/material/MenuItem";
import Image from "next/image";
import Link from "next/link";
import { Avatar, Box, Button, IconButton, Popper, Paper } from "@mui/material";
import {
  Search,
  MenuBook,
  KeyboardArrowDown,
  AutoStories,
} from "@mui/icons-material";
import { useRouter, usePathname } from "next/navigation";
import { LogoutIcon, UserIcon } from "@/icons";

import routes from "@/routes";
import SupportTab from "./SupportTab";
import LoginModal from "@/components/LoginModal";
import SearchBoxMobile from "./SearchBoxMobile";
import MobileNavbar from "./MobileNavbar";
import useCategories from "@/hooks/useCategories";
import { slugify } from "@/utils/slugify";
import { AuthContext } from "@/contexts/AuthContext";
import NotificationBell from "./NotificationBell";
import SearchDialog from "@/components/search/SearchDialog";

function ResponsiveAppBar() {
  const router = useRouter();
  const pathname = usePathname();

  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [anchorElCategory, setAnchorElCategory] = React.useState(null);
  const [showSupport, setShowSupport] = React.useState(false);
  const [openLogin, setOpenLogin] = React.useState(false);
  const [showMobileSearch, setShowMobileSearch] = React.useState(false);
  const [openSearchDialog, setOpenSearchDialog] = React.useState(false);

  const { user, logout } = React.useContext(AuthContext);
  const { categories, loading } = useCategories();

  const handleLogout = React.useCallback(() => {
    setAnchorElUser(null);
    logout();
    router.push("/");
  }, [logout, router]);

  const handleUserMenuOpen = React.useCallback((event) => {
    setAnchorElUser(event.currentTarget);
  }, []);

  const handleUserMenuClose = React.useCallback(() => {
    setAnchorElUser(null);
  }, []);



  return (
    <AppBar
      data-site-header
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: "rgba(255,255,255,0.97)",
        color: "#102f5f",
        borderBottom: "1px solid #e4eaf2",
        boxShadow: "0 2px 14px rgba(15, 39, 73, 0.035)",
        backdropFilter: "blur(12px)",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 62, md: 72 },
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: { xs: 1, lg: 2 },
          }}
        >
          {/* LOGO */}
          <Link href="/" style={{ textDecoration: "none" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 1, md: 1.25 },
                minWidth: { xs: "auto", md: 218 },
                flexShrink: 0,
              }}
            >
              <Image
                src="/logo-pt.jpg"
                alt="Thư viện tỉnh Phú Thọ"
                width={64}
                height={64}
                className="h-11 w-11 object-contain md:h-[54px] md:w-[54px]"
                priority
              />

              <Box>
                <Box
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.045em",
                    color: "#17365f",
                    lineHeight: 1.25,
                  }}
                >
                  THƯ VIỆN
                </Box>
                <Box
                  sx={{
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#123d70",
                    lineHeight: 1.25,
                  }}
                >
                  TỈNH PHÚ THỌ
                </Box>
                <Box
                  sx={{
                    fontSize: 9,
                    color: "#64748b",
                    marginTop: 0.25,
                    whiteSpace: "nowrap",
                  }}
                >
                  Kho tri thức số phục vụ cộng đồng
                </Box>
              </Box>
            </Box>
          </Link>

          {/* DESKTOP MENU */}
          <Box
            sx={{
              flexGrow: 1,
              display: { xs: "none", md: "flex" },
              justifyContent: "center",
              alignItems: "center",
              gap: { md: 1.5, lg: 2.25, xl: 3 },
              mx: { md: 1, lg: 2 },
              whiteSpace: "nowrap",
            }}
          >
            <Link href="/" className="nav-link-text">
              Trang chủ
            </Link>

            {/* KHO TÀI LIỆU */}
            <Box
              onMouseEnter={(event) => setAnchorElCategory(event.currentTarget)}
              onMouseLeave={() => setAnchorElCategory(null)}
              sx={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
              }}
            >
              <span className="nav-link-text">Kho tài liệu</span>
              <KeyboardArrowDown
                sx={{
                  ml: 0.3,
                  fontSize: 18,
                  color: "#64748b",
                }}
              />

              <Popper
                open={Boolean(anchorElCategory)}
                anchorEl={anchorElCategory}
                placement="bottom-start"
                disablePortal
              >
                <Paper
                  onMouseEnter={() => setAnchorElCategory(anchorElCategory)}
                  onMouseLeave={() => setAnchorElCategory(null)}
                  sx={{
                    mt: 2,
                    borderRadius: 3,
                    minWidth: 280,
                    p: 1,
                    maxHeight: 500,
                    overflowY: "auto",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
                  }}
                >
                  <MenuItem
                    component={Link}
                    href={routes.ebook}
                    onClick={() => setAnchorElCategory(null)}
                  >
                    <AutoStories
                      fontSize="small"
                      sx={{ mr: 1.5, color: "#2563eb" }}
                    />
                    Sách điện tử
                  </MenuItem>

                  <Box
                    sx={{
                      my: 1,
                      borderTop: "1px solid #e5e7eb",
                    }}
                  />

                  <Box
                    sx={{
                      px: 2,
                      py: 1,
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#64748b",
                      textTransform: "uppercase",
                    }}
                  >
                    Thể loại sách
                  </Box>

                  {loading ? (
                    <MenuItem disabled>Đang tải...</MenuItem>
                  ) : categories?.length > 0 ? (
                    categories.map((category) => (
                      <MenuItem
                        key={category.id}
                        component={Link}
                        href={`/sach-dien-tu?category=${encodeURIComponent(
                          slugify(category.name),
                        )}`}
                        onClick={() => setAnchorElCategory(null)}
                      >
                        {category.name}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>Không có dữ liệu</MenuItem>
                  )}
                </Paper>
              </Popper>
            </Box>

            <Link href={routes.tacGia} className="nav-link-text">
              Tác giả
            </Link>

            <Link href={routes.dienDan} className="nav-link-text">
              Diễn đàn
            </Link>

            <Link href="/tin-tuc" className="nav-link-text">
              Tin tức
            </Link>

           
          </Box>

          {/* RIGHT SIDE */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {/* DESKTOP */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Button
                startIcon={<Search />}
                onClick={() => setOpenSearchDialog(true)}
                sx={{
                  borderRadius: "999px",
                  backgroundColor: "#f7f9fc",
                  border: "1px solid #dfe7f1",
                  color: "#64748b",
                  textTransform: "none",
                  fontSize: 13,
                  fontWeight: 500,
                  minWidth: { md: 190, lg: 225, xl: 250 },
                  height: 42,
                  px: 1.75,
                  justifyContent: "flex-start",
                  whiteSpace: "nowrap",
                  "& .MuiButton-startIcon": {
                    color: "#526985",
                    mr: 1,
                  },
                  "&:hover": {
                    backgroundColor: "#eef4fb",
                    borderColor: "#c7d8ed",
                  },
                }}
              >
                Tra cứu tài liệu...
              </Button>

              {user ? (
                <>
                  {/* THÔNG BÁO */}
                  <NotificationBell />

                  {/* AVATAR */}
                  <IconButton
                    onClick={handleUserMenuOpen}
                    aria-label="Mở menu tài khoản"
                    sx={{
                      p: 0.25,
                      border: "1px solid #e2e8f0",
                      backgroundColor: "#ffffff",
                      "&:hover": { backgroundColor: "#f1f5f9" },
                    }}
                  >
                    <Avatar
                      src={user?.avatar || "/default-avatar.png"}
                      alt={user?.fullName || "Người dùng"}
                      sx={{ width: 38, height: 38 }}
                    />
                  </IconButton>

                  {/* USER MENU */}
                  <Menu
                    anchorEl={anchorElUser}
                    open={Boolean(anchorElUser)}
                    onClose={handleUserMenuClose}
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "right",
                    }}
                    transformOrigin={{
                      vertical: "top",
                      horizontal: "right",
                    }}
                    PaperProps={{
                      sx: {
                        mt: 1.5,
                        minWidth: 280,
                        borderRadius: 3,
                        boxShadow: "0 15px 50px rgba(0,0,0,0.1)",
                        border: "1px solid #edf1f6",
                      },
                    }}
                  >
                    {/* USER INFO */}
                    <Box sx={{ p: 2 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <Avatar
                          src={user?.avatar || "/default-avatar.png"}
                          alt={user?.fullName || "Người dùng"}
                          sx={{ width: 52, height: 52 }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Box
                            sx={{
                              fontWeight: 700,
                              color: "#17365f",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {user?.fullName || "Người dùng"}
                          </Box>
                          <Box
                            sx={{
                              mt: 0.5,
                              fontSize: 12,
                              color: "#64748b",
                            }}
                          >
                            Tài khoản thư viện điện tử
                          </Box>
                        </Box>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        borderTop: "1px solid #edf1f6",
                        mx: 1,
                      }}
                    />

                    <MenuItem
                      component={Link}
                      href="/user/profile"
                      onClick={handleUserMenuClose}
                      sx={{ py: 1.25, gap: 1.5 }}
                    >
                      <UserIcon />
                      Thông tin tài khoản
                    </MenuItem>

                    <MenuItem
                      component={Link}
                      href="/user/thu-vien-ca-nhan"
                      onClick={handleUserMenuClose}
                      sx={{ py: 1.25, gap: 1.5 }}
                    >
                      <MenuBook />
                      Thư viện cá nhân
                    </MenuItem>

                    <Box
                      sx={{
                        borderTop: "1px solid #edf1f6",
                        my: 1,
                      }}
                    />

                    <MenuItem
                      onClick={handleLogout}
                      sx={{
                        py: 1.25,
                        gap: 1.5,
                        color: "#dc2626",
                      }}
                    >
                      <LogoutIcon />
                      Đăng xuất
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => setOpenLogin(true)}
                  sx={{
                    borderRadius: "999px",
                    fontWeight: 700,
                    px: 2.5,
                    minHeight: 40,
                    backgroundColor: "#1559a6",
                    boxShadow: "none",
                    textTransform: "none",
                    "&:hover": {
                      backgroundColor: "#104985",
                      boxShadow: "none",
                    },
                  }}
                >
                  Đăng nhập
                </Button>
              )}
            </Box>

            {/* MOBILE */}
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                alignItems: "center",
                gap: 1,
              }}
            >
              <IconButton
                onClick={() => setShowMobileSearch(true)}
                aria-label="Tìm kiếm"
              >
                <Search />
              </IconButton>

              {showMobileSearch && (
                <SearchBoxMobile onClose={() => setShowMobileSearch(false)} />
              )}

              <MobileNavbar
                user={user}
                onLogout={handleLogout}
                onLoginOpen={() => setOpenLogin(true)}
                
              />
            </Box>
          </Box>
        </Toolbar>
      </Container>

      <SearchDialog
        open={openSearchDialog}
        onClose={() => setOpenSearchDialog(false)}
      />

      <LoginModal open={openLogin} onClose={() => setOpenLogin(false)} />
    </AppBar>
  );
}

export default ResponsiveAppBar;
