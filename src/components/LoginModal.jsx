 "use client";

import * as React from "react";
import NextLink from "next/link";

import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  Link as MuiLink,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { AuthContext } from "@/contexts/AuthContext";

// Điều chỉnh hai đường dẫn này nếu dự án đang dùng URL trang điều khoản khác.
const TERMS_URL = "/dieu-khoan-su-dung";
const PRIVACY_URL = "/chinh-sach-bao-mat";

export default function LoginModal({ open, onClose, onLoginSuccess }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [mode, setMode] = React.useState("login");
  const [registerStep, setRegisterStep] = React.useState(1);
  const [fullName, setFullName] = React.useState("");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [recoveryCode, setRecoveryCode] = React.useState("");
  const [confirmRecoveryCode, setConfirmRecoveryCode] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [agreedToTerms, setAgreedToTerms] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("error");
  const [loading, setLoading] = React.useState(false);

  const { loginByPhone, registerCitizen } = React.useContext(AuthContext);

  const getPasswordStrength = React.useCallback((value) => {
    let score = 0;
    if (value.length >= 6) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (score <= 2) {
      return { label: "Yếu", color: "#d32f2f", percent: 33 };
    }
    if (score <= 4) {
      return { label: "Trung bình", color: "#ed6c02", percent: 66 };
    }
    return { label: "Mạnh", color: "#2e7d32", percent: 100 };
  }, []);

  const passwordStrength = React.useMemo(
    () => getPasswordStrength(password),
    [getPasswordStrength, password]
  );

  const isValidLogin = phoneNumber.length >= 9 && password.length >= 6;
  // Chỉ yêu cầu mật khẩu tối thiểu 6 ký tự, đúng với Backend.
  // Độ mạnh mật khẩu là thông tin khuyến nghị, không chặn đăng ký.
  const isValidRegister =
    fullName.trim().length > 0 &&
    phoneNumber.length >= 9 &&
    password.length >= 6 &&
    agreedToTerms;

  const reset = () => {
    setFullName("");
    setPhoneNumber("");
    setPassword("");
    setRecoveryCode("");
    setConfirmRecoveryCode("");
    setConfirmPassword("");
    setAgreedToTerms(false);
    setMessage("");
    setMessageType("error");
    setShowPassword(false);
    setMode("login");
    setRegisterStep(1);
    setLoading(false);
  };

  const handleClose = () => {
    if (loading) return;
    reset();
    onClose?.();
  };

  const switchMode = (newMode) => {
    if (loading) return;
    setMode(newMode);
    setRegisterStep(1);
    setMessage("");
    setMessageType("error");
    setShowPassword(false);
    setAgreedToTerms(false);
  };

  const handleRegisterNext = () => {
    setMessage("");
    setMessageType("error");

    if (!fullName.trim()) {
      setMessage("Vui lòng nhập họ và tên.");
      return;
    }
    if (phoneNumber.length < 9) {
      setMessage("Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }
    if (password.length < 6) {
      setMessage("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setRegisterStep(2);
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    if (loading) return;

    setMessage("");
    setMessageType("error");

    if (mode === "login") {
      if (phoneNumber.length < 9 || password.length < 6) {
        setMessage("Vui lòng nhập đúng số điện thoại và mật khẩu.");
        return;
      }
    } else if (mode === "register") {
      if (!fullName.trim()) {
        setMessage("Vui lòng nhập họ và tên.");
        return;
      }
      if (phoneNumber.length < 9) {
        setMessage("Vui lòng nhập số điện thoại hợp lệ.");
        return;
      }
      if (password.length < 6) {
        setMessage("Mật khẩu phải có ít nhất 6 ký tự.");
        return;
      }

      // Mã khôi phục là tùy chọn khi đăng ký.
      // Nếu nhập mã thì phải xác nhận, đạt giới hạn BCrypt và khác mật khẩu đăng nhập.
      if (recoveryCode.trim()) {
        const recoveryCodeValue = recoveryCode.trim();
        const recoveryCodeBytes = new TextEncoder().encode(recoveryCodeValue).length;

        if (recoveryCodeBytes < 10 || recoveryCodeBytes > 72) {
          setMessage("Mã khôi phục cần có ít nhất 10 ký tự. Nếu mã quá dài, vui lòng rút ngắn rồi thử lại.");
          return;
        }
        if (recoveryCodeValue !== confirmRecoveryCode.trim()) {
          setMessage("Xác nhận mã khôi phục không khớp.");
          return;
        }
        if (recoveryCodeValue === password) {
          setMessage("Mã khôi phục phải khác mật khẩu đăng nhập.");
          return;
        }
      } else if (confirmRecoveryCode.trim()) {
        setMessage("Bạn đã nhập xác nhận mã nhưng chưa nhập mã khôi phục.");
        return;
      }

      if (!agreedToTerms) {
        setMessage("Bạn cần đồng ý với Điều khoản sử dụng và Chính sách bảo mật.");
        return;
      }
    } else if (mode === "forgot") {
      if (phoneNumber.length < 9) {
        setMessage("Vui lòng nhập số điện thoại đã đăng ký.");
        return;
      }
      if (recoveryCode.trim().length < 10 || new TextEncoder().encode(recoveryCode.trim()).length > 72) {
        setMessage("Mã khôi phục cần có ít nhất 10 ký tự. Nếu mã quá dài, vui lòng rút ngắn rồi thử lại.");
        return;
      }
      if (password.length < 6) {
        setMessage("Mật khẩu mới phải có ít nhất 6 ký tự.");
        return;
      }
      if (password !== confirmPassword) {
        setMessage("Mật khẩu xác nhận không khớp.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await loginByPhone({ phoneNumber, password });

        if (!res?.success) {
          setMessage(res?.message || "Đăng nhập thất bại.");
          return;
        }

        await onLoginSuccess?.(res.user);
        reset();
        onClose?.();
        return;
      }

      if (mode === "forgot") {
        const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/$/, "");
        if (!baseUrl) {
          setMessage("Thiếu cấu hình NEXT_PUBLIC_BASE_URL.");
          return;
        }

        const response = await fetch(`${baseUrl}/api/auth/recovery/reset`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phoneNumber: phoneNumber.trim(),
            recoveryCode: recoveryCode.trim(),
            newPassword: password,
            confirmPassword,
          }),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.success === false) {
          setMessage(result?.message || "Không thể khôi phục mật khẩu. Vui lòng kiểm tra lại thông tin.");
          return;
        }

        setMessageType("success");
        setMessage(result?.message || "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.");
        setMode("login");
        setPassword("");
        setRecoveryCode("");
        setConfirmRecoveryCode("");
        setConfirmPassword("");
        setShowPassword(false);
        return;
      }

      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("phoneNumber", phoneNumber);
      formData.append("password", password);

      // Tùy chọn: Backend RegisterRequest cần có RecoveryCode và lưu BCrypt hash.
      if (recoveryCode.trim()) {
        formData.append("recoveryCode", recoveryCode.trim());
      }

      // Backend RegisterRequest nhận bool AgreedToTerms.
      formData.append("agreedToTerms", "true");

      const res = await registerCitizen(formData);

      if (!res?.success) {
        setMessage(res?.message || "Đăng ký tài khoản thất bại.");
        return;
      }

      setMessageType("success");
      setMessage(
        res?.message ||
          "Đăng ký thành công! Bạn có thể đăng nhập và sử dụng tài khoản ngay."
      );
      setMode("login");
      setFullName("");
      setPhoneNumber("");
      setPassword("");
      setRecoveryCode("");
      setConfirmRecoveryCode("");
      setAgreedToTerms(false);
      setShowPassword(false);
    } catch (err) {
      console.error("Auth error:", err);
      setMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể kết nối đến máy chủ. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2.5,
      backgroundColor: "background.paper",
      transition: "box-shadow .2s, border-color .2s",
      "& fieldset": { borderColor: "divider" },
      "&:hover fieldset": { borderColor: "primary.light" },
      "&.Mui-focused": {
        boxShadow: "0 0 0 3px rgba(25,118,210,.09)",
      },
    },
    "& .MuiInputLabel-root": { fontSize: 13.5 },
    "& .MuiOutlinedInput-root": { minHeight: 50 },
    "& .MuiFormHelperText-root": { mt: 0.5, lineHeight: 1.35, fontSize: 11.5 },
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 4,
          overflow: "hidden",
          width: "100%",
          maxWidth: 480,
          maxHeight: isMobile ? "100dvh" : "calc(100dvh - 32px)",
          backgroundImage: "none",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          px: { xs: 2.5, sm: 4 },
          pt: { xs: 2, sm: 2.25 },
          pb: { xs: 1.5, sm: 1.75 },
          flexShrink: 0,
          textAlign: "center",
          background:
            "linear-gradient(145deg, rgba(25,118,210,.09), rgba(25,118,210,.015))",
        }}
      >
        <IconButton
          onClick={handleClose}
          disabled={loading}
          aria-label="Đóng"
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            color: "text.secondary",
            bgcolor: "background.paper",
            "&:hover": { bgcolor: "action.hover" },
          }}
        >
          <CloseIcon />
        </IconButton>

        <Box
          sx={{
            width: 46,
            height: 46,
            mx: "auto",
            mb: 1,
            display: "grid",
            placeItems: "center",
            borderRadius: 3,
            color: "primary.main",
            bgcolor: "rgba(25,118,210,.11)",
          }}
        >
          <MenuBookOutlinedIcon sx={{ fontSize: 26 }} />
        </Box>

        <Typography
          component="h2"
          sx={{ fontSize: { xs: 20, sm: 21 }, fontWeight: 800, letterSpacing: "-.3px" }}
        >
          {mode === "login"
            ? "Chào mừng bạn trở lại"
            : mode === "forgot"
              ? "Khôi phục mật khẩu"
              : "Tạo tài khoản bạn đọc"}
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ mt: 0.35, fontSize: 13, lineHeight: 1.45 }}
        >
          {mode === "login"
            ? "Đăng nhập để tiếp tục khám phá kho tài nguyên thư viện."
            : mode === "forgot"
              ? "Nhập số điện thoại và mã khôi phục đã thiết lập để tạo mật khẩu mới."
              : registerStep === 1
                ? "Bước 1/2 · Thông tin tài khoản"
                : "Bước 2/2 · Mã khôi phục và xác nhận đăng ký"}
        </Typography>
      </Box>

      <DialogContent
        sx={{
          px: { xs: 2.5, sm: 4 },
          pt: { xs: 1.5, sm: 1.75 },
          pb: { xs: 1.5, sm: 1.75 },
          overflowY: "auto",
          overflowX: "hidden",
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1.25, sm: 1.4 },
            minHeight: "min-content",
          }}
        >
          {mode === "register" && registerStep === 1 && (
            <TextField
              label="Họ và tên"
              placeholder="Nhập họ và tên đầy đủ"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={loading}
              fullWidth
              autoComplete="name"
              inputProps={{ maxLength: 100 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={fieldSx}
            />
          )}

          {(mode !== "register" || registerStep === 1) && <TextField
            label="Số điện thoại"
            placeholder="Nhập số điện thoại"
            value={phoneNumber}
            onChange={(e) =>
              setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 15))
            }
            disabled={loading}
            fullWidth
            autoComplete="tel"
            autoFocus={!isMobile && mode === "login"}
            inputProps={{ inputMode: "numeric", maxLength: 15 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneIphoneOutlinedIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: phoneNumber ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setPhoneNumber("")}
                    disabled={loading}
                    aria-label="Xóa số điện thoại"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
            sx={fieldSx}
          />}

          {(mode !== "register" || registerStep === 1) && <TextField
            label={mode === "forgot" ? "Mật khẩu mới" : "Mật khẩu"}
            placeholder={mode === "forgot" ? "Nhập mật khẩu mới" : "Nhập mật khẩu"}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            fullWidth
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlinedIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  {password && (
                    <IconButton
                      size="small"
                      onClick={() => setPassword("")}
                      disabled={loading}
                      aria-label="Xóa mật khẩu"
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  )}
                  <IconButton
                    size="small"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={fieldSx}
          />}

          {mode === "forgot" && (
            <>
              <TextField
                label="Mã khôi phục"
                placeholder="Nhập mã khôi phục đã thiết lập"
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
                disabled={loading}
                fullWidth
                autoComplete="off"
                inputProps={{ maxLength: 72 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><LockOutlinedIcon color="action" /></InputAdornment> }}
                sx={fieldSx}
              />
              <TextField
                label="Xác nhận mật khẩu mới"
                placeholder="Nhập lại mật khẩu mới"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                fullWidth
                autoComplete="new-password"
                sx={fieldSx}
              />
              <Alert severity="info" variant="outlined" sx={{ borderRadius: 2.5, fontSize: 12.5 }}>
                Chức năng này chỉ dành cho tài khoản bạn đọc đã thiết lập mã khôi phục. Mã khôi phục không phải mật khẩu đăng nhập.
              </Alert>
            </>
          )}

          {mode === "register" && registerStep === 2 && (
            <Box
              sx={{
                p: { xs: 1.5, sm: 1.75 },
                border: "1px solid",
                borderColor: "rgba(25,118,210,.18)",
                borderRadius: 3,
                bgcolor: "rgba(25,118,210,.035)",
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 750 }}>
                  Mã khôi phục tài khoản
                </Typography>
                <Typography sx={{ mt: 0.4, fontSize: 12.5, lineHeight: 1.6, color: "text.secondary" }}>
                  Tùy chọn. Dùng mã này để tự đặt lại mật khẩu nếu bạn quên mật khẩu đăng nhập.
                  Nếu bỏ qua, bạn có thể thiết lập sau trong mục Tài khoản → Bảo mật.
                </Typography>
              </Box>

              <TextField
                label="Mã khôi phục cá nhân (không bắt buộc)"
                placeholder="Tạo mã khôi phục riêng"
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
                disabled={loading}
                fullWidth
                autoComplete="off"
                inputProps={{ maxLength: 72 }}
                helperText="Nếu muốn dùng, hãy tạo mã riêng có ít nhất 10 ký tự. Không dùng lại mật khẩu đăng nhập và hãy ghi nhớ mã này."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={fieldSx}
              />

              {recoveryCode.length > 0 && (
                <TextField
                  label="Xác nhận mã khôi phục"
                  placeholder="Nhập lại mã khôi phục"
                  type="password"
                  value={confirmRecoveryCode}
                  onChange={(e) => setConfirmRecoveryCode(e.target.value)}
                  disabled={loading}
                  fullWidth
                  autoComplete="off"
                  inputProps={{ maxLength: 72 }}
                  sx={fieldSx}
                />
              )}
            </Box>
          )}

          {mode === "register" && registerStep === 1 && (
            <Box sx={{ mt: -0.8 }}>
              {password.length > 0 && (
                <>
                  <Box
                    sx={{
                      height: 5,
                      borderRadius: 99,
                      bgcolor: "action.hover",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        height: "100%",
                        width: `${passwordStrength.percent}%`,
                        bgcolor: passwordStrength.color,
                        borderRadius: 99,
                        transition: "width .2s ease",
                      }}
                    />
                  </Box>

                  <Typography
                    sx={{ mt: 0.6, fontSize: 12, color: "text.secondary" }}
                  >
                    Độ mạnh mật khẩu:{" "}
                    <Box
                      component="span"
                      sx={{
                        color: passwordStrength.color,
                        fontWeight: 700,
                      }}
                    >
                      {passwordStrength.label}
                    </Box>
                  </Typography>
                </>
              )}

              <Box
                sx={{
                  mt: password ? 0.8 : 0,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "rgba(25,118,210,.045)",
                  border: "1px solid",
                  borderColor: "rgba(25,118,210,.12)",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "text.primary",
                    mb: 0.5,
                  }}
                >
                  Yêu cầu mật khẩu
                </Typography>

                <Typography
                  sx={{
                    fontSize: 12,
                    lineHeight: 1.65,
                    color:
                      password.length >= 6 ? "success.main" : "text.secondary",
                    fontWeight: password.length >= 6 ? 600 : 400,
                  }}
                >
                  {password.length >= 6 ? "✓" : "•"} Tối thiểu 6 ký tự
                  {password.length > 0 && password.length < 6
                    ? ` (còn thiếu ${6 - password.length} ký tự)`
                    : ""}
                </Typography>

                <Typography
                  sx={{
                    mt: 0.35,
                    fontSize: 12,
                    lineHeight: 1.65,
                    color: "text.secondary",
                  }}
                >
                  Để bảo mật tốt hơn, bạn nên kết hợp chữ hoa (A–Z), chữ
                  thường (a–z), chữ số (0–9) và ký tự đặc biệt (!@#$...).
                  Đây là khuyến nghị, không phải điều kiện bắt buộc.
                </Typography>
              </Box>
            </Box>
          )}

          {mode === "register" && registerStep === 2 && (
            <Box
              sx={{
                mt: 0.3,
                p: { xs: 1.25, sm: 1.5 },
                border: "1px solid",
                borderColor: agreedToTerms ? "success.light" : "divider",
                borderRadius: 3,
                bgcolor: agreedToTerms
                  ? "rgba(46,125,50,.035)"
                  : "background.default",
                transition: "border-color .2s, background-color .2s",
              }}
            >
              <FormControlLabel
                sx={{
                  alignItems: "flex-start",
                  m: 0,
                  width: "100%",
                  "& .MuiCheckbox-root": {
                    p: 0.25,
                    mr: 1.1,
                    mt: -0.25,
                  },
                  "& .MuiFormControlLabel-label": { flex: 1 },
                }}
                control={
                  <Checkbox
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    disabled={loading}
                    color="primary"
                    inputProps={{
                      "aria-label": "Đồng ý Điều khoản sử dụng và Chính sách bảo mật",
                    }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.75 }}>
                    Tôi đã đọc và đồng ý với{" "}
                    <MuiLink
                      component={NextLink}
                      href={TERMS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                      fontWeight={700}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Điều khoản sử dụng
                    </MuiLink>
                    {" "}và{" "}
                    <MuiLink
                      component={NextLink}
                      href={PRIVACY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                      fontWeight={700}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Chính sách bảo mật
                    </MuiLink>
                    {" "}của Thư viện điện tử tỉnh Phú Thọ.
                  </Typography>
                }
              />

              <Divider sx={{ my: 0.75 }} />

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                {agreedToTerms ? (
                  <CheckCircleOutlineIcon
                    sx={{ fontSize: 17, color: "success.main" }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      bgcolor: "text.disabled",
                      ml: 0.6,
                      mr: 0.4,
                    }}
                  />
                )}
                <Typography
                  sx={{
                    fontSize: 12,
                    color: agreedToTerms ? "success.main" : "text.secondary",
                  }}
                >
                  {agreedToTerms
                    ? "Bạn đã xác nhận đồng ý."
                    : "Vui lòng tích chọn để tiếp tục đăng ký."}
                </Typography>
              </Box>
            </Box>
          )}

          {message && (
            <Alert
              severity={messageType}
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                alignItems: "center",
                fontSize: 13,
                "& .MuiAlert-message": { lineHeight: 1.55 },
              }}
            >
              {message}
            </Alert>
          )}

          {mode === "register" && registerStep === 2 && (
            <Button
              type="button"
              fullWidth
              variant="text"
              disabled={loading}
              onClick={() => {
                setMessage("");
                setRegisterStep(1);
              }}
              sx={{ minHeight: 32, py: 0.25, textTransform: "none", fontWeight: 700 }}
            >
              ← Quay lại bước 1
            </Button>
          )}

          <Button
            type={mode === "register" && registerStep === 1 ? "button" : "submit"}
            variant="contained"
            fullWidth
            disabled={
              loading ||
              (mode === "login"
                ? !(phoneNumber.length >= 9 && password.length >= 6)
                : mode === "register"
                  ? registerStep === 1
                    ? !(fullName.trim() && phoneNumber.length >= 9 && password.length >= 6)
                    : (!isValidRegister ||
                      (recoveryCode.trim().length > 0 &&
                        (confirmRecoveryCode.trim() !== recoveryCode.trim() ||
                          new TextEncoder().encode(recoveryCode.trim()).length < 10 ||
                          new TextEncoder().encode(recoveryCode.trim()).length > 72 ||
                          recoveryCode.trim() === password)))
                  : !(phoneNumber.length >= 9 && recoveryCode.trim().length >= 10 && password.length >= 6 && confirmPassword.length >= 6))
            }
            onClick={mode === "register" && registerStep === 1 ? handleRegisterNext : undefined}
            sx={{
              mt: 0.5,
              minHeight: 44,
              flexShrink: 0,
              borderRadius: 2.5,
              fontSize: 15,
              fontWeight: 750,
              textTransform: "none",
              boxShadow: "0 5px 14px rgba(25,118,210,.18)",
              "&:hover": {
                boxShadow: "0 7px 18px rgba(25,118,210,.25)",
              },
              "&.Mui-disabled": {
                bgcolor: "action.disabledBackground",
                color: "text.disabled",
              },
            }}
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : mode === "login" ? (
              "Đăng nhập"
            ) : mode === "forgot" ? (
              "Đặt lại mật khẩu"
            ) : registerStep === 1 ? (
              "Tiếp tục"
            ) : (
              "Tạo tài khoản"
            )}
          </Button>

          <Divider sx={{ my: 0.2 }} />

          <Box sx={{ textAlign: "center", pb: 0.5, flexShrink: 0 }}>
            {mode === "register" && registerStep === 2 ? null : mode === "login" ? (
              <>
                <Typography sx={{ fontSize: 13.5, color: "text.secondary" }}>
                  <MuiLink component="button" type="button" underline="hover" onClick={() => switchMode("forgot")} sx={{ fontWeight: 700, fontSize: "inherit" }}>
                    Quên mật khẩu?
                  </MuiLink>
                </Typography>
                <Typography sx={{ mt: 1.2, fontSize: 13.5, color: "text.secondary" }}>
                  Chưa có tài khoản?{" "}
                  <MuiLink component="button" type="button" underline="hover" onClick={() => switchMode("register")} sx={{ fontWeight: 750, fontSize: "inherit" }}>
                    Đăng ký bạn đọc
                  </MuiLink>
                </Typography>
              </>
            ) : (
              <MuiLink component="button" type="button" underline="hover" onClick={() => switchMode("login")} sx={{ fontWeight: 750, fontSize: 13.5 }}>
                ← Quay lại đăng nhập
              </MuiLink>
            )}
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
