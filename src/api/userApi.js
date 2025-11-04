import axiosClient from "./axiosClient";

const userApi = {
  //  Lấy thông tin user hiện tại
  getProfile: () => axiosClient.get("/api/user/profile"),

  //  Cập nhật thông tin user hiện tại
  updateProfile: (data) => axiosClient.put("/api/user/profile", data),
};

export default userApi;
