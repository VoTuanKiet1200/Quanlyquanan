const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");

export const layUrlAnh = (duongDanAnh) => {
    if (!duongDanAnh) return "";
    if (
        duongDanAnh.startsWith("http://") ||
        duongDanAnh.startsWith("https://") ||
        duongDanAnh.startsWith("blob:")
    ) {
        return duongDanAnh;
    }
    return `${BACKEND_ROOT}${duongDanAnh}`;
};

export const dinhDangTien = (value) =>
    Number(value || 0).toLocaleString("vi-VN") + "đ";

export const layGiaTri = (obj, camelKey, pascalKey) => {
    if (!obj) return undefined;
    if (obj[camelKey] !== undefined) return obj[camelKey];
    return obj[pascalKey];
};

export const dinhDangThoiGian = (value) => {
    if (!value) return "--";
    const date = new Date(value);
    return isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
};