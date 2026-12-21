"use client";

import { createContext, useContext, useState, useEffect, useRef } from "react";

import * as signalR from "@microsoft/signalr";

const ChatContext = createContext(null);

const HUB_URL = process.env.NEXT_PUBLIC_BASE_URL + "/hubs/chat";

export function ChatProvider({ children }) {
  /*
  =====================
  state
  =====================
  */

  const [openChats, setOpenChats] = useState([]);

  const [unreadMap, setUnreadMap] = useState({});

  const unreadTotal = Object.values(unreadMap).reduce((a, b) => a + b, 0);

  const connectionRef = useRef(null);

  /*
  🔥 giữ openChats mới nhất
  */

  const openChatsRef = useRef(openChats);

  useEffect(() => {
    openChatsRef.current = openChats;
  }, [openChats]);

  /*
  =====================
  connect signalR global
  =====================
  */

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()

      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem("token") || "",
      })

      .withAutomaticReconnect()

      .build();

    connectionRef.current = connection;

    /*
    🔔 nhận message toàn cục
    */

    connection.on(
      "ReceiveMessage",

      (msg) => {
        const currentUserId = JSON.parse(
          localStorage.getItem("user") || "{}",
        )?.id;

        const chatIsOpen = openChatsRef.current.some(
          (c) => c.id === msg.senderId && !c.minimized,
        );

        /*
        tăng badge nếu:

        - người khác gửi
        - chưa mở chat
        */

        if (msg.senderId !== currentUserId && !chatIsOpen) {
          setUnreadMap((prev) => ({
            ...prev,

            [msg.senderId]: (prev[msg.senderId] || 0) + 1,
          }));
        }
      },
    );

    connection
      .start()

      .then(async () => {
        await connection.invoke("JoinMyself");
      });

    return () => {
      connection.stop();
    };
  }, []);

  /*
  =====================
  helper
  =====================
  */

  const increaseUnread = (userId) => {
    setUnreadMap((prev) => ({
      ...prev,

      [userId]: (prev[userId] || 0) + 1,
    }));
  };

  const clearUnread = (userId) => {
    setUnreadMap((prev) => {
      const copy = {
        ...prev,
      };

      delete copy[userId];

      return copy;
    });
  };

  /*
  =====================
  open chat
  =====================
  */

  const openChat = (user) => {
    setOpenChats((prev) => {
      const exists = prev.find((x) => x.id === user.id);

      if (exists) return prev;

      return [
        ...prev,

        {
          id: user.id,

          name: user.name,

          avatar: user.avatar,

          minimized: false,
        },
      ];
    });

    clearUnread(user.id);

    connectionRef.current?.invoke(
      "MarkAsRead",

      user.id,
    );
  };

  /*
  =====================
  close chat
  =====================
  */

  const closeChat = (userId) => {
    setOpenChats((prev) => prev.filter((x) => x.id !== userId));
  };

  /*
  =====================
  minimize chat
  =====================
  */

  const toggleMinimize = (userId) => {
    setOpenChats((prev) =>
      prev.map((chat) =>
        chat.id === userId
          ? {
              ...chat,

              minimized: !chat.minimized,
            }
          : chat,
      ),
    );
  };

  return (
    <ChatContext.Provider
      value={{
        openChats,

        unreadMap,

        unreadTotal,

        openChat,

        closeChat,

        toggleMinimize,

        increaseUnread,

        clearUnread,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);

  if (!context)
    throw new Error("useChatContext must be used inside ChatProvider");

  return context;
}
