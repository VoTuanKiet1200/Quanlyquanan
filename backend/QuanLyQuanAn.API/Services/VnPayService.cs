using Microsoft.Extensions.Options;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Services
{
    public class VnPayService : IVnPayService
    {
        private readonly VnPayConfig _config;

        public VnPayService(IOptions<VnPayConfig> config)
        {
            _config = config.Value;
        }

        public string CreatePaymentUrl(HttpContext context, DonHang donHang)
        {
            var vnpay = new VnPayLibrary();

            vnpay.AddRequestData("vnp_Version", VnPayLibrary.VERSION);
            vnpay.AddRequestData("vnp_Command", "pay");
            vnpay.AddRequestData("vnp_TmnCode", _config.TmnCode);

            vnpay.AddRequestData("vnp_Amount",
                ((long)(donHang.TongTien * 100)).ToString());

            vnpay.AddRequestData("vnp_CreateDate",
                DateTime.Now.ToString("yyyyMMddHHmmss"));

            vnpay.AddRequestData("vnp_ExpireDate",
                DateTime.Now.AddMinutes(15).ToString("yyyyMMddHHmmss"));

            vnpay.AddRequestData("vnp_CurrCode", "VND");

            // Luôn dùng IPv4 khi test sandbox
            vnpay.AddRequestData("vnp_IpAddr", "127.0.0.1");

            vnpay.AddRequestData("vnp_Locale", "vn");

            vnpay.AddRequestData("vnp_OrderInfo",
                $"Thanh toan don hang {donHang.MaDonHang}");

            vnpay.AddRequestData("vnp_OrderType", "other");

            // Có thể thêm nếu muốn chọn sẵn ngân hàng
            // vnpay.AddRequestData("vnp_BankCode", "VNBANK");

            vnpay.AddRequestData("vnp_ReturnUrl",
                _config.ReturnUrl);

            vnpay.AddRequestData("vnp_TxnRef",
                donHang.MaDonHang.ToString());

            return vnpay.CreateRequestUrl(
                _config.BaseUrl,
                _config.HashSecret);
        }

        public bool ValidateSignature(IQueryCollection query)
        {
            var vnpay = new VnPayLibrary();

            foreach (var item in query)
            {
                if (!string.IsNullOrEmpty(item.Key)
                    && item.Key.StartsWith("vnp_"))
                {
                    vnpay.AddResponseData(item.Key, item.Value!);
                }
            }

            var secureHash = query["vnp_SecureHash"].ToString();

            return vnpay.ValidateSignature(
                secureHash,
                _config.HashSecret);
        }
    }
}