using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs
{
    public class DatMonRequest
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int MaBan { get; set; }

        public int? MaNguoiDung { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }
  public decimal TienKhachTra { get; set; }
        public decimal TienThoiLai { get; set; }
        [Required]
        [MinLength(1)]
        public List<DatMonChiTietRequest> ChiTietMonAn { get; set; } = new();
    }

    public class DatMonChiTietRequest
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int MaMon { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int SoLuong { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }
    }
}