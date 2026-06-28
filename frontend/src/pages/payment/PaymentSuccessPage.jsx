import { useLocation, useNavigate } from "react-router-dom";

function PaymentSuccessPage() {

    const location = useLocation();
    const navigate = useNavigate();

    const params = new URLSearchParams(location.search);

    const orderId = params.get("orderId");


    return (
        <div style={{
            textAlign: "center",
            marginTop: "100px"
        }}>

            <h1>
                ✅ Thanh toán thành công
            </h1>

            <h2>
                Mã đơn hàng #{orderId}
            </h2>


            <button
                onClick={() => navigate("/don-hang-da-dat")}
                style={{
                    marginTop: "20px",
                    padding: "10px 25px",
                    cursor: "pointer"
                }}
            >
                Xem đơn hàng đã đặt
            </button>


        </div>
    );
}

export default PaymentSuccessPage;