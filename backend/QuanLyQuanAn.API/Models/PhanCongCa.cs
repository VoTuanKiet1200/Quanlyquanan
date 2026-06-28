using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("PhanCongCa")]
    public class PhanCongCa
    {
        [Key]
        public int MaPhanCong { get; set; }

        public int MaNguoiDung { get; set; }

        public int MaCa { get; set; }

        public DateTime NgayLam { get; set; }

        [StringLength(30)]
        public string TrangThai { get; set; } = "Da phan cong";

        [StringLength(255)]
        public string? GhiChu { get; set; }

        [ForeignKey("MaNguoiDung")]
        public NguoiDung? NguoiDung { get; set; }

        [ForeignKey("MaCa")]
        public CaLamViec? CaLamViec { get; set; }
    }
}