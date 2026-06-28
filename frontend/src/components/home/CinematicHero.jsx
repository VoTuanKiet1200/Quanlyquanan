import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import '../../styles/CinematicHero.css';

function CinematicHero() {
    const videoRef = useRef(null);

    useEffect(() => {
        AOS.init({
            duration: 1200,
            once: true,
        });

        // Đảm bảo video tự động phát trên mọi trình duyệt
        if (videoRef.current) {
            videoRef.current.play().catch(error => {
                console.log("Video autoplay bị chặn hoặc lỗi:", error);
            });
        }
    }, []);

    return (
        <section className="cinematic-hero-container">
            {/* Background Video Implementation per request */}
            <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                className="hero-video-bg"
            >
                <source src="https://res.cloudinary.com/dfonotyfb/video/upload/v1775585556/dds3_1_rqhg7x.mp4" type="video/mp4" />
                {/* Link video dự phòng để test nếu link trên bị lỗi 401 */}
                <source src="https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-gourmet-dish-34440-large.mp4" type="video/mp4" />
            </video>

            {/* Dark Cinematic Overlay */}
            <div className="hero-vignette"></div>

            <div className="hero-content-wrapper">
                <div className="hero-inner-content" data-aos="fade-up">
                    <span className="hero-top-label">AUTHENTIC & PREMIUM CUISINE</span>
                    <h1 className="hero-main-heading">
                        HÀNH TRÌNH <br />
                        <span className="text-gold">ẨM THỰC THƯỢNG HẠNG</span>
                    </h1>
                    <p className="hero-subtext">
                        Nơi những giá trị truyền thống gặp gỡ nghệ thuật đương đại.
                        Trải nghiệm không gian sang trọng cùng hương vị tinh khôi trong từng nguyên liệu.
                    </p>
                    <div className="hero-btn-group">
                        <Link to="/danh-sach-mon-an" className="btn-gold">KHÁM PHÁ THỰC ĐƠN</Link>
                        <Link to="/dat-ban" className="btn-glass">ĐẶT BÀN NGAY</Link>
                    </div>
                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="hero-scroll-down">
                <div className="mouse-icon"></div>
            </div>
        </section>
    );
}

export default CinematicHero;