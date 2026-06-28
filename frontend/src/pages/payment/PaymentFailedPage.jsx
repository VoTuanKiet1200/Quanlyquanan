import { useLocation, useNavigate } from "react-router-dom";


function PaymentFailedPage() {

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
                ❌ Thanh toán thất bại
            </h1>

            <h2>
                Mã đơn hàng #{orderId}
            </h2>

            <p>
                Đơn hàng chưa được thanh toán.
            </p>


            <button
                onClick={() => navigate("/don-hang-da-dat")}
            >
                Xem đơn hàng
            </button>

        </div>
    );
}


export default PaymentFailedPage;