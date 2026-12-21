"use client";

export default function ChatHeader({
  user,

  onClose,
}) {
  /*
  avatar full url
  */

  const avatar = user?.avatar
    ? user.avatar.startsWith("http")
      ? user.avatar
      : process.env.NEXT_PUBLIC_BASE_URL + user.avatar
    : "/default-avatar.png";

  return (
    <div
      className="

      flex

      items-center

      justify-between

      px-3

      py-2

      bg-blue-600

      text-white

      rounded-t-xl

      shrink-0

      select-none

      "
    >
      {/* LEFT */}

      <div
        className="

        flex

        items-center

        gap-2

        min-w-0

        "
      >
        {/* avatar */}

        <div className="relative">
          <img
            src={avatar}
            alt="avatar"
            className="

            w-8

            h-8

            rounded-full

            object-cover

            border

            border-white/40

            "
          />

          {/* future online dot */}

          {/* <span
            className="

            absolute

            bottom-0

            right-0

            w-2.5

            h-2.5

            bg-green-400

            border

            border-blue-600

            rounded-full

            "
          /> */}
        </div>

        {/* name */}

        <span
          className="

          text-sm

          font-semibold

          truncate

          max-w-[150px]

          "
        >
          {user?.name || "User"}
        </span>
      </div>

      {/* RIGHT */}

      <button
        onClick={onClose}
        className="

        w-7

        h-7

        flex

        items-center

        justify-center

        rounded-full

        hover:bg-white/20

        transition

        text-lg

        leading-none

        "
      >
        ×
      </button>
    </div>
  );
}
