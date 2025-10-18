"use client";

import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import Image from "next/image";
import Link from "next/link";
import {
  CardMembership,
  Close,
  Notifications,
  Search,
} from "@mui/icons-material";
import { Button, InputBase } from "@mui/material";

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

function ResponsiveAppBar() {
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [searchText, setSearchText] = React.useState("");
  const [showSupport, setShowSupport] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [openLogin, setOpenLogin] = React.useState(false); // ✅ state modal login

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
            justifyContent: "space-around",
            alignItems: "center",
          }}
        >
          {/* Logo */}
          <Link href="/">
            <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
              <Image
                src="/logo-tv-vp.webp"
                alt="Logo"
                width={100}
                height={100}
                className="h-20 w-auto py-1"
              />
              <span className="text-black leading-tight font-bold pl-1">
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
            }}
          >
            <Link href={routes.ebook} className="nav-link-text">
              Sách Điện Tử
            </Link>
            <Link href={routes.sachNoi} className="nav-link-text">
              Sách Nói
            </Link>
            <Link href={routes.theLoai} className="nav-link-text">
              Thể Loại
            </Link>
            <Link href={routes.tacGia} className="nav-link-text">
              Tác Giả
            </Link>
            <Link href={routes.dienDan} className="nav-link-text">
              Diễn Đàn
            </Link>
            <span
              className="nav-link-text cursor-pointer"
              onClick={() => setShowSupport(true)}
            >
              Hỗ Trợ
            </span>

            <SupportTab
              open={showSupport}
              onClose={() => setShowSupport(false)}
            />
          </Box>

          {/* Menu mobile */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="menu"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="black"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
              sx={{ display: { xs: "block", md: "none" } }}
            >
              <MenuItem onClick={handleCloseNavMenu}>
                <Link href={routes.ebook}>Ebook</Link>
              </MenuItem>
            </Menu>
          </Box>

          {/* Phần bên phải */}
          <Box
            sx={{ flexGrow: 0, display: "flex", alignItems: "center", gap: 1 }}
          >
            {/* Ô tìm kiếm */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #c3b0b0",
                borderRadius: "999px",
                px: 1,
                py: 0.1,
                bgcolor: "white",
                transition: "all 0.2s ease-in out",
                "&:focus-within": {
                  border: "1px solid #1976d2",
                  boxShadow: "0 0 0 2px rgba(25, 118, 210, 0.2)",
                },
              }}
            >
              <InputBase
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Nhập tên sách, tác giả..."
                sx={{ ml: 1, flex: 1 }}
                inputProps={{ "aria-label": "search books" }}
              />
              {searchText && (
                <IconButton
                  size="small"
                  onClick={() => setSearchText("")}
                  sx={{ color: "gray" }}
                >
                  <Close fontSize="small" />
                </IconButton>
              )}
              <IconButton type="submit" sx={{ p: "7px", color: "#1976d2" }}>
                <Search />
              </IconButton>
            </Box>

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
                            Đinh Minh Quân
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
        </Toolbar>
      </Container>

      {/*  Modal đăng nhập */}
      <LoginModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </AppBar>
  );
}

export default ResponsiveAppBar;
