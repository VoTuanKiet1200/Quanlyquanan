using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.DatBan;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DatBanController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly TimeSpan _khungGioGiuBan = TimeSpan.FromHours(2);

        public DatBanController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("ban-trong")]
        public async Task<IActionResult> LayBanTrong([FromQuery] DateTime thoiGianDat, [FromQuery] int soNguoi)
        {
            if (soNguoi <= 0)
                return BadRequest(new { message = "Số người phải lớn hơn 0." });

            if (thoiGianDat < DateTime.Now)
                return BadRequest(new { message = "Thời gian đặt bàn không hợp lệ." });

            var batDau = thoiGianDat - _khungGioGiuBan;
            var ketThuc = thoiGianDat + _khungGioGiuBan;

            var dsBanDaDat = await _context.DatBan
                .Where(x =>
                    x.TrangThai != "Đã hủy" &&
                    x.ThoiGianDat >= batDau &&
                    x.ThoiGianDat <= ketThuc)
                .Select(x => x.MaBan)
                .Distinct()
                .ToListAsync();

var dsBanTrong = await _context.BanAn
    .Where(x =>

        x.SoChoNgoi >= soNguoi

        &&

        x.TrangThai == "Trống"

        &&

        !dsBanDaDat.Contains(x.MaBan)

    )
    .Select(x => new
    {
        maBan = x.MaBan,
        tenBan = x.TenBan,
        soChoNgoi = x.SoChoNgoi,
        trangThai = x.TrangThai
    })
    .ToListAsync();

            return Ok(dsBanTrong);
        }

        [HttpPost]
        public async Task<IActionResult> TaoDatBan([FromBody] DatBanRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

           if (request.ThoiGianDat < DateTime.Now.AddMinutes(-5))
{
    return BadRequest(new 
    {
        message="Không thể đặt bàn ở thời gian trong quá khứ."
    });
}

            var ban = await _context.BanAn.FirstOrDefaultAsync(x => x.MaBan == request.MaBan);
            if (ban == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (ban.SoChoNgoi < request.SoNguoi)
                return BadRequest(new { message = "Bàn này không đủ số chỗ ngồi." });

            var batDau = request.ThoiGianDat - _khungGioGiuBan;
            var ketThuc = request.ThoiGianDat + _khungGioGiuBan;

            var biTrungLich = await _context.DatBan.AnyAsync(x =>
                x.MaBan == request.MaBan &&
                x.TrangThai != "Đã hủy" &&
                x.ThoiGianDat >= batDau &&
                x.ThoiGianDat <= ketThuc);

            if (biTrungLich)
                return BadRequest(new { message = "Bàn này đã có người đặt trong khung giờ gần đó." });

var datBan = new DatBan
{
    MaBan = request.MaBan,
    TenKhachHang = request.TenKhachHang,
    SoDienThoai = request.SoDienThoai,
    ThoiGianDat = request.ThoiGianDat,
    SoNguoi = request.SoNguoi,
    GhiChu = request.GhiChu,
    TrangThai = "Chờ xác nhận",
    NgayTao = DateTime.Now
};


// cập nhật trạng thái bàn
ban.TrangThai = "Đã đặt";


_context.DatBan.Add(datBan);


await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đặt bàn thành công.",
                maDatBan = datBan.MaDatBan
            });
        }

        [HttpGet]
        public async Task<IActionResult> LayDanhSachDatBan([FromQuery] string? soDienThoai, [FromQuery] string? trangThai)
        {
            var query = _context.DatBan
                .AsNoTracking()
                .Include(x => x.BanAn)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(soDienThoai))
            {
                query = query.Where(x => x.SoDienThoai.Contains(soDienThoai));
            }

            if (!string.IsNullOrWhiteSpace(trangThai))
            {
                query = query.Where(x => x.TrangThai == trangThai);
            }

            var dsDatBan = await query
                .OrderByDescending(x => x.ThoiGianDat)
                .Select(x => new
                {
                    maDatBan = x.MaDatBan,
                    maBan = x.MaBan,
                    tenBan = x.BanAn != null ? x.BanAn.TenBan : "",
                    tenKhachHang = x.TenKhachHang,
                    soDienThoai = x.SoDienThoai,
                    thoiGianDat = x.ThoiGianDat,
                    soNguoi = x.SoNguoi,
                    ghiChu = x.GhiChu,
                    trangThai = x.TrangThai,
                    ngayTao = x.NgayTao
                })
                .ToListAsync();

            return Ok(dsDatBan);
        }

               [HttpPut("{id}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(
            int id,
            [FromBody] CapNhatTrangThaiDatBanRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);


            var datBan = await _context.DatBan
                .FirstOrDefaultAsync(x => x.MaDatBan == id);


            if (datBan == null)
                return NotFound(new
                {
                    message = "Không tìm thấy phiếu đặt bàn."
                });


            datBan.TrangThai = request.TrangThai;


            if (request.TrangThai == "Đã hủy")
            {
                var ban = await _context.BanAn
                    .FirstOrDefaultAsync(x => x.MaBan == datBan.MaBan);

                if (ban != null)
                {
                    ban.TrangThai = "Trống";
                }
            }


            await _context.SaveChangesAsync();


            return Ok(new
            {
                message = "Cập nhật trạng thái thành công."
            });
        }

    }   // đóng class DatBanController
    
}