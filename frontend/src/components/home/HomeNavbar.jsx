import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import {
    getCartCount,
    getCart,
    getCartTotal,
    updateCartQuantity,
    removeFromCart,
} from "../../utils/cartStorage";
import "../../styles/home/HomeNavbar.css";

function HomeNavbar() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [currentUser, setCurrentUser] = useState(null);

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
    const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");
    const location = useLocation();
    useEffect(() => {
        const loadCategories = async () => {
            try {
                const res = await axiosClient.get("/DanhMucMon");
                setCategories(res.data || []);
            } catch (error) {
                console.error("Lỗi tải danh mục:", error);
                setCategories([]);
            }
        };

        loadCategories();
    }, []);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);

    const formatPrice = (value) => `${Number(value || 0).toLocaleString("vi-VN")}đ`;

    const syncCart = () => {
        setCartCount(getCartCount());
        setCartItems(getCart());
        setCartTotal(getCartTotal());
    };

    const tangSoLuongDrawer = (maMon, soLuongHienTai) => {
        updateCartQuantity(maMon, soLuongHienTai + 1);
        syncCart();
    };

    const giamSoLuongDrawer = (maMon, soLuongHienTai) => {
        if (soLuongHienTai <= 1) {
            removeFromCart(maMon);
        } else {
            updateCartQuantity(maMon, soLuongHienTai - 1);
        }
        syncCart();
    };

    const xoaMonDrawer = (maMon) => {
        removeFromCart(maMon);
        syncCart();
    };

    const moGioHang = () => {
        syncCart();
        setIsCartOpen(true);
    };

    const dongGioHang = () => {
        setIsCartOpen(false);
    };
    useEffect(() => {
        syncCart();

        window.addEventListener("cartUpdated", syncCart);
        window.addEventListener("storage", syncCart);
        window.addEventListener("authChanged", syncCart);

        return () => {
            window.removeEventListener("cartUpdated", syncCart);
            window.removeEventListener("storage", syncCart);
            window.removeEventListener("authChanged", syncCart);
        };
    }, []);
    useEffect(() => {
        document.body.style.overflow = isCartOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isCartOpen]);
    useEffect(() => {
        const syncUser = () => {
            try {
                const user = JSON.parse(localStorage.getItem("currentUser") || "null");
                setCurrentUser(user);
            } catch {
                setCurrentUser(null);
            }
        };

        syncUser();

        window.addEventListener("storage", syncUser);
        window.addEventListener("authChanged", syncUser);

        return () => {
            window.removeEventListener("storage", syncUser);
            window.removeEventListener("authChanged", syncUser);
        };
    }, []);
    useEffect(() => {
        syncCart();
    }, [currentUser]);
    const handleAuthClick = () => {
        if (currentUser) {
            localStorage.removeItem("token");
            localStorage.removeItem("currentUser");
            setIsCartOpen(false);
            window.dispatchEvent(new Event("authChanged"));
            navigate("/login");
            return;
        }

        navigate("/login");
    };

    const layUrlAnh = (duongDanAnh) => {
        if (!duongDanAnh) return "/images/default.png";

        if (
            duongDanAnh.startsWith("http://") ||
            duongDanAnh.startsWith("https://") ||
            duongDanAnh.startsWith("blob:")
        ) {
            return duongDanAnh;
        }

        return `${BACKEND_ROOT}${duongDanAnh}`;
    };

    const quickCategories = (categories || []).map((item) => ({
        image: item.hinhAnh || item.HinhAnh || "",
        label: item.tenDanhMuc || item.TenDanhMuc || "",
    }));

    return (
        <header className="home-header">
            <div className="top-navbar">
                <div className="home-container top-navbar-inner">

                    <Link to="/" className="brand-link">
                        <span className="brand-logo">
                            <img src="/images/logo.png" alt="Logo quán ăn" />
                        </span>
                        <span className="brand-name">Quán ăn</span>
                    </Link>

                    <button className="category-btn" type="button">
                        <i className="bi bi-grid"></i>
                        <span>
                            {currentUser?.hoTen ||
                                currentUser?.HoTen ||
                                currentUser?.tenNguoiDung ||
                                currentUser?.TenNguoiDung ||
                                "Khách"}
                        </span>

                    </button>
                    <div className="navbar-search"></div>



                    <div className="nav-icons">
                        <div className="nav-icons-btn">
                            <Link to="/don-hang-da-dat" className="icon-btn cart-btn">
                                <i className="bi bi-receipt-cutoff"></i>
                            </Link>
                            <span className="cart-btn-name">Đơn hàng</span>
                        </div>
                        <div className="nav-icons-btn">
                            <Link to="/dat-ban" className="icon-btn cart-btn">
                                <i className="bi bi-calendar-check"></i>
                            </Link>
                            <span className="cart-btn-name">Đặt bàn</span>
                        </div>
                        <div className="nav-icons-btn">
                            <button
                                type="button"
                                className="icon-btn cart-btn cart-target"
                                onClick={moGioHang}
                            >
                                <i className="bi bi-cart3"></i>
                                <span className="cart-badge">{cartCount}</span>
                            </button>
                            <span className="cart-btn-name">Giỏ hàng</span>
                        </div>
                        <div className="nav-icons-btn">
                            <button
                                type="button"
                                className={`icon-btn auth-btn ${currentUser ? "btn-logout" : "btn-login"}`}
                                onClick={handleAuthClick}
                            >
                                <i className={currentUser ? "bi bi-door-closed-fill" : "bi bi-person"}></i>
                            </button>
                            <span className="auth-btn-text">{currentUser ? "Logout" : "Login"}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="sub-navbar">
                <div className="home-container page-nav-list">
                    <Link to="/" className={`page-nav-link ${location.pathname === "/" ? "active" : ""}`}>
                        <i className="bi bi-house-door-fill"></i>
                        <span>Trang chủ</span>
                    </Link>

                    <Link
                        to="/danh-sach-mon-an"
                        className={`page-nav-link ${location.pathname === "/danh-sach-mon-an" ? "active" : ""}`}
                    >
                        <i className="bi bi-journal-richtext"></i>
                        <span>Thực đơn</span>
                    </Link>

                    <Link
                        to="/ve-chung-toi"
                        className={`page-nav-link ${location.pathname === "/ve-chung-toi" ? "active" : ""}`}
                    >
                        <i className="bi bi-people-fill"></i>
                        <span>Về chúng tôi</span>
                    </Link>

                    <Link
                        to="/lien-he"
                        className={`page-nav-link ${location.pathname === "/lien-he" ? "active" : ""}`}
                    >
                        <i className="bi bi-telephone-fill"></i>
                        <span>Liên hệ</span>
                    </Link>

                </div>
            </div>
            <div
                className={`cart-drawer-overlay ${isCartOpen ? "show" : ""}`}
                onClick={dongGioHang}
            >
                <aside
                    className={`cart-drawer ${isCartOpen ? "open" : ""}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="cart-drawer-head">
                        <div>
                            <h3>Giỏ hàng</h3>
                            <p>{cartCount} sản phẩm</p>
                        </div>

                        <button
                            type="button"
                            className="cart-drawer-close"
                            onClick={dongGioHang}
                        >
                            <i className="bi bi-x-lg"></i>
                        </button>
                    </div>

                    {cartItems.length > 0 && (
                        <div className="cart-drawer-note">
                            Kiểm tra lại món đã chọn trước khi thanh toán.
                        </div>
                    )}

                    <div className="cart-drawer-body">
                        {cartItems.length === 0 ? (
                            <div className="cart-drawer-empty">
                                <i className="bi bi-cart-x"></i>
                                <span>Giỏ hàng của bạn đang trống.</span>
                            </div>
                        ) : (
                            cartItems.map((item) => (
                                <div className="cart-drawer-item" key={item.maMon}>
                                    <div className="cart-drawer-thumb">
                                        <img
                                            src={item.hinhAnh || "/images/default.png"}
                                            alt={item.tenMon}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = "/images/default.png";
                                            }}
                                        />
                                    </div>

                                    <div className="cart-drawer-info">
                                        <h4>{item.tenMon}</h4>

                                        <div className="cart-drawer-price">
                                            {formatPrice((item.donGia || 0) * (item.soLuong || 0))}
                                        </div>
                                        <div className="cart-drawer-qty">
                                            <button
                                                type="button"
                                                onClick={() => giamSoLuongDrawer(item.maMon, item.soLuong)}
                                            >
                                                -
                                            </button>
                                            <span>{item.soLuong}</span>
                                            <button
                                                type="button"
                                                onClick={() => tangSoLuongDrawer(item.maMon, item.soLuong)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="cart-drawer-right">

                                        <button
                                            type="button"
                                            className="cart-drawer-remove"
                                            onClick={() => xoaMonDrawer(item.maMon)}
                                        >
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="cart-drawer-foot">
                        <div className="cart-drawer-subtotal">
                            <span>Tổng tiền:</span>
                            <strong>{formatPrice(cartTotal)}</strong>
                        </div>

                        <div className="cart-drawer-actions">
                            <button
                                type="button"
                                className="cart-drawer-secondary"
                                onClick={dongGioHang}
                            >
                                Tiếp tục chọn món
                            </button>

                            <button
                                type="button"
                                className="cart-drawer-primary"
                                onClick={() => {
                                    dongGioHang();
                                    navigate("/dat-hang-online");
                                }}
                            >
                                Thanh toán
                            </button>
                        </div>
                    </div>
                </aside>
            </div>
        </header>
    );
}

export default HomeNavbar;