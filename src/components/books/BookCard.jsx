import Image from "next/image";

function BookCard({ book, index }) {
  return (
    <div>
      <div className="relative w-full rounded-lg overflow-hidden shadow-lg group">
        <img
          src={book.imageUrl || "/default-book.jpg"}
          alt={book.title || "Ảnh sách"}
          className="w-full h-full object-contain rounded-lg"
        />

        {/* Số thứ hạng */}
        {typeof index === "number" && (
          <div className="absolute bottom-2 left-2 text-3xl font-extrabold text-white opacity-80 drop-shadow-lg">
            {index + 1}
          </div>
        )}
        {book.vip === true ? (
          <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-md">
            THÀNH VIÊN
          </div>
        ) : (
          <div className="absolute top-2 right-2 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-md">
            MIỄN PHÍ
          </div>
        )}
      </div>
      {/* Thông tin */}
      <p className="mt-2 text-xl text-center font-medium truncate">
        {book.title}
      </p>
      <div className="text-sm text-gray-500 text-center">
        👁 {book.views} | 📚 {book.quantity}
      </div>
    </div>
  );
}

export default BookCard;
