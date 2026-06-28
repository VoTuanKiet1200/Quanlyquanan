import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";
import Pagination from "../../components/common/Pagination";
import "../../styles/NVDatBan.css";

function NVDatBanPage() {
    const [dsDatBan, setDsDatBan] = useState([]);
    const [dangTai, setDangTai] = useState(true);
    const [dangCapNhat, setDangCapNhat] = useState(null);
    const [loi, setLoi] = useState("");

    const [soDienThoaiLoc, setSoDienThoaiLoc] = useState("");
    const [trangThaiLoc, setTrangThaiLoc] = useState("");
    const [tuKhoa, setTuKhoa] = useState("");

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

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

            const res = await axiosClient.get("/DatBan", {
                params: {
                    soDienThoai: soDienThoaiLoc || undefined,
                    trangThai: trangThaiLoc || undefined,
                },
            });

            const data = Array.isArray(res.data) ? res.data : [];
            setDsDatBan(data);
        } catch (error) {
            console.error("Lỗi tải danh sách đặt bàn:", error);
            setDsDatBan([]);
            setLoi("Không tải được dữ liệu đặt bàn.");
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [soDienThoaiLoc, trangThaiLoc]);

    const getStatusClass = (trangThai) => {
        switch (trangThai) {
            case "Đã xác nhận":
                return "confirmed";
            case "Đã đến":
                return "arrived";
            case "Đã hủy":
                return "cancel";
            default:
                return "pending";
        }
    };

    const dsDatBanLoc = useMemo(() => {
        const keyword = tuKhoa.trim().toLowerCase();

        return dsDatBan.filter((item) => {
            if (!keyword) return true;

            return (
                String(item.maDatBan).includes(keyword) ||
                (item.tenKhachHang || "").toLowerCase().includes(keyword) ||
                (item.soDienThoai || "").toLowerCase().includes(keyword) ||
                (item.tenBan || "").toLowerCase().includes(keyword)
            );
        });
    }, [dsDatBan, tuKhoa]);

    useEffect(() => {
        const tongTrang = Math.max(1, Math.ceil(dsDatBanLoc.length / pageSize));
        setTongSoTrang(tongTrang);
        setTongSoBanGhi(dsDatBanLoc.length);

        if (pageNumber > tongTrang) {
            setPageNumber(tongTrang);
        }
    }, [dsDatBanLoc, pageSize, pageNumber]);

    const dsDatBanPhanTrang = useMemo(() => {
        const batDau = (pageNumber - 1) * pageSize;
        const ketThuc = batDau + pageSize;
        return dsDatBanLoc.slice(batDau, ketThuc);
    }, [dsDatBanLoc, pageNumber, pageSize]);

    const thongKe = useMemo(() => {
        return {
            tong: dsDatBan.length,
            choXacNhan: dsDatBan.filter((x) => x.trangThai === "Chờ xác nhận").length,
            daXacNhan: dsDatBan.filter((x) => x.trangThai === "Đã xác nhận").length,
            daHuy: dsDatBan.filter((x) => x.trangThai === "Đã hủy").length,
        };
    }, [dsDatBan]);

    const capNhatTrangThai = async (id, trangThaiMoi) => {
        try {
            setDangCapNhat(id);

            await axiosClient.put(`/DatBan/${id}/trang-thai`, {
                trangThai: trangThaiMoi,
            });

            await loadData();
        } catch (error) {
            console.error("Lỗi cập nhật trạng thái đặt bàn:", error);
            alert(
                error?.response?.data?.message ||
                "Không cập nhật được trạng thái đặt bàn."
            );
        } finally {
            setDangCapNhat(null);
        }
    };

    const xoaLoc = () => {
        setSoDienThoaiLoc("");
        setTrangThaiLoc("");
        setTuKhoa("");
        setPageNumber(1);
    };

    return (
        <div className="datban-page">
            <div className="db-hero-card">
                <div className="page-header">
                    <div>
                        <p className="page-subtitle">Quản lý đặt bàn</p>
                        <h2 className="page-title">Đơn đặt bàn</h2>
                        <p className="page-desc">
                            Theo dõi lịch đặt bàn, xác nhận khách đến và xử lý các đơn hủy.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn-secondary-custom db-refresh-btn"
                        onClick={loadData}
                        disabled={dangTai}
                    >
                        <i className="bi bi-arrow-clockwise"></i>
                        <span>{dangTai ? "Đang tải..." : "Làm mới"}</span>
                    </button>
                </div>

                <div className="db-summary-grid">
                    <div className="db-summary-card">
                        <div className="db-summary-icon blue">
                            <i className="bi bi-journal-check"></i>
                        </div>
                        <div>
                            <p>Tổng đơn đặt bàn</p>
                            <h3>{thongKe.tong}</h3>
                        </div>
                    </div>

                    <div className="db-summary-card">
                        <div className="db-summary-icon yellow">
                            <i className="bi bi-hourglass-split"></i>
                        </div>
                        <div>
                            <p>Chờ xác nhận</p>
                            <h3>{thongKe.choXacNhan}</h3>
                        </div>
                    </div>

                    <div className="db-summary-card">
                        <div className="db-summary-icon green">
                            <i className="bi bi-patch-check-fill"></i>
                        </div>
                        <div>
                            <p>Đã xác nhận</p>
                            <h3>{thongKe.daXacNhan}</h3>
                        </div>
                    </div>

                    <div className="db-summary-card">
                        <div className="db-summary-icon red">
                            <i className="bi bi-x-circle-fill"></i>
                        </div>
                        <div>
                            <p>Đã hủy</p>
                            <h3>{thongKe.daHuy}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {loi && <div className="error-message">{loi}</div>}

            <div className="db-table-card">
                <div className="db-toolbar">
                    <div>
                        <h3>Danh sách đơn đặt bàn</h3>
                        <p className="db-toolbar-desc">
                            Hiển thị {dsDatBanPhanTrang.length} / {tongSoBanGhi} đơn
                        </p>
                    </div>

                    <div className="db-toolbar-actions">
                        <div className="db-search-box">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                placeholder="Tìm mã đơn, tên khách, số điện thoại..."
                                value={tuKhoa}
                                onChange={(e) => {
                                    setTuKhoa(e.target.value);
                                    setPageNumber(1);
                                }}
                            />
                        </div>

                        <input
                            className="db-filter-input"
                            type="text"
                            placeholder="Lọc theo số điện thoại"
                            value={soDienThoaiLoc}
                            onChange={(e) => {
                                setSoDienThoaiLoc(e.target.value);
                                setPageNumber(1);
                            }}
                        />

                        <select
                            className="db-filter-select"
                            value={trangThaiLoc}
                            onChange={(e) => {
                                setTrangThaiLoc(e.target.value);
                                setPageNumber(1);
                            }}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="Chờ xác nhận">Chờ xác nhận</option>
                            <option value="Đã xác nhận">Đã xác nhận</option>
                            <option value="Đã đến">Đã đến</option>
                            <option value="Đã hủy">Đã hủy</option>
                        </select>

                        <button
                            type="button"
                            className="btn-secondary-custom db-clear-btn"
                            onClick={xoaLoc}
                        >
                            Xóa lọc
                        </button>
                    </div>
                </div>

                <div className="table-wrapper db-table-wrapper">
                    <table className="custom-table db-custom-table">
                        <thead>
                            <tr>
                                <th>Mã đặt bàn</th>
                                <th>Bàn</th>
                                <th>Khách hàng</th>
                                <th>Số điện thoại</th>
                                <th>Thời gian đặt</th>
                                <th>Số người</th>
                                <th>Trạng thái</th>
                                <th>Ghi chú</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dangTai ? (
                                <tr>
                                    <td colSpan="9" className="db-empty-cell">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : dsDatBanPhanTrang.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="db-empty-cell">
                                        Không có đơn đặt bàn nào phù hợp.
                                    </td>
                                </tr>
                            ) : (
                                dsDatBanPhanTrang.map((item) => (
                                    <tr key={item.maDatBan}>
                                        <td>
                                            <span className="db-order-id">
                                                #{item.maDatBan}
                                            </span>
                                        </td>
                                        <td>{item.tenBan || `Bàn ${item.maBan}`}</td>
                                        <td>{item.tenKhachHang}</td>
                                        <td>{item.soDienThoai}</td>
                                        <td>{dinhDangThoiGian(item.thoiGianDat)}</td>
                                        <td>{item.soNguoi}</td>
                                        <td>
                                            <span
                                                className={`status db-status-pill ${getStatusClass(
                                                    item.trangThai
                                                )}`}
                                            >
                                                {item.trangThai}
                                            </span>
                                        </td>
                                        <td>{item.ghiChu || "-"}</td>
                                        <td>
                                            <div className="table-actions db-table-actions">
                                                <button
                                                    type="button"
                                                    className="btn-edit"
                                                    onClick={() =>
                                                        capNhatTrangThai(item.maDatBan, "Đã xác nhận")
                                                    }
                                                    disabled={dangCapNhat === item.maDatBan}
                                                >
                                                    Xác nhận
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn-secondary-custom"
                                                    onClick={() =>
                                                        capNhatTrangThai(item.maDatBan, "Đã đến")
                                                    }
                                                    disabled={dangCapNhat === item.maDatBan}
                                                >
                                                    Đã đến
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn-delete"
                                                    onClick={() =>
                                                        capNhatTrangThai(item.maDatBan, "Đã hủy")
                                                    }
                                                    disabled={dangCapNhat === item.maDatBan}
                                                >
                                                    Hủy
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ marginTop: "18px" }}>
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

export default NVDatBanPage;