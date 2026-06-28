import "../../styles/home/HomeFooter.css";

function HomeFooter() {
    return (
        <footer id="footer" className="home-footer">
            <div className="home-container footer-grid">
                <div className="footer-col">
                    <div className="brand footer-brand">
                        <div className="brand-logo">
                            <img src="/images/logo.png" alt="Logo quán ăn" />
                        </div>
                        <div className="brand-text">
                            <h2>Quán ăn</h2>
                            <p>Ngon mỗi ngày</p>
                        </div>
                    </div>
                    <p className="footer-text">
                        Nơi mang đến những bữa ăn ngon, nhanh và tiện lợi cho mọi khách hàng.
                    </p>
                </div>

                <div className="footer-col">
                    <h4>Liên kết</h4>
                    <a href="#trang-chu">Trang chủ</a>
                    <a href="#gioi-thieu">Giới thiệu</a>
                    <a href="#thuc-don">Thực đơn</a>
                </div>

                <div className="footer-col">
                    <h4>Liên hệ</h4>
                    <p>
                        <i className="bi bi-geo-alt-fill"></i>
                        <span>123 Đường ABC, TP.HCM</span>
                    </p>
                    <p>
                        <i className="bi bi-telephone-fill"></i>
                        <span>0123 456 789</span>
                    </p>
                    <p>
                        <i className="bi bi-envelope-fill"></i>
                        <span>quanlyquanan@gmail.com</span>
                    </p>
                </div>
            </div>

            <div className="footer-bottom">
                © 2026 Quán ăn. All rights reserved.
            </div>
        </footer>
    );
}

export default HomeFooter;