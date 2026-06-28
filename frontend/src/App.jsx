import { Routes, Route, Navigate } from "react-router-dom";
import BanAnPage from "./pages/dat-ban/BanAnPage";
import MonAnPage from "./pages/mon-an/MonAnPage";
import DonHangPage from "./pages/don-hang/DonHangPage";

import ChiTietDonHangPage from "./pages/don-hang/ChiTietDonHangPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import AdminLayout from "./layouts/AdminLayout";
import DanhMucMonPage from "./pages/danh-muc/DanhMucMonPage";
import NguoiDungPage from "./pages/nguoi-dung/NguoiDungPage";
import VaiTroPage from "./pages/vai-tro/VaiTroPage";
import TrangChuPage from "./pages/public/TrangChuPage";



import CartPage from "./pages/public/CartPage";
import DonHangDaDatPage from "./pages/don-hang/DonHangDaDatPage";
import ScrollToTop from "./components/common/ScrollToTop";
import DatBanPage from "./pages/dat-ban/DatBanPage";
import DanhSachMonAnPage from "./pages/mon-an/DanhSachMonAnPage";
import VeChungToiPage from "./pages/public/VeChungToiPage";
import LienHePage from "./pages/public/LienHePage";
import DatHangOnlinePage from "./pages/don-hang/DatHangOnlinePage";
import NhanVienMonAnPage from "./pages/nguoi-dung/NhanVienMonAnPage";
import NVDatBanPage from "./pages/nguoi-dung/NVDatBanPage";
import PaymentSuccessPage from "./pages/payment/PaymentSuccessPage";
import PaymentFailedPage from "./pages/payment/PaymentFailedPage";
import CaLamViecPage from "./pages/ca-lam-viec/CaLamViecPage";
import PhanCongCaPage from "./pages/phan-cong-ca/PhanCongCaPage";
import ChamCongPage from "./pages/cham-cong/ChamCongPage";
import ChamCongCuaToiPage from "./pages/cham-cong/ChamCongCuaToiPage";
import CaLamCuaToiPage from "./pages/ca-lam-viec/CaLamCuaToiPage";
import ThongKeDoanhThuPage from "./pages/thong-ke-doanh-thu/ThongKeDoanhThuPage";
const layCurrentUser = () => {
    try {
        return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
        return null;
    }
};

const layMaVaiTro = (user) => {
    return user?.MaVaiTro ?? user?.maVaiTro ?? null;
};

function PublicOnlyRoute({ children }) {
    const token = localStorage.getItem("token");
    const user = layCurrentUser();
    const maVaiTro = layMaVaiTro(user);

    if (!token) return children;

    const role = String(maVaiTro);

    if (["1", "2", "4", "5", "6", "7", "8"].includes(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    if (maVaiTro === 3) {
        return <Navigate to="/" replace />;
    }

    return <Navigate to="/" replace />;
}

function AdminProtectedLayout() {
    const token = localStorage.getItem("token");
    const user = layCurrentUser();
    const maVaiTro = layMaVaiTro(user);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const role = String(maVaiTro);

    if (!["1", "2", "4", "5", "6", "7", "8"].includes(role)) {
        return <Navigate to="/" replace />;
    }

    return <AdminLayout />;
}

function App() {
    return (
        <>
            <ScrollToTop />

            <Routes>
                {/* Trang khách */}
                <Route path="/" element={<TrangChuPage />} />
                <Route path="/dat-mon" element={<TrangChuPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/don-hang-da-dat" element={<DonHangDaDatPage />} />
                <Route path="/dat-ban" element={<DatBanPage />} />
                <Route path="/danh-sach-mon-an" element={<DanhSachMonAnPage />} />
                <Route path="/ve-chung-toi" element={<VeChungToiPage />} />
                <Route path="/lien-he" element={<LienHePage />} />
                <Route path="/dat-hang-online" element={<DatHangOnlinePage />} />
                <Route
                    path="/payment-success"
                    element={<PaymentSuccessPage />}
                />
                <Route
                    path="/payment-failed"
                    element={<PaymentFailedPage />}
                />

                {/* Auth */}
                <Route
                    path="/login"
                    element={
                        <PublicOnlyRoute>
                            <LoginPage />
                        </PublicOnlyRoute>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <PublicOnlyRoute>
                            <RegisterPage />
                        </PublicOnlyRoute>
                    }
                />

                {/* Khu vực admin */}
                <Route element={<AdminProtectedLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/ban-an" element={<BanAnPage />} />
                    <Route path="/danh-muc-mon" element={<DanhMucMonPage />} />
                    <Route path="/don-hang" element={<DonHangPage />} />
                    <Route path="/don-hang/:id" element={<ChiTietDonHangPage />} />
                    <Route path="/mon-an" element={<MonAnPage />} />
                    <Route path="/nguoi-dung" element={<NguoiDungPage />} />
                    <Route path="/vai-tro" element={<VaiTroPage />} />
                    <Route path="/nhanvien-mon-an" element={<NhanVienMonAnPage />} />
                    <Route path="/nhanvien-dat-ban" element={<NVDatBanPage />} />
                    <Route
                        path="/ca-lam-viec"
                        element={<CaLamViecPage />}
                    />
                    <Route
                        path="/phan-cong-ca"
                        element={<PhanCongCaPage />}
                    /> <Route
                        path="/cham-cong"
                        element={<ChamCongPage />}
                    />
                    <Route
                        path="/cham-cong-cua-toi"
                        element={<ChamCongCuaToiPage />}
                    />
                    <Route

                        path="/ca-lam-cua-toi"

                        element={<CaLamCuaToiPage />}

                    />
                    <Route

                        path="/thong-ke-doanh-thu"

                        element={<ThongKeDoanhThuPage />}

                    />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

export default App;