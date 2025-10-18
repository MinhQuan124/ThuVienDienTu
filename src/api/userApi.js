import axiosClient from "./axiosClient";

const userApi = {
  //  Lấy thông tin user hiện tại
  getProfile: () => axiosClient.get("/user/profile"),

  //  Cập nhật thông tin user hiện tại
  updateProfile: (data) => axiosClient.put("/user/profile", data),
};

export default userApi;
