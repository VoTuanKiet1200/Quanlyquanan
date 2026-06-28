import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/BanAn.css";
import "../../styles/phantrang.css";
import Pagination from "../../components/common/Pagination";

function BanAnPage() {
    const [dsBanAn, setDsBanAn] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [loi, setLoi] = useState("");

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(12); // Tăng lên 12 để hiển thị Grid đẹp hơn (chia hết cho 2, 3, 4)
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);

    const [keywordInput, setKeywordInput] = useState("");
    const [keyword, setKeyword] = useState("");

    const [formData, setFormData] = useState({
        maBan: 0,
        tenBan: "",
        soChoNgoi: 4,
        trangThai: "Trống",
        ghiChu: "",
    });

    const loadBanAn = async () => {
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/BanAn/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword,
                },
            });

            const data = res.data;
            setDsBanAn(data.duLieu ?? data.DuLieu ?? []);
            setTongSoTrang(data.tongSoTrang ?? data.TongSoTrang ?? 1);
            setTongSoBanGhi(data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0);
        } catch (error) {
            console.error("Lỗi tải bàn ăn:", error);
            setLoi("Không tải được dữ liệu bàn ăn.");
        } finally {
            setDangTai(false);
        }
    };

    useEffect(() => {
        loadBanAn();
    }, [pageNumber, pageSize, keyword]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "soChoNgoi" ? Number(value) : value,
        }));
    };

    const resetForm = () => {
        setFormData({
            maBan: 0,
            tenBan: "",
            soChoNgoi: 4,
            trangThai: "Trống",
            ghiChu: "",
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            await axiosClient.put(
                `/BanAn/${formData.maBan}`,
                {
                    tenBan: formData.tenBan,
                    soChoNgoi: Number(formData.soChoNgoi),
                    trangThai: formData.trangThai,
                    ghiChu: formData.ghiChu
                }
            );


            resetForm();

            loadBanAn();


        }
        catch (error) {

            console.log(error);

            setLoi(
                error.response?.data?.message
                || "Cập nhật thất bại"
            );

        }

    };

    const handleEdit = (ban) => {
        setFormData({
            maBan: ban.maBan ?? ban.MaBan ?? 0,
            tenBan: ban.tenBan ?? ban.TenBan ?? "",
            soChoNgoi: ban.soChoNgoi ?? ban.SoChoNgoi ?? 4,
            trangThai: ban.trangThai ?? ban.TrangThai ?? "Trống",
            ghiChu: ban.ghiChu ?? ban.GhiChu ?? "",
        });
        // Cuộn mượt lên phần form để người dùng dễ nhìn thấy dữ liệu vừa bấm sửa
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        const xacNhan = window.confirm("Bạn có chắc muốn ngừng sử dụng bàn này không?");
        if (!xacNhan) return;

        try {
            await axiosClient.put(`/BanAn/${id}/trang-thai`, { trangThai: "Ngừng sử dụng" });
            setLoi("");
            if (dsBanAn.length === 1 && pageNumber > 1) {
                setPageNumber((prev) => prev - 1);
            } else {
                loadBanAn();
            }
        } catch (error) {
            console.error("Lỗi xóa bàn ăn:", error);
            setLoi(error?.response?.data?.message || "Ngừng sử dụng bàn ăn thất bại.");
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

    const taoDanhSachTrang = () => {
        const dsTrang = [];
        const batDau = Math.max(1, pageNumber - 2);
        const ketThuc = Math.min(tongSoTrang, pageNumber + 2);
        for (let i = batDau; i <= ketThuc; i++) {
            dsTrang.push(i);
        }
        return dsTrang;
    };

    // Hàm tiện ích phân loại Class CSS động dựa trên trạng thái chữ Việt có dấu
    const getTrangThaiClass = (status) => {
        switch (status) {
            case "Trống": return "status-trong";
            case "Đang phục vụ": return "status-phucvu";
            case "Đã đặt": return "status-dadat";
            default: return "status-ngung";
        }
    };

    return (
        <div className="banan-page">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Quản lý sơ đồ bàn ăn</h2>
                    <p className="page-subtitle">
                        Tổng số bàn: <strong>{tongSoBanGhi}</strong>
                    </p>
                </div>

                <div className="page-toolbar">
                    <input
                        type="text"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={handleNhapTimKiem}
                        placeholder="Tìm theo tên bàn..."
                        className="search-input"
                    />
                    <button className="btn btn-search" onClick={handleTimKiem}>
                        Tìm kiếm
                    </button>
                </div>
            </div>

            {loi && <div className="form-error">{loi}</div>}

            {/* PHẦN ĐIỀU HƯỚNG NHẬP DATA */}
            <div className="form-section">
                <div className="section-title">
                    {formData.maBan === 0 ? "✨ Thêm bàn ăn mới" : "📝 Cập nhật thông tin bàn"}
                </div>

                <form onSubmit={handleSubmit} className="banan-form">
                    <div className="form-grid">
                        <div className="form-group">
                            <label>Tên bàn</label>
                            <input
                                type="text"
                                name="tenBan"
                                value={formData.tenBan}
                                onChange={handleChange}
                                placeholder="Ví dụ: Bàn số 05"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Số chỗ ngồi</label>
                            <input
                                type="number"
                                name="soChoNgoi"
                                value={formData.soChoNgoi}
                                onChange={handleChange}
                                min="1"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Trạng thái mặc định</label>
                            <select name="trangThai" value={formData.trangThai} onChange={handleChange}>
                                <option value="Trống">Trống (Xanh lá)</option>
                                <option value="Đang phục vụ">Đang phục vụ (Đỏ)</option>
                                <option value="Đã đặt">Đã đặt trước (Xanh dương)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Ghi chú vị trí</label>
                            <input
                                type="text"
                                name="ghiChu"
                                value={formData.ghiChu}
                                onChange={handleChange}
                                placeholder="Gần cửa sổ, lầu 1..."
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-save">
                            {formData.maBan === 0 ? "Thêm mới" : "Cập nhật"}
                        </button>
                        <button type="button" className="btn btn-reset" onClick={resetForm}>
                            Hủy / Làm mới
                        </button>
                    </div>
                </form>
            </div>

            {/* SƠ ĐỒ KHÔNG GIAN PHÒNG BÀN (GRID VIEW THAY VÌ TABLE VIEW) */}
            <div className="table-section">
                <div className="section-title flex-title">
                    <span>🗺️ Sơ đồ bàn ăn hiện tại</span>
                    {/* Thanh chú thích trạng thái màu */}
                    <div className="status-legend">
                        <span className="legend-item trong">Trống</span>
                        <span className="legend-item phucvu">Đang phục vụ</span>
                        <span className="legend-item dadat">Đã đặt</span>
                    </div>
                </div>

                {dangTai ? (
                    <div className="loading-grid">Đang tải cấu trúc sơ đồ...</div>
                ) : dsBanAn.length > 0 ? (
                    <div className="banan-grid">
                        {dsBanAn.map((ban) => {
                            const maBan = ban.maBan ?? ban.MaBan;
                            const tenBan = ban.tenBan ?? ban.TenBan;
                            const soChoNgoi = ban.soChoNgoi ?? ban.SoChoNgoi;
                            const trangThai = ban.trangThai ?? ban.TrangThai;
                            const ghiChu = ban.ghiChu ?? ban.GhiChu;

                            return (
                                <div key={maBan} className={`banan-card ${getTrangThaiClass(trangThai)}`}>
                                    <div className="card-header-info">
                                        <span className="card-id">#{maBan}</span>
                                        <span className="card-seats">🪑 {soChoNgoi} chỗ</span>
                                    </div>
                                    <div className="card-body-info">
                                        <h3 className="card-name">{tenBan}</h3>
                                        <span className="badge-status">{trangThai}</span>
                                        {ghiChu && <p className="card-note" title={ghiChu}>📝 {ghiChu}</p>}
                                    </div>
                                    <div className="card-actions">
                                        <button type="button" className="action-btn edit-btn" onClick={() => handleEdit(ban)}>
                                            Sửa
                                        </button>
                                        <button type="button" className="action-btn delete-btn" onClick={() => handleDelete(maBan)}>
                                            Khóa
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-grid">Không tìm thấy bàn nào phù hợp</div>
                )}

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
    );
}

export default BanAnPage;