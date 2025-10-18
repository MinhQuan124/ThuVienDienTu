import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

//  Thêm Authorization header cho mọi request
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ====== REFRESH TOKEN LOGIC ======
let isRefreshing = false;
let refreshSubscribers = [];

// Khi token mới được tạo, cho phép các request đang chờ tiếp tục
function onRefreshed(newToken) {
  refreshSubscribers.forEach((callback) => callback(newToken));
  refreshSubscribers = [];
}

// Gọi lại các request đang chờ khi token mới có sẵn
function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu bị 401 (token hết hạn)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Nếu đã có refresh đang chạy → chờ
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
          "https://localhost:7095/api/auth/refresh",
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = res.data;

        // Lưu token mới
        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", newRefreshToken);

        // Báo lại cho các request đang chờ
        onRefreshed(accessToken);
        isRefreshing = false;

        // Gắn token mới rồi gửi lại request ban đầu
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosClient(originalRequest);
      } catch (err) {
        console.error("Lỗi khi refresh token:", err);
        isRefreshing = false;

        // Nếu lỗi mạng tạm thời (không có phản hồi), đừng logout ngay
        if (!err.response) {
          return Promise.reject(err);
        }

        // Nếu server trả 401 hoặc 403 => refresh token hết hạn thật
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
