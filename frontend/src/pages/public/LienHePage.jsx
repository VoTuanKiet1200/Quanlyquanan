import { useState } from "react";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import "../../styles/LienHePage.css";

function LienHePage() {
    const [formData, setFormData] = useState({
        hoTen: "",
        email: "",
        noiDung: "",
    });

    const [thongBao, setThongBao] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setThongBao("Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm.");
        setFormData({
            hoTen: "",
            email: "",
            noiDung: "",
        });
    };

    return (
        <div className="contact-page">
            <HomeNavbar />

            <section className="contact-hero">
                <div className="home-container">
                    <p className="contact-subtitle">Liên hệ</p>
                    <h1 className="contact-title">Kết nối với chúng tôi</h1>
                    <p className="contact-desc">
                        Gửi câu hỏi, góp ý hoặc yêu cầu hỗ trợ để chúng tôi phục vụ bạn tốt hơn.
                    </p>
                </div>
            </section>

            <section className="contact-section">
                <div className="home-container contact-grid">
                    <div className="contact-info-card">
                        <h3>Thông tin liên hệ</h3>

                        <div className="contact-info-item">
                            <span className="contact-label">Địa chỉ</span>
                            <p>123 Đường ABC, Quận XYZ, Hà Nội</p>
                        </div>

                        <div className="contact-info-item">
                            <span className="contact-label">Số điện thoại</span>
                            <p>0123 456 789</p>
                        </div>

                        <div className="contact-info-item">
                            <span className="contact-label">Email</span>
                            <p>quanansupport@gmail.com</p>
                        </div>

                        <div className="contact-info-item">
                            <span className="contact-label">Giờ mở cửa</span>
                            <p>08:00 - 22:00 mỗi ngày</p>
                        </div>
                    </div>

                    <div className="contact-form-card">
                        <h3>Gửi liên hệ</h3>

                        {thongBao && <div className="contact-success">{thongBao}</div>}

                        <form onSubmit={handleSubmit} className="contact-form">
                            <div className="contact-form-group">
                                <label>Họ và tên</label>
                                <input
                                    type="text"
                                    name="hoTen"
                                    value={formData.hoTen}
                                    onChange={handleChange}
                                    placeholder="Nhập họ và tên"
                                    required
                                />
                            </div>

                            <div className="contact-form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Nhập email"
                                    required
                                />
                            </div>

                            <div className="contact-form-group">
                                <label>Nội dung</label>
                                <textarea
                                    name="noiDung"
                                    rows="5"
                                    value={formData.noiDung}
                                    onChange={handleChange}
                                    placeholder="Nhập nội dung liên hệ"
                                    required
                                />
                            </div>

                            <button type="submit" className="contact-submit-btn">
                                Gửi liên hệ
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default LienHePage;