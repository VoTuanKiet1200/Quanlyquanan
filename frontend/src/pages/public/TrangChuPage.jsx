import { useEffect, useRef, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import axiosClient from "../../api/axiosClient";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import "../../styles/TrangChuPage.css";
import Pagination from "../../components/common/Pagination";
import { addToCart } from "../../utils/cartStorage";
import { Link } from "react-router-dom";
import FoodCard from "../../components/home/FoodCard";
function TrangChuPage() {
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [tongSoTrang, setTongSoTrang] = useState(1);
    const [tongSoBanGhi, setTongSoBanGhi] = useState(0);
    const [dsDanhMuc, setDsDanhMuc] = useState([]);
    const [dsMonAn, setDsMonAn] = useState([]);
    const [dangTai, setDangTai] = useState(false);
    const [loi, setLoi] = useState("");

    const [tuKhoa, setTuKhoa] = useState("");
    const [maDanhMuc, setMaDanhMuc] = useState("");
    const [currentSlide, setCurrentSlide] = useState(0);

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5043/api";
    const BACKEND_ROOT = API_URL.replace(/\/api\/?$/, "");

    const taoDanhSachTrang = () => {
        const dsTrang = [];
        const batDau = Math.max(1, pageNumber - 2);
        const ketThuc = Math.min(tongSoTrang, pageNumber + 2);

        for (let i = batDau; i <= ketThuc; i++) {
            dsTrang.push(i);
        }

        return dsTrang;
    };
    const tongSlide = 3;

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % tongSlide);
        }, 4000);

        return () => clearInterval(interval);
    }, []);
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
        try {
            setDangTai(true);
            setLoi("");

            const res = await axiosClient.get("/MonAn/phan-trang", {
                params: {
                    pageNumber,
                    pageSize,
                    keyword: tuKhoa,
                    maDanhMuc: maDanhMuc || undefined,
                },
            });

            const data = res.data || {};
            setDsMonAn(data.duLieu ?? data.DuLieu ?? []);
            setTongSoTrang(data.tongSoTrang ?? data.TongSoTrang ?? 1);
            setTongSoBanGhi(data.tongSoBanGhi ?? data.TongSoBanGhi ?? 0);
        } catch (error) {
            console.error("Lỗi tải món ăn:", error);
            setLoi("Không tải được danh sách món ăn.");
            setDsMonAn([]);
            setTongSoTrang(1);
            setTongSoBanGhi(0);
        } finally {
            setDangTai(false);
        }
    };
    const videoRef = useRef(null);
    const stopAtRef = useRef(0);
    const stopHandlerRef = useRef(null);
    const leaveTimeoutRef = useRef(null);

    const [currentSecond, setCurrentSecond] = useState(0);
    const [duration, setDuration] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);
    const [prevStep, setPrevStep] = useState(null);
    const [isLocked, setIsLocked] = useState(false);

    const getIntroClass = (index) => {
        if (currentStep === index) return "active";
        if (prevStep === index) return "leaving";
        return "inactive";
    };

    const Chuyencanh = async () => {
        const video = videoRef.current;
        if (!video || isLocked) return;

        setIsLocked(true);

        if (stopHandlerRef.current) {
            video.removeEventListener("timeupdate", stopHandlerRef.current);
            stopHandlerRef.current = null;
        }

        if (leaveTimeoutRef.current) {
            clearTimeout(leaveTimeoutRef.current);
            leaveTimeoutRef.current = null;
        }

        if (video.ended || video.currentTime >= video.duration - 0.05) {
            video.currentTime = 0;
            setCurrentSecond(0);
        }

        const nextStep = (currentStep + 1) % 3;

        setPrevStep(currentStep);
        setCurrentStep(nextStep);

        leaveTimeoutRef.current = setTimeout(() => {
            setPrevStep(null);
            leaveTimeoutRef.current = null;
        }, 450);

        const startTime = video.currentTime;
        const stopAt = Math.min(startTime + 2, video.duration || startTime + 2);
        stopAtRef.current = stopAt;

        const handleStopAt2s = () => {
            if (video.currentTime >= stopAtRef.current - 0.02) {
                video.pause();
                video.currentTime = stopAtRef.current;
                setCurrentSecond(stopAtRef.current);
                setIsLocked(false);

                if (stopHandlerRef.current) {
                    video.removeEventListener("timeupdate", stopHandlerRef.current);
                    stopHandlerRef.current = null;
                }
            }
        };

        stopHandlerRef.current = handleStopAt2s;
        video.addEventListener("timeupdate", handleStopAt2s);

        try {
            await video.play();
        } catch (error) {
            console.error("Không thể phát video:", error);
            setIsLocked(false);

            if (stopHandlerRef.current) {
                video.removeEventListener("timeupdate", stopHandlerRef.current);
                stopHandlerRef.current = null;
            }
        }
    };
    const themMonVaoGio = (item, event) => {
        const maMon = layGiaTri(item, "maMon", "MaMon");
        const tenMon = layGiaTri(item, "tenMon", "TenMon");
        const donGia = layGiaTri(item, "donGia", "DonGia");
        const hinhAnh = layGiaTri(item, "hinhAnh", "HinhAnh");

        const foodCard = event.currentTarget.closest(".food-card");
        const foodImage = foodCard?.querySelector(".food-image");

        taoHieuUngBayVaoGio(foodImage);

        addToCart({
            maMon,
            tenMon,
            donGia,
            hinhAnh: layUrlAnh(hinhAnh),
        });
    };
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const updateTime = () => {
            setCurrentSecond(video.currentTime);
        };

        const loadedMeta = () => {
            setDuration(video.duration || 0);
        };

        const handleEnded = () => {
            setCurrentSecond(video.duration || 0);
            setIsLocked(false);

            if (stopHandlerRef.current) {
                video.removeEventListener("timeupdate", stopHandlerRef.current);
                stopHandlerRef.current = null;
            }
        };

        video.addEventListener("timeupdate", updateTime);
        video.addEventListener("loadedmetadata", loadedMeta);
        video.addEventListener("ended", handleEnded);

        return () => {
            video.removeEventListener("timeupdate", updateTime);
            video.removeEventListener("loadedmetadata", loadedMeta);
            video.removeEventListener("ended", handleEnded);

            if (stopHandlerRef.current) {
                video.removeEventListener("timeupdate", stopHandlerRef.current);
                stopHandlerRef.current = null;
            }

            if (leaveTimeoutRef.current) {
                clearTimeout(leaveTimeoutRef.current);
                leaveTimeoutRef.current = null;
            }
        };
    }, []);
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
        flyingImg.style.transition = "all 1.2s ease-in-out";
        flyingImg.style.boxShadow = "0 12px 30px rgba(0,0,0,0.18)";

        document.body.appendChild(flyingImg);

        requestAnimationFrame(() => {
            flyingImg.style.left = `${cartRect.left + cartRect.width / 2 - 18}px`;
            flyingImg.style.top = `${cartRect.top + cartRect.height / 2 - 18}px`;
            flyingImg.style.width = `36px`;
            flyingImg.style.height = `36px`;
            flyingImg.style.opacity = "0.2";
            flyingImg.style.transform = "scale(0.2)";
            flyingImg.style.borderRadius = "50%";
        });

        setTimeout(() => {
            cartElement.classList.add("cart-shake");
        }, 1250);

        setTimeout(() => {
            cartElement.classList.remove("cart-shake");
        }, 2050);

        setTimeout(() => {
            flyingImg.remove();
        }, 1850);
    };
    useEffect(() => {
        AOS.init({
            duration: 800,
            once: false,
            mirror: true,
            offset: 120,
            anchorPlacement: 'center',

        });
    }, []);
    useEffect(() => {
        loadDanhMuc();
    }, []);
    useEffect(() => {
        AOS.refresh();
    }, [dsDanhMuc, dsMonAn]);

    useEffect(() => {
        loadMonAn();
    }, [tuKhoa, maDanhMuc, pageNumber, pageSize]);

    return (
        <div className="home-page">
            <HomeNavbar />

            <section id="trang-chu" className="hero-section">
                <div className="home-container">
                    <div className="s1-slider" data-slider>
                        <div className="s1-viewport">
                            <div
                                className="s1-track"
                                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                            >

                                {/* SLIDE 1 */}
                                <div className="s1-slide">
                                    <div className="s1-content anh1">
                                        <div className="s1-text text1">
                                            <div className="s1-kicker">
                                                <i className="bi bi-star-fill"></i>
                                                <span> Thực đơn hấp dẫn mỗi ngày</span>
                                            </div>

                                            <h2 className="s1-title">
                                                Chào mừng đến với<br />
                                                <span>Quán ăn</span>
                                            </h2>

                                            <p className="s1-desc">
                                                Khám phá thực đơn đa dạng với những món ăn ngon,
                                                giá hợp lý và phục vụ nhanh chóng. Chọn món yêu thích ngay bên dưới.
                                            </p>

                                            <div className="s1-actions">
                                                <a className="s1-btn" href="#thuc-don">
                                                    <i className="bi bi-cup-hot-fill"></i>
                                                    <span>Xem thực đơn</span>
                                                </a>

                                                <a className="s1-link" href="#footer">
                                                    <i className="bi bi-telephone-fill"></i>
                                                    <span>Liên hệ quán</span>
                                                </a>
                                            </div>

                                            <div className="hero-stats">
                                                <div className="hero-stat-card">
                                                    <strong>{tongSoBanGhi}+</strong>
                                                    <span>Món ăn</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>{dsDanhMuc.length}+</strong>
                                                    <span>Danh mục</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>Nhanh</strong>
                                                    <span>Phục vụ</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="s1-media">
                                            <img className="s1-media-anh1" src="/images/b1.png" alt="Món ăn nổi bật" />
                                        </div>
                                    </div>
                                </div>

                                {/* SLIDE 2 */}
                                <div className="s1-slide">
                                    <div className="s1-content anh2">
                                        <div className="s1-text text2">
                                            <div className="s1-kicker">
                                                <i className="bi bi-grid-fill"></i>
                                                <span> Danh mục đa dạng</span>
                                            </div>

                                            <h2 className="s1-title">
                                                Nhiều món ngon<br />
                                                <span>dễ chọn mỗi ngày</span>
                                            </h2>

                                            <p className="s1-desc">
                                                Từ món chính, món ăn vặt đến đồ uống, tất cả đều được chuẩn bị
                                                kỹ lưỡng để mang đến trải nghiệm ngon miệng và tiện lợi.
                                            </p>

                                            <div className="s1-actions">
                                                <a className="s1-btn" href="#thuc-don">
                                                    Khám phá ngay
                                                </a>
                                                <a className="s1-link" href="#danh-muc">
                                                    Xem danh mục
                                                </a>
                                            </div>

                                            <div className="hero-stats">
                                                <div className="hero-stat-card">
                                                    <strong>{dsDanhMuc.length}</strong>
                                                    <span>Danh mục</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>Hot</strong>
                                                    <span>Món bán chạy</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>Tươi</strong>
                                                    <span>Nguyên liệu</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="s1-media">
                                            <img className="s1-media-anh2" src="/images/b2.png" alt="Danh mục món ăn" />
                                        </div>
                                    </div>
                                </div>

                                {/* SLIDE 3 */}
                                <div className="s1-slide">
                                    <div className="s1-content anh3">
                                        <div className="s1-text text3">
                                            <div className="s1-kicker">
                                                <i className="bi bi-lightning-charge-fill"></i>
                                                <span> Phục vụ nhanh chóng</span>
                                            </div>

                                            <h2 className="s1-title">
                                                Không gian thân thiện<br />
                                                <span>phục vụ tận tâm</span>
                                            </h2>

                                            <p className="s1-desc">
                                                Quán ăn luôn sẵn sàng phục vụ nhanh, giúp bạn thưởng thức món ngon
                                                trong không gian thoải mái và dễ chịu.
                                            </p>

                                            <div className="s1-actions">
                                                <a className="s1-btn" href="#thuc-don">
                                                    Đặt món ngay
                                                </a>
                                                <a className="s1-link" href="#footer">
                                                    Tìm hiểu thêm
                                                </a>
                                            </div>

                                            <div className="hero-stats">
                                                <div className="hero-stat-card">
                                                    <strong>Nhanh</strong>
                                                    <span>Lên món</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>Ngon</strong>
                                                    <span>Chuẩn vị</span>
                                                </div>
                                                <div className="hero-stat-card">
                                                    <strong>Thân thiện</strong>
                                                    <span>Phục vụ</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="s1-media">
                                            <img className="s1-media-anh3" src="/images/b4.png" alt="Quán ăn chất lượng" />
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <div className="s1-dots" aria-label="Chọn slide">
                                {[0, 1, 2].map((index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        className={currentSlide === index ? "active" : ""}
                                        aria-label={`Chuyển đến slide ${index + 1}`}
                                        onClick={() => setCurrentSlide(index)}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="trangtri" id="gioi-thieu">
                <div className="home-container">
                    <div className="section-heading center">
                        <p className="section-subtitle">Giới thiệu</p>
                        <h2>Trải nghiệm ẩm thực đơn giản và tiện lợi</h2>
                        <p>
                            Chúng tôi mang đến những món ăn ngon, trình bày đẹp mắt,
                            phù hợp cho gia đình, nhóm bạn và khách lẻ.
                        </p>
                    </div>

                    <div className="tt1-row">
                        <div className="tt1-box ico1" data-aos="flip-left">
                            <div className="tt1-ico">
                                <img src="/images/a1.png" alt="Nguyên liệu tươi" />
                            </div>
                            <div className="tt1-txt">Nguyên liệu tươi mỗi ngày</div>
                            <span className="tt1-sub">Chọn lọc kỹ lưỡng • Tươi ngon mỗi ngày</span>
                        </div>

                        <div className="tt1-box ico2" data-aos="flip-left" data-aos-delay="150">
                            <div className="tt1-ico">
                                <img src="/images/a3.png" alt="Món ăn đa dạng" />
                            </div>
                            <div className="tt1-txt">Món ăn đa dạng</div>
                            <span className="tt1-sub">Nhiều lựa chọn • Phù hợp mọi khẩu vị</span>
                        </div>

                        <div className="tt1-box ico3" data-aos="flip-left" data-aos-delay="300">
                            <div className="tt1-ico">
                                <img src="/images/a2.png" alt="Đồ uống hấp dẫn" />
                            </div>
                            <div className="tt1-txt">Đồ uống hấp dẫn</div>
                            <span className="tt1-sub">Nước ép • Trà • Giải khát mỗi ngày</span>
                        </div>
                    </div>
                </div>
            </section>

            <section id="thuc-don" className="menu-monan-section">
                <div className="home-container-card">

                    {loi && (
                        <div className="form-error">
                            <i className="bi bi-exclamation-triangle-fill"></i>
                            <span>{loi}</span>
                        </div>
                    )}



                    <div className="menu-layout">
                        <div className="menu-sidebar">
                            <div className="menu-sidebar-box">
                                <h3 className="section-subtitle-menu">Danh mục</h3>
                                <p section-subtitle-td>Chọn nhanh món ăn theo nhu cầu của bạn.</p>

                                <div className="menu-sidebar-list">
                                    <button
                                        type="button"
                                        className={!maDanhMuc ? "active" : ""}
                                        onClick={() => {
                                            setMaDanhMuc("");
                                            setPageNumber(1);
                                        }}
                                    >
                                        <span className="menu-category-icon menu-category-icon-all">
                                            <i className="bi bi-cart-plus-fill"></i>
                                        </span>
                                        <span className="danh-muc-name">Tất cả món</span>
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
                                                    setPageNumber(1);
                                                }}
                                            >
                                                <span className="menu-category-icon">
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

                                                <span className="danh-muc-name">{ten}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="menu-content">
                            <div className="section-heading">
                                <div className="menu-tieude">
                                    <div className="menu-filter-tieude">
                                        <p className="section-subtitle-menu">Thực đơn</p>
                                        <h2 className="section-subtitle-td">Danh sách món ăn</h2>
                                    </div>

                                    <div className="menu-filter-bar">
                                        <div className="search-box">
                                            <i className="bi bi-search"></i>
                                            <input
                                                type="text"
                                                placeholder="Tìm món ăn..."
                                                value={tuKhoa}
                                                onChange={(e) => {
                                                    setTuKhoa(e.target.value);
                                                    setPageNumber(1);
                                                }}
                                            />
                                        </div>

                                        <Link to="/danh-sach-mon-an" className="btn-xem-them-mon">
                                            <i className="bi bi-arrow-right-circle"></i>
                                            <span>Xem thêm</span>
                                        </Link>
                                    </div>
                                </div>

                            </div>


                            {dangTai ? (
                                <div className="empty-state">Đang tải món ăn...</div>
                            ) : dsMonAn.length > 0 ? (
                                <>
                                    <div className="menu-grid">
                                        {dsMonAn.map((item) => {
                                            return (
                                                <FoodCard
                                                    key={layGiaTri(item, "maMon", "MaMon")}
                                                    item={item}
                                                    layUrlAnh={layUrlAnh}
                                                    themMonVaoGio={themMonVaoGio}
                                                />
                                            )
                                        })}
                                    </div>

                                    <div className="menu-pagination-wrap">
                                        <Pagination
                                            pageNumber={pageNumber}
                                            pageSize={pageSize}
                                            tongSoTrang={tongSoTrang}
                                            setPageNumber={setPageNumber}
                                            setPageSize={setPageSize}
                                            taoDanhSachTrang={taoDanhSachTrang}
                                            anChonSoDong={true}
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="empty-state">Không có món ăn phù hợp.</div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
            <section className="intro-section" id="gioi-thieu">
                <div className="home-container-intro">
                    <div className="intro-content">
                        <div className="intro-left-stack">
                            <div
                                className={`section-heading intro-left-panel ${getIntroClass(0)}`}
                            >
                                <p className="intro-left-subtitle text-my">MỲ BÒ CAY</p>
                                <h2 className="intro-left-title">Mỳ thơm ngon, đậm đà hấp dẫn</h2>
                                <p className="intro-left-desc">
                                    Những món mỳ được chế biến kỹ lưỡng, sợi mỳ dai ngon,
                                    kết hợp cùng nước sốt và topping hấp dẫn, phù hợp cho bữa ăn nhanh mà vẫn tròn vị.
                                </p>

                                <div className="intro-food-list">
                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/my1.png" alt="Mỳ hải sản" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Mỳ cao cấp</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/my2.png" alt="Mỳ xúc xích" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Thịt bò</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/my3.png" alt="Ớt hiểm" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Ớt hiểm</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                className={`section-heading intro-left-panel ${getIntroClass(1)}`}
                            >
                                <p className="intro-left-subtitle text-com">Cơm trộn</p>
                                <h2 className="intro-left-title">Cơm trộn đầy đủ hương vị và dinh dưỡng</h2>
                                <p className="intro-left-desc">
                                    Cơm trộn là sự kết hợp hài hòa giữa rau củ, thịt và nước sốt,
                                    mang đến món ăn vừa ngon miệng, vừa đẹp mắt và phù hợp với nhiều khẩu vị.
                                </p>

                                <div className="intro-food-list">
                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/monan1.png" alt="Cơm trộn" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Cơm trộn</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/monan2.png" alt="Trứng gà" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Trứng gà</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/monan3.png" alt="Kim chi" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Kim chi</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div
                                className={`section-heading intro-left-panel ${getIntroClass(2)}`}
                            >
                                <p className="intro-left-subtitle text-pho">Phở bò</p>
                                <h2 className="intro-left-title">Phở nóng hổi, chuẩn vị dễ thưởng thức</h2>
                                <p className="intro-left-desc">
                                    Tô phở với nước dùng đậm đà, bánh phở mềm ngon và nguyên liệu tươi mới
                                    mang đến cảm giác ấm bụng, nhẹ nhàng nhưng vẫn đầy đủ hương vị.
                                </p>

                                <div className="intro-food-list">
                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/pho1.png" alt="Phở tái" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Phở tái</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/my2.png" alt="Thịt bò tái" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Thịt bò tái</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>

                                    <div className="intro-food-item">
                                        <div className="intro-food-icon">
                                            <img src="/images/pho3.png" alt="Rau sống" className="intro-food-image" />
                                        </div>
                                        <span className="intro-food-name">Rau sống</span>
                                        <div className="intro-food-stars stars-my">
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                            <i className="bi bi-fire"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="intro-video-wrapper">
                            <div className="intro-video-card">
                                <video
                                    ref={videoRef}
                                    className="intro-video-player"
                                    preload="metadata"
                                    playsInline
                                    muted
                                >
                                    <source src="/videos/Gioithieu.mp4" type="video/mp4" />
                                    Trình duyệt của bạn không hỗ trợ video.
                                </video>
                                <button
                                    className="intro-video-button"
                                    onClick={Chuyencanh}
                                    disabled={isLocked}
                                >
                                    <i className="bi bi-arrow-right"></i>
                                </button>

                            </div>
                        </div>
                        <div className="intro-right-stack">
                            <div className={`section-heading intro-right-panel ${getIntroClass(0)}`}>
                                <p className="intro-right-subtitle">Món đặc biệt</p>
                                <h3 className="intro-right-title">Mỳ bò cay</h3>
                                <p className="intro-right-desc">
                                    Sợi mỳ dai mềm hòa quyện cùng nước sốt đậm đà, <br />
                                    kết hợp với topping đầy đặn và hương vị cay nồng hấp dẫn, <br />
                                    tạo nên món ăn vừa bắt mắt vừa tròn vị, <br />
                                    rất phù hợp cho những ai yêu thích món ăn đậm đà và giàu năng lượng.<br />
                                    Món mỳ mang hương vị đậm đà với sợi mỳ dai vừa phải, <br />
                                    kết hợp cùng nước dùng thơm ngon và topping hấp dẫn, <br />
                                    tạo nên tổng thể hài hòa, dễ ăn nhưng vẫn rất nổi bật, <br />
                                    phù hợp cho bữa ăn ngon miệng và đầy đủ hương vị.
                                </p>
                            </div>

                            <div className={`section-heading intro-right-panel ${getIntroClass(1)}`}>
                                <p className="intro-right-subtitle">Món nổi bật</p>
                                <h3 className="intro-right-title">Cơm trộn</h3>
                                <p className="intro-right-desc">
                                    Cơm trộn là sự kết hợp hài hòa giữa hạt cơm dẻo thơm, <br />
                                    rau củ tươi ngon, trứng và phần sốt trộn đậm đà, <br />
                                    tạo nên món ăn đầy đủ hương vị, dễ thưởng thức <br />
                                    và phù hợp với nhiều khẩu vị khác nhau.<br />
                                    Sự hòa quyện giữa cơm dẻo thơm, rau củ tươi, <br />
                                    trứng béo nhẹ và nước sốt đậm vị <br />
                                    mang đến món ăn vừa đẹp mắt vừa cân bằng hương vị, <br />
                                    thích hợp cho bữa ăn ngon miệng và đầy đủ dinh dưỡng.
                                </p>
                            </div>

                            <div className={`section-heading intro-right-panel ${getIntroClass(2)}`}>
                                <p className="intro-right-subtitle">Món truyền thống</p>
                                <h3 className="intro-right-title">Phở bò</h3>
                                <p className="intro-right-desc">
                                    Phở bò mang hương vị đặc trưng với nước dùng thơm ngọt, <br />
                                    bánh phở mềm dai cùng thịt bò tươi ngon, <br />
                                    tạo nên món ăn nóng hổi, đậm đà nhưng vẫn thanh vị, <br />
                                    rất thích hợp cho bữa ăn trọn vẹn và dễ chịu.<br />
                                    Phở bò mang hương vị đặc trưng với nước dùng thơm ngọt, <br />
                                    bánh phở mềm dai cùng thịt bò tươi ngon, <br />
                                    tạo nên món ăn nóng hổi, đậm đà nhưng vẫn thanh vị, <br />
                                    rất thích hợp cho bữa ăn trọn vẹn và dễ chịu.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="organic-banner-section">
                <div className="home-container-organic">
                    <div className="organic-banner-grid">
                        <div className="organic-banner-card organic-banner-left" data-aos="fade-right">
                            <div className="organic-banner-image">
                                <img src="/images/a2.png" alt="Nước đào" />
                            </div>

                            <div className="organic-banner-content contentleft">
                                <h3>Nước<br />Đào Mát Lạnh</h3>
                                <p>
                                    Hương vị thanh mát, chua nhẹ dễ uống,
                                    phù hợp để giải khát mỗi ngày và dùng
                                    kèm cùng nhiều món ăn khác nhau.
                                </p>
                                <button type="button" className="organic-banner-btn">
                                    Xem thêm
                                </button>
                            </div>
                        </div>

                        <div className="organic-banner-card organic-banner-right" data-aos="fade-left">
                            <div className="organic-banner-content contentright">
                                <h3>Nước<br />Chanh Tươi</h3>
                                <p>
                                    Hương vị thanh mát, chua nhẹ dễ uống,
                                    phù hợp để giải khát mỗi ngày và dùng
                                    kèm cùng nhiều món ăn khác nhau.
                                </p>
                                <button type="button" className="organic-banner-btn">
                                    Xem thêm
                                </button>
                            </div>

                            <div className="organic-banner-image organic-banner-image-right" >
                                <img src="/images/a6.png" alt="Nước chanh" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section className="service-highlight-section">
                <div className="service-highlight-hero">
                    <span className="service-trangtri">...</span>
                    <p className="service-highlight-subtitle">Dịch vụ nổi bật</p>
                    <h2 className="service-highlight-title">
                        Chúng tôi luôn mang đến
                        <br />
                        trải nghiệm tốt nhất
                    </h2>
                    <p className="service-highlight-desc">
                        Từ đặt món nhanh, ưu đãi hấp dẫn đến thanh toán tiện lợi,
                        mọi trải nghiệm đều được tối ưu để khách hàng sử dụng dễ dàng hơn.
                    </p>


                </div>

                <div className="home-container">
                    <div className="service-card-row">
                        <div className="service-card">
                            <h3>Ưu đãi mỗi ngày</h3>
                            <p>Nhận nhiều khuyến mãi hấp dẫn khi đặt món online.</p>
                            <div className="service-card-icon">
                                <i className="bi bi-ticket-perforated-fill"></i>
                            </div>
                        </div>

                        <div className="service-card">
                            <h3>Tặng voucher</h3>
                            <p>Gửi mã giảm giá cho bạn bè và người thân dễ dàng hơn.</p>
                            <div className="service-card-icon">
                                <i className="bi bi-gift-fill"></i>
                            </div>
                        </div>

                        <div className="service-card">
                            <h3>Thanh toán nhanh</h3>
                            <p>Hỗ trợ thao tác thanh toán đơn giản, nhanh và tiện lợi.</p>
                            <div className="service-card-icon">
                                <i className="bi bi-phone-fill"></i>
                            </div>
                        </div>

                        <div className="service-card">
                            <h3>Đặt và nhận món</h3>
                            <p>Đặt trước món ăn và nhận nhanh tại quầy hoặc mang đi.</p>
                            <div className="service-card-icon">
                                <i className="bi bi-bag-check-fill"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <HomeFooter />
        </div>
    );
}

export default TrangChuPage;