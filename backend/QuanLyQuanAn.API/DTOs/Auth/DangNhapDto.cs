using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.Auth
{
    public class DangNhapDto
    {
        [Required]
        [StringLength(50)]
        public string TenDangNhap { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string MatKhau { get; set; } = string.Empty;
    }
}