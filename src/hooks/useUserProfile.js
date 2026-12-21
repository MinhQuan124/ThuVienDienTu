import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

export const useUserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // =============================
  // FETCH PROFILE
  // =============================
  const fetchProfile = async () => {
    try {
      const res = await axiosClient.get("/api/user/me");
      setProfile(res.data);
    } catch (err) {
      console.error("Lỗi profile:", err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  // =============================
  // UPDATE PROFILE
  // =============================
  const updateProfile = async (data) => {
    try {
      await axiosClient.put("/api/user/update", data);
      toast.success("Cập nhật thành công");
      await fetchProfile();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi cập nhật");
      return false;
    }
  };

  // =============================
  // UPLOAD AVATAR
  // =============================
  const uploadAvatar = async (file) => {
    if (!file) return false;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axiosClient.post("/api/user/avatar", formData);

      setProfile((prev) => ({
        ...prev,
        avatar: res.data.avatar,
      }));

      toast.success("Cập nhật avatar thành công");
      return true;
    } catch {
      toast.error("Upload avatar thất bại");
      return false;
    }
  };

  // =============================
  // CHANGE PASSWORD
  // =============================
  const changePassword = async (oldPassword, newPassword) => {
    try {
      await axiosClient.post("/api/user/change-password", {
        oldPassword,
        newPassword,
      });

      toast.success("Đổi mật khẩu thành công");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi đổi mật khẩu");
      return false;
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    loading,
    refresh: fetchProfile,
    updateProfile,
    uploadAvatar,
    changePassword,
  };
};
