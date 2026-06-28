using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("BanAn")]
    public class BanAn
    {
        [Key]
        public int MaBan { get; set; }

        [Required]
        [StringLength(50)]
        public string TenBan { get; set; } = string.Empty;

        public int SoChoNgoi { get; set; } = 4;

        [StringLength(30)]
        public string TrangThai { get; set; } = "Trống";

        public string? GhiChu { get; set; }

        public ICollection<DonHang> DonHangs { get; set; } = new List<DonHang>();
        public ICollection<DatBan> DatBans { get; set; } = new List<DatBan>();
    }
}