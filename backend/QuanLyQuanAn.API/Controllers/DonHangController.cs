using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs;
using QuanLyQuanAn.API.DTOs.DonHang;
using QuanLyQuanAn.API.DTOs.ThanhToan;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DonHangController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DonHangController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("dat-mon")]
        public async Task<IActionResult> DatMon([FromBody] DatMonRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (request.ChiTietMonAn == null || !request.ChiTietMonAn.Any())
            {
                return BadRequest(new { message = "Giỏ hàng đang trống." });
            }

            var ban = await _context.BanAn.FirstOrDefaultAsync(x => x.MaBan == request.MaBan);
            if (ban == null)
            {
                return NotFound(new { message = "Không tìm thấy bàn." });
            }

            var coDonDangMo = await _context.DonHang.AnyAsync(x =>
                x.MaBan == request.MaBan &&
                x.TrangThai != "Đã thanh toán" &&
                x.TrangThai != "Đã hủy");

            if (coDonDangMo)
            {
                return BadRequest(new { message = "Bàn này đang có đơn chưa hoàn tất." });
            }

            var dsMaMon = request.ChiTietMonAn
                .Select(x => x.MaMon)
                .Distinct()
                .ToList();

            var dsMonTrongDb = await _context.MonAn
                .Where(x => dsMaMon.Contains(x.MaMon) && x.ConBan)
                .ToListAsync();

            if (dsMonTrongDb.Count != dsMaMon.Count)
            {
                return BadRequest(new { message = "Có món không tồn tại hoặc đã ngừng bán." });
            }

            decimal tongTien = 0;

            foreach (var item in request.ChiTietMonAn)
            {
                if (item.SoLuong <= 0)
                {
                    return BadRequest(new { message = "Số lượng món phải lớn hơn 0." });
                }

                var mon = dsMonTrongDb.First(x => x.MaMon == item.MaMon);
                tongTien += mon.DonGia * item.SoLuong;
            }

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Kiểm tra xem có thanh toán luôn không (nếu tiền khách trả >= tổng tiền)
                bool thanhToanNgay = request.TienKhachTra > 0 && request.TienKhachTra >= tongTien;

                var donHang = new DonHang
                {
                    MaBan = request.MaBan,
                    MaNguoiDung = request.MaNguoiDung,
                    ThoiGianTao = DateTime.Now,
                    TrangThai = thanhToanNgay ? "Đã thanh toán" : "Đang phục vụ",
                    TongTien = tongTien,
                    GhiChu = request.GhiChu,
                    LoaiDonHang = "Tại quán",
                    TienKhachTra = request.TienKhachTra,
                    TienThoiLai = thanhToanNgay ? (request.TienKhachTra - tongTien) : 0,
                    PhuongThucThanhToan = thanhToanNgay ? "Tiền mặt" : null
                };

                _context.DonHang.Add(donHang);
                await _context.SaveChangesAsync();

                var dsChiTiet = request.ChiTietMonAn.Select(item =>
                {
                    var mon = dsMonTrongDb.First(x => x.MaMon == item.MaMon);
                    var thanhTien = mon.DonGia * item.SoLuong;

                    return new ChiTietDonHang
                    {
                        MaDonHang = donHang.MaDonHang,
                        MaMon = item.MaMon,
                        SoLuong = item.SoLuong,
                        DonGia = mon.DonGia,
                        ThanhTien = thanhTien,
                        GhiChu = item.GhiChu
                    };
                }).ToList();

                _context.ChiTietDonHang.AddRange(dsChiTiet);

                if (thanhToanNgay)
                {
                    // Nếu thanh toán luôn thì tạo bản ghi ThanhToan và giải phóng bàn
                    var thanhToan = new ThanhToan
                    {
                        MaDonHang = donHang.MaDonHang,
                        PhuongThuc = "Tiền mặt",
                        SoTien = tongTien,
                        ThoiGianThanhToan = DateTime.Now,
                        TrangThai = "Thành công"
                    };
                    _context.ThanhToan.Add(thanhToan);
                    ban.TrangThai = "Trống";
                }
                else
                {
                    ban.TrangThai = "Đang phục vụ";
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Đặt món thành công.",
                    maDonHang = donHang.MaDonHang,
                    tongTien = donHang.TongTien
                });
            }
            catch (DbUpdateException ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new
                {
                    message = "Có lỗi khi tạo đơn hàng.",
                    detail = "Lỗi cơ sở dữ liệu."
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new
                {
                    message = "Có lỗi khi tạo đơn hàng.",
                    detail = "Đã xảy ra lỗi hệ thống."
                });
            }
        }

        [HttpGet("danh-sach-da-dat")]
        public async Task<IActionResult> LayDanhSachDaDat([FromQuery] int? maBan)
        {
            var query = _context.DonHang
                .AsNoTracking()
                .Include(x => x.BanAn)
                .Include(x => x.ChiTietDonHangs)
                    .ThenInclude(x => x.MonAn)
                .AsQueryable();

            if (maBan.HasValue && maBan.Value > 0)
            {
                query = query.Where(x => x.MaBan == maBan.Value);
            }

            var dsDonHang = await query
                .OrderByDescending(x => x.ThoiGianTao)
                .Select(dh => new
                {
                    maDonHang = dh.MaDonHang,
                    maBan = dh.MaBan,
                    tenBan = dh.BanAn != null ? dh.BanAn.TenBan : "",
                    thoiGianTao = dh.ThoiGianTao,
                    trangThai = dh.TrangThai,
                    tongTien = dh.TongTien,
                    ghiChu = dh.GhiChu,
                    chiTietMonAn = dh.ChiTietDonHangs.Select(ct => new
                    {
                        maChiTiet = ct.MaChiTiet,
                        maMon = ct.MaMon,
                        tenMon = ct.MonAn != null ? ct.MonAn.TenMon : "",
                        soLuong = ct.SoLuong,
                        donGia = ct.DonGia,
                        thanhTien = ct.ThanhTien,
                        ghiChu = ct.GhiChu
                    }).ToList()
                })
                .ToListAsync();

            return Ok(dsDonHang);
        }
        [HttpPost("dat-hang-online")]
public async Task<IActionResult> DatHangOnline([FromBody] DatHangOnlineRequest request)
{
    if (!ModelState.IsValid)
        return BadRequest(ModelState);

    if (request.ChiTietMonAn == null || !request.ChiTietMonAn.Any())
    {
        return BadRequest(new { message = "Giỏ hàng đang trống." });
    }

    var dsMaMon = request.ChiTietMonAn
        .Select(x => x.MaMon)
        .Distinct()
        .ToList();

    var dsMonTrongDb = await _context.MonAn
        .Where(x => dsMaMon.Contains(x.MaMon) && x.ConBan)
        .ToListAsync();

    if (dsMonTrongDb.Count != dsMaMon.Count)
    {
        return BadRequest(new { message = "Có món không tồn tại hoặc đã ngừng bán." });
    }

    decimal tongTien = 0;

    foreach (var item in request.ChiTietMonAn)
    {
        if (item.SoLuong <= 0)
        {
            return BadRequest(new { message = "Số lượng món phải lớn hơn 0." });
        }

        var mon = dsMonTrongDb.First(x => x.MaMon == item.MaMon);
        tongTien += mon.DonGia * item.SoLuong;
    }

    using var transaction = await _context.Database.BeginTransactionAsync();

    try
    {
     var donHang = new DonHang
{
    MaBan = null,
    MaNguoiDung = request.MaNguoiDung,
    ThoiGianTao = DateTime.Now,

    TrangThai = request.PhuongThucThanhToan == "Chuyen khoan"
        ? "Chờ thanh toán"
        : "Chờ xác nhận",

    TongTien = tongTien,
    GhiChu = request.GhiChu,
    LoaiDonHang = "Online",

    HoTenNguoiNhan = request.HoTenNguoiNhan,
    SoDienThoaiNhan = request.SoDienThoaiNhan,
    DiaChiNhanHang = request.DiaChiNhanHang,

    PhuongThucThanhToan = request.PhuongThucThanhToan
};

        _context.DonHang.Add(donHang);
        await _context.SaveChangesAsync();

        var dsChiTiet = request.ChiTietMonAn.Select(item =>
        {
            var mon = dsMonTrongDb.First(x => x.MaMon == item.MaMon);
            var thanhTien = mon.DonGia * item.SoLuong;

            return new ChiTietDonHang
            {
                MaDonHang = donHang.MaDonHang,
                MaMon = item.MaMon,
                SoLuong = item.SoLuong,
                DonGia = mon.DonGia,
                ThanhTien = thanhTien,
                GhiChu = item.GhiChu
            };
        }).ToList();

        _context.ChiTietDonHang.AddRange(dsChiTiet);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(new
        {
            message = "Đặt hàng online thành công.",
            maDonHang = donHang.MaDonHang,
            tongTien = donHang.TongTien
        });
    }
    catch (DbUpdateException ex)
    {
        await transaction.RollbackAsync();
        return StatusCode(500, new
        {
            message = "Có lỗi khi tạo đơn hàng online.",
            detail = "Lỗi cơ sở dữ liệu."
        });
    }
    catch (Exception ex)
    {
        await transaction.RollbackAsync();
        return StatusCode(500, new
        {
            message = "Có lỗi khi tạo đơn hàng online.",
            detail = "Đã xảy ra lỗi hệ thống."
        });
    }
}
[HttpGet("don-online-cua-toi")]
public async Task<IActionResult> LayDonOnlineCuaToi([FromQuery] int maNguoiDung)
{
    if (maNguoiDung <= 0)
    {
        return BadRequest(new { message = "Mã người dùng không hợp lệ." });
    }

    var dsDonHang = await _context.DonHang
        .AsNoTracking()
        .Include(x => x.ChiTietDonHangs)
            .ThenInclude(x => x.MonAn)
        .Where(x => x.MaNguoiDung == maNguoiDung && x.LoaiDonHang == "Online")
        .OrderByDescending(x => x.ThoiGianTao)
        .Select(dh => new
        {
            maDonHang = dh.MaDonHang,
            maNguoiDung = dh.MaNguoiDung,
            thoiGianTao = dh.ThoiGianTao,
            trangThai = dh.TrangThai,
            tongTien = dh.TongTien,
            ghiChu = dh.GhiChu,
            loaiDonHang = dh.LoaiDonHang,
            hoTenNguoiNhan = dh.HoTenNguoiNhan,
            soDienThoaiNhan = dh.SoDienThoaiNhan,
            diaChiNhanHang = dh.DiaChiNhanHang,
            phuongThucThanhToan = dh.PhuongThucThanhToan,
            chiTietMonAn = dh.ChiTietDonHangs.Select(ct => new
            {
                maChiTiet = ct.MaChiTiet,
                maMon = ct.MaMon,
                tenMon = ct.MonAn != null ? ct.MonAn.TenMon : "",
                soLuong = ct.SoLuong,
                donGia = ct.DonGia,
                thanhTien = ct.ThanhTien,
                ghiChu = ct.GhiChu
            }).ToList()
        })
        .ToListAsync();

    return Ok(dsDonHang);
}
[HttpGet]
public async Task<IActionResult> LayDanhSachDonHang()
{
    var dsDonHang = await _context.DonHang
        .AsNoTracking()
        .Include(x => x.BanAn)
        .Include(x => x.NguoiDung)
        .OrderByDescending(x => x.ThoiGianTao)
        .Select(x => new
        {
            maDonHang = x.MaDonHang,
            loaiDonHang = string.IsNullOrEmpty(x.LoaiDonHang) ? "Tại quán" : x.LoaiDonHang,
            ban = x.BanAn != null ? x.BanAn.TenBan : "",
            nhanVien = x.NguoiDung != null ? x.NguoiDung.HoTen : "Chưa gán",
            khachHang = !string.IsNullOrWhiteSpace(x.HoTenNguoiNhan)
                ? x.HoTenNguoiNhan
                : "Khách hàng",
            tongTien = x.TongTien,
            trangThai = x.TrangThai,
            thoiGian = x.ThoiGianTao
        })
        .ToListAsync();

    return Ok(dsDonHang);
}
[HttpGet("thong-ke")]
public async Task<IActionResult> LayThongKeDonHang()
{
            var donDangPhucVu = await _context.DonHang
                .CountAsync(x => x.TrangThai == "Đang phục vụ" || x.TrangThai == "Chờ xác nhận");

            var donChoThanhToan = await _context.DonHang
                .CountAsync(x => x.TrangThai == "Chờ thanh toán");

            var donHoanThanh = await _context.DonHang
                .CountAsync(x => x.TrangThai == "Hoàn thành" || x.TrangThai == "Đã thanh toán");

    return Ok(new
    {
        donDangPhucVu,
        donChoThanhToan,
        donHoanThanh
    });
}
[HttpGet("{id:int}")]
public async Task<IActionResult> LayChiTietDonHang(int id)
{
    var donHang = await _context.DonHang
        .AsNoTracking()
        .Include(x => x.BanAn)
        .Include(x => x.NguoiDung)
        .Include(x => x.ChiTietDonHangs)
            .ThenInclude(x => x.MonAn)
        .FirstOrDefaultAsync(x => x.MaDonHang == id);

    if (donHang == null)
    {
        return NotFound(new { message = "Không tìm thấy đơn hàng." });
    }

    return Ok(new
    {
        maDonHang = donHang.MaDonHang,
        ban = donHang.BanAn != null ? donHang.BanAn.TenBan : "Đơn online",
        nhanVien = donHang.NguoiDung != null ? donHang.NguoiDung.HoTen : "Chưa gán",
        tongTien = donHang.TongTien,
        trangThai = donHang.TrangThai,
        thoiGian = donHang.ThoiGianTao,
        ghiChu = donHang.GhiChu,
        loaiDonHang = string.IsNullOrEmpty(donHang.LoaiDonHang) ? "Tại quán" : donHang.LoaiDonHang,
        phuongThucThanhToan = donHang.PhuongThucThanhToan,
        tienKhachTra = donHang.TienKhachTra,
        tienThoiLai = donHang.TienThoiLai,
        khachHang = !string.IsNullOrWhiteSpace(donHang.HoTenNguoiNhan)
            ? donHang.HoTenNguoiNhan
            : "Khách lẻ",
        hoTenNguoiNhan = donHang.HoTenNguoiNhan,
        soDienThoaiNhan = donHang.SoDienThoaiNhan,
        diaChiNhanHang = donHang.DiaChiNhanHang,
    chiTietMonAn = donHang.ChiTietDonHangs.Select(ct => new
{
    maChiTiet = ct.MaChiTiet,
    maMon = ct.MaMon,
    tenMon = ct.MonAn != null ? ct.MonAn.TenMon : "",
    hinhAnh = ct.MonAn != null ? ct.MonAn.HinhAnh : "",
    soLuong = ct.SoLuong,
    donGia = ct.DonGia,
    thanhTien = ct.ThanhTien,
    ghiChu = ct.GhiChu
}).ToList()
    });
}
[HttpPut("{id:int}/trang-thai")]
public async Task<IActionResult> CapNhatTrangThaiDonHang(
    int id,
    [FromBody] CapNhatTrangThaiDonHangRequest request)
{
    if (string.IsNullOrWhiteSpace(request.TrangThai))
    {
        return BadRequest(new { message = "Trạng thái không được để trống." });
    }

    var dsTrangThaiHopLe = new[]
    {
        "Chờ xác nhận",
        "Đang phục vụ",
        "Chờ thanh toán",
        "Hoàn thành",
        "Đã thanh toán",
        "Đã hủy"
    };

    if (!dsTrangThaiHopLe.Contains(request.TrangThai))
    {
        return BadRequest(new { message = "Trạng thái không hợp lệ." });
    }

    var donHang = await _context.DonHang
        .Include(x => x.BanAn)
        .FirstOrDefaultAsync(x => x.MaDonHang == id);

    if (donHang == null)
    {
        return NotFound(new { message = "Không tìm thấy đơn hàng." });
    }

    donHang.TrangThai = request.TrangThai;

    if (donHang.BanAn != null)
    {
        if (request.TrangThai == "Đang phục vụ" || request.TrangThai == "Chờ thanh toán")
        {
            donHang.BanAn.TrangThai = "Đang phục vụ";
        }
        else if (
            request.TrangThai == "Hoàn thành" ||
            request.TrangThai == "Đã thanh toán" ||
            request.TrangThai == "Đã hủy")
        {
            donHang.BanAn.TrangThai = "Trống";
        }
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Cập nhật trạng thái đơn hàng thành công.",
        maDonHang = donHang.MaDonHang,
        trangThai = donHang.TrangThai
    });
}
    }
}