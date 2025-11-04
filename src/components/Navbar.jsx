"use client";

import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import Container from "@mui/material/Container";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import Image from "next/image";
import Link from "next/link";

import {
  CoinIcon,
  DocumentCurrencyIcon,
  HeartIcon,
  LogoutIcon,
  PlayIcon,
  UserIcon,
  WalletIcon,
} from "@/icons";
import routes from "@/routes";
import UserBadge from "./UserBadge";
import SupportTab from "./SupportTab";
import LoginModal from "@/components/LoginModal"; //  Modal đăng nhập
import authApi from "@/api/authApi"; //  sử dụng authApi
import SearchBox from "./SearchBox"; // Import SearchBox component
import { Avatar, Box, Button, IconButton } from "@mui/material";
import {
  CardMembership,
  Close,
  Notifications,
  Search,
} from "@mui/icons-material";
import SearchBoxMobile from "./SearchBoxMobile";
import MobileNavbar from "./MobileNavbar";

function ResponsiveAppBar() {
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [showSupport, setShowSupport] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [openLogin, setOpenLogin] = React.useState(false); // state modal login
  const [showMobileSearch, setShowMobileSearch] = React.useState(false); // State cho thanh tìm kiếm mobile

  //Lấy thông tin người dùng
  React.useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    //  Khôi phục user từ localStorage
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    //  Nếu có token, xác thực lại
    if (token) {
      authApi
        .getProfile()
        .then((res) => {
          setUser(res.data);
          localStorage.setItem("user", JSON.stringify(res.data));
        })
        .catch((err) => {
          console.error("Lỗi khi lấy thông tin user:", err);
        });
    } else {
      setUser(null);
      localStorage.removeItem("user");
    }
  }, []);

  React.useEffect(() => {
    if (user) {
      console.log("✅ Dữ liệu user sau khi set:", user);
    }
  }, [user]);

  // Callback khi đăng nhập thành công
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    setOpenLogin(false);
  };

  const handleLogout = () => {
    authApi.logout();
    setUser(null);
  };

  const handleOpenNavMenu = (event) => setAnchorElNav(event.currentTarget);
  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseNavMenu = () => setAnchorElNav(null);
  const handleCloseUserMenu = () => setAnchorElUser(null);

  const handleMobileSearchClick = () => {
    setShowMobileSearch(true);
  };

  const handleMobileSearchClose = () => {
    setShowMobileSearch(false);
  };

  return (
    <AppBar
      position="fixed"
      component="header"
      sx={{ backgroundColor: "white" }}
    >
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            minHeight: "64px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Logo - Ẩn text trên mobile */}
          <Link href="/">
            <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
              <Image
                src="/logo-tv-vp.webp"
                alt="Logo"
                width={80}
                height={80}
                className="h-16 w-auto py-1 md:h-20"
                priority
              />
              {/* Text chỉ hiển thị trên desktop */}
              <span className="text-black leading-tight font-bold pl-1 hidden lg:block">
                THƯ VIỆN ĐIỆN TỬ <br />
                TỈNH VĨNH PHÚC
              </span>
            </Box>
          </Link>

          {/* Menu desktop */}
          <Box
            sx={{
              flexGrow: 1,
              display: { xs: "none", md: "flex" },
              justifyContent: "center",
              alignItems: "center",
              gap: 3,
            }}
          >
            <Link
              href={routes.ebook}
              className="nav-link-text whitespace-nowrap"
            >
              Sách Điện Tử
            </Link>
            <Link
              href={routes.sachNoi}
              className="nav-link-text whitespace-nowrap"
            >
              Sách Nói
            </Link>
            <Link
              href={routes.theLoai}
              className="nav-link-text whitespace-nowrap"
            >
              Thể Loại
            </Link>
            <Link
              href={routes.tacGia}
              className="nav-link-text whitespace-nowrap"
            >
              Tác Giả
            </Link>
            <Link
              href={routes.dienDan}
              className="nav-link-text whitespace-nowrap"
            >
              Diễn Đàn
            </Link>
            <span
              className="nav-link-text cursor-pointer whitespace-nowrap"
              onClick={() => setShowSupport(true)}
            >
              Hỗ Trợ
            </span>

            <SupportTab
              open={showSupport}
              onClose={() => setShowSupport(false)}
            />
          </Box>

          {/* Phần bên phải */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {/* Trên desktop: Hiển thị đầy đủ */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 1,
              }}
            >
              {/* Ô tìm kiếm - Sử dụng SearchBox component */}
              <SearchBox />

              {/* Gói thành viên */}
              <Link href="/goi-thanh-vien">
                <Button
                  variant="outlined"
                  startIcon={<CardMembership />}
                  sx={{
                    borderRadius: "999px",
                    borderColor: "blue",
                    color: "blue",
                    textTransform: "none",
                    fontWeight: "bold",
                    px: 2.5,
                    py: 1,
                    "&:hover": { borderColor: "darkblue", color: "darkblue" },
                  }}
                >
                  Gói thành viên
                </Button>
              </Link>

              {/* CHỈ HIỂN THỊ CHUÔNG + AVATAR KHI ĐÃ LOGIN */}
              {user ? (
                <>
                  <Tooltip title="Thông báo">
                    <IconButton sx={{ p: 1, border: 1, color: "gray" }}>
                      <Notifications sx={{ color: "black" }} />
                    </IconButton>
                  </Tooltip>

                  <div>
                    <IconButton
                      onClick={handleOpenUserMenu}
                      sx={{ p: 0, border: 1, color: "gray" }}
                    >
                      <Avatar alt="User Avatar" src="/default-avatar.png" />
                    </IconButton>

                    <Menu
                      sx={{
                        mt: "45px",
                        "& .MuiPaper-root": { minWidth: 260, maxWidth: 280 },
                      }}
                      id="menu-appbar"
                      anchorEl={anchorElUser}
                      open={Boolean(anchorElUser)}
                      onClose={handleCloseUserMenu}
                      anchorOrigin={{ vertical: "top", horizontal: "right" }}
                      transformOrigin={{ vertical: "top", horizontal: "right" }}
                    >
                      {" "}
                      {/* Thông tin user + nâng cấp */}{" "}
                      <Box sx={{ p: 2, borderBottom: "1px solid #e0e0e0" }}>
                        {" "}
                        <Typography variant="subtitle1" fontWeight="bold">
                          {" "}
                          <div className="flex items-center">
                            {" "}
                            <span className="text-black mr-2">
                              {user.fullName}
                            </span>{" "}
                            <UserBadge type="diamond" />{" "}
                          </div>{" "}
                        </Typography>{" "}
                        <Typography variant="body2" color="text.secondary">
                          {" "}
                          Nâng cấp tài khoản để có trải nghiệm tốt hơn.{" "}
                        </Typography>{" "}
                        <Link href="/goi-thanh-vien">
                          {" "}
                          <Button
                            fullWidth
                            variant="contained"
                            sx={{
                              mt: 1,
                              borderRadius: "8px",
                              backgroundColor: "#0099FF",
                              color: "white",
                              fontWeight: "bold",
                              "&:hover": { backgroundColor: "#00CCFF" },
                            }}
                          >
                            {" "}
                            Nâng cấp ngay{" "}
                          </Button>{" "}
                        </Link>{" "}
                      </Box>{" "}
                      <div className="flex items-center gap-24 text-sm font-bold justify-between mx-4 my-3 text-black">
                        {" "}
                        <div className="flex items-center">
                          {" "}
                          <WalletIcon /> <span className="ml-2">Xu</span>{" "}
                        </div>{" "}
                        <div className="flex items-center">
                          {" "}
                          <span className="pr-1">0</span>{" "}
                          <CoinIcon css={"size-5"} />{" "}
                          <Link href="/nap-xu">
                            {" "}
                            <button className="bg-red-500 px-2 py-0.5 rounded-xl text-white cursor-pointer hover:bg-red-600 ml-2">
                              {" "}
                              + Nạp{" "}
                            </button>{" "}
                          </Link>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="border border-[#e0e0e0] border-b-0 mb-2"></div>{" "}
                      {/* Menu item */}{" "}
                      <Link href="/user/profile">
                        {" "}
                        <MenuItem onClick={handleCloseUserMenu}>
                          {" "}
                          <span className="flex items-center gap-2 text-sm font-bold text-black">
                            {" "}
                            <span>
                              {" "}
                              <UserIcon />{" "}
                            </span>{" "}
                            Tài khoản{" "}
                          </span>{" "}
                        </MenuItem>{" "}
                      </Link>{" "}
                      <Link href="/user/favorites">
                        {" "}
                        <MenuItem onClick={handleCloseUserMenu}>
                          {" "}
                          <span className="flex items-center gap-2 text-sm font-bold text-black">
                            {" "}
                            <span>
                              {" "}
                              <HeartIcon css={"size-5"} />{" "}
                            </span>{" "}
                            Yêu thích{" "}
                          </span>{" "}
                        </MenuItem>{" "}
                      </Link>{" "}
                      <Link href="/user/doc-tiep">
                        {" "}
                        <MenuItem onClick={handleCloseUserMenu}>
                          {" "}
                          <span className="flex items-center gap-2 text-sm font-bold text-black">
                            {" "}
                            <span>
                              {" "}
                              <PlayIcon css={"size-5"} />{" "}
                            </span>{" "}
                            Đọc tiếp{" "}
                          </span>{" "}
                        </MenuItem>{" "}
                      </Link>{" "}
                      <Link href="/user/lich-su-giao-dich">
                        {" "}
                        <MenuItem onClick={handleCloseUserMenu}>
                          {" "}
                          <span className="flex items-center gap-2 text-sm font-bold text-black">
                            {" "}
                            <span>
                              {" "}
                              <DocumentCurrencyIcon />{" "}
                            </span>{" "}
                            Lịch sử giao dịch{" "}
                          </span>{" "}
                        </MenuItem>{" "}
                      </Link>{" "}
                      <div className="border border-[#e0e0e0] border-b-0 my-2"></div>{" "}
                      <MenuItem
                        onClick={() => {
                          handleLogout();
                          handleCloseUserMenu(); // đóng menu
                        }}
                      >
                        <span className="flex items-center gap-2 text-sm font-bold text-black">
                          <span>
                            <LogoutIcon />
                          </span>{" "}
                          Đăng xuất
                        </span>
                      </MenuItem>
                    </Menu>
                  </div>
                </>
              ) : (
                <Button
                  variant="contained"
                  sx={{
                    borderRadius: "999px",
                    backgroundColor: "#1976d2",
                    color: "white",
                    fontWeight: "bold",
                    px: 3,
                    py: 1,
                    textTransform: "none",
                    "&:hover": { backgroundColor: "#1259b2" },
                  }}
                  onClick={() => setOpenLogin(true)}
                >
                  Đăng nhập
                </Button>
              )}
            </Box>

            {/* Trên mobile: Chỉ hiển thị icon */}
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                alignItems: "center",
                gap: 1,
              }}
            >
              {/* Icon Gói thành viên */}
              <Tooltip title="Gói thành viên">
                <IconButton
                  component={Link}
                  href="/goi-thanh-vien"
                  sx={{ color: "blue" }}
                >
                  <CardMembership />
                </IconButton>
              </Tooltip>

              {/* Icon Tìm kiếm - Hiển thị thanh tìm kiếm khi click */}
              <Tooltip title="Tìm kiếm">
                <IconButton
                  sx={{ color: "blue" }}
                  onClick={handleMobileSearchClick}
                >
                  <Search />
                </IconButton>
              </Tooltip>
              {showMobileSearch && (
                <SearchBoxMobile onClose={() => setShowMobileSearch(false)} />
              )}

              {/* Menu mobile */}
              <MobileNavbar
                user={user}
                onLogout={handleLogout}
                onLoginOpen={() => setOpenLogin(true)}
                onSupportOpen={() => setShowSupport(true)}
              />
            </Box>
          </Box>
        </Toolbar>
      </Container>

      {/* Modal đăng nhập */}
      <LoginModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </AppBar>
  );
}

export default ResponsiveAppBar;
