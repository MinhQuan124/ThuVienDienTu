import axios from "axios";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase"; //Thêm dòng này

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ==========================
// 🟢 Request Interceptor
// ==========================
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================
// 🟢 Refresh Token Logic
// ==========================
let isRefreshing = false;
let refreshSubscribers = [];

function onRefreshed(newToken) {
  refreshSubscribers.forEach((callback) => callback(newToken));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

// ==========================
// 🟢 Response Interceptor
// ==========================
axiosClient.interceptors.response.use(
  (response) => {
    //Tự động convert toàn bộ dữ liệu từ PascalCase -> camelCase
    if (response?.data) {
      response.data = convertKeysToCamelCase(response.data);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Nếu bị 401 (token hết hạn)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Nếu đang refresh → đợi
      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(axiosClient(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("Không có refresh token");

        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/refresh`,
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = res.data;

        //Cập nhật token mới
        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", newRefreshToken);

        onRefreshed(accessToken);
        isRefreshing = false;

        //Gửi lại request cũ
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosClient(originalRequest);
      } catch (err) {
        console.error("Lỗi khi refresh token:", err);
        isRefreshing = false;

        // Nếu không có phản hồi thì không logout
        if (!err.response) return Promise.reject(err);

        // Nếu refresh token hết hạn
        if (err.response.status === 401 || err.response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          window.dispatchEvent(new Event("tokenExpired"));
        }

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
