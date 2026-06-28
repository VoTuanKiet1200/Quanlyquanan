import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/Register.css";
import authFoodImage from "../../assets/dangky.png";
import { dangKyTaiKhoan } from "../../services/authApi";

function RegisterPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        hoTen: "",
        tenDangNhap: "",
        soDienThoai: "",
        email: "",
        diaChi: "",
        matKhau: "",
        xacNhanMatKhau: "",
    });

    const [loi, setLoi] = useState("");
    const [dangXuLy, setDangXuLy] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoi("");

        if (formData.matKhau !== formData.xacNhanMatKhau) {
            setLoi("Mật khẩu xác nhận không khớp.");
            return;
        }

        try {
            setDangXuLy(true);

            const payload = {
                hoTen: formData.hoTen.trim(),
                tenDangNhap: formData.tenDangNhap.trim(),
                soDienThoai: formData.soDienThoai.trim(),
                email: formData.email.trim(),
                diaChi: formData.diaChi.trim(),
                matKhau: formData.matKhau,
            };

            const data = await dangKyTaiKhoan(payload);

            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", JSON.stringify(data.nguoiDung));

            navigate("/");
        } catch (error) {
            console.error("Lỗi đăng ký:", error);
            console.error("Response lỗi:", error?.response?.data);

            let message = "Đăng ký thất bại. Vui lòng kiểm tra lại dữ liệu.";

            if (error?.response?.data?.message) {
                message = error.response.data.message;
            } else if (error?.response?.data?.errors) {
                const errors = error.response.data.errors;
                const firstKey = Object.keys(errors)[0];
                if (firstKey && errors[firstKey]?.length > 0) {
                    message = errors[firstKey][0];
                }
            }

            setLoi(message);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-left">
                    <div className="auth-brand">
                        <div className="auth-logo">Q</div>
                        <div>
                            <h2>Quản lý quán ăn</h2>
                            <p>Tạo tài khoản mới</p>
                        </div>
                    </div>

                    <div className="auth-image-wrap">
                        <img
                            src={authFoodImage}
                            alt="Quản lý quán ăn"
                            className="auth-image"
                        />
                    </div>

                    <div className="auth-hero">
                        <h1>Bắt đầu quản lý dễ dàng</h1>
                        <p>
                            Tạo tài khoản để theo dõi đơn hàng, món ăn, bàn ăn và thanh toán.
                        </p>
                    </div>
                </div>

                <div className="auth-right">
                    <div className="auth-form-box">
                        <p className="auth-subtitle">Tạo tài khoản</p>
                        <h2 className="auth-title">Đăng ký</h2>

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="auth-form-grid">
                                <div className="auth-group">
                                    <label>Họ tên</label>
                                    <input
                                        type="text"
                                        name="hoTen"
                                        value={formData.hoTen}
                                        onChange={handleChange}
                                        placeholder="Nhập họ tên"
                                        required
                                    />
                                </div>

                                <div className="auth-group">
                                    <label>Tên đăng nhập</label>
                                    <input
                                        type="text"
                                        name="tenDangNhap"
                                        value={formData.tenDangNhap}
                                        onChange={handleChange}
                                        placeholder="Nhập tên đăng nhập"
                                        required
                                    />
                                </div>

                                <div className="auth-group">
                                    <label>Số điện thoại</label>
                                    <input
                                        type="text"
                                        name="soDienThoai"
                                        value={formData.soDienThoai}
                                        onChange={handleChange}
                                        placeholder="Nhập số điện thoại"
                                    />
                                </div>

                                <div className="auth-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Nhập email"
                                    />
                                </div>

                                <div className="auth-group auth-group-full">
                                    <label>Địa chỉ</label>
                                    <input
                                        type="text"
                                        name="diaChi"
                                        value={formData.diaChi}
                                        onChange={handleChange}
                                        placeholder="Nhập địa chỉ"
                                    />
                                </div>

                                <div className="auth-group">
                                    <label>Mật khẩu</label>
                                    <input
                                        type="password"
                                        name="matKhau"
                                        value={formData.matKhau}
                                        onChange={handleChange}
                                        placeholder="Nhập mật khẩu"
                                        required
                                    />
                                </div>

                                <div className="auth-group">
                                    <label>Xác nhận mật khẩu</label>
                                    <input
                                        type="password"
                                        name="xacNhanMatKhau"
                                        value={formData.xacNhanMatKhau}
                                        onChange={handleChange}
                                        placeholder="Nhập lại mật khẩu"
                                        required
                                    />
                                </div>
                            </div>

                            {loi && <div className="auth-error">{loi}</div>}

                            <button
                                type="submit"
                                className="auth-btn auth-btn-primary"
                                disabled={dangXuLy}
                            >
                                <i className="bi bi-person-plus-fill"></i>
                                <span>{dangXuLy ? "Đang đăng ký..." : "Đăng ký"}</span>
                            </button>
                        </form>
                        <div className="login-switch-box">
                            <p className="login-switch">
                                Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                            </p>
                            <Link to="/" className="back-home-link">
                                <i className="bi bi-arrow-left"></i>
                                <span>Quay về trang chủ</span>
                            </Link>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;