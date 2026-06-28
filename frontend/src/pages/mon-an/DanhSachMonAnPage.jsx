import { useEffect, useRef, useState } from "react";
import axiosClient from "../../api/axiosClient";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import { addToCart } from "../../utils/cartStorage";
import "../../styles/DanhSachMonAnPage.css";

function DanhSachMonAnPage() {
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(12);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);
    const [dsDanhMuc, setDsDanhMuc] = useState([]);
    const [dsMonAn, setDsMonAn] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [dangTaiThem, setDangTaiThem] = useState(false);
    const [coThemDuLieu, setCoThemDuLieu] = useState(true);
    const [loi, setLoi] = useState("");

    const [tuKhoa, setTuKhoa] = useState("");
    const [maDanhMuc, setMaDanhMuc] = useState("");

    const loadMoreRef = useRef(null);
    const requestIdRef = useRef(0);

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
    const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");

    const layGiaTri = (obj, camelKey, pascalKey) => {
        if (!obj) return undefined;
        if (obj[camelKey] !== undefined) return obj[camelKey];
        return obj[pascalKey];
    };

    const layUrlAnh = (duongDanAnh) => {
        if (!duongDanAnh) return "";
        if (
            duongDanAnh.startsWith("http://") ||
            duongDanAnh.startsWith("https://") ||
            duongDanAnh.startsWith("blob:")
        ) {
            return duongDanAnh;
        }
        return `${BACKEND_ROOT}${duongDanAnh}`;
    };

    const loadDanhMuc = async () => {
        try {
            const res = await axiosClient.get("/DanhMucMon");
            setDsDanhMuc(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Lỗi tải danh mục:", error);
            setDsDanhMuc([]);
        }
    };

    const loadMonAn = async () => {
        const requestId = ++requestIdRef.current;

        try {
            if (pageNumber === 1) {
                setDangTai(true);
            } else {
                setDangTaiThem(true);
            }

            setLoi("");

            const res = await axiosClient.get("/MonAn/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword: tuKhoa,
                    maDanhMuc: maDanhMuc || undefined,
                },
            });

            if (requestId !== requestIdRef.current) return;

            const data = res.data || {};
            const dsMoi = data.duLieu ?? data.DuLieu ?? [];
            const tongTrangMoi = data.tongSoTrang ?? data.TongSoTrang ?? 1;
            const tongBanGhiMoi = data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0;

            setTongSoTrang(tongTrangMoi);
            setTongSoBanGhi(tongBanGhiMoi);

            setDsMonAn((prev) => {
                if (pageNumber === 1) return dsMoi;

                const map = new Map();

                [...prev, ...dsMoi].forEach((item) => {
                    const id = layGiaTri(item, "maMon", "MaMon");
                    map.set(id, item);
                });

                return Array.from(map.values());
            });

            setCoThemDuLieu(pageNumber < tongTrangMoi);
        } catch (error) {
            if (requestId !== requestIdRef.current) return;

            console.error("Lỗi tải món ăn:", error);
            setLoi("Không tải được danh sách món ăn.");

            if (pageNumber === 1) {
                setDsMonAn([]);
                setTongSoTrang(1);
                setTongSoBanGhi(0);
            }
        } finally {
            if (requestId === requestIdRef.current) {
                setDangTai(false);
                setDangTaiThem(false);
            }
        }
    };

    useEffect(() => {
        loadDanhMuc();
    }, []);

    useEffect(() => {
        setDsMonAn([]);
        setPageNumber(1);
        setCoThemDuLieu(true);
    }, [tuKhoa, maDanhMuc, pageSize]);

    useEffect(() => {
        loadMonAn();
    }, [pageNumber, pageSize, tuKhoa, maDanhMuc]);

    useEffect(() => {
        const node = loadMoreRef.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const first = entries[0];

                if (
                    first.isIntersecting &&
                    coThemDuLieu &&
                    !dangTai &&
                    !dangTaiThem
                ) {
                    setPageNumber((prev) => prev + 1);
                }
            },
            {
                root: null,
                rootMargin: "220px",
                threshold: 0,
            }
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, [coThemDuLieu, dangTai, dangTaiThem]);

    const taoHieuUngBayVaoGio = (imgElement) => {
        const cartElement = document.querySelector(".cart-target");
        if (!imgElement || !cartElement) return;

        const imgRect = imgElement.getBoundingClientRect();
        const cartRect = cartElement.getBoundingClientRect();

        const flyingImg = imgElement.cloneNode(true);

        flyingImg.style.position = "fixed";
        flyingImg.style.left = `${imgRect.left}px`;
        flyingImg.style.top = `${imgRect.top}px`;
        flyingImg.style.width = `${imgRect.width}px`;
        flyingImg.style.height = `${imgRect.height}px`;
        flyingImg.style.objectFit = "cover";
        flyingImg.style.borderRadius = "16px";
        flyingImg.style.zIndex = "9999";
        flyingImg.style.pointerEvents = "none";
        flyingImg.style.transition = "all 1s ease-in-out";
        flyingImg.style.boxShadow = "0 12px 30px rgba(0,0,0,0.18)";

        document.body.appendChild(flyingImg);

        requestAnimationFrame(() => {
            flyingImg.style.left = `${cartRect.left + cartRect.width / 2 - 18}px`;
            flyingImg.style.top = `${cartRect.top + cartRect.height / 2 - 18}px`;
            flyingImg.style.width = "36px";
            flyingImg.style.height = "36px";
            flyingImg.style.opacity = "0.2";
            flyingImg.style.transform = "scale(0.2)";
            flyingImg.style.borderRadius = "50%";
        });

        setTimeout(() => {
            cartElement.classList.add("cart-shake");
        }, 1000);

        setTimeout(() => {
            cartElement.classList.remove("cart-shake");
            flyingImg.remove();
        }, 1700);
    };

    const themMonVaoGio = (item, event) => {
        const maMon = layGiaTri(item, "maMon", "MaMon");
        const tenMon = layGiaTri(item, "tenMon", "TenMon");
        const donGia = layGiaTri(item, "donGia", "DonGia");
        const hinhAnh = layGiaTri(item, "hinhAnh", "HinhAnh");

        const foodCard = event.currentTarget.closest(".dsma-food-card");
        const foodImage = foodCard?.querySelector(".dsma-food-image");

        taoHieuUngBayVaoGio(foodImage);

        addToCart({
            maMon,
            tenMon,
            donGia,
            hinhAnh: layUrlAnh(hinhAnh),
        });
    };

    return (
        <div className="dsma-page">
            <HomeNavbar />

            <section className="dsma-section">
                <div className="dsma-home-container-card">
                    {loi && (
                        <div className="dsma-form-error">
                            <i className="bi bi-exclamation-triangle-fill"></i>
                            <span>{loi}</span>
                        </div>
                    )}

                    <div className="dsma-menu-layout">
                        <div className="dsma-menu-sidebar">
                            <div className="dsma-menu-sidebar-box">
                                <h3 className="dsma-section-subtitle-menu">Danh mục</h3>
                                <p className="dsma-menu-sidebar-desc">
                                    Chọn nhanh món ăn theo nhu cầu của bạn.
                                </p>

                                <div className="dsma-menu-sidebar-list">
                                    <button
                                        type="button"
                                        className={!maDanhMuc ? "active" : ""}
                                        onClick={() => {
                                            setMaDanhMuc("");
                                        }}
                                    >
                                        <span className="dsma-menu-category-icon dsma-menu-category-icon-all">
                                            <i className="bi bi-cart-plus-fill"></i>
                                        </span>
                                        <span className="dsma-danh-muc-name">Tất cả món</span>
                                    </button>

                                    {dsDanhMuc.map((dm) => {
                                        const ma = layGiaTri(dm, "maDanhMuc", "MaDanhMuc");
                                        const ten = layGiaTri(dm, "tenDanhMuc", "TenDanhMuc");
                                        const hinhAnh = layGiaTri(dm, "hinhAnh", "HinhAnh");

                                        return (
                                            <button
                                                key={ma}
                                                type="button"
                                                className={String(maDanhMuc) === String(ma) ? "active" : ""}
                                                onClick={() => {
                                                    setMaDanhMuc(ma);
                                                }}
                                            >
                                                <span className="dsma-menu-category-icon">
                                                    {hinhAnh ? (
                                                        <img
                                                            src={layUrlAnh(hinhAnh)}
                                                            alt={ten}
                                                            onError={(e) => {
                                                                e.currentTarget.onerror = null;
                                                                e.currentTarget.src = "/images/default.png";
                                                            }}
                                                        />
                                                    ) : (
                                                        <i className="bi bi-image"></i>
                                                    )}
                                                </span>
                                                <span className="dsma-danh-muc-name">{ten}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="dsma-menu-content">
                            <div className="dsma-section-heading">
                                <div className="dsma-menu-tieude">
                                    <div className="dsma-menu-filter-tieude">
                                        <p className="dsma-section-subtitle-menu">Thực đơn</p>
                                        <h2 className="dsma-section-subtitle-td">
                                            Tất cả món ăn ({tongSoBanGhi})
                                        </h2>
                                    </div>

                                    <div className="dsma-menu-filter-bar">
                                        <div className="dsma-search-box">
                                            <i className="bi bi-search"></i>
                                            <input
                                                type="text"
                                                placeholder="Tìm món ăn..."
                                                value={tuKhoa}
                                                onChange={(e) => {
                                                    setTuKhoa(e.target.value);
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {dangTai ? (
                                <div className="dsma-empty-state">Đang tải món ăn...</div>
                            ) : dsMonAn.length > 0 ? (
                                <>
                                    <div className="dsma-menu-grid">
                                        {dsMonAn.map((item) => {
                                            const maMon = layGiaTri(item, "maMon", "MaMon");
                                            const tenMon = layGiaTri(item, "tenMon", "TenMon");
                                            const donGia = layGiaTri(item, "donGia", "DonGia");
                                            const moTa = layGiaTri(item, "moTa", "MoTa");
                                            const hinhAnh = layGiaTri(item, "hinhAnh", "HinhAnh");
                                            const maDanhMucMon = layGiaTri(item, "maDanhMuc", "MaDanhMuc");

                                            const tenDanhMuc =
                                                layGiaTri(item, "tenDanhMuc", "TenDanhMuc") ||
                                                item.danhMucMon?.tenDanhMuc ||
                                                item.DanhMucMon?.TenDanhMuc ||
                                                dsDanhMuc.find(
                                                    (dm) =>
                                                        String(layGiaTri(dm, "maDanhMuc", "MaDanhMuc")) ===
                                                        String(maDanhMucMon)
                                                )?.tenDanhMuc ||
                                                dsDanhMuc.find(
                                                    (dm) =>
                                                        String(layGiaTri(dm, "maDanhMuc", "MaDanhMuc")) ===
                                                        String(maDanhMucMon)
                                                )?.TenDanhMuc ||
                                                "";

                                            return (
                                                <div key={maMon} className="dsma-food-card">
                                                    {tenDanhMuc && (
                                                        <span className="dsma-food-tag dsma-food-tag-top">
                                                            {tenDanhMuc}
                                                        </span>
                                                    )}

                                                    <div className="dsma-food-image-wrap">
                                                        {hinhAnh ? (
                                                            <img
                                                                src={layUrlAnh(hinhAnh)}
                                                                alt={tenMon}
                                                                className="dsma-food-image"
                                                                onError={(e) => {
                                                                    e.currentTarget.onerror = null;
                                                                    e.currentTarget.src = "/images/default.png";
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="dsma-food-image-empty">
                                                                <i className="bi bi-image"></i>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="dsma-food-body">
                                                        <div className="dsma-food-top-line">
                                                            <h3 className="dsma-food-name">{tenMon}</h3>
                                                        </div>

                                                        <p className="dsma-food-desc">
                                                            {moTa || "Chưa có mô tả"}
                                                        </p>

                                                        <div className="dsma-food-bottom">
                                                            <strong>
                                                                {Number(donGia || 0).toLocaleString("vi-VN")}đ
                                                            </strong>

                                                            <button
                                                                type="button"
                                                                className="dsma-btn-order"
                                                                onClick={(e) => themMonVaoGio(item, e)}
                                                            >
                                                                <i className="bi bi-cart-plus-fill"></i>
                                                                <span>Đặt món</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="dsma-infinite-load-wrap" ref={loadMoreRef}>
                                        {dangTaiThem && (
                                            <div className="dsma-empty-state">Đang tải thêm món ăn...</div>
                                        )}

                                        {!coThemDuLieu && dsMonAn.length > 0 && (
                                            <div className="dsma-empty-state">Bạn đã xem hết món ăn.</div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="dsma-empty-state">Không có món ăn phù hợp.</div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <HomeFooter />
        </div>
    );
}

export default DanhSachMonAnPage;