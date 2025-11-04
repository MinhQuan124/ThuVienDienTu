// Hàm đệ quy chuyển tất cả key PascalCase -> camelCase
export function convertKeysToCamelCase(obj) {
  if (Array.isArray(obj)) {
    return obj.map(convertKeysToCamelCase);
  } else if (obj !== null && typeof obj === "object") {
    return Object.entries(obj).reduce((acc, [key, value]) => {
      const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
      acc[camelKey] = convertKeysToCamelCase(value);
      return acc;
    }, {});
  }
  return obj;
}
