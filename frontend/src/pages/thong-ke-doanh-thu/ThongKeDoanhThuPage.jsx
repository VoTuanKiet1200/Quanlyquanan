import { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import "../../styles/ThongKeDoanhThuPage.css";
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    CartesianGrid,
    Legend
} from "recharts";

const COLORS = ["#ff7a00", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", "#f59e0b"];

function ThongKeDoanhThuPage() {
    const [data, setData] = useState(null);

    const loadData = async () => {
        try {
            const res = await axiosClient.get("/ThongKe/doanh-thu");
            setData(res.data);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    if (!data) return <div className="loading-state"><h3>Đang tải dữ liệu dữ liệu...</h3></div>;

    const chartData = data.monBanChay.map(x => ({
        name: x.tenMon,
        value: x.soLuong
    }));

    const ngayData = data.doanhThuNgay.map(x => ({
        ngay: new Date(x.ngay).toLocaleDateString("vi-VN", { day: '2-digit', month: '2-digit' }),
        doanhThu: x.doanhThu
    }));

    const thangData = data.doanhThuThang.map(x => ({
        thang: "Tháng " + x.thang,
        doanhThu: x.doanhThu
    }));

    return (
        <div className="thongke-page">
            <h2>📊 Thống kê doanh thu</h2>

            {/* KHỐI 1: TỔNG QUAN KPI */}
            <div className="box-container">
                <div className="box highlight">
                    <h3>💰 Doanh thu tổng</h3>
                    <p>{Number(data.tongDoanhThu).toLocaleString()} đ</p>
                </div>
                <div className="box">
                    <h3>🧾 Số đơn đã thanh toán</h3>
                    <p>{data.soDon.toLocaleString()}</p>
                </div>
                <div className="box">
                    <h3>📅 Đơn hôm nay</h3>
                    <p>{data.donHomNay.toLocaleString()}</p>
                </div>
            </div>

            {/* KHỐI 2: XU HƯỚNG DOANH THU (NGÀY & THÁNG) */}
            <div className="charts-grid">
                <div className="chart-container">
                    <h3>📅 Xu hướng doanh thu theo ngày</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={ngayData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="ngay" stroke="#94a3b8" fontSize={12} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip formatter={(v) => v.toLocaleString() + " đ"} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                            <Line type="monotone" dataKey="doanhThu" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-container">
                    <h3>📆 Doanh thu theo tháng</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={thangData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="thang" stroke="#94a3b8" fontSize={12} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip formatter={(v) => v.toLocaleString() + " đ"} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                            <Bar dataKey="doanhThu" fill="#ff7a00" radius={[6, 6, 0, 0]} maxBarSize={45} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* KHỐI 3: PHÂN TÍCH MÓN ĂN BÁN CHẠY */}
            <div className="charts-grid">
                <div className="chart-container">
                    <h3>🔥 Số lượng Top món bán chạy</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                            <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={45} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-container">
                    <h3>🍽 Tỷ lệ cơ cấu món bán</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={65} outerRadius={95} paddingAngle={3}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '8px' }} />
                            <Legend verticalAlign="bottom" height={40} iconType="circle" wrapperStyle={{ fontSize: '13px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* KHỐI 4: KHU VỰC BẢNG DỮ LIỆU SỐ LIỆU CHI TIẾT */}
            <div className="tables-section">
                <div className="table-wrapper">
                    <h3>📊 Báo cáo doanh thu theo ngày</h3>
                    <table className="thongke-table">
                        <thead>
                            <tr>
                                <th>Ngày</th>
                                <th className="text-right">Doanh thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.doanhThuNgay.map((x, i) => (
                                <tr key={i}>
                                    <td>{new Date(x.ngay).toLocaleDateString("vi-VN")}</td>
                                    <td className="text-right font-semibold">{Number(x.doActive || x.doanhThu).toLocaleString()} đ</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="table-wrapper">
                    <h3>📅 Báo cáo doanh thu theo tháng</h3>
                    <table className="thongke-table">
                        <thead>
                            <tr>
                                <th>Tháng / Năm</th>
                                <th className="text-right">Doanh thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.doanhThuThang.map((x, i) => (
                                <tr key={i}>
                                    <td className="font-medium">Tháng {x.thang}/{x.nam}</td>
                                    <td className="text-right font-semibold">{Number(x.doanhThu).toLocaleString()} đ</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ThongKeDoanhThuPage;