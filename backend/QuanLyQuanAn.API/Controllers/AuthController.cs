using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.Auth;
using QuanLyQuanAn.API.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [AllowAnonymous]
        [HttpPost("dang-ky")]
        public async Task<ActionResult<AuthResponseDto>> DangKy([FromBody] DangKyDto model)
        {
            var tenDangNhapDaTonTai = await _context.NguoiDung
                .AnyAsync(x => x.TenDangNhap == model.TenDangNhap);

            if (tenDangNhapDaTonTai)
            {
                return BadRequest(new { message = "Tên đăng nhập đã tồn tại." });
            }

            if (!string.IsNullOrWhiteSpace(model.Email))
            {
                var emailDaTonTai = await _context.NguoiDung
                    .AnyAsync(x => x.Email == model.Email);

                if (emailDaTonTai)
                {
                    return BadRequest(new { message = "Email đã tồn tại." });
                }
            }

            // cost/work factor: 11 là hợp lý cho đồ án/local dev
            string matKhauDaHash = BCrypt.Net.BCrypt.HashPassword(model.MatKhau, workFactor: 11);

            var nguoiDung = new NguoiDung
            {
                HoTen = model.HoTen,
                TenDangNhap = model.TenDangNhap,
                MatKhau = matKhauDaHash,
                SoDienThoai = model.SoDienThoai,
                Email = model.Email,
                DiaChi = model.DiaChi,
                MaVaiTro = 3,
                TrangThai = true,
                NgayTao = DateTime.Now
            };

            _context.NguoiDung.Add(nguoiDung);
            await _context.SaveChangesAsync();

            var (token, hetHan) = TaoToken(nguoiDung);

            return Ok(new AuthResponseDto
            {
                Token = token,
                HetHan = hetHan,
                NguoiDung = MapNguoiDung(nguoiDung)
            });
        }

        [AllowAnonymous]
        [HttpPost("dang-nhap")]
        public async Task<ActionResult<AuthResponseDto>> DangNhap([FromBody] DangNhapDto model)
        {
            var nguoiDung = await _context.NguoiDung
                .FirstOrDefaultAsync(x => x.TenDangNhap == model.TenDangNhap);

            if (nguoiDung == null)
            {
                return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng." });
            }

            if (!nguoiDung.TrangThai)
            {
                return BadRequest(new { message = "Tài khoản đã bị khóa." });
            }

            bool hopLe = false;

            // Hỗ trợ user cũ đang lưu plain text
            if (nguoiDung.MatKhau == model.MatKhau)
            {
                hopLe = true;

                // tự nâng cấp sang bcrypt
                nguoiDung.MatKhau = BCrypt.Net.BCrypt.HashPassword(model.MatKhau, workFactor: 11);
                await _context.SaveChangesAsync();
            }
            else
            {
                hopLe = BCrypt.Net.BCrypt.Verify(model.MatKhau, nguoiDung.MatKhau);
            }

            if (!hopLe)
            {
                return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng." });
            }

            var (token, hetHan) = TaoToken(nguoiDung);

            return Ok(new AuthResponseDto
            {
                Token = token,
                HetHan = hetHan,
                NguoiDung = MapNguoiDung(nguoiDung)
            });
        }

        [Authorize]
        [HttpGet("thong-tin-cua-toi")]
        public async Task<ActionResult<NguoiDungAuthDto>> LayThongTinCuaToi()
        {
            var maNguoiDungClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(maNguoiDungClaim, out int maNguoiDung))
            {
                return Unauthorized(new { message = "Token không hợp lệ." });
            }

            var nguoiDung = await _context.NguoiDung
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.MaNguoiDung == maNguoiDung);

            if (nguoiDung == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng." });
            }

            return Ok(MapNguoiDung(nguoiDung));
        }

        private (string token, DateTime hetHan) TaoToken(NguoiDung nguoiDung)
        {
            var jwtSection = _configuration.GetSection("Jwt");

            var key = jwtSection["Key"] ?? throw new Exception("Thiếu Jwt:Key");
            var issuer = jwtSection["Issuer"];
            var audience = jwtSection["Audience"];
            int expireMinutes = int.Parse(jwtSection["ExpireMinutes"] ?? "120");

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, nguoiDung.MaNguoiDung.ToString()),
                new Claim(JwtRegisteredClaimNames.UniqueName, nguoiDung.TenDangNhap),
                new Claim(ClaimTypes.NameIdentifier, nguoiDung.MaNguoiDung.ToString()),
                new Claim(ClaimTypes.Name, nguoiDung.TenDangNhap),
                new Claim("hoTen", nguoiDung.HoTen),
                new Claim("maVaiTro", nguoiDung.MaVaiTro.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            if (!string.IsNullOrWhiteSpace(nguoiDung.Email))
            {
                claims.Add(new Claim(JwtRegisteredClaimNames.Email, nguoiDung.Email));
            }

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var hetHan = DateTime.UtcNow.AddMinutes(expireMinutes);

            var tokenDescriptor = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: hetHan,
                signingCredentials: credentials
            );

            string token = new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);

            return (token, hetHan);
        }

        private NguoiDungAuthDto MapNguoiDung(NguoiDung nguoiDung)
        {
            return new NguoiDungAuthDto
            {
                MaNguoiDung = nguoiDung.MaNguoiDung,
                HoTen = nguoiDung.HoTen,
                TenDangNhap = nguoiDung.TenDangNhap,
                SoDienThoai = nguoiDung.SoDienThoai,
                Email = nguoiDung.Email,
                DiaChi = nguoiDung.DiaChi,
                MaVaiTro = nguoiDung.MaVaiTro,
                TrangThai = nguoiDung.TrangThai,
                NgayTao = nguoiDung.NgayTao
            };
        }
    }
}