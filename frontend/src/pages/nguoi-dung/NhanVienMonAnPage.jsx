import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/NhanVienMonAnPage.css";

function NhanVienMonAnPage() {
    const [dsMonAn, setDsMonAn] = useState([]);
    const [dsBan, setDsBan] = useState([]);
    const [dangTai, setDangTai] = useState(true);
    const [dangTaoDon, setDangTaoDon] = useState(false);
    const [loi, setLoi] = useState("");

    const [tuKhoa, setTuKhoa] = useState("");
    const [danhMucChon, setDanhMucChon] = useState("tat-ca");
    const [banChon, setBanChon] = useState("");
    const [tenKhach, setTenKhach] = useState("");
    const [ghiChuDon, setGhiChuDon] = useState("");
    const [tienKhachTra, setTienKhachTra] = useState("");

    const [gioTam, setGioTam] = useState([]);

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
    const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");

    const layGiaTri = (obj, camelKey, pascalKey) => {
        if (!obj) return undefined;
        if (obj[camelKey] !== undefined) return obj[camelKey];
        return obj[pascalKey];
    };

    const layUrlAnh = (duongDanAnh) => {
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

    const dinhDangTien = (value) =>
        Number(value || 0).toLocaleString("vi-VN") + "đ";

    const chuanHoaMonAn = (item) => ({
        maMon: layGiaTri(item, "maMon", "MaMon"),
        tenMon: layGiaTri(item, "tenMon", "TenMon"),
        maDanhMuc: layGiaTri(item, "maDanhMuc", "MaDanhMuc"),
        tenDanhMuc:
            layGiaTri(item, "tenDanhMuc", "TenDanhMuc") ||
            item.danhMucMon?.tenDanhMuc ||
            item.DanhMucMon?.TenDanhMuc ||
            "Khác",
        donGia: layGiaTri(item, "donGia", "DonGia"),
        moTa: layGiaTri(item, "moTa", "MoTa"),
        hinhAnh: layGiaTri(item, "hinhAnh", "HinhAnh"),
        conBan: layGiaTri(item, "conBan", "ConBan") ?? true,
    });

    const chuanHoaBan = (item) => ({
        maBan: layGiaTri(item, "maBan", "MaBan"),
        tenBan: layGiaTri(item, "tenBan", "TenBan"),
        trangThai: layGiaTri(item, "trangThai", "TrangThai") || "Trống",
    });

    const loadData = async () => {
        setDangTai(true);
        setLoi("");

        try {
            const [resMonAn, resBan] = await Promise.all([
                axiosClient.get("/MonAn/phan-trang", {
                    params: { pageNumber: 1, pageSize: 200 },
                }),
                axiosClient.get("/BanAn"),
            ]);

            const dataMonAn = resMonAn?.data;
            const listMonAn = dataMonAn?.duLieu ?? dataMonAn?.DuLieu ?? dataMonAn ?? [];
            const listBan = resBan?.data ?? [];

            setDsMonAn(Array.isArray(listMonAn) ? listMonAn.map(chuanHoaMonAn) : []);
            setDsBan(Array.isArray(listBan) ? listBan.map(chuanHoaBan) : []);
        } catch (error) {
            console.error("Lỗi tải dữ liệu:", error);
            setDsMonAn([]);
            setDsBan([]);
            setLoi("Không tải được dữ liệu món ăn hoặc bàn ăn.");
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const dsDanhMuc = useMemo(() => {
        const map = new Map();

        dsMonAn.forEach((item) => {
            const maDanhMuc = item.maDanhMuc ?? "khac";
            const tenDanhMuc = item.tenDanhMuc || "Khác";

            if (!map.has(String(maDanhMuc))) {
                map.set(String(maDanhMuc), {
                    maDanhMuc: String(maDanhMuc),
                    tenDanhMuc,
                });
            }
        });

        return Array.from(map.values());
    }, [dsMonAn]);

    const dsMonLoc = useMemo(() => {
        return dsMonAn.filter((item) => {
            const khopTuKhoa =
                !tuKhoa.trim() ||
                item.tenMon?.toLowerCase().includes(tuKhoa.trim().toLowerCase()) ||
                item.moTa?.toLowerCase().includes(tuKhoa.trim().toLowerCase());

            const khopDanhMuc =
                danhMucChon === "tat-ca" ||
                String(item.maDanhMuc) === String(danhMucChon);

            return khopTuKhoa && khopDanhMuc;
        });
    }, [dsMonAn, tuKhoa, danhMucChon]);

    const themMonVaoDon = (mon) => {
        if (!mon.conBan) return;

        setGioTam((prev) => {
            const index = prev.findIndex((x) => x.maMon === mon.maMon);

            if (index !== -1) {
                const clone = [...prev];
                clone[index] = {
                    ...clone[index],
                    soLuong: clone[index].soLuong + 1,
                };
                return clone;
            }

            return [
                ...prev,
                {
                    maMon: mon.maMon,
                    tenMon: mon.tenMon,
                    donGia: mon.donGia,
                    soLuong: 1,
                    ghiChu: "",
                },
            ];
        });
    };

    const capNhatSoLuong = (maMon, delta) => {
        setGioTam((prev) =>
            prev
                .map((item) =>
                    item.maMon === maMon
                        ? { ...item, soLuong: item.soLuong + delta }
                        : item
                )
                .filter((item) => item.soLuong > 0)
        );
    };

    const capNhatGhiChuMon = (maMon, value) => {
        setGioTam((prev) =>
            prev.map((item) =>
                item.maMon === maMon ? { ...item, ghiChu: value } : item
            )
        );
    };

    const xoaMonKhoiDon = (maMon) => {
        setGioTam((prev) => prev.filter((item) => item.maMon !== maMon));
    };

    const tongSoLuong = useMemo(
        () => gioTam.reduce((sum, item) => sum + item.soLuong, 0),
        [gioTam]
    );

    const tongTien = useMemo(
        () => gioTam.reduce((sum, item) => sum + item.soLuong * item.donGia, 0),
        [gioTam]
    );

    const tienThoiLai = useMemo(() => {
        const tra = Number(tienKhachTra) || 0;
        return tra > tongTien ? tra - tongTien : 0;
    }, [tienKhachTra, tongTien]);

    const taoDon = async () => {
        if (!banChon) {
            alert("Vui lòng chọn bàn.");
            return;
        }

        if (gioTam.length === 0) {
            alert("Chưa có món nào trong đơn.");
            return;
        }

        try {
            setDangTaoDon(true);

            const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

            const payload = {
                maBan: Number(banChon),
                maNguoiDung:
                    currentUser?.maNguoiDung ??
                    currentUser?.MaNguoiDung ??
                    null,
                ghiChu: ghiChuDon,
                tienKhachTra: Number(tienKhachTra) || 0,
                tienThoiLai: tienThoiLai,
                chiTietMonAn: gioTam.map((item) => ({
                    maMon: item.maMon,
                    soLuong: item.soLuong,
                    ghiChu: item.ghiChu || "",
                })),
            };

            const res = await axiosClient.post("/DonHang/dat-mon", payload);

            alert(res?.data?.message || "Tạo đơn thành công.");

            setGioTam([]);
            setTenKhach("");
            setGhiChuDon("");
            setBanChon("");
            setTienKhachTra("");

            await loadData();
        } catch (error) {
            console.error("Lỗi tạo đơn:", error);
            alert(
                error?.response?.data?.message ||
                "Không tạo được đơn hàng."
            );
        } finally {
            setDangTaoDon(false);
        }
    };

    return (
        <div className="nvma-page">
            <div className="nvma-header">
                <div>
                    <p className="nvma-subtitle">Nhân viên tạo đơn</p>
                    <h1 className="nvma-title">Chọn món cho khách hàng</h1>
                </div>

                <div className="nvma-header-stats">
                    <span>{dsMonLoc.length} món hiển thị</span>
                    <span>{tongSoLuong} món trong đơn</span>
                </div>
            </div>

            {loi && <div className="nvma-alert">{loi}</div>}

            <div className="nvma-layout">
                <div className="nvma-left">
                    <div className="nvma-filter-box">
                        <div className="nvma-search">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                placeholder="Tìm món ăn..."
                                value={tuKhoa}
                                onChange={(e) => setTuKhoa(e.target.value)}
                            />
                        </div>

                        <div className="nvma-categories">
                            <button
                                className={danhMucChon === "tat-ca" ? "active" : ""}
                                onClick={() => setDanhMucChon("tat-ca")}
                                type="button"
                            >
                                Tất cả
                            </button>

                            {dsDanhMuc.map((dm) => (
                                <button
                                    key={dm.maDanhMuc}
                                    className={
                                        String(danhMucChon) === String(dm.maDanhMuc)
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() => setDanhMucChon(dm.maDanhMuc)}
                                    type="button"
                                >
                                    {dm.tenDanhMuc}
                                </button>
                            ))}
                        </div>
                    </div>

                    {dangTai ? (
                        <div className="nvma-empty">Đang tải món ăn...</div>
                    ) : dsMonLoc.length === 0 ? (
                        <div className="nvma-empty">Không có món ăn nào.</div>
                    ) : (
                        <div className="nvma-grid">
                            {dsMonLoc.map((mon) => (
                                <div
                                    key={mon.maMon}
                                    className={`nvma-card ${!mon.conBan ? "disabled" : ""}`}
                                >
                                    <div className="nvma-card-image">
                                        {mon.hinhAnh ? (
                                            <img
                                                src={layUrlAnh(mon.hinhAnh)}
                                                alt={mon.tenMon}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = "/images/default.png";
                                                }}
                                            />
                                        ) : (
                                            <div className="nvma-no-image">
                                                <i className="bi bi-image"></i>
                                            </div>
                                        )}
                                    </div>

                                    <div className="nvma-card-body">
                                        <div className="nvma-card-top">
                                            <span className="nvma-badge">
                                                {mon.tenDanhMuc || "Khác"}
                                            </span>
                                            {!mon.conBan && (
                                                <span className="nvma-badge out">Hết món</span>
                                            )}
                                        </div>

                                        <h3>{mon.tenMon}</h3>

                                        <div className="nvma-card-bottom">
                                            <strong>{dinhDangTien(mon.donGia)}</strong>
                                            <button
                                                type="button"
                                                onClick={() => themMonVaoDon(mon)}
                                                disabled={!mon.conBan}
                                            >
                                                <i className="bi bi-plus-circle-fill"></i>
                                                Thêm món
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="nvma-right">
                    <div className="nvma-order-box">
                        <h2>Tạo đơn cho khách</h2>

                        <div className="nvma-form-group">
                            <label>Bàn</label>
                            <select
                                value={banChon}
                                onChange={(e) => setBanChon(e.target.value)}
                            >
                                <option value="">-- Chọn bàn --</option>
                                {dsBan.map((ban) => (
                                    <option key={ban.maBan} value={ban.maBan}>
                                        {ban.tenBan} - {ban.trangThai}
                                    </option>
                                ))}
                            </select>
                        </div>



                        <div className="nvma-form-group">
                            <label>Ghi chú đơn</label>
                            <textarea
                                rows="3"
                                placeholder="Ví dụ: Khách ăn ít cay..."
                                value={ghiChuDon}
                                onChange={(e) => setGhiChuDon(e.target.value)}
                            />
                        </div>

                        <div className="nvma-form-group">
                            <label>Tiền khách trả</label>
                            <input
                                type="text"
                                placeholder="Nhập số tiền..."
                                value={tienKhachTra ? Number(tienKhachTra).toLocaleString("vi-VN") : ""}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    setTienKhachTra(val);
                                }}
                            />
                        </div>

                        <div className="nvma-order-list">
                            {gioTam.length === 0 ? (
                                <div className="nvma-empty small">
                                    Chưa có món nào trong đơn.
                                </div>
                            ) : (
                                gioTam.map((item) => (
                                    <div key={item.maMon} className="nvma-order-item">
                                        <div className="nvma-order-item-top">
                                            <div>
                                                <h4>{item.tenMon}</h4>
                                                <span>{dinhDangTien(item.donGia)}</span>
                                            </div>

                                            <button
                                                type="button"
                                                className="remove-btn"
                                                onClick={() => xoaMonKhoiDon(item.maMon)}
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>

                                        <div className="nvma-order-controls">
                                            <button
                                                type="button"
                                                onClick={() => capNhatSoLuong(item.maMon, -1)}
                                            >
                                                -
                                            </button>
                                            <span>{item.soLuong}</span>
                                            <button
                                                type="button"
                                                onClick={() => capNhatSoLuong(item.maMon, 1)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <input
                                            type="text"
                                            placeholder="Ghi chú món..."
                                            value={item.ghiChu}
                                            onChange={(e) =>
                                                capNhatGhiChuMon(item.maMon, e.target.value)
                                            }
                                        />

                                        <div className="nvma-order-line-total">
                                            Thành tiền:{" "}
                                            <strong>
                                                {dinhDangTien(item.soLuong * item.donGia)}
                                            </strong>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="nvma-summary">
                            <div>
                                <span>Tổng số lượng</span>
                                <strong>{tongSoLuong}</strong>
                            </div>
                            <div>
                                <span>Tổng tiền</span>
                                <strong>{dinhDangTien(tongTien)}</strong>
                            </div>
                            {Number(tienKhachTra) > 0 && (
                                <div className="nvma-change">
                                    <span>Tiền thối lại</span>
                                    <strong style={{ color: "#059669" }}>{dinhDangTien(tienThoiLai)}</strong>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="nvma-submit"
                            onClick={taoDon}
                            disabled={dangTaoDon}
                        >
                            <i className="bi bi-receipt-cutoff"></i>
                            {dangTaoDon
                                ? "Đang xử lý..."
                                : Number(tienKhachTra) >= tongTien && tongTien > 0
                                    ? "Tạo đơn & Thanh toán"
                                    : "Tạo đơn phục vụ"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default NhanVienMonAnPage;