import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import { useNavigate } from "react-router-dom";
import {
    getCart,
    getCartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
} from "../../utils/cartStorage";
import "../../styles/CartPage.css";

function CartPage() {
    const navigate = useNavigate();

    const [gioHang, setGioHang] = useState([]);
    const [tongTien, setTongTien] = useState(0);
    const [dsBan, setDsBan] = useState([]);
    const [maBan, setMaBan] = useState("");
    const [ghiChu, setGhiChu] = useState("");
    const [dangGui, setDangGui] = useState(false);
    const [thongBao, setThongBao] = useState("");
    const [loi, setLoi] = useState("");

    const loadCart = () => {
        setGioHang(getCart());
        setTongTien(getCartTotal());
    };

    const loadBan = async () => {
        try {
            const res = await axiosClient.get("/BanAn");
            setDsBan(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Lỗi tải bàn:", error);
            setDsBan([]);
        }
    };

    useEffect(() => {
        loadCart();
        loadBan();

        const handleUpdate = () => loadCart();
        window.addEventListener("cartUpdated", handleUpdate);

        return () => window.removeEventListener("cartUpdated", handleUpdate);
    }, []);

    const tangSoLuong = (maMon, soLuongHienTai) => {
        updateCartQuantity(maMon, soLuongHienTai + 1);
        loadCart();
    };

    const giamSoLuong = (maMon, soLuongHienTai) => {
        updateCartQuantity(maMon, soLuongHienTai - 1);
        loadCart();
    };

    const xoaMon = (maMon) => {
        removeFromCart(maMon);
        loadCart();
    };

    const datHang = async () => {
        if (!maBan) {
            setLoi("Vui lòng chọn bàn.");
            setThongBao("");
            return;
        }

        if (gioHang.length === 0) {
            setLoi("Giỏ hàng đang trống.");
            setThongBao("");
            return;
        }

        try {
            setDangGui(true);
            setLoi("");
            setThongBao("");

            const maBanDaChon = Number(maBan);

            const payload = {
                maBan: maBanDaChon,
                maNguoiDung: null,
                ghiChu: ghiChu?.trim() || null,
                chiTietMonAn: gioHang.map((item) => ({
                    maMon: item.maMon,
                    soLuong: item.soLuong,
                    ghiChu: null,
                })),
            };

            const res = await axiosClient.post("/DonHang/dat-mon", payload);

            const maDonHang = res.data?.maDonHang ?? "";

            localStorage.setItem("lastOrderedTableId", String(maBanDaChon));

            setThongBao(`Đặt món thành công. Mã đơn: #${maDonHang}`);

            clearCart();
            loadCart();
            setGhiChu("");
            setMaBan("");

            navigate(`/don-hang-da-dat?maBan=${maBanDaChon}`);
        } catch (error) {
            console.error("Lỗi đặt hàng:", error);
            console.log("Response lỗi:", error?.response?.data);

            const data = error?.response?.data;

            setThongBao("");
            setLoi(
                data?.detail
                    ? `${data.message} - ${data.detail}`
                    : data?.message || "Đặt món thất bại."
            );
        } finally {
            setDangGui(false);
        }
    };

    return (
        <div className="cart-page">
            <HomeNavbar />

            <section className="cart-section">
                <div className="home-container">
                    <div className="cart-header">
                        <p className="section-subtitle">Giỏ hàng</p>
                        <h2>Danh sách món bạn đã chọn</h2>
                    </div>

                    <div className="cart-layout">
                        <div className="cart-list-box">
                            {gioHang.length === 0 ? (
                                <div className="cart-empty">
                                    Giỏ hàng của bạn đang trống.
                                </div>
                            ) : (
                                <div className="cart-list">
                                    {gioHang.map((item) => (
                                        <div className="cart-item" key={item.maMon}>
                                            <div className="cart-item-image">
                                                <img
                                                    src={item.hinhAnh || "/images/default.png"}
                                                    alt={item.tenMon}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = "/images/default.png";
                                                    }}
                                                />
                                            </div>

                                            <div className="cart-item-info">
                                                <h3>{item.tenMon}</h3>
                                                <p>
                                                    {Number(item.donGia || 0).toLocaleString("vi-VN")}đ
                                                </p>
                                            </div>

                                            <div className="cart-item-qty">
                                                <button
                                                    type="button"
                                                    onClick={() => giamSoLuong(item.maMon, item.soLuong)}
                                                >
                                                    -
                                                </button>
                                                <span>{item.soLuong}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => tangSoLuong(item.maMon, item.soLuong)}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div className="cart-item-total">
                                                {(item.donGia * item.soLuong).toLocaleString("vi-VN")}đ
                                            </div>

                                            <button
                                                type="button"
                                                className="cart-remove-btn"
                                                onClick={() => xoaMon(item.maMon)}
                                            >
                                                <i className="bi bi-trash3"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="cart-summary">
                            <h3>Thông tin đặt món</h3>

                            <div className="cart-form-group">
                                <label>Chọn bàn</label>
                                <select
                                    value={maBan}
                                    onChange={(e) => setMaBan(e.target.value)}
                                >
                                    <option value="">-- Chọn bàn --</option>
                                    {dsBan.map((ban) => (
                                        <option
                                            key={ban.maBan ?? ban.MaBan}
                                            value={ban.maBan ?? ban.MaBan}
                                        >
                                            {ban.tenBan ?? ban.TenBan}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="cart-form-group">
                                <label>Ghi chú</label>
                                <textarea
                                    rows="4"
                                    placeholder="Ví dụ: ít cay, không hành..."
                                    value={ghiChu}
                                    onChange={(e) => setGhiChu(e.target.value)}
                                />
                            </div>

                            <div className="cart-summary-total">
                                <span>Tổng tiền</span>
                                <strong>{tongTien.toLocaleString("vi-VN")}đ</strong>
                            </div>

                            {loi && <div className="cart-message error">{loi}</div>}
                            {thongBao && <div className="cart-message success">{thongBao}</div>}

                            <button
                                type="button"
                                className="cart-order-btn"
                                onClick={datHang}
                                disabled={dangGui || gioHang.length === 0}
                            >
                                {dangGui ? "Đang gửi đơn..." : "Xác nhận đặt món"}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default CartPage;