using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.ThanhToan;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ThanhToanController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ThanhToanController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("xac-nhan")]
        public async Task<IActionResult> XacNhanThanhToan([FromBody] XacNhanThanhToanRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var donHang = await _context.DonHang
                .Include(x => x.BanAn)
                .FirstOrDefaultAsync(x => x.MaDonHang == request.MaDonHang);

            if (donHang == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            if (donHang.TrangThai == "Đã thanh toán" || donHang.TrangThai == "Hoàn thành")
                return BadRequest(new { message = "Đơn hàng này đã được thanh toán." });

            if (donHang.TrangThai == "Đã hủy")
                return BadRequest(new { message = "Không thể thanh toán đơn đã hủy." });

            var thanhToan = new ThanhToan
            {
                MaDonHang = donHang.MaDonHang,
                PhuongThuc = request.PhuongThuc,
                SoTien = request.SoTien > 0 ? request.SoTien : donHang.TongTien,
                ThoiGianThanhToan = DateTime.Now,
                TrangThai = "Thành công"
            };

            _context.ThanhToan.Add(thanhToan);

            donHang.TrangThai = "Đã thanh toán";
            donHang.PhuongThucThanhToan = request.PhuongThuc;
            donHang.TienKhachTra = request.TienKhachTra;
            donHang.TienThoiLai = request.TienThoiLai;

            if (donHang.BanAn != null)
            {
                donHang.BanAn.TrangThai = "Trống";
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xác nhận thanh toán thành công.",
                maThanhToan = thanhToan.MaThanhToan,
                maDonHang = donHang.MaDonHang
            });
        }

       [HttpGet]
public async Task<IActionResult> LayDanhSachThanhToan()
{
    var dsThanhToan = await _context.ThanhToan
        .AsNoTracking()
        .Include(x => x.DonHang)
        .ThenInclude(x => x!.BanAn)
        .OrderByDescending(x => x.ThoiGianThanhToan)
        .Select(x => new
        {
            maThanhToan = x.MaThanhToan,
            maDonHang = x.MaDonHang,
            tenBan = x.DonHang == null
                ? ""
                : x.DonHang.BanAn == null
                    ? ""
                    : x.DonHang.BanAn.TenBan,
            phuongThuc = x.PhuongThuc,
            soTien = x.SoTien,
            thoiGianThanhToan = x.ThoiGianThanhToan,
            trangThai = x.TrangThai
        })
        .ToListAsync();

    return Ok(dsThanhToan);
}
    }
}