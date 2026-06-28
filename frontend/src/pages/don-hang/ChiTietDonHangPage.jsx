import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { layUrlAnh, dinhDangTien, dinhDangThoiGian } from "../../utils/helpers";
import "../../styles/ChiTietDonHang.css";

function ChiTietDonHangPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [donHang, setDonHang] = useState(null);
    const [dangTai, setDangTai] = useState(true);
    const [dangCapNhat, setDangCapNhat] = useState(false);
    const [dangThanhToan, setDangThanhToan] = useState(false);
    const [loi, setLoi] = useState("");
    const [phuongThuc, setPhuongThuc] = useState("Tiền mặt");
    const [tienKhachTra, setTienKhachTra] = useState("");

    const getStatusClass = (trangThai) => {
        if (trangThai === "Hoàn thành" || trangThai === "Đã thanh toán") {
            return "done";
        }
        if (trangThai === "Chờ thanh toán") {
            return "wait";
        }
        if (trangThai === "Chờ xác nhận") {
            return "pending";
        }
        return "serving";
    };

    const loadChiTietDonHang = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get(`/DonHang/${id}`);
            const data = res.data || null;

            setDonHang(data);
            setPhuongThuc(data?.phuongThucThanhToan || "Tiền mặt");

            if (data?.tienKhachTra) {
                setTienKhachTra(String(data.tienKhachTra));
            }
        } catch (error) {
            console.error("Lỗi tải chi tiết đơn hàng:", error);
            setDonHang(null);
            setLoi(
                error?.response?.data?.message ||
                "Không tải được chi tiết đơn hàng."
            );
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadChiTietDonHang();
    }, [id]);

    const capNhatTrangThai = async (trangThaiMoi) => {
        if (!donHang?.maDonHang) return;

        try {
            setDangCapNhat(true);

            await axiosClient.put(`/DonHang/${donHang.maDonHang}/trang-thai`, {
                trangThai: trangThaiMoi,
            });

            await loadChiTietDonHang();
        } catch (error) {
            console.error("Lỗi cập nhật trạng thái:", error);
            alert(
                error?.response?.data?.message ||
                "Không cập nhật được trạng thái đơn hàng."
            );
        } finally {
            setDangCapNhat(false);
        }
    };

    const xacNhanThanhToan = async () => {
        if (!donHang?.maDonHang) return;

        if (donHang.trangThai !== "Chờ thanh toán") {
            alert("Đơn này chưa ở trạng thái chờ thanh toán.");
            return;
        }

        try {
            setDangThanhToan(true);

            await axiosClient.post("/ThanhToan/xac-nhan", {
                maDonHang: donHang.maDonHang,
                phuongThuc,
                soTien: donHang.tongTien,
                tienKhachTra: phuongThuc === "Tiền mặt" ? Number(tienKhachTra) : donHang.tongTien,
                tienThoiLai: phuongThuc === "Tiền mặt" ? tienThoiLai : 0
            });

            await loadChiTietDonHang();
            alert("Thanh toán thành công.");
        } catch (error) {
            console.error("Lỗi thanh toán:", error);
            alert(
                error?.response?.data?.message ||
                "Không xác nhận được thanh toán."
            );
        } finally {
            setDangThanhToan(false);
        }
    };

    const danhSachMon = donHang?.chiTietMonAn || [];

    const tamTinh = useMemo(() => {
        return danhSachMon.reduce(
            (tong, item) =>
                tong + Number(item.thanhTien || item.soLuong * item.donGia || 0),
            0
        );
    }, [danhSachMon]);

    const phiPhucVu = 0;
    const giamGia = 0;
    const tongThanhToan = tamTinh + phiPhucVu - giamGia;

    const tienPhaiTra = donHang?.tongTien || tongThanhToan;
    const tienThoiLai = useMemo(() => {
        const hieuSo = Number(tienKhachTra || 0) - tienPhaiTra;
        return hieuSo > 0 ? hieuSo : 0;
    }, [tienKhachTra, tienPhaiTra]);

    const coTheChuyenChoThanhToan =
        !!donHang &&
        donHang.trangThai !== "Chờ thanh toán" &&
        donHang.trangThai !== "Đã thanh toán" &&
        donHang.trangThai !== "Hoàn thành";

    const coTheThanhToan =
        !!donHang && donHang.trangThai === "Chờ thanh toán";

    const timeline = useMemo(() => {
        const trangThai = donHang?.trangThai || "";

        return [
            {
                label: "Tạo đơn hàng",
                desc: donHang?.thoiGian
                    ? dinhDangThoiGian(donHang.thoiGian)
                    : "Đã tạo đơn",
                active: true,
                current: false,
            },
            {
                label: "Đang phục vụ",
                desc: "Món ăn đang được chuẩn bị hoặc phục vụ",
                active:
                    trangThai === "Đang phục vụ" ||
                    trangThai === "Chờ thanh toán" ||
                    trangThai === "Hoàn thành" ||
                    trangThai === "Đã thanh toán",
                current: trangThai === "Đang phục vụ",
            },
            {
                label: "Chờ thanh toán",
                desc: "Đang chờ xác nhận thanh toán",
                active:
                    trangThai === "Chờ thanh toán" ||
                    trangThai === "Hoàn thành" ||
                    trangThai === "Đã thanh toán",
                current: trangThai === "Chờ thanh toán",
            },
            {
                label: "Hoàn tất",
                desc:
                    trangThai === "Hoàn thành" || trangThai === "Đã thanh toán"
                        ? "Đơn hàng đã hoàn tất"
                        : "Chưa hoàn tất",
                active:
                    trangThai === "Hoàn thành" ||
                    trangThai === "Đã thanh toán",
                current:
                    trangThai === "Hoàn thành" ||
                    trangThai === "Đã thanh toán",
            },
        ];
    }, [donHang]);

    if (dangTai) {
        return (
            <div className="ctdh-page">
                <div className="ctdh-card ctdh-state-card">
                    Đang tải chi tiết đơn hàng...
                </div>
            </div>
        );
    }

    if (loi || !donHang) {
        return (
            <div className="ctdh-page">
                <div className="ctdh-card ctdh-state-card">
                    <p className="ctdh-error-text">
                        {loi || "Không tìm thấy đơn hàng."}
                    </p>

                    <button
                        type="button"
                        className="ctdh-btn-light"
                        onClick={() => navigate(-1)}
                    >
                        <i className="bi bi-arrow-left"></i>
                        <span>Quay lại</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="ctdh-page">
            <div className="ctdh-topbar">
                <div>
                    <p className="ctdh-subtitle">Quản lý đơn hàng</p>
                    <h2 className="ctdh-title">
                        Chi tiết đơn hàng #{donHang.maDonHang}
                    </h2>
                    <p className="ctdh-desc">
                        Xem thông tin bàn, món ăn, trạng thái và thanh toán của
                        đơn hàng.
                    </p>
                </div>

                <div className="ctdh-top-actions">
                    <button
                        type="button"
                        className="ctdh-btn-light"
                        onClick={() => navigate(-1)}
                    >
                        <i className="bi bi-arrow-left"></i>
                        <span>Quay lại</span>
                    </button>

                    <Link
                        to="/don-hang"
                        className="ctdh-btn-light ctdh-link-btn"
                    >
                        <i className="bi bi-list-ul"></i>
                        <span>Danh sách đơn</span>
                    </Link>
                </div>
            </div>

            <div className="ctdh-summary-grid">
                <div className="ctdh-summary-card">
                    <div className="summary-icon blue">
                        <i className="bi bi-grid-3x3-gap-fill"></i>
                    </div>
                    <div>
                        <p>Bàn phục vụ</p>
                        <h3>{donHang.ban || "Đơn online"}</h3>
                    </div>
                </div>

                <div className="ctdh-summary-card">
                    <div className="summary-icon green">
                        <i className="bi bi-person-badge-fill"></i>
                    </div>
                    <div>
                        <p>Nhân viên / khách</p>
                        <h3>
                            {donHang.loaiDonHang === "Online"
                                ? donHang.khachHang || "Khách hàng"
                                : donHang.nhanVien || "Chưa gán"}
                        </h3>
                    </div>
                </div>

                <div className="ctdh-summary-card">
                    <div className="summary-icon yellow">
                        <i className="bi bi-clock-history"></i>
                    </div>
                    <div>
                        <p>Thời gian tạo</p>
                        <h3>{dinhDangThoiGian(donHang.thoiGian)}</h3>
                    </div>
                </div>

                <div className="ctdh-summary-card">
                    <div className="summary-icon red">
                        <i className="bi bi-cash-stack"></i>
                    </div>
                    <div>
                        <p>Tổng tiền</p>
                        <h3>
                            {dinhDangTien(donHang.tongTien || tongThanhToan)}
                        </h3>
                    </div>
                </div>
            </div>

            <div className="ctdh-layout">
                <div className="ctdh-top-cards">
                    <div className="ctdh-card">
                        <div className="ctdh-card-header">
                            <h3>Thông tin đơn hàng</h3>
                            <span
                                className={`order-status ${getStatusClass(donHang.trangThai)}`}
                            >
                                {donHang.trangThai}
                            </span>
                        </div>

                        <div className="info-grid">
                            <div className="info-item">
                                <span className="info-label">Mã đơn</span>
                                <strong>#{donHang.maDonHang}</strong>
                            </div>

                            <div className="info-item">
                                <span className="info-label">Khách hàng</span>
                                <strong>{donHang.khachHang || "Khách lẻ"}</strong>
                            </div>

                            <div className="info-item">
                                <span className="info-label">Bàn</span>
                                <strong>{donHang.ban || "Đơn online"}</strong>
                            </div>

                            <div className="info-item">
                                <span className="info-label">
                                    Phương thức thanh toán
                                </span>
                                <strong>
                                    {donHang.phuongThucThanhToan ||
                                        "Chưa cập nhật"}
                                </strong>
                            </div>

                            <div className="info-item">
                                <span className="info-label">Loại đơn hàng</span>
                                <strong>{donHang.loaiDonHang || "Tại quán"}</strong>
                            </div>

                            <div className="info-item full">
                                <span className="info-label">Ghi chú</span>
                                <strong>{donHang.ghiChu || "Không có ghi chú"}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="ctdh-card">
                        <div className="ctdh-card-header">
                            <h3>Tóm tắt thanh toán</h3>
                        </div>

                        <div className="bill-summary">
                            <div className="bill-row">
                                <span>Tạm tính</span>
                                <strong>{dinhDangTien(tamTinh)}</strong>
                            </div>

                            <div className="bill-row">
                                <span>Phí phục vụ</span>
                                <strong>{dinhDangTien(phiPhucVu)}</strong>
                            </div>

                            <div className="bill-row">
                                <span>Giảm giá</span>
                                <strong>- {dinhDangTien(giamGia)}</strong>
                            </div>

                            <div className="bill-row total">
                                <span>Tổng thanh toán</span>
                                <strong>
                                    {dinhDangTien(
                                        donHang.tongTien || tongThanhToan
                                    )}
                                </strong>
                            </div>

                            {(donHang.trangThai === "Đã thanh toán" || donHang.trangThai === "Hoàn thành") && (donHang.tienKhachTra > 0 || donHang.TienKhachTra > 0) && (
                                <>
                                    <div className="bill-row">
                                        <span>Khách đã trả</span>
                                        <strong>{dinhDangTien(donHang.tienKhachTra)}</strong>
                                    </div>
                                    <div className="bill-row">
                                        <span>Tiền thối lại</span>
                                        <strong style={{ color: "#059669" }}>{dinhDangTien(donHang.tienThoiLai)}</strong>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="ctdh-action-note">
                            {coTheThanhToan
                                ? "Đơn đã sẵn sàng để thanh toán."
                                : coTheChuyenChoThanhToan
                                    ? "Cần chuyển đơn sang trạng thái chờ thanh toán trước."
                                    : "Đơn này đã hoàn tất hoặc không thể thao tác thêm."}
                        </div>

                        <div className="bill-actions ctdh-bill-actions">
                            <button
                                type="button"
                                className="ctdh-btn-primary"
                                onClick={() =>
                                    capNhatTrangThai("Chờ thanh toán")
                                }
                                disabled={
                                    !coTheChuyenChoThanhToan || dangCapNhat
                                }
                            >
                                <i className="bi bi-pencil-square"></i>
                                <span>
                                    {dangCapNhat
                                        ? "Đang cập nhật..."
                                        : "Chuyển chờ thanh toán"}
                                </span>
                            </button>

                            <div className="payment-input-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <select
                                        className="ctdh-payment-select"
                                        value={phuongThuc}
                                        onChange={(e) => setPhuongThuc(e.target.value)}
                                        disabled={!coTheThanhToan || dangThanhToan}
                                        style={{ flex: 1 }}
                                    >
                                        <option value="Tiền mặt">Tiền mặt</option>
                                        <option value="Chuyển khoản">Chuyển khoản</option>
                                        <option value="QR Code">QR Code</option>
                                        <option value="Thẻ">Thẻ</option>
                                    </select>

                                    {phuongThuc === "Tiền mặt" && coTheThanhToan && (
                                        <input
                                            type="text"
                                            placeholder="Tiền khách trả..."
                                            className="ctdh-payment-input"
                                            value={tienKhachTra ? Number(tienKhachTra).toLocaleString("vi-VN") : ""}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, "");
                                                setTienKhachTra(val);
                                            }}
                                            style={{
                                                flex: 1,
                                                padding: '0 12px',
                                                borderRadius: '10px',
                                                border: '1px solid #dbe1ea'
                                            }}
                                        />
                                    )}
                                </div>

                                {phuongThuc === "Tiền mặt" && coTheThanhToan && Number(tienKhachTra) > 0 && (
                                    <div className="change-result" style={{ textAlign: 'right', color: '#059669', fontWeight: 'bold' }}>
                                        Tiền thối lại: {dinhDangTien(tienThoiLai)}
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                className="ctdh-btn-success"
                                onClick={xacNhanThanhToan}
                                disabled={!coTheThanhToan || dangThanhToan}
                            >
                                <i className="bi bi-check-circle-fill"></i>
                                <span>
                                    {dangThanhToan
                                        ? "Đang xử lý..."
                                        : "Xác nhận thanh toán"}
                                </span>
                            </button>
                        </div>
                    </div>

                    <div className="ctdh-card">
                        <div className="ctdh-card-header">
                            <h3>Tiến trình xử lý</h3>
                        </div>

                        <div className="timeline">
                            {timeline.map((item, index) => (
                                <div
                                    key={index}
                                    className={`timeline-item ${item.active ? "active" : ""} ${item.current ? "current" : ""}`}
                                >
                                    <div className="timeline-dot"></div>
                                    <div className="timeline-name">
                                        <strong>{item.label}</strong>
                                        <p>{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="ctdh-bottom-card">
                    <div className="ctdh-card">
                        <div className="ctdh-card-header">
                            <h3>Danh sách món ăn</h3>
                            <span className="item-count">
                                {danhSachMon.length} món
                            </span>
                        </div>

                        <div className="ctdh-table-wrapper">
                            <table className="ctdh-table">
                                <thead>
                                    <tr>
                                        <th>Hình ảnh</th>
                                        <th>Món ăn</th>
                                        <th>Số lượng</th>
                                        <th>Đơn giá</th>
                                        <th>Thành tiền</th>
                                        <th>Ghi chú</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {danhSachMon.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="ctdh-table-empty"
                                            >
                                                Không có món ăn nào.
                                            </td>
                                        </tr>
                                    ) : (
                                        danhSachMon.map((item, index) => (
                                            <tr
                                                key={item.maChiTiet || index}
                                            >
                                                <td>
                                                    <div className="food-cell">
                                                        {item.hinhAnh ? (
                                                            <img
                                                                src={layUrlAnh(item.hinhAnh)}
                                                                alt={item.tenMon}
                                                                className="food-thumb"
                                                                onError={(e) => {
                                                                    e.currentTarget.onerror = null;
                                                                    e.currentTarget.src = "/images/default.png";
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="food-icon">
                                                                <i className="bi bi-cup-hot-fill"></i>
                                                            </div>
                                                        )}

                                                    </div>
                                                </td>
                                                <td> <span>{item.tenMon}</span></td>
                                                <td>{item.soLuong}</td>
                                                <td>{dinhDangTien(item.donGia)}</td>
                                                <td>
                                                    {dinhDangTien(
                                                        item.thanhTien ||
                                                        item.soLuong *
                                                        item.donGia
                                                    )}
                                                </td>
                                                <td>{item.ghiChu || "-"}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ChiTietDonHangPage;