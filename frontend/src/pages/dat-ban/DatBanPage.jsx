import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import "../../styles/DatBanPage.css";
function DatBanPage() {
    const [formData, setFormData] = useState({
        tenKhachHang: "",
        soDienThoai: "",
        thoiGianDat: "",
        soNguoi: 2,
        maBan: "",
        ghiChu: "",
    });

    const [dsBanTrong, setDsBanTrong] = useState([]);
    const [loi, setLoi] = useState("");
    const [thongBao, setThongBao] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "soNguoi" ? Number(value) : value,
        }));
    };

    const timBanTrong = async () => {
        if (!formData.thoiGianDat || !formData.soNguoi) {
            setLoi("Vui lòng chọn thời gian và số người.");
            return;
        }

        try {
            setLoi("");
            setThongBao("");

            const res = await axiosClient.get("/DatBan/ban-trong", {
                params: {
                    thoiGianDat: formData.thoiGianDat,
                    soNguoi: formData.soNguoi,
                },
            });

            setDsBanTrong(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error(error);
            setDsBanTrong([]);
            setLoi(error?.response?.data?.message || "Không tải được danh sách bàn trống.");
        }
    };

    const datBan = async (e) => {
        e.preventDefault();

        try {
            setLoi("");
            setThongBao("");

            const payload = {
                tenKhachHang: formData.tenKhachHang,
                soDienThoai: formData.soDienThoai,

                thoiGianDat:
                    new Date(formData.thoiGianDat).toISOString(),

                soNguoi: Number(formData.soNguoi),

                maBan: Number(formData.maBan),

                ghiChu: formData.ghiChu || null
            };

            const res = await axiosClient.post("/DatBan", payload);

            setThongBao(`Đặt bàn thành công. Mã đặt bàn: #${res.data?.maDatBan ?? ""}`);
            setFormData({
                tenKhachHang: "",
                soDienThoai: "",
                thoiGianDat: "",
                soNguoi: 2,
                maBan: "",
                ghiChu: "",
            });
            setDsBanTrong([]);
        } catch (error) {

            console.log(
                error.response
            );


            setLoi(
                error.response?.data?.message
                ||
                error.message
                ||
                "Lỗi không xác định"
            );

        }
    };

    return (
        <div className="datban-page">
            <HomeNavbar />

            <section className="datban-section">
                <div className="home-container">
                    <div className="datban-header">
                        <p className="datban-subtitle">Đặt bàn online</p>
                        <h2 className="datban-title">Đặt bàn trước tại quán</h2>
                        <p className="datban-desc">
                            Chọn thời gian, số người và tìm bàn trống phù hợp để đặt trước nhanh chóng.
                        </p>
                    </div>

                    {loi && <div className="datban-message error">{loi}</div>}
                    {thongBao && <div className="datban-message success">{thongBao}</div>}

                    <div className="datban-card">
                        <form onSubmit={datBan} className="datban-form">
                            <div className="datban-grid">
                                <div className="datban-form-group">
                                    <label>Tên khách hàng</label>
                                    <input
                                        type="text"
                                        name="tenKhachHang"
                                        placeholder="Nhập tên khách hàng"
                                        value={formData.tenKhachHang}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="datban-form-group">
                                    <label>Số điện thoại</label>
                                    <input
                                        type="text"
                                        name="soDienThoai"
                                        placeholder="Nhập số điện thoại"
                                        value={formData.soDienThoai}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="datban-form-group">
                                    <label>Thời gian đặt</label>
                                    <input
                                        type="datetime-local"
                                        name="thoiGianDat"
                                        value={formData.thoiGianDat}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="datban-form-group">
                                    <label>Số người</label>
                                    <input
                                        type="number"
                                        name="soNguoi"
                                        min="1"
                                        value={formData.soNguoi}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="datban-form-group datban-form-group-full">
                                    <button
                                        type="button"
                                        className="btn-datban btn-timban"
                                        onClick={timBanTrong}
                                    >
                                        <i className="bi bi-search"></i>
                                        <span>Tìm bàn trống</span>
                                    </button>
                                </div>

                                <div className="datban-form-group datban-form-group-full">
                                    <label>Chọn bàn</label>
                                    <select
                                        name="maBan"
                                        value={formData.maBan}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">-- Chọn bàn --</option>
                                        {dsBanTrong.map((ban) => (
                                            <option key={ban.maBan} value={ban.maBan}>
                                                {ban.tenBan} - {ban.soChoNgoi} chỗ
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="datban-form-group datban-form-group-full">
                                    <label>Ghi chú</label>
                                    <textarea
                                        name="ghiChu"
                                        placeholder="Ví dụ: gần cửa sổ, sinh nhật, ưu tiên yên tĩnh..."
                                        rows="4"
                                        value={formData.ghiChu}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="datban-actions">
                                <button type="submit" className="btn-datban btn-xacnhan">
                                    <i className="bi bi-calendar-check"></i>
                                    <span>Xác nhận đặt bàn</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default DatBanPage;