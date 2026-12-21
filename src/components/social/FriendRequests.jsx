"use client";

import { useFriendContext } from "@/contexts/FriendContext";

export default function FriendRequests() {
  const { requests, acceptRequest, rejectRequest } = useFriendContext();

  /*
  chỉ hiển thị lời mời người khác gửi cho mình
  */

  const incomingRequests = requests.filter((r) => r.type === "incoming");

  if (!incomingRequests.length) return null;

  /*
  accept + reload chat sidebar realtime
  */

  const handleAccept = async (requestId) => {
    await acceptRequest(requestId);

    /*
    báo cho ChatSidebar reload friend list
    */

    window.dispatchEvent(new Event("chat:reloadFriends"));
  };

  const handleReject = async (requestId) => {
    await rejectRequest(requestId);
  };

  return (
    <div
      className="

      bg-white

      rounded-xl

      shadow

      p-4

      "
    >
      <h3
        className="

        font-bold

        mb-3

        "
      >
        Lời mời kết bạn
      </h3>

      <div className="space-y-3">
        {incomingRequests.map((r) => (
          <div
            key={r.requestId}
            className="

            flex

            items-center

            gap-2

            "
          >
            <img
              src={r.avatar || "/default-avatar.png"}
              className="

              w-8

              h-8

              rounded-full

              object-cover

              "
              alt={r.fullName}
            />

            <div className="flex-1">
              <p
                className="

                text-sm

                font-medium

                "
              >
                {r.fullName}
              </p>

              <div
                className="

                flex

                gap-1

                mt-1

                "
              >
                <button
                  onClick={() => handleAccept(r.requestId)}
                  className="

                  text-sm

                  px-2

                  py-1

                  bg-green-500

                  text-white

                  rounded

                  hover:bg-green-600

                  transition

                  "
                >
                  Chấp nhận
                </button>

                <button
                  onClick={() => handleReject(r.requestId)}
                  className="

                  text-sm

                  px-2

                  py-1

                  bg-gray-200

                  rounded

                  hover:bg-gray-300

                  transition

                  "
                >
                  Từ chối
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
