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
import "../../styles/DatHangOnlinePage.css";

function DatHangOnlinePage() {
    const navigate = useNavigate();

    const [gioHang, setGioHang] = useState([]);
    const [tongTien, setTongTien] = useState(0);

    const [hoTen, setHoTen] = useState("");
    const [soDienThoai, setSoDienThoai] = useState("");
    const [diaChi, setDiaChi] = useState("");
    const [ghiChu, setGhiChu] = useState("");
    const [phuongThucThanhToan, setPhuongThucThanhToan] = useState("Tien mat");

    const [dangGui, setDangGui] = useState(false);
    const [thongBao, setThongBao] = useState("");
    const [loi, setLoi] = useState("");
    const layCurrentUser = () => {
        try {
            return JSON.parse(localStorage.getItem("currentUser") || "null");
        } catch {
            return null;
        }
    };

    const currentUser = layCurrentUser();

    const maNguoiDung =
        currentUser?.MaNguoiDung ??
        currentUser?.maNguoiDung ??
        currentUser?.Id ??
        currentUser?.id ??
        null;

    const payload = {
        maNguoiDung,
        hoTenNguoiNhan: hoTen.trim(),
        soDienThoaiNhan: soDienThoai.trim(),
        diaChiNhanHang: diaChi.trim(),
        ghiChu: ghiChu?.trim() || null,
        phuongThucThanhToan,
        chiTietMonAn: gioHang.map((item) => ({
            maMon: item.maMon,
            soLuong: item.soLuong,
            ghiChu: null,
        })),
    };

    console.log("currentUser:", currentUser);
    console.log("maNguoiDung gui len:", maNguoiDung);
    console.log("payload:", payload);

    const loadCart = () => {
        setGioHang(getCart());
        setTongTien(getCartTotal());
    };

    useEffect(() => {
        loadCart();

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

    const datHangOnline = async () => {
        if (!hoTen.trim()) {
            setLoi("Vui lòng nhập họ tên người nhận.");
            setThongBao("");
            return;
        }

        if (!soDienThoai.trim()) {
            setLoi("Vui lòng nhập số điện thoại.");
            setThongBao("");
            return;
        }

        if (!diaChi.trim()) {
            setLoi("Vui lòng nhập địa chỉ nhận hàng.");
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

            const payload = {
                maNguoiDung,
                hoTenNguoiNhan: hoTen.trim(),
                soDienThoaiNhan: soDienThoai.trim(),
                diaChiNhanHang: diaChi.trim(),
                ghiChu: ghiChu?.trim() || null,
                phuongThucThanhToan,
                chiTietMonAn: gioHang.map((item) => ({
                    maMon: item.maMon,
                    soLuong: item.soLuong,
                    ghiChu: null,
                })),
            };

            const res = await axiosClient.post("/DonHang/dat-hang-online", payload);

            const maDonHang = res.data.maDonHang;

            // Nếu chọn chuyển khoản thì sang VNPay
            if (phuongThucThanhToan === "Chuyen khoan") {

                const payment = await axiosClient.get(
                    `/payment/create/${maDonHang}`
                );

                clearCart();

                window.location.href = payment.data.paymentUrl;

                return;
            }
            // Tiền mặt
            setThongBao(`Đặt hàng thành công. Mã đơn #${maDonHang}`);

            clearCart();
            loadCart();

            setHoTen("");
            setSoDienThoai("");
            setDiaChi("");
            setGhiChu("");
            setPhuongThucThanhToan("Tien mat");

        } catch (error) {
            console.error("Lỗi đặt hàng online:", error);

            const data = error?.response?.data;
            setThongBao("");
            setLoi(
                data?.detail
                    ? `${data.message} - ${data.detail}`
                    : data?.message || "Đặt hàng online thất bại."
            );
        } finally {
            setDangGui(false);
        }
    };

    return (
        <div className="online-order-page">
            <HomeNavbar />

            <section className="online-order-section">
                <div className="home-container">
                    <div className="online-order-header">
                        <p className="section-subtitle">Đặt hàng online</p>
                        <h2>Giao món tận nơi</h2>
                        <p>Điền thông tin nhận hàng và xác nhận đơn giao tận nơi.</p>
                    </div>

                    <div className="online-order-layout">
                        <div className="online-order-list-box">
                            {gioHang.length === 0 ? (
                                <div className="online-order-empty">
                                    Giỏ hàng của bạn đang trống.
                                </div>
                            ) : (
                                <div className="online-order-list">
                                    {gioHang.map((item) => (
                                        <div className="online-order-item" key={item.maMon}>
                                            <div className="online-order-item-image">
                                                <img
                                                    src={item.hinhAnh || "/images/default.png"}
                                                    alt={item.tenMon}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = "/images/default.png";
                                                    }}
                                                />
                                            </div>

                                            <div className="online-order-item-info">
                                                <h3>{item.tenMon}</h3>
                                                <p>
                                                    {Number(item.donGia || 0).toLocaleString("vi-VN")}đ
                                                </p>
                                            </div>

                                            <div className="online-order-item-qty">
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

                                            <div className="online-order-item-total">
                                                {(item.donGia * item.soLuong).toLocaleString("vi-VN")}đ
                                            </div>

                                            <button
                                                type="button"
                                                className="online-order-remove-btn"
                                                onClick={() => xoaMon(item.maMon)}
                                            >
                                                <i className="bi bi-trash3"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="online-order-summary">
                            <h3>Thông tin nhận hàng</h3>

                            <div className="online-order-form-group">
                                <label>Họ và tên</label>
                                <input
                                    type="text"
                                    value={hoTen}
                                    onChange={(e) => setHoTen(e.target.value)}
                                    placeholder="Nhập họ tên người nhận"
                                />
                            </div>

                            <div className="online-order-form-group">
                                <label>Số điện thoại</label>
                                <input
                                    type="text"
                                    value={soDienThoai}
                                    onChange={(e) => setSoDienThoai(e.target.value)}
                                    placeholder="Nhập số điện thoại"
                                />
                            </div>

                            <div className="online-order-form-group">
                                <label>Địa chỉ nhận hàng</label>
                                <textarea
                                    rows="3"
                                    value={diaChi}
                                    onChange={(e) => setDiaChi(e.target.value)}
                                    placeholder="Nhập địa chỉ giao hàng"
                                />
                            </div>

                            <div className="online-order-form-group">
                                <label>Phương thức thanh toán</label>
                                <select
                                    value={phuongThucThanhToan}
                                    onChange={(e) => setPhuongThucThanhToan(e.target.value)}
                                >
                                    <option value="Tien mat">Tiền mặt</option>
                                    <option value="Chuyen khoan">Chuyển khoản</option>
                                </select>
                            </div>

                            <div className="online-order-form-group">
                                <label>Ghi chú</label>
                                <textarea
                                    rows="4"
                                    value={ghiChu}
                                    onChange={(e) => setGhiChu(e.target.value)}
                                    placeholder="Ví dụ: gọi trước khi giao, ít cay..."
                                />
                            </div>

                            <div className="online-order-summary-total">
                                <span>Tổng tiền</span>
                                <strong>{tongTien.toLocaleString("vi-VN")}đ</strong>
                            </div>

                            {loi && <div className="online-order-message error">{loi}</div>}
                            {thongBao && (
                                <div className="online-order-message success">{thongBao}</div>
                            )}

                            <div className="online-order-actions">
                                <button
                                    type="button"
                                    className="online-order-secondary-btn"
                                    onClick={() => navigate("/danh-sach-mon-an")}
                                >
                                    Tiếp tục chọn món
                                </button>

                                <button
                                    type="button"
                                    className="online-order-btn"
                                    onClick={datHangOnline}
                                    disabled={dangGui || gioHang.length === 0}
                                >
                                    {dangGui ? "Đang gửi đơn..." : "Xác nhận đặt hàng"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default DatHangOnlinePage;