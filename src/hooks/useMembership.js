"use client";

import { useEffect, useState, useMemo } from "react";
import axiosClient from "@/api/axiosClient";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";

export function useMembership() {
  const { user, setUser } = useAuth();

  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);

  const [loadingPlans, setLoadingPlans] = useState(false);
  const [loadingCurrent, setLoadingCurrent] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const [error, setError] = useState(null);

  const requireLogin = () => {
    if (!user) return false;
    return true;
  };

  /*
  =====================
  FETCH PLANS
  =====================
  */
  const fetchPlans = async () => {
    try {
      setLoadingPlans(true);
      const res = await axiosClient.get("membership/plans");
      setPlans(res.data || []);
    } catch (err) {
      console.error(err);
      if (err?.response?.status !== 401) {
        toast.error("Không tải được gói thành viên");
      }
      setError(err);
    } finally {
      setLoadingPlans(false);
    }
  };

  /*
  =====================
  FETCH MY PLAN
  =====================
  */
  const fetchMyPlan = async () => {
    if (!requireLogin()) return null;

    try {
      setLoadingCurrent(true);
      const res = await axiosClient.get("membership/me");
      setCurrentPlan(res.data || null);
      return res.data;
    } catch (err) {
      console.error(err);
      if (err?.response?.status !== 401) {
        toast.error("Không tải được gói hiện tại");
      }
      setError(err);
      return null;
    } finally {
      setLoadingCurrent(false);
    }
  };

  /*
  =====================
  REFRESH USER (NEW)
  =====================
  */
  const refreshUser = async () => {
    try {
      const res = await axiosClient.get("auth/me");
      if (res?.data) {
        setUser(res.data);
        return res.data;
      }
    } catch (err) {
      console.error("refresh user failed", err);
    }
    return null;
  };

  /*
  =====================
  INIT LOAD
  =====================
  */
  useEffect(() => {
    fetchPlans();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyPlan();
    }
  }, [user]);

  /*
  =====================
  GLOBAL LISTENER (FIX UI)
  =====================
  */
  useEffect(() => {
    const handler = () => {
      fetchMyPlan();
      refreshUser();
    };

    window.addEventListener("wallet_updated", handler);
    return () => window.removeEventListener("wallet_updated", handler);
  }, [user]);

  /*
  =====================
  SUBSCRIBE (FIX FULL)
  =====================
  */
  const subscribe = async (planId) => {
    if (!requireLogin()) {
      toast.error("Vui lòng đăng nhập");
      return { success: false };
    }

    if (subscribing) return { success: false };

    setSubscribing(true);
    const loadingToast = toast.loading("Đang xử lý...");

    try {
      const res = await axiosClient.post("membership/subscribe", {
        planId,
        autoRenew: true,
      });

      const { expireDate, startDate, message } = res.data || {};

      /*
      =====================
      🔥 FORCE UPDATE STATE NGAY
      =====================
      */

      // clear old plan để tránh cache UI
      setCurrentPlan(null);

      // chạy song song để nhanh hơn
      await Promise.all([fetchMyPlan(), refreshUser()]);

      /*
      =====================
      🔥 TRIGGER GLOBAL UI
      =====================
      */
      window.dispatchEvent(
        new CustomEvent("wallet_updated", {
          detail: { updated: true },
        }),
      );

      /*
      =====================
      MESSAGE UX
      =====================
      */
      let msg = message || "Thành công";

      if (startDate) {
        msg = `Đã lên lịch chuyển gói\nÁp dụng từ: ${new Date(startDate).toLocaleDateString()}`;
      } else if (expireDate) {
        msg += `\nHết hạn: ${new Date(expireDate).toLocaleDateString()}`;
      }

      toast.success(msg, { id: loadingToast });

      return { success: true };
    } catch (err) {
      toast.error(err?.response?.data?.message || "Không đủ xu", {
        id: loadingToast,
      });
      return { success: false };
    } finally {
      setSubscribing(false);
    }
  };

  /*
  =====================
  CANCEL AUTO RENEW
  =====================
  */
  const cancelMembership = async () => {
    if (!requireLogin()) return { success: false };

    const loadingToast = toast.loading("Đang cập nhật...");

    try {
      const res = await axiosClient.post("membership/cancel");

      await fetchMyPlan();

      toast.success(res?.data?.message || "Đã tắt gia hạn", {
        id: loadingToast,
      });

      return { success: true };
    } catch {
      toast.error("Không thể cập nhật", {
        id: loadingToast,
      });
      return { success: false };
    }
  };

  /*
  =====================
  CANCEL SCHEDULED
  =====================
  */
  const cancelScheduled = async () => {
    if (!requireLogin()) return { success: false };

    const loadingToast = toast.loading("Đang hủy thay đổi...");

    try {
      const res = await axiosClient.post("membership/cancel-scheduled");

      await fetchMyPlan();

      toast.success(res?.data?.message || "Đã hủy thay đổi gói", {
        id: loadingToast,
      });

      return { success: true };
    } catch {
      toast.error("Không thể hủy thay đổi", {
        id: loadingToast,
      });
      return { success: false };
    }
  };

  /*
  =====================
  STATE
  =====================
  */
  const planCode = currentPlan?.planCode || "free";
  const nextPlanCode = currentPlan?.nextPlanCode;
  const nextPlanStart = currentPlan?.nextPlanStart;
  const expireDate = currentPlan?.expireDate;
  const autoRenew = currentPlan?.autoRenew;

  /*
  =====================
  HELPERS
  =====================
  */
  const helpers = useMemo(() => {
    return {
      planName: currentPlan?.planName || "Miễn phí",
      planCode,
      badgeType: planCode,
      badgeColor: currentPlan?.badgeColor || "#9ca3af",
      isVip: currentPlan?.allowVipBooks === true,

      nextPlanCode,
      nextPlanStart,
      expireDate,
      autoRenew,

      hasScheduledChange: !!nextPlanCode,
      willExpire: autoRenew === false,
    };
  }, [currentPlan]);

  return {
    plans,
    currentPlan,

    coins: currentPlan?.coins ?? user?.coins ?? 0, // 🔥 FIX

    loadingPlans,
    loadingCurrent,

    error,

    fetchPlans,
    fetchMyPlan,

    subscribe,
    cancelMembership,
    cancelScheduled,

    ...helpers,
  };
}
