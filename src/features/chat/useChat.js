"use client";

import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { getMessages } from "./chatApi";
import { useChatContext } from "./ChatContext";

const HUB_URL = process.env.NEXT_PUBLIC_BASE_URL + "/hubs/chat";

export const useChat = (friendId) => {
  const connectionRef = useRef(null);
  const scrollRef = useRef(null);

  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const loadingMoreRef = useRef(false);

  const openChatsRef = useRef([]);

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);

  const { increaseUnread, clearUnread, openChats } = useChatContext();

  useEffect(() => {
    openChatsRef.current = openChats;
  }, [openChats]);

  const currentUserId =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "{}")?.id
      : null;

  /*
  merge tránh duplicate
  */

  const mergeMessages = (oldList, newList) => {
    const map = new Map();

    [...oldList, ...newList].forEach((m) => map.set(m.id, m));

    return Array.from(map.values()).sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    );
  };

  /*
  load page
  */

  const loadPage = async (page) => {
    if (!hasMoreRef.current) return;
    if (loadingMoreRef.current) return;

    loadingMoreRef.current = true;

    try {
      const res = await getMessages(friendId, page);

      /*
      hỗ trợ cả 2 dạng API
      */

      const newMessages = Array.isArray(res) ? res : (res?.data ?? []);

      hasMoreRef.current = res?.hasMore ?? false;

      setMessages((prev) => mergeMessages(prev, newMessages));

      pageRef.current = page;
    } finally {
      loadingMoreRef.current = false;
    }
  };

  /*
  scroll load thêm tin cũ
  */

  const handleScroll = () => {
    const el = scrollRef.current;

    if (!el) return;

    if (el.scrollTop < 40 && hasMoreRef.current) {
      const oldHeight = el.scrollHeight;

      loadPage(pageRef.current + 1).then(() => {
        setTimeout(() => {
          const newHeight = el.scrollHeight;

          el.scrollTop += newHeight - oldHeight;
        }, 50);
      });
    }
  };

  /*
  connect realtime
  */

  useEffect(() => {
    if (!friendId) return;

    let cancelled = false;

    setMessages([]);
    setLoading(true);

    pageRef.current = 1;
    hasMoreRef.current = true;

    const connection = new signalR.HubConnectionBuilder()

      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem("token") || "",
      })

      .withAutomaticReconnect()

      .build();

    connectionRef.current = connection;

    /*
    nhận tin realtime
    */

    connection.on(
      "ReceiveMessage",

      (msg) => {
        if (cancelled) return;

        setMessages((prev) => mergeMessages(prev, [msg]));

        const isFromFriend = String(msg.senderId) !== String(currentUserId);

        const chatIsOpenNow = openChatsRef.current.some(
          (c) => c.id === msg.senderId && !c.minimized,
        );

        if (isFromFriend && !chatIsOpenNow) {
          increaseUnread(msg.senderId);
        }
      },
    );

    connection
      .start()

      .then(async () => {
        await connection.invoke(
          "JoinChat",

          friendId,
        );

        /*
        load history
        */

        await loadPage(1);

        clearUnread(friendId);

        connection.invoke(
          "MarkAsRead",

          friendId,
        );
      })

      .finally(() => setLoading(false));

    return () => {
      cancelled = true;

      connection.stop();
    };
  }, [friendId]);

  /*
  gửi tin
  */

  const sendMessage = async (content) => {
    if (!content?.trim()) return;

    await connectionRef.current.invoke(
      "SendMessage",

      friendId,

      content,
    );
  };

  return {
    messages,

    sendMessage,

    loading,

    scrollRef,

    handleScroll,
  };
};
