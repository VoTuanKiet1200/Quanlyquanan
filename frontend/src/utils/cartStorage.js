const GUEST_CART_KEY = "gioHang_guest";

const getCurrentUser = () => {
    try {
        return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
        return null;
    }
};

const getCurrentUserId = () => {
    const user = getCurrentUser();
    return user?.MaNguoiDung ?? user?.maNguoiDung ?? null;
};

const getCartKey = () => {
    const userId = getCurrentUserId();
    return userId ? `gioHang_user_${userId}` : GUEST_CART_KEY;
};

export const getCart = () => {
    try {
        const data = JSON.parse(localStorage.getItem(getCartKey()) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
};

export const saveCart = (cart) => {
    localStorage.setItem(getCartKey(), JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
};

export const getCartCount = () => {
    return getCart().reduce((sum, item) => sum + (item.soLuong || 0), 0);
};

export const getCartTotal = () => {
    return getCart().reduce(
        (sum, item) => sum + Number(item.donGia || 0) * Number(item.soLuong || 0),
        0
    );
};

export const addToCart = (monAn) => {
    const cart = getCart();
    const existing = cart.find((x) => String(x.maMon) === String(monAn.maMon));

    if (existing) {
        existing.soLuong += 1;
    } else {
        cart.push({
            maMon: monAn.maMon,
            tenMon: monAn.tenMon,
            donGia: Number(monAn.donGia || 0),
            hinhAnh: monAn.hinhAnh || "",
            soLuong: 1,
        });
    }

    saveCart(cart);
};

export const updateCartQuantity = (maMon, soLuongMoi) => {
    let cart = getCart();

    cart = cart
        .map((item) =>
            String(item.maMon) === String(maMon)
                ? { ...item, soLuong: soLuongMoi }
                : item
        )
        .filter((item) => item.soLuong > 0);

    saveCart(cart);
};

export const removeFromCart = (maMon) => {
    const cart = getCart().filter((item) => String(item.maMon) !== String(maMon));
    saveCart(cart);
};

export const clearCart = () => {
    localStorage.removeItem(getCartKey());
    window.dispatchEvent(new Event("cartUpdated"));
};

export const mergeGuestCartToUserCart = () => {
    const userId = getCurrentUserId();
    if (!userId) return;

    const guestCart = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || "[]");
    if (!Array.isArray(guestCart) || guestCart.length === 0) return;

    const userKey = `gioHang_user_${userId}`;
    const userCart = JSON.parse(localStorage.getItem(userKey) || "[]");

    const merged = [...userCart];

    guestCart.forEach((guestItem) => {
        const existing = merged.find(
            (item) => String(item.maMon) === String(guestItem.maMon)
        );

        if (existing) {
            existing.soLuong += guestItem.soLuong || 0;
        } else {
            merged.push(guestItem);
        }
    });

    localStorage.setItem(userKey, JSON.stringify(merged));
    localStorage.removeItem(GUEST_CART_KEY);
    window.dispatchEvent(new Event("cartUpdated"));
};