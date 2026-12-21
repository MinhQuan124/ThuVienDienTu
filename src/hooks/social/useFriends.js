"use client";

import { useEffect, useState, useCallback } from "react";
import axiosClient from "@/api/axiosClient";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth"; // chỉnh lại path nếu khác

export function useFriends() {
  const { user } = useAuth();

  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loadingFriends, setLoadingFriends] = useState(false);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const [searchResult, setSearchResult] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // ================= LOAD =================

  const fetchFriends = useCallback(async () => {
    if (!user) return;

    setLoadingFriends(true);

    try {
      const res = await axiosClient.get("/api/friends");

      const raw = Array.isArray(res.data) ? res.data : res.data?.$values || [];

      setFriends(raw);
    } catch (err) {
      if (err?.response?.status !== 401) {
        console.error("load friends error", err);
        toast.error("Không tải được danh sách bạn bè");
      }
    } finally {
      setLoadingFriends(false);
    }
  }, [user]);

  const fetchRequests = useCallback(async () => {
    if (!user) return;

    setLoadingRequests(true);

    try {
      const res = await axiosClient.get("/api/friends/requests");

      const raw = Array.isArray(res.data) ? res.data : res.data?.$values || [];

      const mapped = raw.map((r) => ({
        requestId: r.requestId,
        userId: r.userId,
        fullName: r.fullName,
        avatar: r.avatar,
        type: r.type,
      }));

      setRequests(mapped);
    } catch (err) {
      if (err?.response?.status !== 401) {
        console.error("load requests error", err);
      }
    } finally {
      setLoadingRequests(false);
    }
  }, [user]);

  // ================= ACTION =================

  const sendRequest = async (userId) => {
    if (!userId) return;

    if (!user) {
      toast("Bạn cần đăng nhập");

      return;
    }

    if (isFriend(userId)) {
      toast("Đã là bạn bè");

      return;
    }

    if (hasOutgoingRequest(userId)) {
      toast("Bạn đã gửi trước đó");

      return;
    }

    // update UI ngay
    setSearchResult((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,

              relationship: "requested",
            }
          : u,
      ),
    );

    const tempRequest = {
      requestId: "temp_" + userId,

      userId,

      type: "outgoing",
    };

    setRequests((prev) => [...prev, tempRequest]);

    try {
      const res = await axiosClient.post(`/api/friends/request/${userId}`);

      setRequests((prev) =>
        prev.map((r) =>
          r.requestId === tempRequest.requestId
            ? {
                ...r,

                requestId: res.data,
              }
            : r,
        ),
      );

      toast.success("Đã gửi lời mời");
    } catch {
      // rollback UI

      setSearchResult((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,

                relationship: "none",
              }
            : u,
        ),
      );

      setRequests((prev) =>
        prev.filter((r) => r.requestId !== tempRequest.requestId),
      );

      toast.error("Không thể gửi");
    }
  };

  const acceptRequest = async (requestId, userId) => {
    try {
      await axiosClient.post(`/api/friends/accept/${requestId}`);

      setRequests((prev) => prev.filter((r) => r.requestId !== requestId));

      setSearchResult((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,

                relationship: "friend",
              }
            : u,
        ),
      );

      await fetchFriends();

      toast.success("Đã trở thành bạn bè");
    } catch {
      toast.error("Không thể chấp nhận");
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      await axiosClient.post(`/api/friends/reject/${requestId}`);

      setRequests((prev) => prev.filter((x) => x.requestId !== requestId));

      toast("Đã từ chối lời mời");
    } catch (err) {
      console.error("reject error", err?.response?.data || err);
      toast.error("Không thể từ chối lời mời");
    }
  };

  const removeFriend = async (userId) => {
    const oldFriends = friends;

    setFriends((prev) => prev.filter((f) => f.id !== userId));

    // update search UI
    setSearchResult((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,

              relationship: "none",
            }
          : u,
      ),
    );

    try {
      await axiosClient.delete(`/api/friends/${userId}`);

      toast("Đã hủy kết bạn");
    } catch {
      setFriends(oldFriends);

      toast.error("Không thể hủy kết bạn");
    }
  };

  // ================= CANCEL REQUEST =================

  const cancelRequest = async (userId) => {
    const oldRequests = requests;

    setSearchResult((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,

              relationship: "none",
            }
          : u,
      ),
    );

    setRequests((prev) => prev.filter((r) => r.userId !== userId));

    try {
      await axiosClient.delete(`/api/friends/request/${userId}`);

      toast("Đã hủy lời mời");
    } catch {
      // rollback

      setSearchResult((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,

                relationship: "requested",
              }
            : u,
        ),
      );

      setRequests(oldRequests);

      toast.error("Không thể hủy");
    }
  };

  // ================= HELPERS =================

  const isFriend = (userId) =>
    Array.isArray(friends) && friends.some((f) => f.id === userId);

  const hasIncomingRequest = (userId) =>
    Array.isArray(requests) &&
    requests.some((r) => r.userId === userId && r.type === "incoming");

  const hasOutgoingRequest = (userId) =>
    Array.isArray(requests) &&
    requests.some((r) => r.userId === userId && r.type === "outgoing");

  const hasRequest = (userId) =>
    hasIncomingRequest(userId) || hasOutgoingRequest(userId);

  // ================= INIT =================

  useEffect(() => {
    if (!user) return;

    fetchFriends();
    fetchRequests();
  }, [user, fetchFriends, fetchRequests]);

  const reload = async () => {
    await Promise.all([fetchFriends(), fetchRequests()]);
  };

  // ================= SEARCH =================

  const searchUsers = useCallback(async (keyword) => {
    if (!keyword?.trim()) {
      setSearchResult([]);
      return;
    }

    setLoadingSearch(true);

    try {
      const res = await axiosClient.get("/api/friends/search", {
        params: {
          q: keyword,
          page: 1,
          pageSize: 10,
        },
      });

      const raw = Array.isArray(res.data) ? res.data : res.data?.$values || [];

      setSearchResult(raw);
    } catch (err) {
      console.error("search error", err?.response?.data || err);
    } finally {
      setLoadingSearch(false);
    }
  }, []);

  return {
    friends,
    requests,

    loadingFriends,
    loadingRequests,
    loading: loadingFriends || loadingRequests,

    sendRequest,
    acceptRequest,
    rejectRequest,
    removeFriend,
    cancelRequest,

    isFriend,
    hasRequest,
    hasIncomingRequest,
    hasOutgoingRequest,

    searchUsers,
    searchResult,
    loadingSearch,

    reload,
  };
}
