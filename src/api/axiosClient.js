
import axios from "axios";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

/*
=================================
CONFIG
=================================
*/

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

/*
=================================
NORMALIZE URL
=================================
*/

function normalizeUrl(url) {
  if (!url || typeof url !== "string") return url;

  // Không thay đổi URL tuyệt đối.
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  // Chuẩn hóa dấu / đầu URL.
  const normalizedPath = url.replace(/^\/+/, "");

  // Giữ nguyên URL đã có tiền tố /api.
  if (/^api(?:\/|$)/i.test(normalizedPath)) {
    return `/${normalizedPath}`;
  }

  // Thêm /api đúng một lần.
  return `/api/${normalizedPath}`;
}

/*
=================================
AXIOS INSTANCES
=================================
*/

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const plainAxios = axios.create({
  baseURL: BASE_URL,
});

/*
=================================
HELPER
=================================
*/

// Xác định các API auth không cần access token.
function isPublicAuthRequest(url) {
  if (!url) return false;

  return /\/auth\/(login|register|refresh)(?:\?|$)/i.test(url);
}

// Thiết lập Authorization tương thích AxiosHeaders.
function setAuthorization(config, token) {
  config.headers = config.headers || {};

  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }
}

// Xóa Content-Type để Axios tự xử lý FormData.
function removeContentType(config) {
  if (!config.headers) return;

  if (typeof config.headers.delete === "function") {
    config.headers.delete("Content-Type");
    config.headers.delete("content-type");
  } else {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
  }
}

/*
=================================
REQUEST INTERCEPTOR
=================================
*/

axiosClient.interceptors.request.use(
  (config) => {
    config.url = normalizeUrl(config.url);

    /*
    FormData:
    Không tự đặt Content-Type.
    Axios sẽ tự thêm multipart/form-data
    kèm boundary phù hợp.
    */
    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      removeContentType(config);
    }

    /*
    Login / Register / Refresh:
    Không cần access token.
    */
    if (isPublicAuthRequest(config.url)) {
      return config;
    }

    /*
    Các API còn lại:
    Gửi Bearer Token nếu có.
    Bao gồm cả API Logout.
    */
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;

    if (token) {
      setAuthorization(config, token);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/*
=================================
REFRESH TOKEN QUEUE
=================================
*/

let isRefreshing = false;
let refreshSubscribers = [];

function addRefreshSubscriber(resolve, reject) {
  refreshSubscribers.push({
    resolve,
    reject,
  });
}

function flushRefreshSubscribers(error, newToken = null) {
  const subscribers = [...refreshSubscribers];

  refreshSubscribers = [];

  subscribers.forEach((subscriber) => {
    if (error) {
      subscriber.reject(error);
    } else {
      subscriber.resolve(newToken);
    }
  });
}

/*
=================================
RESPONSE INTERCEPTOR
=================================
*/

axiosClient.interceptors.response.use(
  (response) => {
    const contentType =
      response.headers?.["content-type"] || "";

    const responseType = response.config?.responseType;

    const isBinaryResponse =
      responseType === "arraybuffer" ||
      responseType === "blob" ||
      contentType.toLowerCase().includes("application/pdf") ||
      contentType.toLowerCase().includes(
        "application/octet-stream"
      );

    // Giữ nguyên chuyển JSON sang camelCase.
    if (response?.data && !isBinaryResponse) {
      response.data = convertKeysToCamelCase(response.data);
    }

    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    // Chỉ xử lý lỗi 401.
    if (status !== 401) {
      return Promise.reject(error);
    }

    // Không refresh các API login / register / refresh.
    if (isPublicAuthRequest(originalRequest.url)) {
      return Promise.reject(error);
    }

    // Không refresh request đã thử lại.
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Không thể refresh token ở phía server.
    if (typeof window === "undefined") {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    /*
    Nếu một request khác đang refresh token:
    Đưa request hiện tại vào hàng đợi.
    */
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        addRefreshSubscriber(
          (newToken) => {
            setAuthorization(originalRequest, newToken);

            resolve(axiosClient(originalRequest));
          },
          reject
        );
      });
    }

    isRefreshing = true;

    try {
      const currentRefreshToken =
        localStorage.getItem("refreshToken");

      if (!currentRefreshToken) {
        throw new Error("Không tìm thấy refresh token.");
      }

      /*
      Gọi API refresh bằng plainAxios
      để không bị lặp interceptor.
      */
      const res = await plainAxios.post(
        "/api/auth/refresh",
        {
          RefreshToken: currentRefreshToken,
        }
      );

      const {
        accessToken,
        refreshToken: newRefreshToken,
      } = res.data || {};

      if (!accessToken || !newRefreshToken) {
        throw new Error(
          "Dữ liệu trả về từ API refresh không hợp lệ."
        );
      }

      // Lưu token mới.
      localStorage.setItem("token", accessToken);

      localStorage.setItem(
        "refreshToken",
        newRefreshToken
      );

      // Cập nhật token cho các request đang chờ.
      flushRefreshSubscribers(null, accessToken);

      isRefreshing = false;

      // Gửi lại request ban đầu.
      setAuthorization(originalRequest, accessToken);

      return axiosClient(originalRequest);
    } catch (refreshError) {
      console.error(
        "Refresh token failed:",
        refreshError
      );

      isRefreshing = false;

      // Thông báo cho tất cả request đang chờ.
      flushRefreshSubscribers(refreshError);

      // Xóa thông tin xác thực.
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      // Thông báo cho AuthContext xử lý đăng xuất.
      window.dispatchEvent(
        new Event("tokenExpired")
      );

      return Promise.reject(refreshError);
    }
  }
);

export default axiosClient;
