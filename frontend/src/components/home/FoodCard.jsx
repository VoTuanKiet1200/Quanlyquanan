import React from 'react';

const FoodCard = ({ item, layUrlAnh, themMonVaoGio }) => {
    const { tenMon, donGia, moTa, hinhAnh, tenDanhMuc } = item;

    return (
        <div className="food-card">
            {tenDanhMuc && (
                <span className="food-tag food-tag-top">{tenDanhMuc}</span>
            )}
            <div className="food-image-wrap">
                {hinhAnh ? (
                    <img
                        src={layUrlAnh(hinhAnh)}
                        alt={tenMon}
                        className="food-image"
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/images/default.png";
                        }}
                    />
                ) : (
                    <div className="food-image-empty">
                        <i className="bi bi-image"></i>
                    </div>
                )}
            </div>
            <div className="food-body">
                <div className="food-top-line">
                    <h3 className="food-name">{tenMon}</h3>
                </div>
                <p className="food-desc">{moTa || "Chưa có mô tả"}</p>
                <div className="food-bottom">
                    <strong>{Number(donGia || 0).toLocaleString("vi-VN")}đ</strong>
                    <button
                        type="button"
                        className="btn-order"
                        onClick={(e) => themMonVaoGio(item, e)}
                    >
                        <i className="bi bi-cart-plus-fill"></i>
                        <span>Đặt món</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FoodCard;