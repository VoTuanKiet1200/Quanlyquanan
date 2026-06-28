function AdminHeader({ currentUser, handleLogout }) {
    const maVaiTro = currentUser?.maVaiTro ?? currentUser?.MaVaiTro;

    const layTenVaiTro = () => {
        const role = String(maVaiTro);
        if (role === "1") return "Quản trị hệ thống";
        if (role === "2") return "Quản lý";
        if (role === "4") return "Nhân viên order";
        if (role === "5") return "Nhân viên bếp";
        if (role === "6") return "Thu ngân";
        if (role === "7") return "Nhân viên phục vụ";
        if (role === "8") return "Nhân viên giao hàng";
        if (role === "3") return "Khách hàng";
        return "Người dùng";
    };

    return (
        <header className="content-header">
            <div>
                <p className="content-subtitle">Trang quản trị</p>
                <h1 className="content-title">Quản lý quán ăn</h1>
            </div>

            <div className="user-box">
                <div className="user-avatar">
                    {currentUser?.hoTen?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <div>
                    <p className="user-name">{currentUser?.hoTen || "Admin"}</p>
                    <span className="user-role">{layTenVaiTro()}</span>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i>
                </button>
            </div>
        </header>
    );
}

export default AdminHeader;