import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../api/axiosClient";
import Pagination from "../../components/common/Pagination";
import "../../styles/MonAn.css";

function MonAnPage() {
    const [dsMonAn, setDsMonAn] = useState([]);
    const [dsDanhMuc, setDsDanhMuc] = useState([]);
    const [tuKhoaInput, setTuKhoaInput] = useState("");
    const [tuKhoa, setTuKhoa] = useState("");
    const [locDanhMuc, setLocDanhMuc] = useState("");
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");
    const [dangTai, setDangTai] = useState(false);

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

    const [fileAnh, setFileAnh] = useState(null);
    const [tenFileAnh, setTenFileAnh] = useState("");
    const [previewAnh, setPreviewAnh] = useState("");

    const [formData, setFormData] = useState({
        maMon: 0,
        tenMon: "",
        maDanhMuc: "",
        donGia: 0,
        moTa: "",
        conBan: true,
    });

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

    const taoDanhSachTrang = () => {
        const dsTrang = [];
        const batDau = Math.max(1, pageNumber - 2);
        const ketThuc = Math.min(tongSoTrang, pageNumber + 2);

        for (let i = batDau; i <= ketThuc; i++) {
            dsTrang.push(i);
        }

        return dsTrang;
    };

    const loadDanhMuc = async () => {
        try {
            const res = await axiosClient.get("/DanhMucMon");
            setDsDanhMuc(res.data || []);
        } catch (error) {
            console.error("Lỗi tải danh mục:", error);
        }
    };

    const loadMonAn = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/MonAn/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword: tuKhoa,
                    maDanhMuc: locDanhMuc || undefined,
                },
            });

            const data = res.data || {};

            setDsMonAn(data.duLieu ?? data.DuLieu ?? []);
            setTongSoTrang(data.tongSoTrang ?? data.TongSoTrang ?? 1);
            setTongSoBanGhi(data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0);
        } catch (error) {
            console.error("Lỗi tải món ăn:", error);
            setLoi("Không tải được dữ liệu món ăn.");
            setDsMonAn([]);
            setTongSoTrang(1);
            setTongSoBanGhi(0);
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadDanhMuc();
    }, []);

    useEffect(() => {
        loadMonAn();
    }, [pageNumber, pageSize, tuKhoa, locDanhMuc]);

    const tongMon = tongSoBanGhi;

    const monConBan = useMemo(() => {
        return dsMonAn.filter((x) => layGiaTri(x, "conBan", "ConBan")).length;
    }, [dsMonAn]);

    const monNgungBan = useMemo(() => {
        return dsMonAn.filter((x) => !layGiaTri(x, "conBan", "ConBan")).length;
    }, [dsMonAn]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]:
                type === "checkbox"
                    ? checked
                    : name === "donGia"
                        ? Number(value)
                        : name === "maDanhMuc"
                            ? value === ""
                                ? ""
                                : Number(value)
                            : value,
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setLoi("Vui lòng chọn đúng file ảnh.");
            return;
        }

        setFileAnh(file);
        setTenFileAnh(file.name);
        setPreviewAnh(URL.createObjectURL(file));
        setLoi("");
    };

    const xoaAnhDaChon = () => {
        setFileAnh(null);
        setTenFileAnh("");
        setPreviewAnh("");
    };

    const resetForm = () => {
        setFormData({
            maMon: 0,
            tenMon: "",
            maDanhMuc: "",
            donGia: 0,
            moTa: "",
            conBan: true,
        });

        setFileAnh(null);
        setTenFileAnh("");
        setPreviewAnh("");
        setLoi("");
        setThongBao("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoi("");
            setThongBao("");

            const data = new FormData();
            data.append("TenMon", formData.tenMon);
            data.append("MaDanhMuc", formData.maDanhMuc);
            data.append("DonGia", formData.donGia);
            data.append("MoTa", formData.moTa || "");
            data.append("ConBan", formData.conBan);

            if (fileAnh) {
                data.append("FileAnh", fileAnh);
            }

            if (formData.maMon === 0) {
                await axiosClient.post("/MonAn", data, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                setThongBao("Thêm món ăn thành công.");
            } else {
                await axiosClient.put(`/MonAn/${formData.maMon}`, data, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                setThongBao("Cập nhật món ăn thành công.");
            }

            resetForm();
            loadMonAn();
        } catch (error) {
            console.error("Lỗi lưu món ăn:", error);
            setLoi("Lưu món ăn thất bại. Kiểm tra lại dữ liệu hoặc file ảnh.");
        }
    };

    const handleEdit = (item) => {
        setFormData({
            maMon: layGiaTri(item, "maMon", "MaMon") || 0,
            tenMon: layGiaTri(item, "tenMon", "TenMon") || "",
            maDanhMuc: layGiaTri(item, "maDanhMuc", "MaDanhMuc") || "",
            donGia: layGiaTri(item, "donGia", "DonGia") || 0,
            moTa: layGiaTri(item, "moTa", "MoTa") || "",
            conBan: layGiaTri(item, "conBan", "ConBan") ?? true,
        });

        setFileAnh(null);
        setTenFileAnh("");
        setPreviewAnh(layUrlAnh(layGiaTri(item, "hinhAnh", "HinhAnh") || ""));
        setLoi("");
        setThongBao("");

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleToggleConBan = async (id, conBanHienTai) => {
        const conBanMoi = !conBanHienTai;
        const tieuDe = conBanMoi ? "mở bán lại" : "ngừng bán";
        const xacNhan = window.confirm(`Bạn có chắc muốn ${tieuDe} món ăn này không?`);
        if (!xacNhan) return;

        try {
            setLoi("");
            setThongBao("");

            await axiosClient.put(`/MonAn/${id}/con-ban`, { conBan: conBanMoi });
            setThongBao(`${conBanMoi ? "Mở bán" : "Ngừng bán"} món ăn thành công.`);
            loadMonAn();
        } catch (error) {
            console.error("Lỗi cập nhật trạng thái bán món ăn:", error);
            setLoi(error?.response?.data?.message || "Cập nhật trạng thái thất bại.");
        }
    };

    const handleTimKiem = () => {
        setPageNumber(1);
        setTuKhoa(tuKhoaInput.trim());
    };

    const handleNhapTimKiem = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleTimKiem();
        }
    };

    return (
        <div className="monan-page">
            <div className="monan-top">
                <div>
                    <p className="page-subtitle">Quản lý thực đơn</p>
                    <h2 className="page-title">Món ăn</h2>
                    <p className="page-desc">
                        Thêm mới, chỉnh sửa và theo dõi tình trạng món ăn trong quán.
                    </p>
                </div>

                <div className="stats-row">
                    <div className="mini-card">
                        <div className="mini-icon blue">
                            <i className="bi bi-card-checklist"></i>
                        </div>
                        <div>
                            <p>Tổng món</p>
                            <h3>{tongMon}</h3>
                        </div>
                    </div>

                    <div className="mini-card">
                        <div className="mini-icon green">
                            <i className="bi bi-check-circle-fill"></i>
                        </div>
                        <div>
                            <p>Còn bán (trang này)</p>
                            <h3>{monConBan}</h3>
                        </div>
                    </div>

                    <div className="mini-card">
                        <div className="mini-icon red">
                            <i className="bi bi-x-circle-fill"></i>
                        </div>
                        <div>
                            <p>Ngừng bán (trang này)</p>
                            <h3>{monNgungBan}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {loi && <div className="form-error">{loi}</div>}
            {thongBao && <div className="form-success">{thongBao}</div>}

            <div className="monan-layout">
                <div className="monan-form-card">
                    <div className="card-title-row">
                        <h3>{formData.maMon === 0 ? "Thêm món ăn" : "Cập nhật món ăn"}</h3>
                        {formData.maMon !== 0 && (
                            <span className="edit-badge">Đang sửa #{formData.maMon}</span>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="monan-form">
                        <div className="form-group">
                            <label>Tên món</label>
                            <input
                                type="text"
                                name="tenMon"
                                value={formData.tenMon}
                                onChange={handleChange}
                                placeholder="Nhập tên món ăn"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Danh mục</label>
                            <select
                                name="maDanhMuc"
                                value={formData.maDanhMuc}
                                onChange={handleChange}
                                required
                            >
                                <option value="">-- Chọn danh mục --</option>
                                {dsDanhMuc.map((dm) => {
                                    const maDanhMuc = layGiaTri(dm, "maDanhMuc", "MaDanhMuc");
                                    const tenDanhMuc = layGiaTri(dm, "tenDanhMuc", "TenDanhMuc");

                                    return (
                                        <option key={maDanhMuc} value={maDanhMuc}>
                                            {tenDanhMuc}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Đơn giá</label>
                            <input
                                type="number"
                                name="donGia"
                                value={formData.donGia}
                                onChange={handleChange}
                                min="0"
                                placeholder="Ví dụ: 45000"
                                required
                            />
                        </div>

                        <div className="form-group form-group-file">
                            <label>Chọn ảnh từ máy</label>

                            <input
                                id="chon-anh-mon"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden-file-input"
                            />

                            <label htmlFor="chon-anh-mon" className="upload-file-btn">
                                <i className="bi bi-upload"></i>
                                <span>Chọn tệp ảnh</span>
                            </label>

                            {tenFileAnh && (
                                <span className="selected-file-name">{tenFileAnh}</span>
                            )}
                        </div>

                        <div className="form-group form-group-full">
                            <label>Mô tả</label>
                            <textarea
                                name="moTa"
                                value={formData.moTa}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Mô tả ngắn về món ăn"
                            />
                        </div>

                        <div className="form-preview">
                            <div className="preview-box">
                                {previewAnh ? (
                                    <img src={previewAnh} alt="Xem trước món ăn" />
                                ) : (
                                    <div className="preview-empty">
                                        <i className="bi bi-image"></i>
                                        <span>Chưa có ảnh</span>
                                    </div>
                                )}
                            </div>

                            <div className="preview-info">
                                <label className="checkbox-row">
                                    <input
                                        type="checkbox"
                                        name="conBan"
                                        checked={formData.conBan}
                                        onChange={handleChange}
                                    />
                                    <span>Còn bán</span>
                                </label>

                                <div className="preview-price">
                                    {Number(formData.donGia || 0).toLocaleString("vi-VN")}đ
                                </div>

                                {previewAnh && (
                                    <button
                                        type="button"
                                        className="btn-secondary-custom btn-remove-image"
                                        onClick={xoaAnhDaChon}
                                    >
                                        <i className="bi bi-trash3"></i>
                                        <span>Xóa ảnh</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-primary-custom">
                                <i className="bi bi-save"></i>
                                <span>{formData.maMon === 0 ? "Thêm món" : "Cập nhật"}</span>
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

                <div className="monan-table-card">
                    <div className="table-toolbar">
                        <div>
                            <h3>Danh sách món ăn</h3>
                            <p>
                                Hiển thị {dsMonAn.length} / {tongSoBanGhi} món
                            </p>
                        </div>

                        <div className="toolbar-actions">
                            <div className="search-box">
                                <i className="bi bi-search"></i>
                                <input
                                    type="text"
                                    placeholder="Tìm theo tên món hoặc danh mục"
                                    value={tuKhoaInput}
                                    onChange={(e) => setTuKhoaInput(e.target.value)}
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
                                value={locDanhMuc}
                                onChange={(e) => {
                                    setLocDanhMuc(e.target.value);
                                    setPageNumber(1);
                                }}
                            >
                                <option value="">Tất cả danh mục</option>
                                {dsDanhMuc.map((dm) => {
                                    const maDanhMuc = layGiaTri(dm, "maDanhMuc", "MaDanhMuc");
                                    const tenDanhMuc = layGiaTri(dm, "tenDanhMuc", "TenDanhMuc");

                                    return (
                                        <option key={maDanhMuc} value={maDanhMuc}>
                                            {tenDanhMuc}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="custom-table">
                            <thead>
                                <tr>
                                    <th>Mã</th>
                                    <th>Tên món</th>
                                    <th>Danh mục</th>
                                    <th>Đơn giá</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dangTai ? (
                                    <tr>
                                        <td colSpan="6" className="empty-cell">
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>
                                ) : dsMonAn.length > 0 ? (
                                    dsMonAn.map((item) => {
                                        const maMon = layGiaTri(item, "maMon", "MaMon");
                                        const tenMon = layGiaTri(item, "tenMon", "TenMon");
                                        const maDanhMuc = layGiaTri(item, "maDanhMuc", "MaDanhMuc");
                                        const donGia = layGiaTri(item, "donGia", "DonGia");
                                        const moTa = layGiaTri(item, "moTa", "MoTa");
                                        const hinhAnh = layGiaTri(item, "hinhAnh", "HinhAnh");
                                        const conBan = layGiaTri(item, "conBan", "ConBan");
                                        const tenDanhMuc =
                                            layGiaTri(item, "tenDanhMuc", "TenDanhMuc") ||
                                            item.danhMucMon?.tenDanhMuc ||
                                            item.DanhMucMon?.TenDanhMuc ||
                                            dsDanhMuc.find(
                                                (dm) =>
                                                    String(layGiaTri(dm, "maDanhMuc", "MaDanhMuc")) ===
                                                    String(maDanhMuc)
                                            )?.tenDanhMuc ||
                                            dsDanhMuc.find(
                                                (dm) =>
                                                    String(layGiaTri(dm, "maDanhMuc", "MaDanhMuc")) ===
                                                    String(maDanhMuc)
                                            )?.TenDanhMuc ||
                                            "Chưa có";

                                        return (
                                            <tr key={maMon}>
                                                <td>#{maMon}</td>
                                                <td>
                                                    <div className="food-name-cell">
                                                        <div className="food-thumb">
                                                            {hinhAnh ? (
                                                                <img
                                                                    src={layUrlAnh(hinhAnh)}
                                                                    alt={tenMon}
                                                                />
                                                            ) : (
                                                                <i className="bi bi-image"></i>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="food-title">{tenMon}</div>
                                                            <div className="food-desc">
                                                                {moTa || "Chưa có mô tả"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{tenDanhMuc}</td>
                                                <td className="price-cell">
                                                    {Number(donGia || 0).toLocaleString("vi-VN")}đ
                                                </td>
                                                <td>
                                                    <span className={conBan ? "status on" : "status off"}>
                                                        {conBan ? "Còn bán" : "Ngừng bán"}
                                                    </span>
                                                </td>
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
                                                            className={conBan ? "btn-delete" : "btn-activate"}
                                                            onClick={() => handleToggleConBan(maMon, conBan)}
                                                        >
                                                            <i className={conBan ? "bi bi-trash3" : "bi bi-arrow-clockwise"}></i>
                                                            <span>{conBan ? "Ngừng bán" : "Mở bán lại"}</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="empty-cell">
                                            Không tìm thấy món ăn phù hợp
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

export default MonAnPage;