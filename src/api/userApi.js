import axiosClient from "./axiosClient";

const userApi = {
  // PROFILE ĐẦY ĐỦ
  getProfile: async () => {
    const res = await axiosClient.get("/api/user/me");
    return res?.data;
  },

  // UPDATE PROFILE
  updateProfile: async (data) => {
    const res = await axiosClient.put("/api/user/update", data);
    return res?.data;
  },

  // UPLOAD AVATAR
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axiosClient.post("/api/user/avatar", formData);
    return res?.data;
  },

  // CHANGE PASSWORD
  changePassword: async (data) => {
    const res = await axiosClient.post("/api/user/change-password", data);
    return res?.data;
  },
};

export default userApi;
