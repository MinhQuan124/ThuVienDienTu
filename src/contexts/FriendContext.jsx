"use client";

import { createContext, useContext } from "react";
import { useFriends } from "@/hooks/social/useFriends";

const FriendContext = createContext(null);

export function FriendProvider({ children }) {
  const friend = useFriends();

  return (
    <FriendContext.Provider value={friend}>{children}</FriendContext.Provider>
  );
}

export function useFriendContext() {
  return useContext(FriendContext);
}
