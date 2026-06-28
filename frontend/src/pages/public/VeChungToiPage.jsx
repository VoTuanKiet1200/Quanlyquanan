import { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import HomeNavbar from "../../components/home/HomeNavbar";
import HomeFooter from "../../components/home/HomeFooter";
import "../../styles/VeChungToiPage.css";

function VeChungToiPage() {
    useEffect(() => {
        AOS.init({
            duration: 800,
            once: false,
            mirror: true,
            offset: 120,
            anchorPlacement: "center",
        });

        window.addEventListener("load", () => AOS.refresh());

        return () => {
            window.removeEventListener("load", () => AOS.refresh());
        };
    }, []);

    return (
        <div className="aboutv2-page">
            <HomeNavbar />

            <main className="aboutv2-main">
                <section className="aboutv2-hero-section">
                    <div className="aboutv2-hero-wrap">
                        <div className="aboutv2-hero-left">
                            <div className="aboutv2-slab aboutv2-slab-big">
                                <div
                                    className="aboutv2-slab-img"
                                    style={{ backgroundImage: "url('/images/a9.jpg')" }}
                                ></div>
                            </div>

                            <span className="aboutv2-bar aboutv2-bar-a"></span>
                            <span className="aboutv2-bar aboutv2-bar-b"></span>

                        </div>

                        <div className="aboutv2-hero-right" data-aos="zoom-in-up">
                            <div className="aboutv2-kicker"></div>
                            <h2 className="aboutv2-title">VỀ CHÚNG TÔI</h2>

                            <p className="aboutv2-desc">
                                Quán ăn của chúng tôi được xây dựng với mong muốn mang đến những bữa ăn
                                ngon, tiện lợi và gần gũi cho mọi khách hàng. Từ các món chính, món ăn
                                nhanh đến đồ uống giải khát, mọi lựa chọn đều được chuẩn bị cẩn thận để
                                vừa dễ thưởng thức, vừa phù hợp với nhiều khẩu vị khác nhau.
                            </p>

                            <p className="aboutv2-desc">
                                Chúng tôi chú trọng chất lượng nguyên liệu mỗi ngày, quy trình chế biến
                                rõ ràng và trải nghiệm phục vụ thân thiện. Khách hàng có thể linh hoạt
                                đặt món, thêm ghi chú riêng, chọn món yêu thích nhanh chóng và theo dõi
                                đơn hàng thuận tiện hơn trên hệ thống.
                            </p>

                            <p className="aboutv2-desc">
                                Mục tiêu của quán không chỉ là phục vụ món ăn ngon, mà còn tạo ra một
                                trải nghiệm trọn vẹn: đặt món đơn giản, nhận món nhanh, thưởng thức thoải
                                mái và quay lại với cảm giác hài lòng.
                            </p>

                            <Link className="aboutv2-btn" to="/danh-sach-mon-an">
                                XEM THỰC ĐƠN
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="aboutv2-mission-section">


                    <div className="aboutv2-mission-wrap">
                        <div className="aboutv2-mission-left" data-aos="fade-right">
                            <div className="aboutv2-kicker-red"></div>
                            <h2 className="aboutv2-mission-title">SỨ MỆNH CỦA CHÚNG TÔI</h2>

                            <div className="aboutv2-mission-list">

                                <div className="aboutv2-mission-item">
                                    <div className="aboutv2-mission-no">01</div>
                                    <div className="aboutv2-mission-text">
                                        <b>Món ăn ngon mỗi ngày</b>
                                        <p>
                                            Mang đến những món ăn chỉn chu, dễ dùng, phù hợp với nhiều
                                            nhu cầu từ ăn tại quán đến đặt món nhanh.
                                        </p>
                                    </div>
                                </div>

                                <div className="aboutv2-mission-item">
                                    <div className="aboutv2-mission-no">02</div>
                                    <div className="aboutv2-mission-text">
                                        <b>Nguyên liệu được chọn kỹ</b>
                                        <p>
                                            Ưu tiên nguyên liệu tươi, cách chế biến hợp lý và đảm bảo món
                                            ăn luôn đạt chất lượng ổn định.
                                        </p>
                                    </div>
                                </div>

                                <div className="aboutv2-mission-item">
                                    <div className="aboutv2-mission-no">03</div>
                                    <div className="aboutv2-mission-text">
                                        <b>Phục vụ nhanh và thuận tiện</b>
                                        <p>
                                            Tối ưu trải nghiệm đặt món, xem giỏ hàng, theo dõi đơn hàng và
                                            đặt bàn để khách dùng dễ hơn.
                                        </p>
                                    </div>
                                </div>

                                <div className="aboutv2-mission-item">
                                    <div className="aboutv2-mission-no">04</div>
                                    <div className="aboutv2-mission-text">
                                        <b>Trải nghiệm thân thiện</b>
                                        <p>
                                            Không chỉ ngon miệng mà còn thoải mái, gần gũi và rõ ràng
                                            trong từng bước sử dụng dịch vụ.
                                        </p>
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="aboutv2-mission-right" data-aos="fade-down-left">
                            <div className="aboutv2-art">
                                <span className="aboutv2-art-bar aboutv2-art-bar-a"></span>
                                <span className="aboutv2-art-bar aboutv2-art-bar-b"></span>

                                <div className="aboutv2-panels">
                                    <div className="aboutv2-panel">
                                        <div
                                            className="aboutv2-panel-img"
                                            style={{ backgroundImage: "url('/images/a8.jpg')" }}
                                        ></div>
                                    </div>
                                    <div className="aboutv2-panel">
                                        <div
                                            className="aboutv2-panel-img"
                                            style={{ backgroundImage: "url('/images/a10.jpg')" }}
                                        ></div>
                                    </div>
                                    <div className="aboutv2-panel">
                                        <div
                                            className="aboutv2-panel-img"
                                            style={{ backgroundImage: "url('/images/a11.jpg')" }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="aboutv2-best-section">
                    <div className="aboutv2-best-wrap">
                        <div className="aboutv2-best-left">
                            <div className="aboutv2-best-card aboutv2-best-card-top" data-aos="flip-right">
                                <div
                                    className="aboutv2-best-img"
                                    style={{ backgroundImage: "url('/images/lau.png')" }}
                                ></div>
                                <div className="aboutv2-best-bar">
                                    <span className="aboutv2-best-name">Tom Yum nóng hổi</span>
                                    <span className="aboutv2-best-role">Chua cay thơm sả</span>
                                </div>
                            </div>

                            <div className="aboutv2-best-card aboutv2-best-card-mid" data-aos="flip-right">
                                <div
                                    className="aboutv2-best-img"
                                    style={{ backgroundImage: "url('/images/b4.png')" }}
                                ></div>
                                <div className="aboutv2-best-bar">
                                    <span className="aboutv2-best-name">Pad Thai đậm đà</span>
                                    <span className="aboutv2-best-role">Sợi mì dai, sốt ngon</span>
                                </div>
                            </div>

                            <div className="aboutv2-best-card aboutv2-best-card-bot" data-aos="flip-right">
                                <div
                                    className="aboutv2-best-img"
                                    style={{ backgroundImage: "url('/images/an.png')" }}
                                ></div>
                                <div className="aboutv2-best-bar">
                                    <span className="aboutv2-best-name">Som Tum giòn mát</span>
                                    <span className="aboutv2-best-role">Vị tươi và nổi bật</span>
                                </div>
                            </div>
                        </div>

                        <div className="aboutv2-best-right" data-aos="zoom-out">
                            <h2 className="aboutv2-best-title">
                                <span>MÓN</span>
                                <br />
                                <span>NỔI</span>
                                <br />
                                <span>BẬT</span>
                            </h2>

                            <p className="aboutv2-best-desc">
                                Những món nổi bật của quán là các món được khách hàng lựa chọn nhiều nhờ
                                hương vị dễ ăn, cách trình bày hấp dẫn và mức giá phù hợp. Đây cũng là
                                những món thể hiện rõ phong cách phục vụ và chất lượng món ăn mà quán
                                muốn mang tới.
                            </p>

                            <p className="aboutv2-best-desc">
                                Mỗi món đều được chuẩn bị kỹ, giữ sự cân bằng giữa hương vị, hình thức
                                và trải nghiệm sử dụng. Dù ăn tại quán hay đặt món trực tuyến, khách
                                hàng vẫn có thể cảm nhận được sự chỉn chu trong từng phần ăn.
                            </p>

                            <p className="aboutv2-best-desc">
                                Chúng tôi luôn cố gắng không chỉ tạo ra món ăn ngon mà còn giúp khách
                                hàng dễ chọn món hơn, dễ đặt hơn và có một trải nghiệm trọn vẹn hơn mỗi
                                lần ghé quán.
                            </p>
                        </div>
                    </div>
                </section>
            </main>

            <HomeFooter />
        </div>
    );
}

export default VeChungToiPage;