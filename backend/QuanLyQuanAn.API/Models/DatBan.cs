using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("DatBan")]
    public class DatBan
    {
        [Key]
        public int MaDatBan { get; set; }

        public int MaBan { get; set; }

        [Required]
        [StringLength(100)]
        public string TenKhachHang { get; set; } = string.Empty;

        [Required]
        [StringLength(15)]
        public string SoDienThoai { get; set; } = string.Empty;

        public DateTime ThoiGianDat { get; set; }

        public int SoNguoi { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }

        [StringLength(30)]
        public string TrangThai { get; set; } = "Chờ xác nhận";

        public DateTime NgayTao { get; set; } = DateTime.Now;

        [ForeignKey("MaBan")]
        public BanAn? BanAn { get; set; }
    }
}