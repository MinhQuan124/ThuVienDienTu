import axiosClient from "./axiosClient";

const authApi = {
  login: async (data) => {
    const res = await axiosClient.post("/api/auth/login", data);
    return res?.data; // chỉ trả về data, không đụng đến localStorage
  },

  getProfile: () => axiosClient.get("/api/user/profile"),

  updateProfile: (data) => axiosClient.put("/api/user/profile", data),
};

export default authApi;
