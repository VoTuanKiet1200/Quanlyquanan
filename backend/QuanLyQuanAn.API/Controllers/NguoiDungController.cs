using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.NguoiDung;
using QuanLyQuanAn.API.DTOs; 
using QuanLyQuanAn.API.Helpers;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NguoiDungController : ControllerBase
    {
        private readonly AppDbContext _context;

        public NguoiDungController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("phan-trang")]
        public async Task<IActionResult> GetPhanTrang(
            [FromQuery] ThamSoPhanTrangDto thamSo,
            [FromQuery] int? maVaiTro,
            [FromQuery] bool? trangThai)
        {
            try
            {
                var query = from nd in _context.NguoiDung.AsNoTracking()
                            join vt in _context.VaiTro.AsNoTracking()
                                on nd.MaVaiTro equals vt.MaVaiTro into vaiTroJoin
                            from vt in vaiTroJoin.DefaultIfEmpty()
                            select new
                            {
                                nd.MaNguoiDung,
                                nd.HoTen,
                                nd.TenDangNhap,
                                nd.SoDienThoai,
                                nd.Email,
                                nd.DiaChi,
                                nd.MaVaiTro,
                                TenVaiTro = vt != null ? vt.TenVaiTro : null,
                                nd.TrangThai,
                                nd.NgayTao
                            };

                if (!string.IsNullOrWhiteSpace(thamSo.Keyword))
                {
                    var keyword = thamSo.Keyword.Trim().ToLower();

                    query = query.Where(x =>
                        x.HoTen.ToLower().Contains(keyword) ||
                        x.TenDangNhap.ToLower().Contains(keyword) ||
                        (x.Email != null && x.Email.ToLower().Contains(keyword)) ||
                        (x.SoDienThoai != null && x.SoDienThoai.ToLower().Contains(keyword)));
                }

                if (maVaiTro.HasValue && maVaiTro.Value > 0)
                {
                    query = query.Where(x => x.MaVaiTro == maVaiTro.Value);
                }

                if (trangThai.HasValue)
                {
                    query = query.Where(x => x.TrangThai == trangThai.Value);
                }

                var querySelect = query.OrderByDescending(x => x.MaNguoiDung);

                var ketQua = await querySelect.PhanTrangAsync(thamSo.PageNumber, thamSo.PageSize);

                return Ok(ketQua);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi tải dữ liệu người dùng.",
                    detail = "Đã xảy ra lỗi hệ thống."
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var nguoiDung = await (
                from nd in _context.NguoiDung.AsNoTracking()
                join vt in _context.VaiTro.AsNoTracking()
                    on nd.MaVaiTro equals vt.MaVaiTro into vaiTroJoin
                from vt in vaiTroJoin.DefaultIfEmpty()
                where nd.MaNguoiDung == id
                select new
                {
                    nd.MaNguoiDung,
                    nd.HoTen,
                    nd.TenDangNhap,
                    nd.SoDienThoai,
                    nd.Email,
                    nd.DiaChi,
                    nd.MaVaiTro,
                    TenVaiTro = vt != null ? vt.TenVaiTro : null,
                    nd.TrangThai,
                    nd.NgayTao
                }
            ).FirstOrDefaultAsync();

            if (nguoiDung == null)
                return NotFound(new { message = "Không tìm thấy người dùng." });

            return Ok(nguoiDung);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] NguoiDungFormDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (string.IsNullOrWhiteSpace(dto.MatKhau))
                    return BadRequest(new { message = "Mật khẩu không được để trống." });

                var vaiTroTonTai = await _context.VaiTro.AnyAsync(x => x.MaVaiTro == dto.MaVaiTro);
                if (!vaiTroTonTai)
                    return BadRequest(new { message = "Vai trò không tồn tại." });

                var tonTaiTenDangNhap = await _context.NguoiDung
                    .AnyAsync(x => x.TenDangNhap == dto.TenDangNhap);
                if (tonTaiTenDangNhap)
                    return BadRequest(new { message = "Tên đăng nhập đã tồn tại." });

                if (!string.IsNullOrWhiteSpace(dto.Email))
                {
                    var tonTaiEmail = await _context.NguoiDung
                        .AnyAsync(x => x.Email == dto.Email);
                    if (tonTaiEmail)
                        return BadRequest(new { message = "Email đã tồn tại." });
                }

                var nguoiDung = new NguoiDung
                {
                    HoTen = dto.HoTen.Trim(),
                    TenDangNhap = dto.TenDangNhap.Trim(),
                    MatKhau = BCrypt.Net.BCrypt.HashPassword(dto.MatKhau),
                    SoDienThoai = dto.SoDienThoai,
                    Email = dto.Email,
                    DiaChi = dto.DiaChi,
                    MaVaiTro = dto.MaVaiTro,
                    TrangThai = dto.TrangThai,
                    NgayTao = DateTime.Now
                };

                _context.NguoiDung.Add(nguoiDung);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Thêm người dùng thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi thêm người dùng.",
                    detail = "Đã xảy ra lỗi hệ thống."
                });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] NguoiDungFormDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var nguoiDung = await _context.NguoiDung.FindAsync(id);
                if (nguoiDung == null)
                    return NotFound(new { message = "Không tìm thấy người dùng." });

                var vaiTroTonTai = await _context.VaiTro.AnyAsync(x => x.MaVaiTro == dto.MaVaiTro);
                if (!vaiTroTonTai)
                    return BadRequest(new { message = "Vai trò không tồn tại." });

                var tonTaiTenDangNhap = await _context.NguoiDung
                    .AnyAsync(x => x.MaNguoiDung != id && x.TenDangNhap == dto.TenDangNhap);
                if (tonTaiTenDangNhap)
                    return BadRequest(new { message = "Tên đăng nhập đã tồn tại." });

                if (!string.IsNullOrWhiteSpace(dto.Email))
                {
                    var tonTaiEmail = await _context.NguoiDung
                        .AnyAsync(x => x.MaNguoiDung != id && x.Email == dto.Email);
                    if (tonTaiEmail)
                        return BadRequest(new { message = "Email đã tồn tại." });
                }

                nguoiDung.HoTen = dto.HoTen.Trim();
                nguoiDung.TenDangNhap = dto.TenDangNhap.Trim();
                nguoiDung.SoDienThoai = dto.SoDienThoai;
                nguoiDung.Email = dto.Email;
                nguoiDung.DiaChi = dto.DiaChi;
                nguoiDung.MaVaiTro = dto.MaVaiTro;
                nguoiDung.TrangThai = dto.TrangThai;

                if (!string.IsNullOrWhiteSpace(dto.MatKhau))
                {
                    nguoiDung.MatKhau = BCrypt.Net.BCrypt.HashPassword(dto.MatKhau);
                }

                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật người dùng thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi cập nhật người dùng.",
                    detail = "Đã xảy ra lỗi hệ thống."
                });
            }
        }

        [HttpPut("{id}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(int id, [FromBody] CapNhatTrangThaiNguoiDungRequest request)
        {
            try
            {
                var nguoiDung = await _context.NguoiDung
                    .FindAsync(id);
                if (nguoiDung == null)
                    return NotFound(new { message = "Không tìm thấy người dùng." });

                nguoiDung.TrangThai = request.TrangThai;
                await _context.SaveChangesAsync();

                return Ok(new { message = "Cập nhật trạng thái người dùng thành công." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Lỗi cập nhật trạng thái người dùng.",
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
            // ... (original delete logic)
        } */
    }
}