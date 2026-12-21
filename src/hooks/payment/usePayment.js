"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/hooks/useAuth";

export function usePayment() {
  const { user, refreshProfile } = useAuth();

  /*
  =====================================
  STATE
  =====================================
  */

  const [packages, setPackages] = useState([]);

  const [settings, setSettings] = useState(null);

  const [currentOrder, setCurrentOrder] = useState(null);

  const [myOrders, setMyOrders] = useState([]);

  const [selectedPackage, setSelectedPackage] = useState(null);

  const [loadingPackages, setLoadingPackages] = useState(false);

  const [loadingSettings, setLoadingSettings] = useState(false);

  const [creatingOrder, setCreatingOrder] = useState(false);

  const [loadingOrders, setLoadingOrders] = useState(false);

  const [checkingPayment, setCheckingPayment] = useState(false);

  const [error, setError] = useState(null);

  const pollingRef = useRef(null);

  /*
  =====================================
  REQUIRE LOGIN
  =====================================
  */

  const requireLogin = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập");
      return false;
    }

    return true;
  };

  /*
  =====================================
  FETCH PACKAGES
  =====================================
  */

  const fetchPackages = async () => {
    try {
      setLoadingPackages(true);

      const res = await axiosClient.get("payment/packages");

      setPackages(res.data || []);
    } catch (err) {
      console.error(err);

      toast.error("Không tải được gói nạp xu");

      setError(err);
    } finally {
      setLoadingPackages(false);
    }
  };

  /*
  =====================================
  FETCH SETTINGS
  =====================================
  */

  const fetchSettings = async () => {
    try {
      setLoadingSettings(true);

      const res = await axiosClient.get("payment/settings");

      setSettings(res.data || null);
    } catch (err) {
      console.error(err);

      setError(err);
    } finally {
      setLoadingSettings(false);
    }
  };

  /*
=====================================
FETCH MY ORDERS
=====================================
*/

  const fetchMyOrders = async () => {
    if (!requireLogin()) return;

    try {
      setLoadingOrders(true);

      const res = await axiosClient.get("payment/my-orders");

      const orders = res.data || [];

      setMyOrders(orders);

      /*
    =====================================
    RESTORE ACTIVE ORDER
    =====================================
    */

      const activeOrder = orders
        .filter(
          (x) =>
            x.status === "Pending" &&
            x.expiredAt &&
            new Date(x.expiredAt).getTime() > Date.now(),
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )[0];

      if (activeOrder) {
        setCurrentOrder(activeOrder);

        startPolling(activeOrder.orderCode);
      } else {
        setCurrentOrder(null);

        stopPolling();
      }
    } catch (err) {
      console.error(err);

      if (err?.response?.status !== 401) {
        toast.error("Không tải được lịch sử nạp xu");
      }

      setError(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  /*
  =====================================
  CREATE ORDER
  =====================================
  */

  /*
=====================================
CREATE ORDER
=====================================
*/

  /*
=====================================
CREATE ORDER
=====================================
*/

  const createOrder = async (packageId) => {
    if (!requireLogin()) {
      return {
        success: false,
      };
    }

    if (creatingOrder) {
      return {
        success: false,
      };
    }

    setCreatingOrder(true);

    const loadingToast = toast.loading("Đang tạo giao dịch...");

    try {
      const res = await axiosClient.post("payment/create", {
        packageId,
      });

      const order = res.data;

      /*
    =====================================
    SET CURRENT ORDER
    =====================================
    */

      setCurrentOrder(order);

      /*
    =====================================
    START POLLING
    =====================================
    */

      if (order?.orderCode) {
        startPolling(order.orderCode);
      }

      toast.success("Đã tạo giao dịch nạp xu", {
        id: loadingToast,
      });

      return {
        success: true,
        data: order,
      };
    } catch (err) {
      console.error(err);

      toast.error(err?.response?.data?.message || "Không thể tạo giao dịch", {
        id: loadingToast,
      });

      return {
        success: false,
      };
    } finally {
      setCreatingOrder(false);
    }
  };

  /*
=====================================
CHECK PAYMENT
=====================================
*/

  const checkPayment = async (orderCode) => {
    if (!orderCode) {
      return null;
    }

    try {
      setCheckingPayment(true);

      const res = await axiosClient.get(`payment/check/${orderCode}`);

      const data = res.data;

      /*
    =====================================
    CREDITED
    =====================================
    */

      if (data?.credited) {
        stopPolling();

        setCurrentOrder(null);

        toast.success("Nạp xu thành công");

        await fetchMyOrders();

        await refreshProfile();

        window.dispatchEvent(
          new CustomEvent("wallet_updated", {
            detail: {
              updated: true,
            },
          }),
        );
      }
      /*
    =====================================
    EXPIRED
    =====================================
    */

      if (data?.expired) {
        stopPolling();

        setCurrentOrder(null);

        fetchMyOrders();

        toast.error("Giao dịch đã hết hạn");
      }

      /*
    =====================================
    CANCELLED
    =====================================
    */

      if (data?.cancelled) {
        stopPolling();

        setCurrentOrder(null);

        fetchMyOrders();

        toast("Giao dịch đã bị hủy");
      }

      return data;
    } catch (err) {
      console.error(err);

      return null;
    } finally {
      setCheckingPayment(false);
    }
  };

  /*
  =====================================
  START POLLING
  =====================================
  */

  const startPolling = (orderCode) => {
    if (!orderCode) return;

    stopPolling();

    pollingRef.current = setInterval(() => {
      checkPayment(orderCode);
    }, 5000);
  };

  /*
  =====================================
  STOP POLLING
  =====================================
  */

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);

      pollingRef.current = null;
    }
  };

  /*
  =====================================
  CANCEL ORDER
  =====================================
  */

  const cancelOrder = async (orderCode) => {
    if (!requireLogin()) {
      return {
        success: false,
      };
    }

    const loadingToast = toast.loading("Đang hủy giao dịch...");

    try {
      const res = await axiosClient.post(`payment/cancel/${orderCode}`);

      stopPolling();

      setCurrentOrder(null);

      fetchMyOrders();

      toast.success(res?.data?.message || "Đã hủy giao dịch", {
        id: loadingToast,
      });

      return {
        success: true,
      };
    } catch (err) {
      console.error(err);

      toast.error(err?.response?.data?.message || "Không thể hủy giao dịch", {
        id: loadingToast,
      });

      return {
        success: false,
      };
    }
  };

  /*
  =====================================
  REFRESH USER
  =====================================
  */

  /*
  =====================================
  INIT
  =====================================
  */

  useEffect(() => {
    fetchPackages();

    fetchSettings();
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyOrders();
    }
  }, [user]);

  /*
  =====================================
  CLEANUP
  =====================================
  */

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  /*
  =====================================
  HELPERS
  =====================================
  */

  const helpers = useMemo(() => {
    return {
      paymentEnabled: settings?.isEnabled === true,

      bankName: settings?.bankName,

      bankCode: settings?.bankCode,

      bankBin: settings?.bankBin,

      accountNumber: settings?.accountNumber,

      accountName: settings?.accountName,
    };
  }, [settings]);

  /*
  =====================================
  RETURN
  =====================================
  */

  return {
    packages,
    settings,

    currentOrder,
    myOrders,

    selectedPackage,

    loadingPackages,
    loadingSettings,
    creatingOrder,
    loadingOrders,
    checkingPayment,

    error,

    setSelectedPackage,
    setCurrentOrder,

    fetchPackages,
    fetchSettings,
    fetchMyOrders,

    createOrder,
    checkPayment,

    startPolling,
    stopPolling,

    cancelOrder,

    ...helpers,
  };
}
