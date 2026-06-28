using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuanLyQuanAn.API.Models
{
    [Table("DonHang")]
    public class DonHang
    {
        [Key]
        public int MaDonHang { get; set; }

        public int? MaBan { get; set; }

        public int? MaNguoiDung { get; set; }

        public DateTime ThoiGianTao { get; set; } = DateTime.Now;

        [StringLength(50)]
        public string TrangThai { get; set; } = "Chờ xác nhận";

        [Column(TypeName = "decimal(18,2)")]
        public decimal TongTien { get; set; }

        [StringLength(255)]
        public string? GhiChu { get; set; }

        [StringLength(30)]
        public string LoaiDonHang { get; set; } = "TaiQuan";

        [StringLength(100)]
        public string? HoTenNguoiNhan { get; set; }

        [StringLength(15)]
        public string? SoDienThoaiNhan { get; set; }

        [StringLength(255)]
        public string? DiaChiNhanHang { get; set; }

        [StringLength(50)]
        public string? PhuongThucThanhToan { get; set; }
        public decimal TienKhachTra { get; set; }
        public decimal TienThoiLai { get; set; }

        [ForeignKey("MaBan")]
        public BanAn? BanAn { get; set; }

        [ForeignKey("MaNguoiDung")]
        public NguoiDung? NguoiDung { get; set; }

        public ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; } = new List<ChiTietDonHang>();
    }
}