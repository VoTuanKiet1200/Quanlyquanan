import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/DanhMucMon.css";

function DanhMucMonPage() {
    const [dsDanhMuc, setDsDanhMuc] = useState([]);
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");

    const [fileAnh, setFileAnh] = useState(null);
    const [tenFileAnh, setTenFileAnh] = useState("");
    const [previewAnh, setPreviewAnh] = useState("");

    const [formData, setFormData] = useState({
        maDanhMuc: 0,
        tenDanhMuc: "",
        moTa: "",
        hinhAnh: "",
        trangThai: true,
    });

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
    const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");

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

    const loadDanhMuc = async () => {
        try {
            setLoi("");
            const res = await axiosClient.get("/DanhMucMon");
            setDsDanhMuc(res.data || []);
        } catch (error) {
            console.error("Lỗi tải danh mục món:", error);
            setLoi("Không tải được danh mục món.");
        }
    };

    useEffect(() => {
        loadDanhMuc();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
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
        setFormData((prev) => ({
            ...prev,
            hinhAnh: "",
        }));
    };

    const resetForm = () => {
        setFormData({
            maDanhMuc: 0,
            tenDanhMuc: "",
            moTa: "",
            hinhAnh: "",
            trangThai: true,
        });

        setFileAnh(null);
        setTenFileAnh("");
        setPreviewAnh("");
        setLoi("");
        setThongBao("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoi("");
        setThongBao("");

        try {
            const data = new FormData();
            data.append("MaDanhMuc", formData.maDanhMuc);
            data.append("TenDanhMuc", formData.tenDanhMuc);
            data.append("MoTa", formData.moTa || "");
            data.append("TrangThai", formData.trangThai);

            if (fileAnh) {
                data.append("FileAnh", fileAnh);
            }

            if (formData.maDanhMuc === 0) {
                await axiosClient.post("/DanhMucMon", data, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                setThongBao("Thêm danh mục thành công.");
            } else {
                await axiosClient.put(`/DanhMucMon/${formData.maDanhMuc}`, data, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                setThongBao("Cập nhật danh mục thành công.");
            }

            resetForm();
            loadDanhMuc();
        } catch (error) {
            console.error("Lỗi lưu danh mục món:", error);
            setLoi("Lưu danh mục món thất bại. Kiểm tra lại dữ liệu hoặc file ảnh.");
        }
    };

    const handleEdit = (item) => {
        setFormData({
            maDanhMuc: item.maDanhMuc ?? item.MaDanhMuc ?? 0,
            tenDanhMuc: item.tenDanhMuc ?? item.TenDanhMuc ?? "",
            moTa: item.moTa ?? item.MoTa ?? "",
            hinhAnh: item.hinhAnh ?? item.HinhAnh ?? "",
            trangThai: item.trangThai ?? item.TrangThai ?? true,
        });

        setFileAnh(null);
        setTenFileAnh("");
        setPreviewAnh(layUrlAnh(item.hinhAnh ?? item.HinhAnh ?? ""));
        setLoi("");
        setThongBao("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleToggleTrangThai = async (id, trangThaiHienTai) => {
        const trangThaiMoi = !trangThaiHienTai;
        const tieuDe = trangThaiMoi ? "kích hoạt lại" : "ngừng hoạt động";
        const xacNhan = window.confirm(`Bạn có chắc muốn ${tieuDe} danh mục này không?`);
        if (!xacNhan) return;

        try {
            await axiosClient.put(`/DanhMucMon/${id}/trang-thai`, { trangThai: trangThaiMoi });
            setThongBao(`${trangThaiMoi ? "Kích hoạt" : "Ngừng hoạt động"} danh mục thành công.`);

            loadDanhMuc(); // Reload data after successful update
        } catch (error) {
            console.error("Lỗi cập nhật trạng thái danh mục món:", error);
            setLoi(error?.response?.data?.message || "Cập nhật trạng thái thất bại.");
        }
    };

    return (
        <div className="danhmuc-page">
            <div className="danhmuc-header">
                <div>
                    <h2 className="page-title">Quản lý danh mục món</h2>
                    <p className="page-subtitle">
                        Thêm, cập nhật và quản lý danh mục món ăn trong hệ thống.
                    </p>
                </div>
            </div>

            {loi && <div className="form-error">{loi}</div>}
            {thongBao && <div className="form-success">{thongBao}</div>}

            <div className="form-section">
                <div className="section-title">
                    {formData.maDanhMuc === 0 ? "Thêm danh mục món" : "Cập nhật danh mục món"}
                </div>

                <form onSubmit={handleSubmit} className="danhmuc-form">
                    <div className="form-grid">
                        <div className="form-group">
                            <label>Tên danh mục</label>
                            <input
                                type="text"
                                name="tenDanhMuc"
                                value={formData.tenDanhMuc}
                                onChange={handleChange}
                                placeholder="Nhập tên danh mục"
                                required
                            />
                        </div>

                        <div className="form-group form-group-checkbox">
                            <label>Trạng thái</label>
                            <div className="checkbox-wrap">
                                <input
                                    type="checkbox"
                                    name="trangThai"
                                    checked={formData.trangThai}
                                    onChange={handleChange}
                                />
                                <span>Đang hoạt động</span>
                            </div>
                        </div>

                        <div className="form-group form-group-full form-group-file">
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
                                placeholder="Nhập mô tả danh mục"
                                rows="4"
                            />
                        </div>

                        <div className="form-group form-group-full">
                            <label>Xem trước ảnh</label>
                            <div className="preview-wrap">
                                <div className="preview-image-box">
                                    {previewAnh ? (
                                        <img src={previewAnh} alt="Ảnh danh mục" className="preview-image" />
                                    ) : (
                                        <div className="preview-empty">
                                            <i className="bi bi-image"></i>
                                            <span>Chưa có ảnh</span>
                                        </div>
                                    )}
                                </div>

                                {previewAnh && (
                                    <button
                                        type="button"
                                        className="btn btn-delete-image"
                                        onClick={xoaAnhDaChon}
                                    >
                                        Xóa ảnh
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-save">
                            {formData.maDanhMuc === 0 ? "Thêm mới" : "Cập nhật"}
                        </button>

                        <button type="button" className="btn btn-reset" onClick={resetForm}>
                            Làm mới
                        </button>
                    </div>
                </form>
            </div>

            <div className="table-section">
                <div className="section-title">Danh sách danh mục món</div>

                <div className="table-wrapper">
                    <table className="danhmuc-table">
                        <thead>
                            <tr>
                                <th>Mã danh mục</th>
                                <th>Hình ảnh</th>
                                <th>Tên danh mục</th>
                                <th>Mô tả</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dsDanhMuc.length > 0 ? (
                                dsDanhMuc.map((item) => {
                                    const maDanhMuc = item.maDanhMuc ?? item.MaDanhMuc;
                                    const tenDanhMuc = item.tenDanhMuc ?? item.TenDanhMuc;
                                    const moTa = item.moTa ?? item.MoTa;
                                    const hinhAnh = item.hinhAnh ?? item.HinhAnh;
                                    const trangThai = item.trangThai ?? item.TrangThai;

                                    return (
                                        <tr key={maDanhMuc}>
                                            <td>{maDanhMuc}</td>
                                            <td>
                                                <img
                                                    src={hinhAnh ? layUrlAnh(hinhAnh) : "/images/categories/default.png"}
                                                    alt={tenDanhMuc}
                                                    className="table-category-image"
                                                />
                                            </td>
                                            <td>{tenDanhMuc}</td>
                                            <td>{moTa || "—"}</td>
                                            <td>
                                                <span className={`status-badge ${trangThai ? "active" : "inactive"}`}>
                                                    {trangThai ? "Hoạt động" : "Ngừng hoạt động"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        type="button"
                                                        className="btn btn-edit"
                                                        onClick={() => handleEdit(item)}
                                                    >
                                                        Sửa
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={trangThai ? "btn btn-delete" : "btn btn-activate"}
                                                        onClick={() => handleToggleTrangThai(maDanhMuc, trangThai)}
                                                    >
                                                        {trangThai ? "Ngừng hoạt động" : "Kích hoạt lại"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-data">
                                        Chưa có dữ liệu
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default DanhMucMonPage;