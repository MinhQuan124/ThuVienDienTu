export function slugify(str) {
  return str
    .normalize("NFD") // tách dấu tiếng Việt
    .replace(/[\u0300-\u036f]/g, "") // xóa dấu
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-") // thay ký tự đặc biệt bằng "-"
    .replace(/(^-|-$)+/g, ""); // xóa "-" ở đầu/cuối
}
