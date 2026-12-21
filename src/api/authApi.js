
import axiosClient from "./axiosClient";

const authApi = {
  // =====================================================
  // LOGIN (PHONE + PASSWORD)
  // Backend: POST /api/auth/login
  // =====================================================
  loginByPhone: async ({ phoneNumber, password }) => {
    const res = await axiosClient.post("/api/auth/login", {
      phoneNumber,
      password,
    });

    return res?.data;
  },

  // =====================================================
  // REGISTER (NO CCCD REQUIRED)
  // Backend: POST /api/auth/register
  // Data: FormData
  // - fullName
  // - phoneNumber
  // - password
  // =====================================================
  registerCitizen: async (formData) => {
    if (!(formData instanceof FormData)) {
      throw new Error("Dữ liệu đăng ký không hợp lệ.");
    }

    const res = await axiosClient.post(
      "/api/auth/register",
      formData
    );

    return res?.data;
  },

  // =====================================================
  // PROFILE
  // =====================================================
  getProfile: async () => {
    const res = await axiosClient.get("/api/user/me");
    return res?.data;
  },

  updateProfile: async (data) => {
    const res = await axiosClient.put(
      "/api/user/profile",
      data
    );

    return res?.data;
  },

  // =====================================================
  // LOGOUT
  // =====================================================
  logout: async () => {
    try {
      await axiosClient.post("/api/auth/logout");
    } catch {
      // Không chặn quá trình đăng xuất nếu API lỗi
    }
  },
};

export default authApi;
