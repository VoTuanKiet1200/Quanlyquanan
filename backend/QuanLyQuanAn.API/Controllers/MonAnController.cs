using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs;
using QuanLyQuanAn.API.DTOs.MonAn;
using QuanLyQuanAn.API.Helpers;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MonAnController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public MonAnController(AppDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet("phan-trang")]
        public async Task<IActionResult> GetPhanTrang([FromQuery] ThamSoPhanTrangMonAnDto thamSo)
        {
            try
            {
                var query = _context.MonAn
                    .Include(x => x.DanhMucMon)
                    .AsNoTracking()
                    .AsQueryable();

                if (!string.IsNullOrWhiteSpace(thamSo.Keyword))
                {
                    var keyword = thamSo.Keyword.Trim().ToLower();
                    query = query.Where(x =>
                        x.TenMon.ToLower().Contains(keyword) ||
                        (x.MoTa != null && x.MoTa.ToLower().Contains(keyword)));
                }

                if (thamSo.MaDanhMuc.HasValue && thamSo.MaDanhMuc.Value > 0)
                {
                    query = query.Where(x => x.MaDanhMuc == thamSo.MaDanhMuc.Value);
                }

                var querySelect = query
                    .OrderByDescending(x => x.MaMon)
                    .Select(x => new
                    {
                        x.MaMon,
                        x.TenMon,
                        x.MaDanhMuc,
                        TenDanhMuc = x.DanhMucMon != null ? x.DanhMucMon.TenDanhMuc : "Không xác định",
                        x.DonGia,
                        x.MoTa,
                        x.HinhAnh,
                        x.ConBan
                    });

                var ketQua = await querySelect.PhanTrangAsync(thamSo.PageNumber, thamSo.PageSize);

                return Ok(ketQua);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi tải dữ liệu món ăn.",
                    detail = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var monAn = await _context.MonAn
                .Include(x => x.DanhMucMon)
                .AsNoTracking()
                .Where(x => x.MaMon == id)
                .Select(x => new
                {
                    x.MaMon,
                    x.TenMon,
                    x.MaDanhMuc,
                    TenDanhMuc = x.DanhMucMon != null ? x.DanhMucMon.TenDanhMuc : "Không xác định",
                    x.DonGia,
                    x.MoTa,
                    x.HinhAnh,
                    x.ConBan
                })
                .FirstOrDefaultAsync();

            if (monAn == null)
                return NotFound(new { message = "Không tìm thấy món ăn." });

            return Ok(monAn);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromForm] MonAnFormDto dto)
        {
            var tenDaTonTai = await _context.MonAn
                .AnyAsync(x => x.TenMon == dto.TenMon);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên món ăn đã tồn tại." });

            string? duongDanAnh = null;

            if (dto.FileAnh != null)
            {
                duongDanAnh = await LuuAnh(dto.FileAnh);
            }

            var monAn = new MonAn
            {
                TenMon = dto.TenMon,
                MaDanhMuc = dto.MaDanhMuc,
                DonGia = dto.DonGia,
                MoTa = dto.MoTa,
                HinhAnh = duongDanAnh,
                ConBan = dto.ConBan
            };

            _context.MonAn.Add(monAn);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = monAn.MaMon }, monAn);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] MonAnFormDto dto)
        {
            var monAn = await _context.MonAn
                .FirstOrDefaultAsync(x => x.MaMon == id);

            if (monAn == null)
                return NotFound(new { message = "Không tìm thấy món ăn." });

            var tenDaTonTai = await _context.MonAn
                .AnyAsync(x => x.MaMon != id && x.TenMon == dto.TenMon);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên món ăn đã tồn tại." });

            monAn.TenMon = dto.TenMon;
            monAn.MaDanhMuc = dto.MaDanhMuc;
            monAn.DonGia = dto.DonGia;
            monAn.MoTa = dto.MoTa;
            monAn.ConBan = dto.ConBan;

            if (dto.FileAnh != null)
            {
                XoaAnhCu(monAn.HinhAnh);
                monAn.HinhAnh = await LuuAnh(dto.FileAnh);
            }

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPut("{id}/con-ban")]
        public async Task<IActionResult> CapNhatConBan(int id, [FromBody] CapNhatConBanMonAnRequest request)
        {
            try
            {
                var monAn = await _context.MonAn
                    .FindAsync(id);

                if (monAn == null)
                    return NotFound(new { message = "Không tìm thấy món ăn." });

                monAn.ConBan = request.ConBan;
                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật trạng thái còn bán của món ăn thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi cập nhật trạng thái còn bán của món ăn.",
                    detail = ex.Message
                });
            }
        }

        // Hard delete is removed as per the request to "deactivate" instead of "delete".
        // If hard delete is ever needed, it should be re-added with careful consideration of foreign key constraints.
        /*
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var monAn = await _context.MonAn
                .FirstOrDefaultAsync(x => x.MaMon == id);

            if (monAn == null)
                return NotFound(new { message = "Không tìm thấy món ăn." });

            try
            {
                XoaAnhCu(monAn.HinhAnh);

                _context.MonAn.Remove(monAn);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa món ăn này vì đang có đơn hàng liên quan."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi xóa món ăn.",
                    detail = ex.Message
                });
            }
        } */

        private async Task<string> LuuAnh(IFormFile file)
        {
            var webRootPath = _env.WebRootPath;

            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            }

            var thuMucAnh = Path.Combine(webRootPath, "images", "monan");

            if (!Directory.Exists(thuMucAnh))
            {
                Directory.CreateDirectory(thuMucAnh);
            }

            var phanMoRong = Path.GetExtension(file.FileName);
            var tenFileMoi = $"{Guid.NewGuid()}{phanMoRong}";
            var duongDanDayDu = Path.Combine(thuMucAnh, tenFileMoi);

            using (var stream = new FileStream(duongDanDayDu, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/images/monan/{tenFileMoi}";
        }

        private void XoaAnhCu(string? duongDanAnh)
        {
            if (string.IsNullOrWhiteSpace(duongDanAnh))
                return;

            var duongDanTuongDoi = duongDanAnh
                .TrimStart('/')
                .Replace("/", Path.DirectorySeparatorChar.ToString());

            var duongDanDayDu = Path.Combine(
                _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"),
                duongDanTuongDoi
            );

            if (System.IO.File.Exists(duongDanDayDu))
            {
                System.IO.File.Delete(duongDanDayDu);
            }
        }
    }
}