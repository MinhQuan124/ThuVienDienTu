"use client";

import * as React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { GoogleIcon } from "@/icons";
import authApi from "@/api/authApi";
import { useRouter } from "next/navigation";

export default function LoginModal({ open, onClose, onLoginSuccess }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  //  Xử lý đăng nhập dùng authApi
  const handleLogin = async () => {
    if (!email || !password) {
      setError("Vui lòng nhập email và mật khẩu!");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.login({ email, password });

      if (!data?.token) {
        throw new Error("Phản hồi từ máy chủ không hợp lệ!");
      }

      //  Lưu thông tin (đã làm trong authApi nhưng thêm để chắc)
      localStorage.setItem("token", data.token);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("userRole", data.user.role);
      localStorage.setItem("userName", data.user.fullName);

      setError("");

      // Gọi callback nếu có (báo cho AppBar biết user mới)
      if (onLoginSuccess) {
        onLoginSuccess(data.user);
      }

      onClose();
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      setError(
        err.response?.data?.message || err.message || "Đăng nhập thất bại!"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // window.location.href = "https://localhost:7095/api/auth/google-login";
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          backgroundColor: "#fff",
          color: "#000",
          boxShadow: "0px 6px 25px rgba(0,0,0,0.1)",
          p: 1,
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: "bold",
          fontSize: 22,
          textAlign: "center",
          pb: 0,
          color: "#1a1a1a",
        }}
      >
        Đăng nhập
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 12, top: 12, color: "#555" }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            mt: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1 }}>
            <MailOutlineIcon sx={{ color: "#1976d2" }} />
            <TextField
              label="Email"
              type="email"
              variant="standard"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1 }}>
            <LockOutlinedIcon sx={{ color: "#1976d2" }} />
            <TextField
              label="Mật khẩu"
              type="password"
              variant="standard"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
            />
          </Box>

          {error && (
            <Typography color="error" textAlign="center" fontSize={14}>
              {error}
            </Typography>
          )}

          <Button
            variant="contained"
            disabled={loading}
            onClick={handleLogin}
            fullWidth
            sx={{
              mt: 1,
              py: 1.2,
              fontWeight: "bold",
              borderRadius: "999px",
              textTransform: "none",
              background: "linear-gradient(90deg, #1976d2, #42a5f5)",
              "&:hover": {
                background: "linear-gradient(90deg, #1565c0, #2196f3)",
              },
            }}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>

          <Typography
            variant="body2"
            align="center"
            sx={{ mt: 1, color: "#666" }}
          >
            <a href="#" style={{ color: "#1976d2", textDecoration: "none" }}>
              Quên mật khẩu?
            </a>
          </Typography>

          <Divider sx={{ my: 1.5 }}>hoặc</Divider>

          {/* Nút Google login */}
          <Button
            onClick={handleGoogleLogin}
            variant="outlined"
            fullWidth
            sx={{
              borderRadius: "999px",
              backgroundColor: "#fff",
              color: "#000",
              textTransform: "none",
              fontWeight: 600,
              py: 1.2,
              borderColor: "#ccc",
              "&:hover": {
                backgroundColor: "#f9f9f9",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            <GoogleIcon />
            Đăng nhập bằng Google
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
