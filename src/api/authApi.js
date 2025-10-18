import axiosClient from "./axiosClient";

const authApi = {
  //  Đăng nhập
  login: async (data) => {
    const res = await axiosClient.post("/auth/login", data);
    const result = res?.data;

    if (result?.token) {
      localStorage.setItem("token", result.token);
      localStorage.setItem("userEmail", result.user.email);
      localStorage.setItem("userRole", result.user.role);
      localStorage.setItem("userName", result.user.fullName);
    }

    return result;
  },

  // Lấy thông tin user hiện tại
  getProfile: () => axiosClient.get("/user/profile"),

  // Cập nhật thông tin
  updateProfile: (data) => axiosClient.put("/user/profile", data),

  // Đăng xuất
  logout: () => {
    localStorage.clear();
  },
};

export default authApi;
