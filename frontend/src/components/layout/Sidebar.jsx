import { NavLink } from "react-router-dom";

function Sidebar() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const maVaiTro = currentUser?.maVaiTro ?? currentUser?.MaVaiTro;

    const role = String(maVaiTro);

    const laAdmin = role === "1";
    const laQuanLy = role === "2";
    const laKhachHang = role === "3";
    const laOrder = role === "4";
    const laBep = role === "5";
    const laThuNgan = role === "6";
    const laPhucVu = role === "7";
    const laGiaoHang = role === "8";

    const getNavClass = ({ isActive }) =>
        isActive ? "sidebar-link active" : "sidebar-link";

    const renderMenuItem = (item) => (
        <NavLink key={item.to} to={item.to} className={getNavClass}>
            <span className="nav-icon">
                <i className={item.icon}></i>
            </span>
            <span>{item.label}</span>
        </NavLink>
    );

    const menuTongQuan = [
        { to: "/dashboard", icon: "bi bi-house-door-fill", label: "Dashboard", roles: ["1", "2", "4", "5", "6", "7", "8"] },
    ];

    const menuVanHanh = [
        { to: "/ban-an", icon: "bi bi-grid-3x3-gap-fill", label: "Bàn ăn", roles: ["1", "2", "4", "7"] },
        { to: "/nhanvien-dat-ban", icon: "bi bi-journal-check", label: "Đặt bàn", roles: ["1", "2", "4", "7"] },
        { to: "/don-hang", icon: "bi bi-receipt", label: "Đơn hàng", roles: ["1", "2", "5", "6", "8"] },
    ];

    const menuThucDon = [
        { to: "/nhanvien-mon-an", icon: "bi bi-cup-hot-fill", label: "Gọi món", roles: ["1", "2", "4", "7"] },
        { to: "/danh-muc-mon", icon: "bi bi-tags-fill", label: "Danh mục món", roles: ["1", "2"] },
        { to: "/danh-sach-mon-an", icon: "bi bi-list-stars", label: "Thực đơn", roles: ["3"] },
    ];

    const menuNhanSuAdmin = [
        { to: "/nguoi-dung", icon: "bi bi-people-fill", label: "Người dùng", roles: ["1", "2"] },
        { to: "/vai-tro", icon: "bi bi-shield-lock-fill", label: "Vai trò", roles: ["1"] },
        { to: "/mon-an", icon: "bi bi-cup-hot-fill", label: "Món ăn", roles: ["1", "2"] },
        { to: "/ca-lam-viec", icon: "bi bi-clock-fill", label: "Ca làm việc", roles: ["1", "2"] },
        { to: "/phan-cong-ca", icon: "bi bi-calendar-check-fill", label: "Phân công ca", roles: ["1", "2"] },
        { to: "/cham-cong", icon: "bi bi-fingerprint", label: "Chấm công", roles: ["1", "2"] },
    ];

    const menuThongKeAdmin = [
        { to: "/thong-ke-doanh-thu", icon: "bi bi-bar-chart-fill", label: "Thống kê doanh thu", roles: ["1", "2"] },
    ];

    const menuNhanVien = [
        { to: "/ca-lam-cua-toi", icon: "bi bi-clock-history", label: "Ca làm của tôi", roles: ["2", "4", "5", "6", "7", "8"] },
        { to: "/cham-cong-cua-toi", icon: "bi bi-person-check-fill", label: "Chấm công của tôi", roles: ["2", "4", "5", "6", "7", "8"] },
    ];

    const menuKhachHang = [
        { to: "/", icon: "bi bi-house-heart", label: "Trang chủ" },
        { to: "/don-hang-da-dat", icon: "bi bi-bag-check", label: "Đơn hàng của tôi" },
        { to: "/dat-ban", icon: "bi bi-calendar-plus", label: "Đặt bàn online" },
    ];

    const filterMenu = (menu) => menu.filter(item => item.roles.includes(role));

    const getPanelLabel = () => {
        if (laAdmin) return "Admin Panel";
        if (laQuanLy) return "Manager Panel";
        if (laOrder) return "Order Panel";
        if (laPhucVu) return "Server Panel";
        if (laBep) return "Kitchen Panel";
        if (laThuNgan) return "Cashier Panel";
        if (laGiaoHang) return "Delivery Panel";
        return "Customer Panel";
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-logo">Q</div>
                <div>
                    <h2>Quán ăn</h2>
                    <p>{getPanelLabel()}</p>
                </div>
            </div>

            <nav className="sidebar-menu">
                {!laKhachHang && (
                    <>
                        <div className="menu-section">
                            <p className="menu-section-title">Tổng quan</p>
                            {filterMenu(menuTongQuan).map(renderMenuItem)}
                        </div>

                        <div className="menu-section">
                            <p className="menu-section-title">Vận hành</p>
                            {filterMenu(menuVanHanh).map(renderMenuItem)}
                        </div>

                        <div className="menu-section">
                            <p className="menu-section-title">Thực đơn</p>
                            {filterMenu(menuThucDon).map(renderMenuItem)}
                        </div>
                    </>
                )}

                {(laAdmin || laQuanLy) && (
                    <>
                        <div className="menu-section admin-section">
                            <p className="menu-section-title">Hệ thống</p>
                            {filterMenu(menuNhanSuAdmin).map(renderMenuItem)}
                        </div>
                        <div className="menu-section admin-section">
                            <p className="menu-section-title">Báo cáo & thống kê</p>
                            {filterMenu(menuThongKeAdmin).map(renderMenuItem)}
                        </div>
                    </>
                )}

                {(laQuanLy || laOrder || laBep || laThuNgan || laPhucVu || laGiaoHang) && (
                    <div className="menu-section">
                        <p className="menu-section-title">Cá nhân</p>
                        {menuNhanVien.map(renderMenuItem)}
                    </div>
                )}

                {laKhachHang && (
                    <div className="menu-section">
                        <p className="menu-section-title">Khách hàng</p>
                        {menuKhachHang.map(renderMenuItem)}
                    </div>
                )}
            </nav>
        </aside>
    );
}

export default Sidebar;