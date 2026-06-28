using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("DanhMucMon")]
    public class DanhMucMon
    {
        [Key]
        public int MaDanhMuc { get; set; }

        [Required]
        [StringLength(100)]
        public string TenDanhMuc { get; set; } = string.Empty;

        [StringLength(255)]
        public string? MoTa { get; set; }

        [StringLength(255)]
        public string? HinhAnh { get; set; }

        public bool TrangThai { get; set; } = true;

        public ICollection<MonAn> MonAns { get; set; } = new List<MonAn>();
    }
}