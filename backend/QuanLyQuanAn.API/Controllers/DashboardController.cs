using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;

namespace QuanLyQuanAn.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("tong-quan")]
        public async Task<IActionResult> LayTongQuan()
        {
            var homNay = DateTime.Today;
            var ngayMai = homNay.AddDays(1);

            var tongBanAn = await _context.BanAn.CountAsync();
            var tongMonAn = await _context.MonAn.CountAsync();

            var soBanDangPhucVu = await _context.BanAn
                .CountAsync(x => x.TrangThai == "Đang phục vụ");

            var tongDonHangHomNay = await _context.DonHang
                .CountAsync(x => x.ThoiGianTao >= homNay && x.ThoiGianTao < ngayMai);

            var tongThanhToanHomNay = await _context.ThanhToan
                .CountAsync(x =>
                    x.TrangThai == "Thành công" &&
                    x.ThoiGianThanhToan >= homNay &&
                    x.ThoiGianThanhToan < ngayMai);

            var soDonDangXuLyHomNay = await _context.DonHang
                .CountAsync(x =>
                    x.ThoiGianTao >= homNay &&
                    x.ThoiGianTao < ngayMai &&
                    (
                        x.TrangThai == "Đang phục vụ" ||
                        x.TrangThai == "Chờ thanh toán" ||
                        x.TrangThai == "Đã thanh toán" ||
                        x.TrangThai == "Hoàn thành"
                    ));

            var soDonDaThanhToanHomNay = await _context.DonHang
                .CountAsync(x =>
                    x.ThoiGianTao >= homNay &&
                    x.ThoiGianTao < ngayMai &&
                    (
                        x.TrangThai == "Đã thanh toán" ||
                        x.TrangThai == "Hoàn thành"
                    ));

            int TinhPhanTram(int tuSo, int mauSo)
            {
                if (mauSo <= 0) return 0;
                return (int)Math.Round((double)tuSo * 100 / mauSo);
            }

            var phanTramBanDangPhucVu = TinhPhanTram(soBanDangPhucVu, tongBanAn);
            var phanTramDonHangXuLy = TinhPhanTram(soDonDangXuLyHomNay, tongDonHangHomNay);
            var phanTramThanhToanHoanTat = TinhPhanTram(soDonDaThanhToanHomNay, tongDonHangHomNay);

            return Ok(new
            {
                tongBanAn,
                tongMonAn,
                tongDonHangHomNay,
                tongThanhToanHomNay,
                soBanDangPhucVu,
                phanTramBanDangPhucVu,
                phanTramDonHangXuLy,
                phanTramThanhToanHoanTat
            });
        }
    }
}