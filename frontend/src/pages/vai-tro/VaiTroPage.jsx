import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import Pagination from "../../components/common/Pagination";
import "../../styles/VaiTro.css";

function VaiTroPage() {
    const [dsVaiTro, setDsVaiTro] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

    const [keywordInput, setKeywordInput] = useState("");
    const [keyword, setKeyword] = useState("");

    const [formData, setFormData] = useState({
        maVaiTro: 0,
        tenVaiTro: "",
    });

    const layGiaTri = (obj, camelKey, pascalKey) => {
        if (!obj) return undefined;
        if (obj[camelKey] !== undefined) return obj[camelKey];
        return obj[pascalKey];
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

    const loadVaiTro = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/VaiTro/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword,
                },
            });

            const data = res.data || {};

            setDsVaiTro(data.duLieu ?? data.DuLieu ?? []);
            setTongSoTrang(data.tongSoTrang ?? data.TongSoTrang ?? 1);
            setTongSoBanGhi(data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0);
        } catch (error) {
            console.error("Lỗi tải vai trò:", error);
            setLoi("Không tải được dữ liệu vai trò.");
            setDsVaiTro([]);
            setTongSoTrang(1);
            setTongSoBanGhi(0);
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadVaiTro();
    }, [pageNumber, pageSize, keyword]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setFormData({
            maVaiTro: 0,
            tenVaiTro: "",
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
                tenVaiTro: formData.tenVaiTro,
            };

            if (formData.maVaiTro === 0) {
                await axiosClient.post("/VaiTro", payload);
                setThongBao("Thêm vai trò thành công.");
            } else {
                await axiosClient.put(`/VaiTro/${formData.maVaiTro}`, payload);
                setThongBao("Cập nhật vai trò thành công.");
            }

            resetForm();
            loadVaiTro();
        } catch (error) {
            console.error("Lỗi lưu vai trò:", error);
            setLoi(error?.response?.data?.message || "Lưu vai trò thất bại.");
        }
    };

    const handleEdit = (item) => {
        setFormData({
            maVaiTro: layGiaTri(item, "maVaiTro", "MaVaiTro") || 0,
            tenVaiTro: layGiaTri(item, "tenVaiTro", "TenVaiTro") || "",
        });

        setLoi("");
        setThongBao("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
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

    return (
        <div className="vaitro-page">
            <div className="vaitro-top">
                <div>
                    <p className="page-subtitle">Quản trị hệ thống</p>
                    <h2 className="page-title">Vai trò</h2>
                    <p className="page-desc">
                        Quản lý các vai trò trong hệ thống như Admin, Nhân viên...
                    </p>
                </div>

                <div className="stats-row">
                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon blue">
                                <i className="bi bi-shield-lock-fill"></i>
                            </span>
                        </div>
                        <p>Tổng vai trò</p>
                        <h3>{tongSoBanGhi}</h3>
                    </div>

                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon green">
                                <i className="bi bi-list-ul"></i>
                            </span>
                        </div>
                        <p>Đang hiển thị</p>
                        <h3>{dsVaiTro.length}</h3>
                    </div>

                    <div className="mini-card">
                        <div className="mini-card-head">
                            <span className="mini-card-icon orange">
                                <i className="bi bi-file-earmark-text-fill"></i>
                            </span>
                        </div>
                        <p>Trang hiện tại</p>
                        <h3>{pageNumber}</h3>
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

            <div className="vaitro-layout">
                <div className="vaitro-form-card">
                    <div className="card-title-row">
                        <h3>
                            <i className="bi bi-person-badge-fill"></i>
                            <span>
                                {formData.maVaiTro === 0
                                    ? "Thêm vai trò"
                                    : "Cập nhật vai trò"}
                            </span>
                        </h3>

                        {formData.maVaiTro !== 0 && (
                            <span className="edit-badge">
                                <i className="bi bi-pencil-square"></i>
                                <span>Đang sửa #{formData.maVaiTro}</span>
                            </span>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="vaitro-form">
                        <div className="form-group form-group-full">
                            <label>Tên vai trò</label>
                            <input
                                type="text"
                                name="tenVaiTro"
                                value={formData.tenVaiTro}
                                onChange={handleChange}
                                placeholder="Ví dụ: Admin, Nhân viên"
                                required
                            />
                        </div>

                        <div className="form-actions form-group-full">
                            <button type="submit" className="btn-primary-custom">
                                <i
                                    className={`bi ${formData.maVaiTro === 0
                                        ? "bi-plus-circle-fill"
                                        : "bi-save2-fill"
                                        }`}
                                ></i>
                                <span>
                                    {formData.maVaiTro === 0
                                        ? "Thêm vai trò"
                                        : "Cập nhật"}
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

                <div className="vaitro-table-card">
                    <div className="table-toolbar">
                        <div>
                            <h3 className="table-title">
                                <i className="bi bi-table"></i>
                                <span>Danh sách vai trò</span>
                            </h3>
                            <p>
                                Hiển thị {dsVaiTro.length} / {tongSoBanGhi} vai trò
                            </p>
                        </div>

                        <div className="toolbar-actions">
                            <div className="search-box">
                                <i className="bi bi-search"></i>
                                <input
                                    type="text"
                                    placeholder="Tìm theo tên vai trò..."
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
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="custom-table">
                            <thead>
                                <tr>
                                    <th>Mã vai trò</th>
                                    <th>Tên vai trò</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dangTai ? (
                                    <tr>
                                        <td colSpan="3" className="empty-cell">
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>
                                ) : dsVaiTro.length > 0 ? (
                                    dsVaiTro.map((item) => {
                                        const maVaiTro = layGiaTri(item, "maVaiTro", "MaVaiTro");
                                        const tenVaiTro = layGiaTri(item, "tenVaiTro", "TenVaiTro");

                                        return (
                                            <tr key={maVaiTro}>
                                                <td>#{maVaiTro}</td>
                                                <td>{tenVaiTro}</td>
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
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="empty-cell">
                                            Không có dữ liệu vai trò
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

export default VaiTroPage;