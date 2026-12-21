
"use client";

import {
  createContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import authApi from "@/api/authApi";
import userApi from "@/api/userApi";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  /*
  =========================================
  CLEAR AUTH
  =========================================
  */
  const clearAuth = useCallback(async (callApi = true) => {
    if (callApi) {
      try {
        await authApi.logout();
      } catch (err) {
        console.error("Logout API error:", err);
      }
    }

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    setUser(null);
    setToken(null);
    setRefreshToken(null);
    setIsLoading(false);
  }, []);

  /*
  =========================================
  INIT AUTH
  Verify token and restore user profile
  =========================================
  */
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const savedToken = localStorage.getItem("token");
      const savedRefreshToken = localStorage.getItem("refreshToken");

      if (!savedToken || !savedRefreshToken) {
        await clearAuth(false);

        if (isMounted) {
          setIsLoading(false);
        }

        return;
      }

      try {
        if (isMounted) {
          setToken(savedToken);
          setRefreshToken(savedRefreshToken);
        }

        // Kiểm tra access token hiện tại
        let profile;

        try {
          profile = await userApi.getProfile();
        } catch {
          // Access token hết hạn, thử refresh
          const res = await authApi.refreshToken(savedRefreshToken);

          if (!res?.accessToken || !res?.refreshToken) {
            throw new Error("Refresh token không hợp lệ.");
          }

          localStorage.setItem("token", res.accessToken);
          localStorage.setItem("refreshToken", res.refreshToken);

          if (isMounted) {
            setToken(res.accessToken);
            setRefreshToken(res.refreshToken);
          }

          profile = await userApi.getProfile();
        }

        if (isMounted) {
          setUser(profile);
          localStorage.setItem("user", JSON.stringify(profile));
        }
      } catch (err) {
        console.error("Init auth error:", err);

        if (isMounted) {
          await clearAuth(false);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [clearAuth]);

  /*
  =========================================
  TOKEN EXPIRED
  =========================================
  */
  useEffect(() => {
    const handleTokenExpired = () => {
      clearAuth(false);
    };

    window.addEventListener("tokenExpired", handleTokenExpired);

    return () => {
      window.removeEventListener(
        "tokenExpired",
        handleTokenExpired
      );
    };
  }, [clearAuth]);

  /*
  =========================================
  SYNC LOGOUT BETWEEN TABS
  =========================================
  */
  useEffect(() => {
    const syncLogout = (e) => {
      if (e.key === "token" && !e.newValue) {
        clearAuth(false);
      }
    };

    window.addEventListener("storage", syncLogout);

    return () => {
      window.removeEventListener("storage", syncLogout);
    };
  }, [clearAuth]);

  /*
  =========================================
  LOGIN
  =========================================
  */
  const loginByPhone = async ({ phoneNumber, password }) => {
    try {
      const res = await authApi.loginByPhone({
        phoneNumber,
        password,
      });

      if (!res?.success) {
        return {
          success: false,
          message: res?.message || "Đăng nhập thất bại.",
        };
      }

      if (!res?.accessToken || !res?.refreshToken) {
        return {
          success: false,
          message: "Máy chủ không trả về thông tin xác thực hợp lệ.",
        };
      }

      // Lưu token
      localStorage.setItem("token", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);

      setToken(res.accessToken);
      setRefreshToken(res.refreshToken);

      // Lấy thông tin tài khoản
      const profile = await userApi.getProfile();

      if (!profile) {
        throw new Error("Không thể lấy thông tin tài khoản.");
      }

      setUser(profile);
      localStorage.setItem("user", JSON.stringify(profile));

      return {
        success: true,
        user: profile,
      };
    } catch (err) {
      console.error("Login error:", err);

      await clearAuth(false);

      return {
        success: false,
        message:
          err?.response?.data?.message ||
          err?.message ||
          "Không thể kết nối server.",
      };
    }
  };

  /*
  =========================================
  REGISTER
  No CCCD required
  =========================================
  */
  const registerCitizen = async (formData) => {
    try {
      if (!(formData instanceof FormData)) {
        return {
          success: false,
          message: "Dữ liệu đăng ký không hợp lệ.",
        };
      }

      // FormData chỉ chứa:
      // fullName
      // phoneNumber
      // password
      return await authApi.registerCitizen(formData);
    } catch (err) {
      console.error("Register error:", err);

      return {
        success: false,
        message:
          err?.response?.data?.message ||
          "Không thể đăng ký tài khoản.",
      };
    }
  };

  /*
  =========================================
  LOGOUT
  =========================================
  */
  const logout = async () => {
    await clearAuth(true);
  };

  /*
  =========================================
  REFRESH PROFILE
  =========================================
  */
  const refreshProfile = async () => {
    try {
      const profile = await userApi.getProfile();

      if (!profile) {
        return null;
      }

      setUser(profile);
      localStorage.setItem("user", JSON.stringify(profile));

      return profile;
    } catch (err) {
      console.error("Refresh profile error:", err);
      return null;
    }
  };

  /*
  =========================================
  UPDATE COINS
  =========================================
  */
  const updateCoins = (newCoins) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            coins: newCoins,
          }
        : prev
    );
  };

  /*
  =========================================
  CONTEXT
  =========================================
  */
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        refreshToken,
        isLoading,
        isAuthenticated,

        loginByPhone,
        registerCitizen,
        logout,
        refreshProfile,
        updateCoins,
      }}
    >
      {!isLoading && children}
    </AuthContext.Provider>
  );
};
