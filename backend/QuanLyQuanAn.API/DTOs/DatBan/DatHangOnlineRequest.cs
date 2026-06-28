using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs
{
    public class DatHangOnlineRequest
    {
        public int? MaNguoiDung { get; set; }

        [Required]
        [StringLength(100)]
        public string HoTenNguoiNhan { get; set; } = string.Empty;

        [Required]
        [StringLength(15)]
        public string SoDienThoaiNhan { get; set; } = string.Empty;

        [Required]
        [StringLength(255)]
        public string DiaChiNhanHang { get; set; } = string.Empty;

        [StringLength(255)]
        public string? GhiChu { get; set; }

        [Required]
        [StringLength(50)]
        public string PhuongThucThanhToan { get; set; } = "Tien mat";

        [Required]
        public List<DatMonChiTietRequest> ChiTietMonAn { get; set; } = new();
    }
}