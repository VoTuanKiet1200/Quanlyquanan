using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.Models;
using QuanLyQuanAn.API.Services;

namespace QuanLyQuanAn.API.Controllers
{
    [ApiController]
    [Route("api/payment")]
    public class PaymentController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IVnPayService _vnPayService;

        public PaymentController(
            AppDbContext context,
            IVnPayService vnPayService)
        {
            _context = context;
            _vnPayService = vnPayService;
        }

        [HttpGet("create/{maDonHang}")]
        public async Task<IActionResult> CreatePayment(int maDonHang)
        {
            var donHang = await _context.DonHang
                .FirstOrDefaultAsync(x => x.MaDonHang == maDonHang);

            if (donHang == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy đơn hàng."
                });
            }

            var paymentUrl = _vnPayService.CreatePaymentUrl(HttpContext, donHang);

            return Ok(new
            {
                paymentUrl
            });
        }

        [HttpGet("vnpay-return")]
        public async Task<IActionResult> VnPayReturn()
        {
            if (!_vnPayService.ValidateSignature(Request.Query))
            {
                return BadRequest(new
                {
                    Success = false,
                    Message = "Sai chữ ký VNPay"
                });
            }

            var responseCode = Request.Query["vnp_ResponseCode"].ToString();
            var txnRef = Request.Query["vnp_TxnRef"].ToString();

            if (!int.TryParse(txnRef, out int maDonHang))
            {
                return BadRequest(new
                {
                    Success = false,
                    Message = "Mã đơn hàng không hợp lệ"
                });
            }

            var donHang = await _context.DonHang
                .FirstOrDefaultAsync(x => x.MaDonHang == maDonHang);

            if (donHang == null)
            {
                return NotFound(new
                {
                    Success = false,
                    Message = "Không tìm thấy đơn hàng"
                });
            }

            if (responseCode == "00")
            {
                donHang.TrangThai = "Đã thanh toán";
                donHang.PhuongThucThanhToan = "VNPay";

                var thanhToan = await _context.ThanhToan
                    .FirstOrDefaultAsync(x => x.MaDonHang == maDonHang);

                if (thanhToan == null)
                {
                    thanhToan = new ThanhToan
                    {
                        MaDonHang = maDonHang,
                        PhuongThuc = "VNPay",
                        SoTien = donHang.TongTien,
                        ThoiGianThanhToan = DateTime.Now,
                        TrangThai = "Đã thanh toán"
                    };

                    _context.ThanhToan.Add(thanhToan);
                }
                else
                {
                    thanhToan.TrangThai = "Đã thanh toán";
                    thanhToan.PhuongThuc = "VNPay";
                    thanhToan.SoTien = donHang.TongTien;
                    thanhToan.ThoiGianThanhToan = DateTime.Now;
                }

                await _context.SaveChangesAsync();

             return Redirect(
    $"http://localhost:5173/payment-success?orderId={maDonHang}"
);
            }

          return Redirect(
    $"http://localhost:5173/payment-failed?orderId={maDonHang}"
);
        }
    }
}