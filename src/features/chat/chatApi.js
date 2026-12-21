import axiosClient from "@/api/axiosClient";

/*
=====================
GET CHAT HISTORY
=====================
*/
export const getMessages = async (userId, page = 1) => {
  if (!userId) throw new Error("Missing userId");

  try {
    const res = await axiosClient.get(`/api/chat/${userId}?page=${page}`);

    /*
    API trả dạng:

    {
      data: [],
      page: 1,
      hasMore: true,
      total: 31
    }
    */

    return res.data;
  } catch (err) {
    console.error("getMessages error", err);

    return {
      data: [],
      page: 1,
      hasMore: false,
      total: 0,
    };
  }
};

/*
=====================
GET FRIENDS FOR CHAT
=====================
*/
export const getFriends = async () => {
  try {
    const res = await axiosClient.get("/api/chat/friends");

    const data = res.data;

    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.data)) return data.data;

    return [];
  } catch (err) {
    console.error("getFriends error", err);

    return [];
  }
};
