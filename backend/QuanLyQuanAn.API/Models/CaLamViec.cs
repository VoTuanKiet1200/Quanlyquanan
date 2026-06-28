using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("CaLamViec")]
    public class CaLamViec
    {
        [Key]
        public int MaCa { get; set; }

        [Required]
        [StringLength(50)]
        public string TenCa { get; set; } = string.Empty;

        public TimeSpan GioBatDau { get; set; }

        public TimeSpan GioKetThuc { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }

        public bool TrangThai { get; set; } = true;

        public ICollection<PhanCongCa> PhanCongCas { get; set; } = new List<PhanCongCa>();
    }
}