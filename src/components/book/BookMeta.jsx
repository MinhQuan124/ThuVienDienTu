import React from "react";

const BookMeta = ({
  author,
  category,
  publisher,
  releaseDate,
  packageType,
  quantity,
  isRented,
  rentalEnd,
}) => {
  const display = (value) => (value ? value : "Đang cập nhật");
  const displayQuantity = (value) => (value ? value : "Đang hết sách");

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-base text-black my-6">
        <div>
          <p className="opacity-70">Tác giả</p>
          <p className="font-semibold">{display(author)}</p>
        </div>

        <div>
          <p className="opacity-70">Thể loại</p>
          <p className="font-semibold">{display(category)}</p>
        </div>

        <div>
          <p className="opacity-70">Nhà xuất bản</p>
          <p className="font-semibold">{display(publisher)}</p>
        </div>

        <div>
          <p className="opacity-70">Phát hành</p>
          <p className="font-semibold">
            {releaseDate
              ? new Date(releaseDate).toLocaleDateString("vi-VN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Đang cập nhật"}
          </p>
        </div>

        <div>
          <p className="opacity-70">Gói cước</p>
          <p className="font-semibold">{display(packageType)}</p>
        </div>

        <div>
          <p className="opacity-70">Số lượng</p>
          <p className="font-semibold">{displayQuantity(quantity)}</p>
        </div>
      </div>

      {isRented && (
        <div className="mt-2 inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
          Đang thuê
          {rentalEnd && (
            <span className="ml-2 text-gray-500">
              (Hết hạn: {new Date(rentalEnd).toLocaleDateString("vi-VN")})
            </span>
          )}
        </div>
      )}
    </>
  );
};

export default BookMeta;
