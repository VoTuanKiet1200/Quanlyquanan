using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.ThanhToan
{
    public class XacNhanThanhToanRequest
    {
        [Required]
        public int MaDonHang { get; set; }

        [Required]
        [StringLength(50)]
        public string PhuongThuc { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal SoTien { get; set; }

        public decimal TienKhachTra { get; set; }
        public decimal TienThoiLai { get; set; }
    }
}