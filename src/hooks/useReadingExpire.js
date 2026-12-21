
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

export const useReadingExpire = (item, onExpire) => {
  const [timeLeft, setTimeLeft] = useState("");

  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);

  // Cập nhật callback mới nhất
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setTimeLeft("");
    expiredRef.current = false;

    if (!item) return;

    const isBorrowed =
      item.isBorrowed === true ||
      item.isBorrowed === 1 ||
      item.isBorrowed === "true";

    const isRented =
      item.isRented === true ||
      item.isRented === 1 ||
      item.isRented === "true";

    const isOnlineReading = !isBorrowed && !isRented;

    const isConcurrentReadLimitEnabled =
      item.isConcurrentReadLimitEnabled === true ||
      item.isConcurrentReadLimitEnabled === 1 ||
      item.isConcurrentReadLimitEnabled === "true" ||
      item.isConcurrentReadLimitEnabled === "1";

    // Sách đọc không bật giới hạn: không có thời hạn
    if (
      isOnlineReading &&
      !isConcurrentReadLimitEnabled
    ) {
      return;
    }

    // Chỉ sử dụng thời hạn backend trả về
    if (!item.expireDate) return;

    const expireTime = dayjs.utc(item.expireDate).local();

    if (!expireTime.isValid()) return;

    const updateCountdown = () => {
      const diff = expireTime.diff(dayjs());

      if (diff <= 0) {
        setTimeLeft("Đã hết hạn");

        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpireRef.current?.(item.bookId);
        }

        return false;
      }

      const totalSeconds = Math.floor(diff / 1000);

      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setTimeLeft(
        `${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây`
      );

      return true;
    };

    // Chạy ngay khi khởi tạo
    if (!updateCountdown()) return;

    const intervalId = setInterval(() => {
      if (!updateCountdown()) {
        clearInterval(intervalId);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [
    item?.bookId,
    item?.isBorrowed,
    item?.isRented,
    item?.isConcurrentReadLimitEnabled,
    item?.expireDate,
  ]);

  return timeLeft;
};
