using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("ThanhToan")]
    public class ThanhToan
    {
        [Key]
        public int MaThanhToan { get; set; }

        public int MaDonHang { get; set; }

        [Required]
        [StringLength(50)]
        public string PhuongThuc { get; set; } = "Tiền mặt";

        [Column(TypeName = "decimal(18,2)")]
        public decimal SoTien { get; set; }

        public DateTime? ThoiGianThanhToan { get; set; }

        [StringLength(30)]
        public string TrangThai { get; set; } = "Chưa thanh toán";

        [ForeignKey("MaDonHang")]
        public DonHang? DonHang { get; set; }
    }
}