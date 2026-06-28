using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs;
using QuanLyQuanAn.API.DTOs.BanAn;
using QuanLyQuanAn.API.Helpers;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BanAnController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BanAnController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var dsBanAn = await _context.BanAn
                .AsNoTracking()
                .OrderBy(x => x.TenBan)
                .Select(x => new
                {
                    x.MaBan,
                    x.TenBan,
                    x.SoChoNgoi,
                    x.TrangThai,
                    x.GhiChu
                })
                .ToListAsync();

            return Ok(dsBanAn);
        }

        [HttpGet("phan-trang")]
        public async Task<IActionResult> GetPhanTrang([FromQuery] ThamSoPhanTrangDto thamSo)
        {
            try
            {
                var query = _context.BanAn
                    .AsNoTracking()
                    .AsQueryable();

                if (!string.IsNullOrWhiteSpace(thamSo.Keyword))
                {
                    var keyword = thamSo.Keyword.Trim().ToLower();
                    query = query.Where(x =>
                        x.TenBan.ToLower().Contains(keyword) ||
                        (x.GhiChu != null && x.GhiChu.ToLower().Contains(keyword)));
                }

                var querySelect = query
                    .OrderByDescending(x => x.MaBan)
                    .Select(x => new
                    {
                        x.MaBan,
                        x.TenBan,
                        x.SoChoNgoi,
                        x.TrangThai,
                        x.GhiChu
                    });

                var ketQua = await querySelect.PhanTrangAsync(thamSo.PageNumber, thamSo.PageSize);

                return Ok(ketQua);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi tải dữ liệu bàn ăn.",
                    detail = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var banAn = await _context.BanAn
                .AsNoTracking()
                .Where(x => x.MaBan == id)
                .Select(x => new
                {
                    x.MaBan,
                    x.TenBan,
                    x.SoChoNgoi,
                    x.TrangThai,
                    x.GhiChu
                })
                .FirstOrDefaultAsync();

            if (banAn == null)
                return NotFound(new { message = "Không tìm thấy bàn ăn." });

            return Ok(banAn);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] BanAnFormDto dto)
        {
            var tenDaTonTai = await _context.BanAn
                .AnyAsync(x => x.TenBan == dto.TenBan);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên bàn đã tồn tại." });

            var banAn = new BanAn
            {
                TenBan = dto.TenBan,
                SoChoNgoi = dto.SoChoNgoi,
                TrangThai = dto.TrangThai,
                GhiChu = dto.GhiChu
            };

            _context.BanAn.Add(banAn);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = banAn.MaBan }, banAn);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] BanAnFormDto dto)
        {
            var banAn = await _context.BanAn
                .FirstOrDefaultAsync(x => x.MaBan == id);

            if (banAn == null)
                return NotFound(new { message = "Không tìm thấy bàn ăn." });

            var tenDaTonTai = await _context.BanAn
                .AnyAsync(x => x.MaBan != id && x.TenBan == dto.TenBan);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên bàn đã tồn tại." });

            banAn.TenBan = dto.TenBan;
            banAn.SoChoNgoi = dto.SoChoNgoi;
            banAn.TrangThai = dto.TrangThai;
            banAn.GhiChu = dto.GhiChu;

            await _context.SaveChangesAsync();

         return Ok(new
{
    message="Cập nhật thành công",
    trangThai=banAn.TrangThai
});
        }

        [HttpPut("{id}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(int id, [FromBody] CapNhatTrangThaiBanAnRequest request)
        {
            var banAn = await _context.BanAn.FindAsync(id);
            if (banAn == null)
                return NotFound(new { message = "Không tìm thấy bàn ăn." });

            banAn.TrangThai = request.TrangThai;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật trạng thái bàn ăn thành công." });
        }

        // Hard delete is removed as per the request to "deactivate" instead of "delete".
        // If hard delete is ever needed, it should be re-added with careful consideration of foreign key constraints.
        /*
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var banAn = await _context.BanAn
                .FirstOrDefaultAsync(x => x.MaBan == id);

            if (banAn == null)
                return NotFound(new { message = "Không tìm thấy bàn ăn." });

            try
            {
                _context.BanAn.Remove(banAn);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa bàn ăn này vì đang có đơn hàng hoặc đặt bàn liên quan."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi xóa bàn ăn.",
                    detail = ex.Message
                });
            }
        } */
    }
}