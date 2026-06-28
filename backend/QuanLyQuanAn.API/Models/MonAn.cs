using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("MonAn")]
    public class MonAn
    {
        [Key]
        public int MaMon { get; set; }

        [Required]
        [StringLength(100)]
        public string TenMon { get; set; } = string.Empty;

        public int MaDanhMuc { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal DonGia { get; set; }

        [StringLength(255)]
        public string? HinhAnh { get; set; }

        [StringLength(500)]
        public string? MoTa { get; set; }

        public bool ConBan { get; set; } = true;

        [ForeignKey("MaDanhMuc")]
        public DanhMucMon? DanhMucMon { get; set; }

        public ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; } = new List<ChiTietDonHang>();
    }
}