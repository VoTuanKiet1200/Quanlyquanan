import { Outlet } from "react-router-dom";
import { useEffect, useMemo } from "react";
import Sidebar from "../components/layout/Sidebar";
import AdminHeader from "../components/layout/AdminHeader";
import "../styles/layout/AdminLayout.css";

function AdminLayout() {
    const currentUser = useMemo(() => {
        const user = localStorage.getItem("currentUser");
        return user ? JSON.parse(user) : null;
    }, []);

    useEffect(() => {
        document.body.classList.add("admin-mode");

        return () => {
            document.body.classList.remove("admin-mode");
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("currentUser");
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    return (
        <div className="admin-layout">
            <Sidebar />

            <div className="content-area">
                <AdminHeader
                    currentUser={currentUser}
                    handleLogout={handleLogout}
                />

                <main className="page-area">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;