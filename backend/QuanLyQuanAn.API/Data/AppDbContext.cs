using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<BanAn> BanAn { get; set; } = null!;
        public DbSet<VaiTro> VaiTro { get; set; } = null!;
        public DbSet<NguoiDung> NguoiDung { get; set; } = null!;
        public DbSet<DanhMucMon> DanhMucMon { get; set; } = null!;
        public DbSet<MonAn> MonAn { get; set; } = null!;
        public DbSet<DonHang> DonHang { get; set; } = null!;
        public DbSet<ChiTietDonHang> ChiTietDonHang { get; set; } = null!;
        public DbSet<ThanhToan> ThanhToan { get; set; } = null!;
        public DbSet<CaLamViec> CaLamViec { get; set; } = null!;
        public DbSet<PhanCongCa> PhanCongCa { get; set; } = null!;
        public DbSet<ChamCong> ChamCong { get; set; } = null!;
        public DbSet<DatBan> DatBan { get; set; }
    }
}