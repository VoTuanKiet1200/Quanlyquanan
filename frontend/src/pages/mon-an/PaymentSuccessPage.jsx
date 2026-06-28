import { useLocation } from "react-router-dom";

function PaymentSuccessPage() {

    const location = useLocation();

    const params = new URLSearchParams(location.search);

    const orderId = params.get("orderId");


    return (
        <div>
            <h1>
                ✅ Thanh toán thành công
            </h1>

            <h2>
                Mã đơn hàng #{orderId}
            </h2>
        </div>
    )
}

export default PaymentSuccessPage;