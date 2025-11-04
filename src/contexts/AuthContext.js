"use client";
import { createContext, useState, useEffect } from "react";
import authApi from "@/api/authApi";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);

  // Load dữ liệu từ localStorage khi load trang
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRefreshToken = localStorage.getItem("refreshToken");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setRefreshToken(savedRefreshToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  //  Hàm login (gọi từ trang login)
  const login = async (data) => {
    try {
      const result = await authApi.login(data);
      if (result?.token && result?.user) {
        setToken(result.token);
        setUser(result.user);

        localStorage.setItem("token", result.token);
        localStorage.setItem("refreshToken", result.refreshToken || "");
        localStorage.setItem("user", JSON.stringify(result.user));

        return { success: true, user: result.user };
      } else {
        return { success: false, message: "Đăng nhập thất bại" };
      }
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Lỗi server",
      };
    }
  };

  // Hàm logout
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    setRefreshToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshToken,
        login,
        logout,
        setUser,
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
