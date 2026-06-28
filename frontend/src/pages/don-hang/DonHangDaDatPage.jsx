import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import "../../styles/DonHangDaDatPage.css";

function DonHangDaDatPage() {
    const navigate = useNavigate();

    const layCurrentUser = () => {
        try {
            return JSON.parse(localStorage.getItem("currentUser") || "null");
        } catch {
            return null;
        }
    };

    const user = layCurrentUser();
    const maNguoiDung = user?.MaNguoiDung ?? user?.maNguoiDung ?? null;

    const [dsDonHang, setDsDonHang] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [loi, setLoi] = useState("");

    const loadDonHang = async () => {
        if (!maNguoiDung) {
            setLoi("Vui lòng đăng nhập để xem đơn đặt online của bạn.");
            setDsDonHang([]);
            return;
        }

        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/DonHang/don-online-cua-toi", {
                params: {
                    maNguoiDung,
                },
            });

            setDsDonHang(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Lỗi tải danh sách đơn online:", error);
            setDsDonHang([]);
            setLoi("Không tải được danh sách đơn đặt online.");
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadDonHang();
    }, []);

    return (
        <div className="order-history-page">
            <HomeNavbar />

            <section className="order-history-section">
                <div className="home-container">
                    <div className="order-history-header">
                        <p className="section-subtitle">Đơn hàng online</p>
                        <h2>Đơn đặt online của tôi</h2>
                        <p>Theo dõi các đơn giao tận nơi của tài khoản đang đăng nhập.</p>
                    </div>

                    <div className="order-filter-box">
                        <div className="order-filter-group">
                            <label>Người dùng</label>
                            <input
                                type="text"
                                value={
                                    user?.HoTen ||
                                    user?.hoTen ||
                                    user?.TenNguoiDung ||
                                    user?.tenNguoiDung ||
                                    "Chưa đăng nhập"
                                }
                                disabled
                            />
                        </div>

                        <div className="order-filter-actions">
                            <button type="button" onClick={loadDonHang}>
                                Tải lại
                            </button>
                            <button
                                type="button"
                                className="secondary"
                                onClick={() => navigate("/dat-hang-online")}
                            >
                                Đặt hàng online
                            </button>
                            <button
                                type="button"
                                className="secondary"
                                onClick={() => navigate("/danh-sach-mon-an")}
                            >
                                Tiếp tục chọn món
                            </button>
                        </div>
                    </div>

                    {loi && <div className="order-message error">{loi}</div>}

                    {dangTai ? (
                        <div className="order-empty">Đang tải đơn hàng...</div>
                    ) : dsDonHang.length === 0 ? (
                        <div className="order-empty">Bạn chưa có đơn đặt online nào.</div>
                    ) : (
                        <div className="order-list">
                            {dsDonHang.map((donHang) => (
                                <div className="order-card" key={donHang.maDonHang}>
                                    <div className="order-card-top">
                                        <div>
                                            <h3>Đơn #{donHang.maDonHang}</h3>
                                            <p>
                                                <strong>Người nhận:</strong>{" "}
                                                {donHang.hoTenNguoiNhan || "Chưa có"}
                                            </p>
                                            <p>
                                                <strong>Số điện thoại:</strong>{" "}
                                                {donHang.soDienThoaiNhan || "Chưa có"}
                                            </p>
                                            <p>
                                                <strong>Địa chỉ:</strong>{" "}
                                                {donHang.diaChiNhanHang || "Chưa có"}
                                            </p>
                                            <p>
                                                <strong>Thanh toán:</strong>{" "}
                                                {donHang.phuongThucThanhToan || "Chưa có"}
                                            </p>
                                            <p>
                                                <strong>Thời gian:</strong>{" "}
                                                {new Date(donHang.thoiGianTao).toLocaleString("vi-VN")}
                                            </p>
                                        </div>

                                        <div className="order-status-wrap">
                                            <span className="order-status">
                                                {donHang.trangThai}
                                            </span>
                                            <div className="order-total">
                                                {Number(donHang.tongTien || 0).toLocaleString("vi-VN")}đ
                                            </div>
                                        </div>
                                    </div>

                                    {donHang.ghiChu && (
                                        <div className="order-note">
                                            <strong>Ghi chú:</strong> {donHang.ghiChu}
                                        </div>
                                    )}

                                    <div className="order-detail-table">
                                        <div className="order-detail-head">
                                            <span>Món ăn</span>
                                            <span>SL</span>
                                            <span>Đơn giá</span>
                                            <span>Thành tiền</span>
                                        </div>

                                        {donHang.chiTietMonAn?.map((ct) => (
                                            <div className="order-detail-row" key={ct.maChiTiet}>
                                                <span>{ct.tenMon || `Món #${ct.maMon}`}</span>
                                                <span>{ct.soLuong}</span>
                                                <span>
                                                    {Number(ct.donGia || 0).toLocaleString("vi-VN")}đ
                                                </span>
                                                <span>
                                                    {Number(ct.thanhTien || 0).toLocaleString("vi-VN")}đ
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default DonHangDaDatPage;