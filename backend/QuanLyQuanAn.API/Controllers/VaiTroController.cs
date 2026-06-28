using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs;
using QuanLyQuanAn.API.DTOs.VaiTro;
using QuanLyQuanAn.API.Helpers;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VaiTroController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VaiTroController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var duLieu = await _context.VaiTro
                .AsNoTracking()
                .OrderBy(x => x.MaVaiTro)
                .Select(x => new
                {
                    x.MaVaiTro,
                    x.TenVaiTro
                })
                .ToListAsync();

            return Ok(duLieu);
        }

        [HttpGet("phan-trang")]
        public async Task<IActionResult> GetPhanTrang([FromQuery] ThamSoPhanTrangDto thamSo)
        {
            try
            {
                var query = _context.VaiTro
                    .AsNoTracking()
                    .AsQueryable();

                if (!string.IsNullOrWhiteSpace(thamSo.Keyword))
                {
                    var keyword = thamSo.Keyword.Trim().ToLower();

                    query = query.Where(x =>
                        x.TenVaiTro.ToLower().Contains(keyword));
                }

                var querySelect = query
                    .OrderByDescending(x => x.MaVaiTro)
                    .Select(x => new
                    {
                        x.MaVaiTro,
                        x.TenVaiTro
                    });

                var ketQua = await querySelect.PhanTrangAsync(thamSo.PageNumber, thamSo.PageSize);

                return Ok(ketQua);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi tải dữ liệu vai trò.",
                    detail = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var vaiTro = await _context.VaiTro
                .AsNoTracking()
                .Where(x => x.MaVaiTro == id)
                .Select(x => new
                {
                    x.MaVaiTro,
                    x.TenVaiTro
                })
                .FirstOrDefaultAsync();

            if (vaiTro == null)
                return NotFound(new { message = "Không tìm thấy vai trò." });

            return Ok(vaiTro);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] VaiTroFormDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var tenVaiTro = dto.TenVaiTro.Trim();

                var tonTai = await _context.VaiTro
                    .AnyAsync(x => x.TenVaiTro.ToLower() == tenVaiTro.ToLower());

                if (tonTai)
                    return BadRequest(new { message = "Tên vai trò đã tồn tại." });

                var vaiTro = new VaiTro
                {
                    TenVaiTro = tenVaiTro
                };

                _context.VaiTro.Add(vaiTro);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Thêm vai trò thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi thêm vai trò.",
                    detail = ex.Message
                });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] VaiTroFormDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var vaiTro = await _context.VaiTro.FindAsync(id);
                if (vaiTro == null)
                    return NotFound(new { message = "Không tìm thấy vai trò." });

                var tenVaiTro = dto.TenVaiTro.Trim();

                var tonTai = await _context.VaiTro
                    .AnyAsync(x => x.MaVaiTro != id && x.TenVaiTro.ToLower() == tenVaiTro.ToLower());

                if (tonTai)
                    return BadRequest(new { message = "Tên vai trò đã tồn tại." });

                vaiTro.TenVaiTro = tenVaiTro;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật vai trò thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi cập nhật vai trò.",
                    detail = ex.Message
                });
            }
        }

        // Hard delete for VaiTro is removed as per the advice that roles should not be deleted.
        // If deactivation is required for roles, an 'IsActive' property would need to be added to the VaiTro model.
        /*
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var vaiTro = await _context.VaiTro.FindAsync(id);
                if (vaiTro == null)
                    return NotFound(new { message = "Không tìm thấy vai trò." });

                _context.VaiTro.Remove(vaiTro);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Xóa vai trò thành công." });
            }
            catch (DbUpdateException)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa vai trò vì đang có người dùng sử dụng vai trò này."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi xóa vai trò.",
                    detail = ex.Message
                });
            }
        } */
    }
}