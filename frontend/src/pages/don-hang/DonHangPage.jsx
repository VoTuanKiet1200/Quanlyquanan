import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import Pagination from "../../components/common/Pagination";
import "../../styles/DonHang.css";

function DonHangPage() {
    const [dsDonHang, setDsDonHang] = useState([]);
    const [thongKe, setThongKe] = useState({
        donDangPhucVu: 0,
        donChoThanhToan: 0,
        donHoanThanh: 0,
    });
    const [dangTai, setDangTai] = useState(true);
    const [dangCapNhat, setDangCapNhat] = useState(null);
    const [dangThanhToan, setDangThanhToan] = useState(null);
    const [loi, setLoi] = useState("");

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

    const [phuongThucTheoDon, setPhuongThucTheoDon] = useState({});
    const [tienKhachTraTheoDon, setTienKhachTraTheoDon] = useState({});
    const [tuKhoa, setTuKhoa] = useState("");
    const [locTrangThai, setLocTrangThai] = useState("");

    const dinhDangTien = (value) =>
        Number(value || 0).toLocaleString("vi-VN") + "đ";

    const dinhDangThoiGian = (value) => {
        if (!value) return "--";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleString("vi-VN");
    };

    const taoDanhSachTrang = () => {
        const dsTrang = [];
        const batDau = Math.max(1, pageNumber - 2);
        const ketThuc = Math.min(tongSoTrang, pageNumber + 2);

        for (let i = batDau; i <= ketThuc; i++) {
            dsTrang.push(i);
        }

        return dsTrang;
    };

    const loadData = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const [resDonHang, resThongKe] = await Promise.all([
                axiosClient.get("/DonHang"),
                axiosClient.get("/DonHang/thong-ke"),
            ]);

            const dataDonHang = Array.isArray(resDonHang.data) ? resDonHang.data : [];
            const dataThongKe = resThongKe.data || {
                donDangPhucVu: 0,
                donChoThanhToan: 0,
                donHoanThanh: 0,
            };

            setDsDonHang(dataDonHang);
            setThongKe(dataThongKe);
        } catch (error) {
            console.error("Lỗi tải đơn hàng:", error);
            setDsDonHang([]);
            setThongKe({
                donDangPhucVu: 0,
                donChoThanhToan: 0,
                donHoanThanh: 0,
            });
            setTongSoBanGhi(0);
            setTongSoTrang(1);
            setLoi("Không tải được dữ liệu đơn hàng.");
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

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

    const getTrangThaiTiepTheo = (trangThai) => {
        switch (trangThai) {
            case "Chờ xác nhận":
                return "Đang phục vụ";
            case "Đang phục vụ":
                return "Chờ thanh toán";
            default:
                return null;
        }
    };

    const getLabelCapNhat = (trangThai) => {
        switch (trangThai) {
            case "Chờ xác nhận":
                return "Xác nhận đơn";
            case "Đang phục vụ":
                return "Chờ thanh toán";
            default:
                return "Cập nhật";
        }
    };

    const capNhatTrangThai = async (item) => {
        const trangThaiMoi = getTrangThaiTiepTheo(item.trangThai);

        if (!trangThaiMoi) {
            alert("Đơn này không thể cập nhật tiếp.");
            return;
        }

        try {
            setDangCapNhat(item.maDonHang);

            await axiosClient.put(`/DonHang/${item.maDonHang}/trang-thai`, {
                trangThai: trangThaiMoi,
            });

            await loadData();
        } catch (error) {
            console.error("Lỗi cập nhật trạng thái:", error);
            alert(
                error?.response?.data?.message ||
                "Không cập nhật được trạng thái đơn hàng."
            );
        } finally {
            setDangCapNhat(null);
        }
    };

    const layPhuongThuc = (maDonHang) =>
        phuongThucTheoDon[maDonHang] || "Tiền mặt";

    const layTienKhachTra = (maDonHang) =>
        tienKhachTraTheoDon[maDonHang] || "";

    const doiPhuongThuc = (maDonHang, value) => {
        setPhuongThucTheoDon((prev) => ({
            ...prev,
            [maDonHang]: value,
        }));
    };

    const doiTienKhachTra = (maDonHang, value) => {
        setTienKhachTraTheoDon((prev) => ({
            ...prev,
            [maDonHang]: value,
        }));
    };

    const xacNhanThanhToan = async (item) => {
        if (item.trangThai !== "Chờ thanh toán") {
            alert("Đơn này chưa ở trạng thái chờ thanh toán.");
            return;
        }

        try {
            setDangThanhToan(item.maDonHang);
            const tienTra = Number(layTienKhachTra(item.maDonHang)) || 0;
            const thoiLai = tienTra > item.tongTien ? tienTra - item.tongTien : 0;

            await axiosClient.post("/ThanhToan/xac-nhan", {
                maDonHang: item.maDonHang,
                phuongThuc: layPhuongThuc(item.maDonHang),
                soTien: item.tongTien,
                tienKhachTra: tienTra,
                tienThoiLai: thoiLai
            });

            alert("Thanh toán thành công.");
            await loadData();
        } catch (error) {
            console.error("Lỗi thanh toán:", error);
            alert(
                error?.response?.data?.message ||
                "Không xác nhận được thanh toán."
            );
        } finally {
            setDangThanhToan(null);
        }
    };

    const dsDonHangSapXep = useMemo(() => {
        return [...dsDonHang].sort(
            (a, b) => new Date(b.thoiGian) - new Date(a.thoiGian)
        );
    }, [dsDonHang]);

    const dsDonHangLoc = useMemo(() => {
        const keyword = tuKhoa.trim().toLowerCase();

        return dsDonHangSapXep.filter((item) => {
            const tenNguoi =
                item.loaiDonHang === "Online"
                    ? item.khachHang || "Khách hàng"
                    : item.nhanVien || "Chưa gán";

            const hopTuKhoa =
                !keyword ||
                String(item.maDonHang).includes(keyword) ||
                (item.ban || "").toLowerCase().includes(keyword) ||
                tenNguoi.toLowerCase().includes(keyword) ||
                (item.loaiDonHang || "Tại quán").toLowerCase().includes(keyword);

            const hopTrangThai =
                !locTrangThai || item.trangThai === locTrangThai;

            return hopTuKhoa && hopTrangThai;
        });
    }, [dsDonHangSapXep, tuKhoa, locTrangThai]);

    useEffect(() => {
        const tongTrang = Math.max(1, Math.ceil(dsDonHangLoc.length / pageSize));
        setTongSoTrang(tongTrang);
        setTongSoBanGhi(dsDonHangLoc.length);

        if (pageNumber > tongTrang) {
            setPageNumber(tongTrang);
        }
    }, [dsDonHangLoc, pageSize, pageNumber]);

    const dsDonHangPhanTrang = useMemo(() => {
        const batDau = (pageNumber - 1) * pageSize;
        const ketThuc = batDau + pageSize;
        return dsDonHangLoc.slice(batDau, ketThuc);
    }, [dsDonHangLoc, pageNumber, pageSize]);

    const xoaLoc = () => {
        setTuKhoa("");
        setLocTrangThai("");
        setPageNumber(1);
    };

    return (
        <div className="donhang-page">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Quản lý đơn hàng</h2>
                    <p className="page-desc">
                        Theo dõi toàn bộ đơn hàng tại quán và đơn online, xử lý thanh toán ngay tại đây.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-secondary-custom"
                    onClick={loadData}
                    disabled={dangTai}
                >
                    {dangTai ? "Đang tải..." : "Làm mới"}
                </button>
            </div>

            {loi && <div className="error-message">{loi}</div>}

            <div className="order-summary-grid">
                <div className="summary-card">
                    <p>Đơn đang phục vụ</p>
                    <h3>{thongKe.donDangPhucVu}</h3>
                </div>
                <div className="summary-card">
                    <p>Đơn chờ thanh toán</p>
                    <h3>{thongKe.donChoThanhToan}</h3>
                </div>
                <div className="summary-card">
                    <p>Đơn hoàn thành</p>
                    <h3>{thongKe.donHoanThanh}</h3>
                </div>
            </div>

            <div className="order-table-card">
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginBottom: "16px",
                    }}
                >
                    <div>
                        <h3>Danh sách đơn hàng</h3>
                        <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "14px" }}>
                            Hiển thị {dsDonHangPhanTrang.length} / {tongSoBanGhi} đơn
                        </p>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            flexWrap: "wrap",
                            alignItems: "center",
                        }}
                    >
                        <input
                            type="text"
                            placeholder="Tìm mã đơn, bàn, khách..."
                            value={tuKhoa}
                            onChange={(e) => {
                                setTuKhoa(e.target.value);
                                setPageNumber(1);
                            }}
                            style={{
                                height: "40px",
                                minWidth: "240px",
                                borderRadius: "10px",
                                border: "1px solid #dbe1ea",
                                padding: "0 12px",
                            }}
                        />

                        <select
                            value={locTrangThai}
                            onChange={(e) => {
                                setLocTrangThai(e.target.value);
                                setPageNumber(1);
                            }}
                            style={{
                                height: "40px",
                                borderRadius: "10px",
                                border: "1px solid #dbe1ea",
                                padding: "0 12px",
                            }}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="Chờ xác nhận">Chờ xác nhận</option>
                            <option value="Đang phục vụ">Đang phục vụ</option>
                            <option value="Chờ thanh toán">Chờ thanh toán</option>
                            <option value="Đã thanh toán">Đã thanh toán</option>
                            <option value="Hoàn thành">Hoàn thành</option>
                        </select>

                        <button
                            type="button"
                            className="btn-secondary-custom"
                            onClick={xoaLoc}
                        >
                            Xóa lọc
                        </button>
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Loại đơn</th>
                                <th>Bàn</th>
                                <th>Người phụ trách / khách hàng</th>
                                <th>Thời gian</th>
                                <th>Tổng tiền</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dangTai ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center" }}>
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : dsDonHangPhanTrang.length === 0 ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center" }}>
                                        Không có đơn hàng nào.
                                    </td>
                                </tr>
                            ) : (
                                dsDonHangPhanTrang.map((item) => (
                                    <tr key={item.maDonHang}>
                                        <td>#{item.maDonHang}</td>
                                        <td>
                                            <span
                                                className={`order-type-badge ${(item.loaiDonHang || "Tại quán") === "Online"
                                                    ? "online"
                                                    : "offline"
                                                    }`}
                                            >
                                                {item.loaiDonHang || "Tại quán"}
                                            </span>
                                        </td>
                                        <td>
                                            {(item.loaiDonHang || "Tại quán") === "Online"
                                                ? "-"
                                                : item.ban || "Chưa có bàn"}
                                        </td>
                                        <td>
                                            {item.loaiDonHang === "Online"
                                                ? item.khachHang || "Khách hàng"
                                                : item.nhanVien || "Chưa gán"}
                                        </td>
                                        <td>{dinhDangThoiGian(item.thoiGian)}</td>
                                        <td>{dinhDangTien(item.tongTien)}</td>
                                        <td>
                                            <span
                                                className={`status ${getStatusClass(
                                                    item.trangThai
                                                )}`}
                                            >
                                                {item.trangThai}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions" style={{ flexWrap: "wrap" }}>
                                                <Link
                                                    to={`/don-hang/${item.maDonHang}`}
                                                    className="btn-edit"
                                                >
                                                    Xem
                                                </Link>

                                                {(item.trangThai === "Chờ xác nhận" ||
                                                    item.trangThai === "Đang phục vụ") && (
                                                        <button
                                                            type="button"
                                                            className="btn-secondary-custom"
                                                            onClick={() => capNhatTrangThai(item)}
                                                            disabled={dangCapNhat === item.maDonHang}
                                                        >
                                                            {dangCapNhat === item.maDonHang
                                                                ? "Đang cập nhật..."
                                                                : getLabelCapNhat(item.trangThai)}
                                                        </button>
                                                    )}

                                                {item.trangThai === "Chờ thanh toán" && (
                                                    <>
                                                        {layPhuongThuc(item.maDonHang) === "Tiền mặt" && (
                                                            <div style={{ width: '100%', marginBottom: '4px' }}>
                                                                <input
                                                                    type="text"
                                                                    placeholder="Tiền khách trả..."
                                                                    value={layTienKhachTra(item.maDonHang) ? Number(layTienKhachTra(item.maDonHang)).toLocaleString("vi-VN") : ""}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value.replace(/\D/g, "");
                                                                        doiTienKhachTra(item.maDonHang, val);
                                                                    }}
                                                                    style={{
                                                                        width: '100%',
                                                                        height: '34px',
                                                                        borderRadius: '8px',
                                                                        border: '1px solid #dbe1ea',
                                                                        padding: '0 8px',
                                                                        fontSize: '13px'
                                                                    }}
                                                                />
                                                            </div>
                                                        )}
                                                        <select
                                                            value={layPhuongThuc(item.maDonHang)}
                                                            onChange={(e) =>
                                                                doiPhuongThuc(item.maDonHang, e.target.value)
                                                            }
                                                            style={{
                                                                height: "38px",
                                                                borderRadius: "10px",
                                                                border: "1px solid #dbe1ea",
                                                                padding: "0 10px",
                                                            }}
                                                        >
                                                            <option value="Tiền mặt">Tiền mặt</option>
                                                            <option value="Chuyển khoản">Chuyển khoản</option>
                                                            <option value="QR Code">QR Code</option>
                                                            <option value="Thẻ">Thẻ</option>
                                                        </select>

                                                        {layPhuongThuc(item.maDonHang) === "Tiền mặt" && Number(layTienKhachTra(item.maDonHang)) > item.tongTien && (
                                                            <div style={{ width: '100%', fontSize: '12px', color: '#059669', textAlign: 'right', fontWeight: 'bold' }}>
                                                                Thối: {dinhDangTien(Number(layTienKhachTra(item.maDonHang)) - item.tongTien)}
                                                            </div>
                                                        )}

                                                        <button
                                                            type="button"
                                                            className="btn-secondary-custom"
                                                            onClick={() => xacNhanThanhToan(item)}
                                                            disabled={dangThanhToan === item.maDonHang}
                                                        >
                                                            {dangThanhToan === item.maDonHang
                                                                ? "Đang thanh toán..."
                                                                : "Thanh toán"}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ marginTop: "16px" }}>
                    <Pagination
                        pageNumber={pageNumber}
                        pageSize={pageSize}
                        tongSoTrang={tongSoTrang}
                        setPageNumber={setPageNumber}
                        setPageSize={setPageSize}
                        taoDanhSachTrang={taoDanhSachTrang}
                    />
                </div>
            </div>
        </div>
    );
}

export default DonHangPage;