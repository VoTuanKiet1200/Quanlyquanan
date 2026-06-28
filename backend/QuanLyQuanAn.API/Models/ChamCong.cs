using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("ChamCong")]
    public class ChamCong
    {
        [Key]
        public int MaChamCong { get; set; }

        public int MaPhanCong { get; set; }

        public DateTime? GioVao { get; set; }

        public DateTime? GioRa { get; set; }

        [StringLength(30)]
        public string TrangThai { get; set; } = "Chua cham cong";

        [StringLength(255)]
        public string? GhiChu { get; set; }

        [ForeignKey("MaPhanCong")]
        public PhanCongCa? PhanCongCa { get; set; }
    }
}