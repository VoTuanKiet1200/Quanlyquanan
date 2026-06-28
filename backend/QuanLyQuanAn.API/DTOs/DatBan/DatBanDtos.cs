using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.DatBan
{
    public class DatBanRequest
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int MaBan { get; set; }

        [Required]
        [StringLength(100)]
        public string TenKhachHang { get; set; } = string.Empty;

        [Required]
        [StringLength(15)]
        public string SoDienThoai { get; set; } = string.Empty;

        [Required]
        public DateTime ThoiGianDat { get; set; }

        [Required]
        [Range(1, 50)]
        public int SoNguoi { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }
    }

    public class CapNhatTrangThaiDatBanRequest
    {
        [Required]
        [StringLength(30)]
        public string TrangThai { get; set; } = string.Empty;
    }
}