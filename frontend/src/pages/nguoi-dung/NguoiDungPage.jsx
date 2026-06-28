import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";
import Pagination from "../../components/common/Pagination";
import { layGiaTri, dinhDangThoiGian } from "../../utils/helpers";
import "../../styles/NguoiDung.css";

function NguoiDungPage() {
    const [dsNguoiDung, setDsNguoiDung] = useState([]);
    const [dsVaiTro, setDsVaiTro] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

    const [keywordInput, setKeywordInput] = useState("");
    const [keyword, setKeyword] = useState("");
    const [locVaiTro, setLocVaiTro] = useState("");
    const [locTrangThai, setLocTrangThai] = useState("");

    const [formData, setFormData] = useState({
        maNguoiDung: 0,
        hoTen: "",
        tenDangNhap: "",
        matKhau: "",
        soDienThoai: "",
        email: "",
        diaChi: "",
        maVaiTro: "",
        trangThai: true,
    });

    const taoDanhSachTrang = () => {
        const dsTrang = [];
        const batDau = Math.max(1, pageNumber - 2);
        const ketThuc = Math.min(tongSoTrang, pageNumber + 2);

        for (let i = batDau; i <= ketThuc; i++) {
            dsTrang.push(i);
        }

        return dsTrang;
    };

    const loadVaiTro = async () => {
        try {
            const res = await axiosClient.get("/VaiTro");
            setDsVaiTro(res.data || []);
        } catch (error) {
            console.error("Lỗi tải vai trò:", error);
        }
    };

    const loadNguoiDung = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/NguoiDung/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword,
                    maVaiTro: locVaiTro || undefined,
                    trangThai:
                        locTrangThai === ""
                            ? undefined
                            : locTrangThai === "true",
                },
            });

            const data = res.data || {};

            setDsNguoiDung(data.duLieu ?? data.DuLieu ?? []);
            setTongSoTrang(data.tongSoTrang ?? data.TongSoTrang ?? 1);
            setTongSoBanGhi(data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0);
        } catch (error) {
            console.error("Lỗi tải người dùng:", error);
            setLoi("Không tải được dữ liệu người dùng.");
            setDsNguoiDung([]);
            setTongSoTrang(1);
            setTongSoBanGhi(0);
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadVaiTro();
    }, []);

    useEffect(() => {
        loadNguoiDung();
    }, [pageNumber, pageSize, keyword, locVaiTro, locTrangThai]);

    const tongHoatDong = useMemo(() => {
        return dsNguoiDung.filter((x) => layGiaTri(x, "trangThai", "TrangThai")).length;
    }, [dsNguoiDung]);

    const tongNgungHoatDong = useMemo(() => {
        return dsNguoiDung.filter((x) => !layGiaTri(x, "trangThai", "TrangThai")).length;
    }, [dsNguoiDung]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]:
                type === "checkbox"
                    ? checked
                    : name === "maVaiTro"
                        ? value === ""
                            ? ""
                            : Number(value)
                        : value,
        }));
    };

    const resetForm = () => {
        setFormData({
            maNguoiDung: 0,
            hoTen: "",
            tenDangNhap: "",
            matKhau: "",
            soDienThoai: "",
            email: "",
            diaChi: "",
            maVaiTro: "",
            trangThai: true,
        });
        setLoi("");
        setThongBao("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoi("");
            setThongBao("");

            const payload = {
                hoTen: formData.hoTen,
                tenDangNhap: formData.tenDangNhap,
                matKhau: formData.matKhau,
                soDienThoai: formData.soDienThoai,
                email: formData.email,
                diaChi: formData.diaChi,
                maVaiTro: formData.maVaiTro,
                trangThai: formData.trangThai,
            };

            if (formData.maNguoiDung === 0) {
                await axiosClient.post("/NguoiDung", payload);
                setThongBao("Thêm người dùng thành công.");
            } else {
                await axiosClient.put(`/NguoiDung/${formData.maNguoiDung}`, payload);
                setThongBao("Cập nhật người dùng thành công.");
            }

            resetForm();
            loadNguoiDung();
        } catch (error) {
            console.error("Lỗi lưu người dùng:", error);
            setLoi(error?.response?.data?.message || "Lưu người dùng thất bại.");
        }
    };

    const handleEdit = (item) => {
        setFormData({
            maNguoiDung: layGiaTri(item, "maNguoiDung", "MaNguoiDung") || 0,
            hoTen: layGiaTri(item, "hoTen", "HoTen") || "",
            tenDangNhap: layGiaTri(item, "tenDangNhap", "TenDangNhap") || "",
            matKhau: "",
            soDienThoai: layGiaTri(item, "soDienThoai", "SoDienThoai") || "",
            email: layGiaTri(item, "email", "Email") || "",
            diaChi: layGiaTri(item, "diaChi", "DiaChi") || "",
            maVaiTro: layGiaTri(item, "maVaiTro", "MaVaiTro") || "",
            trangThai: layGiaTri(item, "trangThai", "TrangThai") ?? true,
        });

        setLoi("");
        setThongBao("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleToggleTrangThai = async (id, trangThaiHienTai) => {
        const trangThaiMoi = !trangThaiHienTai;
        const tieuDe = trangThaiMoi ? "kích hoạt" : "vô hiệu hóa";
        const xacNhan = window.confirm(`Bạn có chắc muốn ${tieuDe} người dùng này không?`);
        if (!xacNhan) return;

        try {
            setLoi("");
            setThongBao("");

            await axiosClient.put(`/NguoiDung/${id}/trang-thai`, { trangThai: trangThaiMoi });
            setThongBao(`${trangThaiMoi ? "Kích hoạt" : "Vô hiệu hóa"} người dùng thành công.`);

            loadNguoiDung();
        } catch (error) {
            console.error(`Lỗi ${tieuDe} người dùng:`, error);
            setLoi(
                error?.response?.data?.message || `${trangThaiMoi ? "Kích hoạt" : "Vô hiệu hóa"} người dùng thất bại.`
            );
        }
    };

    const handleTimKiem = () => {
        setPageNumber(1);
        setKeyword(keywordInput.trim());
    };

    const handleNhapTimKiem = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleTimKiem();
        }
    };

    const formatNgay = (ngay) => {
        if (!ngay) return "---";
        const date = new Date(ngay);
        return date.toLocaleDateString("vi-VN");
    };

    return (
        <div className="nguoidung-page">
            <div className="nguoidung-top">
                <div>
                    <p className="page-subtitle">Quản trị hệ thống</p>
                    <h2 className="page-title">Người dùng</h2>
                    <p className="page-desc">
                        Quản lý tài khoản, vai trò và trạng thái hoạt động của người dùng.
                    </p>
                </div>

                <div className="stats-row">
                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon blue">
                                <i className="bi bi-people-fill"></i>
                            </span>
                        </div>
                        <p>Tổng người dùng</p>
                        <h3>{tongSoBanGhi}</h3>
                    </div>

                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon green">
                                <i className="bi bi-person-check-fill"></i>
                            </span>
                        </div>
                        <p>Hoạt động (trang này)</p>
                        <h3>{tongHoatDong}</h3>
                    </div>

                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon red">
                                <i className="bi bi-person-x-fill"></i>
                            </span>
                        </div>
                        <p>Ngưng hoạt động (trang này)</p>
                        <h3>{tongNgungHoatDong}</h3>
                    </div>
                </div>
            </div>

            {loi && (
                <div className="form-error">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <span>{loi}</span>
                </div>
            )}

            {thongBao && (
                <div className="form-success">
                    <i className="bi bi-check-circle-fill"></i>
                    <span>{thongBao}</span>
                </div>
            )}

            <div className="nguoidung-layout">
                <div className="nguoidung-form-card">
                    <div className="card-title-row">
                        <h3>
                            <i className="bi bi-person-vcard-fill"></i>
                            <span>
                                {formData.maNguoiDung === 0
                                    ? "Thêm người dùng"
                                    : "Cập nhật người dùng"}
                            </span>
                        </h3>

                        {formData.maNguoiDung !== 0 && (
                            <span className="edit-badge">
                                <i className="bi bi-pencil-square"></i>
                                <span>Đang sửa #{formData.maNguoiDung}</span>
                            </span>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="nguoidung-form">
                        <div className="form-group">
                            <label>Họ tên</label>
                            <input
                                type="text"
                                name="hoTen"
                                value={formData.hoTen}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Tên đăng nhập</label>
                            <input
                                type="text"
                                name="tenDangNhap"
                                value={formData.tenDangNhap}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                {formData.maNguoiDung === 0
                                    ? "Mật khẩu"
                                    : "Mật khẩu mới"}
                            </label>
                            <input
                                type="password"
                                name="matKhau"
                                value={formData.matKhau}
                                onChange={handleChange}
                                placeholder={
                                    formData.maNguoiDung === 0
                                        ? "Nhập mật khẩu"
                                        : "Để trống nếu không đổi"
                                }
                                required={formData.maNguoiDung === 0}
                            />
                        </div>

                        <div className="form-group">
                            <label>Số điện thoại</label>
                            <input
                                type="text"
                                name="soDienThoai"
                                value={formData.soDienThoai}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Vai trò</label>
                            <select
                                name="maVaiTro"
                                value={formData.maVaiTro}
                                onChange={handleChange}
                                required
                            >
                                <option value="">-- Chọn vai trò --</option>
                                {dsVaiTro.map((item) => {
                                    const maVaiTro = layGiaTri(item, "maVaiTro", "MaVaiTro");
                                    const tenVaiTro = layGiaTri(item, "tenVaiTro", "TenVaiTro");

                                    return (
                                        <option key={maVaiTro} value={maVaiTro}>
                                            {tenVaiTro}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div className="form-group form-group-full">
                            <label>Địa chỉ</label>
                            <input
                                type="text"
                                name="diaChi"
                                value={formData.diaChi}
                                onChange={handleChange}
                                placeholder="Nhập địa chỉ"
                            />
                        </div>

                        <div className="form-group form-group-full checkbox-row">
                            <label>
                                <input
                                    type="checkbox"
                                    name="trangThai"
                                    checked={formData.trangThai}
                                    onChange={handleChange}
                                />
                                <span>Đang hoạt động</span>
                            </label>
                        </div>

                        <div className="form-actions form-group-full">
                            <button type="submit" className="btn-primary-custom">
                                <i className={`bi ${formData.maNguoiDung === 0 ? "bi-person-plus-fill" : "bi-save2-fill"}`}></i>
                                <span>
                                    {formData.maNguoiDung === 0 ? "Thêm người dùng" : "Cập nhật"}
                                </span>
                            </button>

                            <button
                                type="button"
                                className="btn-secondary-custom"
                                onClick={resetForm}
                            >
                                <i className="bi bi-arrow-clockwise"></i>
                                <span>Làm mới</span>
                            </button>
                        </div>
                    </form>
                </div>

                <div className="nguoidung-table-card">
                    <div className="table-toolbar">
                        <div>
                            <h3 className="table-title">
                                <i className="bi bi-table"></i>
                                <span>Danh sách người dùng</span>
                            </h3>
                            <p>
                                Hiển thị {dsNguoiDung.length} / {tongSoBanGhi} người dùng
                            </p>
                        </div>

                        <div className="toolbar-actions">
                            <div className="search-box">
                                <i className="bi bi-search"></i>
                                <input
                                    type="text"
                                    placeholder="Tìm theo họ tên, tên đăng nhập, email..."
                                    value={keywordInput}
                                    onChange={(e) => setKeywordInput(e.target.value)}
                                    onKeyDown={handleNhapTimKiem}
                                />
                            </div>

                            <button
                                type="button"
                                className="btn-secondary-custom"
                                onClick={handleTimKiem}
                            >
                                <i className="bi bi-search"></i>
                                <span>Tìm</span>
                            </button>

                            <select
                                className="filter-select"
                                value={locVaiTro}
                                onChange={(e) => {
                                    setLocVaiTro(e.target.value);
                                    setPageNumber(1);
                                }}
                            >
                                <option value="">Tất cả vai trò</option>
                                {dsVaiTro.map((item) => {
                                    const maVaiTro = layGiaTri(item, "maVaiTro", "MaVaiTro");
                                    const tenVaiTro = layGiaTri(item, "tenVaiTro", "TenVaiTro");

                                    return (
                                        <option key={maVaiTro} value={maVaiTro}>
                                            {tenVaiTro}
                                        </option>
                                    );
                                })}
                            </select>

                            <select
                                className="filter-select"
                                value={locTrangThai}
                                onChange={(e) => {
                                    setLocTrangThai(e.target.value);
                                    setPageNumber(1);
                                }}
                            >
                                <option value="">Tất cả trạng thái</option>
                                <option value="true">Đang hoạt động</option>
                                <option value="false">Ngưng hoạt động</option>
                            </select>
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="custom-table">
                            <thead>
                                <tr>
                                    <th>Mã</th>
                                    <th>Họ tên</th>
                                    <th>Tên đăng nhập</th>
                                    <th>Vai trò</th>
                                    <th>Liên hệ</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dangTai ? (
                                    <tr>
                                        <td colSpan="8" className="empty-cell">
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>
                                ) : dsNguoiDung.length > 0 ? (
                                    dsNguoiDung.map((item) => {
                                        const maNguoiDung = layGiaTri(
                                            item,
                                            "maNguoiDung",
                                            "MaNguoiDung"
                                        );
                                        const hoTen = layGiaTri(item, "hoTen", "HoTen");
                                        const tenDangNhap = layGiaTri(
                                            item,
                                            "tenDangNhap",
                                            "TenDangNhap"
                                        );
                                        const tenVaiTro = layGiaTri(
                                            item,
                                            "tenVaiTro",
                                            "TenVaiTro"
                                        );
                                        const soDienThoai = layGiaTri(
                                            item,
                                            "soDienThoai",
                                            "SoDienThoai"
                                        );
                                        const email = layGiaTri(item, "email", "Email");
                                        const trangThai = layGiaTri(
                                            item,
                                            "trangThai",
                                            "TrangThai"
                                        );
                                        const ngayTao = layGiaTri(item, "ngayTao", "NgayTao");

                                        return (
                                            <tr key={maNguoiDung}>
                                                <td>#{maNguoiDung}</td>
                                                <td>{hoTen}</td>
                                                <td>{tenDangNhap}</td>
                                                <td>{tenVaiTro || "---"}</td>
                                                <td>
                                                    <div>{soDienThoai || "---"}</div>
                                                    <div className="sub-text">{email || "---"}</div>
                                                </td>
                                                <td>
                                                    <span
                                                        className={
                                                            trangThai
                                                                ? "status on"
                                                                : "status off"
                                                        }
                                                    >
                                                        {trangThai
                                                            ? "Đang hoạt động"
                                                            : "Ngưng hoạt động"}
                                                    </span>
                                                </td>
                                                <td>{dinhDangThoiGian(ngayTao)}</td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button
                                                            type="button"
                                                            className="btn-edit"
                                                            onClick={() => handleEdit(item)}
                                                        >
                                                            <i className="bi bi-pencil-square"></i>
                                                            <span>Sửa</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={trangThai ? "btn-delete" : "btn-activate"}
                                                            onClick={() => handleToggleTrangThai(maNguoiDung, trangThai)}
                                                        >
                                                            <i className={trangThai ? "bi bi-person-x-fill" : "bi bi-person-check-fill"}></i>
                                                            <span>{trangThai ? "Vô hiệu hóa" : "Kích hoạt"}</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="empty-cell">
                                            Không có dữ liệu người dùng
                                        </td>
                                    </tr>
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
        </div>
    );
}

export default NguoiDungPage;