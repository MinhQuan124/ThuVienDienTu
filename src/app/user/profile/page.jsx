"use client";
import UserLayout from "@/app/user/layout";

export default function ProfilePage() {
  const hasPass = false;
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Tài khoản</h2>
      {/* avatar */}
      <div className="mb-5">
        <label className="block text-base mb-2">Thay ảnh đại diện</label>
        <div className="flex items-center gap-4">
          <img
            src="/default-avatar.png"
            alt="avatar"
            className="w-16 h-16 rounded-full border border-gray-300 object-cover"
          />
          <div>
            <input
              type="file"
              accept="image/*"
              className="block text-base text-gray-500 file:mr-4 file:py-2 file:px-4
          file:rounded-lg file:border-0
          file:text-base file:font-semibold
          file:bg-blue-50 file:text-blue-700
          hover:file:bg-blue-100"
            />
            <p className="text-xs text-gray-400 mt-1">
              Chọn ảnh JPG, PNG dưới 2MB
            </p>
          </div>
        </div>
      </div>

      <form className="space-y-6 max-w-lg">
        <div>
          <label className="block text-base mb-1">Email</label>
          <input
            type="email"
            value="quanuzi@gmail.com"
            disabled
            className="w-full px-4 py-2 rounded-lg bg-gray-100 text-gray-400 border border-gray-600"
          />
        </div>

        <div>
          <label className="block text-base mb-1">Mật khẩu</label>
          {hasPass === true ? (
            <div>
              <input
                type="password"
                defaultValue="Đinh Minh Quân"
                className="w-full px-4 py-2 rounded-lg bg-gray-100 text-black border border-gray-600"
              />
            </div>
          ) : (
            <div className="text-sm">
              Bạn chưa đặt mật khẩu. Vui lòng ấn vào đây{" "}
              <a className="underline text-blue-700 cursor-pointer">
                đặt mật khẩu.
              </a>
            </div>
          )}
        </div>

        <div>
          <label className="block text-base mb-1">Tên hiển thị</label>
          <input
            type="text"
            defaultValue="Đinh Minh Quân"
            className="w-full px-4 py-2 rounded-lg bg-gray-100 text-black border border-gray-600"
          />
        </div>

        <div>
          <label className="block text-base mb-2">Giới tính</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input type="radio" name="gender" /> Nam
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="gender" /> Nữ
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="gender" defaultChecked /> Không xác định
            </label>
          </div>
        </div>

        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 cursor-pointer">
          Cập nhật
        </button>
      </form>
    </div>
  );
}
