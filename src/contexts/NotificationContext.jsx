"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import axiosClient from "@/api/axiosClient";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);

  const [loadingMore, setLoadingMore] = useState(false);

  const [page, setPage] = useState(1);

  const [hasMore, setHasMore] = useState(true);

  const pageSize = 20;

  const isFetchingRef = useRef(false);

  /*
================================
FETCH COUNT
================================
*/

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await axiosClient.get("/api/notifications/unread-count");

      setUnreadCount(res.data?.count ?? 0);
    } catch (err) {
      console.error("notification count error", err);
    }
  }, []);

  /*
================================
FETCH FIRST PAGE
================================
*/

  const fetchNotifications = useCallback(async (silent = false) => {
    if (isFetchingRef.current) return;

    try {
      isFetchingRef.current = true;

      if (!silent) setLoading(true);

      const res = await axiosClient.get(
        `/api/notifications?page=1&pageSize=${pageSize}`,
      );

      const list = res.data?.data || [];

      setNotifications(list);

      setPage(1);

      setHasMore(list.length === pageSize);
    } catch (err) {
      console.error("notification fetch error", err);
    } finally {
      isFetchingRef.current = false;

      setLoading(false);
    }
  }, []);

  /*
================================
LOAD MORE
================================
*/

  const loadMoreNotifications = useCallback(async () => {
    if (isFetchingRef.current || !hasMore) return;

    try {
      isFetchingRef.current = true;

      setLoadingMore(true);

      const nextPage = page + 1;

      const res = await axiosClient.get(
        `/api/notifications?page=${nextPage}&pageSize=${pageSize}`,
      );

      const list = res.data?.data || [];

      if (list.length === 0) {
        setHasMore(false);

        return;
      }

      setNotifications((prev) => [...prev, ...list]);

      setPage(nextPage);

      setHasMore(list.length === pageSize);
    } catch (err) {
      console.error(err);
    } finally {
      isFetchingRef.current = false;

      setLoadingMore(false);
    }
  }, [page, hasMore]);

  /*
================================
MARK ONE
================================
*/

  const markRead = useCallback(async (id) => {
    try {
      await axiosClient.post(`/api/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((x) =>
          x.id === id
            ? {
                ...x,
                isRead: true,
              }
            : x,
        ),
      );

      setUnreadCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error(err);
    }
  }, []);

  /*
================================
MARK ALL
================================
*/

  const markAllRead = useCallback(async () => {
    try {
      await axiosClient.post("/api/notifications/read-all");

      setNotifications((prev) =>
        prev.map((x) => ({
          ...x,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  }, []);

  /*
================================
INSTANT ADD (không cần reload)
================================
*/

  const pushNotification = useCallback((notification) => {
    setNotifications((prev) => [notification, ...prev]);

    if (!notification.isRead) {
      setUnreadCount((prev) => prev + 1);
    }
  }, []);

  /*
================================
REFRESH NOW
================================
*/

  const refreshNow = useCallback(async () => {
    await Promise.all([fetchUnreadCount(), fetchNotifications(true)]);
  }, [fetchUnreadCount, fetchNotifications]);

  /*
================================
AUTO REFRESH
================================
*/

  useEffect(() => {
    fetchNotifications();

    fetchUnreadCount();

    /*
polling fallback
*/

    const interval = setInterval(
      () => {
        fetchUnreadCount();

        fetchNotifications(true);
      },

      30000,
    );

    /*
refresh khi user quay lại tab
*/

    const handleFocus = () => {
      fetchUnreadCount();

      fetchNotifications(true);
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);

      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchNotifications, fetchUnreadCount]);

  /*
================================
PUBLIC API
================================
*/

  const value = {
    notifications,

    unreadCount,

    loading,

    loadingMore,

    hasMore,

    fetchNotifications,

    loadMoreNotifications,

    markRead,

    markAllRead,

    pushNotification,

    refreshNow,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
