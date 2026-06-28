import "../../styles/pages/DashboardPage.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { ROLES, getRoleName } from "../../utils/roles";

function DashboardPage() {
    const navigate = useNavigate();
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const maVaiTro = currentUser?.maVaiTro ?? currentUser?.MaVaiTro;
    const role = String(maVaiTro);
    const tenVaiTro = getRoleName(role);

    const [tongQuan, setTongQuan] = useState({
        tongBanAn: 0,
        tongMonAn: 0,
        tongDonHangHomNay: 0,
        tongThanhToanHomNay: 0,
        soBanDangPhucVu: 0,
        phanTramBanDangPhucVu: 0,
        phanTramDonHangXuLy: 0,
        phanTramThanhToanHoanTat: 0,
    });

    const quickActions = useMemo(() => [
        {
            to: "/ban-an",
            icon: "bi bi-plus-circle-fill",
            label: "Thêm bàn ăn",
            desc: "Tạo nhanh bàn mới cho khu vực phục vụ",
            roles: [ROLES.ADMIN, ROLES.QUAN_LY, ROLES.ORDER, ROLES.PHUC_VU]
        },
        {
            to: "/mon-an",
            icon: "bi bi-journal-plus",
            label: "Thêm món ăn",
            desc: "Cập nhật thực đơn cho quán ăn",
            roles: [ROLES.ADMIN, ROLES.QUAN_LY]
        },
        {
            to: "/don-hang",
            icon: "bi bi-receipt",
            label: "Xem đơn hàng",
            desc: "Kiểm tra danh sách đơn đang xử lý",
            roles: [ROLES.ADMIN, ROLES.QUAN_LY, ROLES.BEP, ROLES.THU_NGAN, ROLES.GIAO_HANG]
        },
        {
            to: "/thong-ke-doanh-thu",
            icon: "bi bi-bar-chart-line-fill",
            label: "Xem thống kê",
            desc: "Theo dõi tình hình hoạt động trong ngày",
            roles: [ROLES.ADMIN, ROLES.QUAN_LY]
        }
    ].filter(action => action.roles.includes(role)), [role]);

    useEffect(() => {
        const loadTongQuan = async () => {
            try {
                const res = await axiosClient.get("/Dashboard/tong-quan");
                setTongQuan(res.data || {});
            } catch (error) {
                console.error("Lỗi tải dashboard:", error);
            }
        };

        loadTongQuan();
    }, []);
    return (
        <div className="dashboard-page">
            <section className="dashboard-hero">
                <div className="dashboard-hero-content">
                    <span className="dashboard-badge">
                        <i className="bi bi-stars"></i>
                        Bảng điều khiển tổng quan
                    </span>

                    <h1 className="dashboard-title">
                        Chào mừng, {currentUser?.hoTen || "Quản trị viên"}
                    </h1>

                    <p className="dashboard-desc">
                        Theo dõi hoạt động quán ăn, quản lý bàn ăn, món ăn, đơn hàng và thanh toán
                        trong một giao diện trực quan, gọn gàng và dễ sử dụng.
                    </p>

                    <div className="dashboard-meta">
                        <div className="meta-item">
                            <i className="bi bi-person-circle"></i>
                            <span>{tenVaiTro}</span>
                        </div>

                        <div className="meta-item">
                            <i className="bi bi-shield-check"></i>
                            <span>Hệ thống đang hoạt động ổn định</span>
                        </div>
                    </div>
                </div>

                <div className="dashboard-hero-card">
                    <div className="hero-card-top">
                        <p className="hero-card-label">Hiệu suất hôm nay</p>
                        <span className="hero-card-status">Ổn định</span>
                    </div>

                    <div className="hero-progress-list">
                        <div className="hero-progress-item">
                            <div className="hero-progress-title">
                                <span>Bàn đang phục vụ</span>
                                <strong>{tongQuan.phanTramBanDangPhucVu}%</strong>
                            </div>
                            <div className="hero-progress-bar">
                                <div className="hero-progress-fill" style={{ width: `${tongQuan.phanTramBanDangPhucVu}%` }}></div>
                            </div>
                        </div>

                        <div className="hero-progress-item">
                            <div className="hero-progress-title">
                                <span>Đơn hàng xử lý</span>
                                <strong>{tongQuan.phanTramDonHangXuLy}%</strong>
                            </div>
                            <div className="hero-progress-bar">
                                <div className="hero-progress-fill" style={{ width: `${tongQuan.phanTramDonHangXuLy}%` }}></div>
                            </div>
                        </div>

                        <div className="hero-progress-item">
                            <div className="hero-progress-title">
                                <span>Thanh toán hoàn tất</span>
                                <strong>{tongQuan.phanTramThanhToanHoanTat}%</strong>
                            </div>
                            <div className="hero-progress-bar">
                                <div className="hero-progress-fill" style={{ width: `${tongQuan.phanTramThanhToanHoanTat}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon icon-blue">
                        <i className="bi bi-grid-3x3-gap-fill"></i>
                    </div>
                    <div>
                        <p className="stat-label">Bàn ăn</p>
                        <h3 className="stat-value">{tongQuan.tongBanAn}</h3>
                        <span className="stat-note">Đang quản lý</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon icon-orange">
                        <i className="bi bi-cup-hot-fill"></i>
                    </div>
                    <div>
                        <p className="stat-label">Món ăn</p>
                        <h3 className="stat-value">{tongQuan.tongMonAn}</h3>
                        <span className="stat-note">Thực đơn hiện có</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon icon-green">
                        <i className="bi bi-receipt-cutoff"></i>
                    </div>
                    <div>
                        <p className="stat-label">Đơn hàng</p>
                        <h3 className="stat-value">{tongQuan.tongDonHangHomNay}</h3>
                        <span className="stat-note">Trong ngày</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon icon-purple">
                        <i className="bi bi-credit-card-2-front-fill"></i>
                    </div>
                    <div>
                        <p className="stat-label">Thanh toán</p>
                        <h3 className="stat-value">{tongQuan.tongThanhToanHomNay}</h3>
                        <span className="stat-note">Hoàn tất</span>
                    </div>
                </div>
            </section>

            <section className="dashboard-grid">
                {quickActions.length > 0 && (
                    <div className="dashboard-panel">
                        <div className="panel-header">
                            <div>
                                <p className="panel-subtitle">Thao tác nhanh</p>
                                <h2 className="panel-title">Quản lý hệ thống</h2>
                            </div>
                        </div>

                        <div className="quick-actions">
                            {quickActions.map((action, index) => (
                                <button
                                    key={index}
                                    className="quick-action-card"
                                    onClick={() => navigate(action.to)}
                                >
                                    <div className="quick-action-icon">
                                        <i className={action.icon}></i>
                                    </div>
                                    <div>
                                        <h4>{action.label}</h4>
                                        <p>{action.desc}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="dashboard-panel">
                    <div className="panel-header">
                        <div>
                            <p className="panel-subtitle">Ghi chú vận hành</p>
                            <h2 className="panel-title">Nhắc việc hôm nay</h2>
                        </div>
                    </div>

                    <div className="todo-list">
                        <div className="todo-item">
                            <span className="todo-dot dot-green"></span>
                            <div>
                                <h4>Kiểm tra bàn đã đặt trước</h4>
                                <p>Ưu tiên các bàn gần cửa sổ và khu vực gia đình.</p>
                            </div>
                        </div>

                        <div className="todo-item">
                            <span className="todo-dot dot-orange"></span>
                            <div>
                                <h4>Cập nhật món mới trong thực đơn</h4>
                                <p>Đồng bộ giá bán và hình ảnh món ăn.</p>
                            </div>
                        </div>

                        <div className="todo-item">
                            <span className="todo-dot dot-blue"></span>
                            <div>
                                <h4>Đối soát thanh toán cuối ca</h4>
                                <p>Kiểm tra các giao dịch đã hoàn tất trong ngày.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default DashboardPage;