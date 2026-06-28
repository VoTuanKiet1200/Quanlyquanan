import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/Login.css";
import authFoodImage from "../../assets/login.png";
import { dangNhapTaiKhoan } from "../../services/authApi";

function LoginPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        tenDangNhap: "",
        matKhau: "",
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

        try {
            setDangXuLy(true);

            const payload = {
                tenDangNhap: formData.tenDangNhap.trim(),
                matKhau: formData.matKhau,
            };

            const data = await dangNhapTaiKhoan(payload);
            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", JSON.stringify(data.nguoiDung));

            const maVaiTro =
                data?.nguoiDung?.maVaiTro ??
                data?.nguoiDung?.MaVaiTro;

            const role = String(maVaiTro);

            if (["1", "2", "4", "5", "6", "7", "8"].includes(role)) {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
        } catch (error) {
            console.error("Lỗi đăng nhập:", error);
            console.error("Response lỗi:", error?.response?.data);

            const message =
                error?.response?.data?.message ||
                "Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.";

            setLoi(message);
        } finally {
            setDangXuLy(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-left">
                    <div className="login-brand">
                        <div className="login-logo">Q</div>
                        <div>
                            <h2>Quản lý quán ăn</h2>
                            <p>Đăng nhập hệ thống quản trị</p>
                        </div>
                    </div>

                    <div className="login-image-wrap">
                        <img
                            src={authFoodImage}
                            alt="Quản lý quán ăn"
                            className="login-image"
                        />
                    </div>

                    <div className="login-hero">
                        <h1>Chào mừng quay lại</h1>
                        <p>
                            Quản lý bàn ăn, món ăn, đơn hàng và thanh toán trong cùng một nơi.
                        </p>
                    </div>
                </div>

                <div className="login-right">
                    <div className="login-form-box">
                        <p className="login-subtitle">Xin chào</p>
                        <h2 className="login-title">Đăng nhập</h2>

                        <form onSubmit={handleSubmit} className="login-form">
                            <div className="login-group">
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

                            <div className="login-group">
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

                            {loi && <div className="login-error">{loi}</div>}

                            <button
                                type="submit"
                                className="login-btn login-btn-primary"
                                disabled={dangXuLy}
                            >
                                <i className="bi bi-box-arrow-in-right"></i>
                                <span>{dangXuLy ? "Đang đăng nhập..." : "Đăng nhập"}</span>
                            </button>
                        </form>

                        <div className="login-switch-box">


                            <p className="login-switch">
                                <span>Chưa có tài khoản?</span>
                                <Link to="/register">Đăng ký ngay</Link>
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

export default LoginPage;