using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.NguoiDung
{
    public class NguoiDungFormDto
    {
        [Required(ErrorMessage = "Họ tên không được để trống")]
        public string HoTen { get; set; } = string.Empty;

        [Required(ErrorMessage = "Tên đăng nhập không được để trống")]
        public string TenDangNhap { get; set; } = string.Empty;

        public string? MatKhau { get; set; }

        public string? SoDienThoai { get; set; }

        public string? Email { get; set; }

        public string? DiaChi { get; set; }

        [Required(ErrorMessage = "Vui lòng chọn vai trò")]
        public int MaVaiTro { get; set; }

        public bool TrangThai { get; set; } = true;
    }
}