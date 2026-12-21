"use client";

import { useState, useEffect } from "react";
import SearchIcon from "@mui/icons-material/Search";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

import { useFriendContext } from "@/contexts/FriendContext";

export default function FriendSearchBox() {
  const {
    searchUsers,
    searchResult,
    loadingSearch,

    sendRequest,
    acceptRequest,
    cancelRequest,
  } = useFriendContext();

  const [keyword, setKeyword] = useState("");
  const [debounced, setDebounced] = useState("");

  // debounce search

  useEffect(() => {
    const t = setTimeout(() => setDebounced(keyword), 400);

    return () => clearTimeout(t);
  }, [keyword]);

  useEffect(() => {
    searchUsers(debounced);
  }, [debounced, searchUsers]);

  const clearSearch = () => {
    setKeyword("");
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h3 className="font-semibold mb-3">Tìm bạn</h3>

      {/* search input */}

      <div className="relative">
        <SearchIcon
          className="
            absolute
            left-3
            top-2.5
            text-gray-400
          "
        />

        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Nhập tên bạn bè..."
          className="
            w-full
            border
            rounded-full
            py-2
            pl-10
            pr-9
            outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        />

        {keyword && (
          <button
            onClick={clearSearch}
            className="
              absolute
              right-2
              top-2
              text-gray-400
              hover:text-gray-700
            "
          >
            <CloseIcon fontSize="small" />
          </button>
        )}
      </div>

      {/* result list */}

      <div className="mt-3 space-y-2">
        {loadingSearch && <p className="text-sm text-gray-400">đang tìm...</p>}

        {!loadingSearch && keyword.length >= 2 && searchResult.length === 0 && (
          <p className="text-sm text-gray-400">không tìm thấy</p>
        )}

        {searchResult.map((u) => (
          <div
            key={u.id}
            className="
              flex
              items-center
              justify-between
              gap-2
              p-2
              rounded-lg
              hover:bg-gray-50
            "
          >
            <div className="flex items-center gap-2">
              <img
                src={u.avatar || "/default-avatar.png"}
                className="
                  w-8
                  h-8
                  rounded-full
                  object-cover
                "
              />

              <span className="text-sm">{u.fullName}</span>
            </div>

            {/* action buttons */}

            <div className="flex gap-1">
              {/* chưa kết bạn */}

              {u.relationship === "none" && (
                <button
                  onClick={() => sendRequest(u.id)}
                  className="
                    text-xs
                    px-2
                    py-1
                    bg-blue-600
                    text-white
                    rounded
                    hover:bg-blue-700
                  "
                >
                  <PersonAddIcon fontSize="inherit" />
                  kết bạn
                </button>
              )}

              {/* đã gửi request */}

              {u.relationship === "requested" && (
                <>
                  <span
                    className="
                      text-xs
                      px-2
                      py-1
                      bg-yellow-100
                      text-yellow-700
                      rounded
                    "
                  >
                    đã gửi
                  </span>

                  <button
                    onClick={() => cancelRequest(u.id)}
                    className="
                      text-xs
                      px-2
                      py-1
                      bg-gray-200
                      rounded
                      hover:bg-gray-300
                    "
                  >
                    hủy
                  </button>
                </>
              )}

              {/* họ gửi lời mời */}

              {u.relationship === "pending" && (
                <button
                  onClick={() => acceptRequest(u.requestId, u.id)}
                  className="
                    text-xs
                    px-2
                    py-1
                    bg-blue-100
                    text-blue-700
                    rounded
                    hover:bg-blue-200
                  "
                >
                  <CheckIcon fontSize="inherit" />
                  chấp nhận
                </button>
              )}

              {/* đã là bạn */}

              {u.relationship === "friend" && (
                <span
                  className="
                    text-xs
                    px-2
                    py-1
                    bg-green-100
                    text-green-700
                    rounded
                  "
                >
                  bạn bè
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
