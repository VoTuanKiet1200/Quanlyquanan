using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;

namespace QuanLyQuanAn.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class ThongKeController : ControllerBase
    {

        private readonly AppDbContext _context;


        public ThongKeController(AppDbContext context)
        {
            _context = context;
        }





        // thống kê doanh thu
        [HttpGet("doanh-thu")]
        public async Task<IActionResult> DoanhThu()
        {


            // tổng tiền các đơn đã thanh toán
            var tongDoanhThu =
                await _context.DonHang

                .Where(x =>
                    x.TrangThai == "Đã thanh toán"
                )

                .SumAsync(x =>
                    x.TongTien
                );





            // số đơn đã thanh toán
            var soDon =
                await _context.DonHang

                .CountAsync(x =>
                    x.TrangThai == "Đã thanh toán"
                );







            // đơn hôm nay
            var donHomNay =
                await _context.DonHang

                .CountAsync(x =>

                    x.ThoiGianTao.Date == DateTime.Now.Date

                    &&

                    x.TrangThai == "Đã thanh toán"

                );







            // món bán chạy

            var monBanChay =

                await _context.ChiTietDonHang

                .Include(x => x.MonAn)

                .Include(x => x.DonHang)


                .Where(x =>

                    x.DonHang!.TrangThai == "Đã thanh toán"

                )


                .GroupBy(x => new
                {

                    x.MaMon,

                    x.MonAn!.TenMon

                })



                .Select(x => new

                {

                    tenMon = x.Key.TenMon,


                    soLuong =
                    x.Sum(y => y.SoLuong)


                })


                .OrderByDescending(x => x.soLuong)


                .Take(5)


                .ToListAsync();

var doanhThuNgay = await _context.DonHang

    .Where(x => x.TrangThai == "Đã thanh toán")

    .GroupBy(x => x.ThoiGianTao.Date)

    .Select(x => new
    {

        ngay = x.Key,

        doanhThu = x.Sum(y => y.TongTien)

    })

    .OrderBy(x => x.ngay)

    .ToListAsync();



// doanh thu theo tháng
var doanhThuThang = await _context.DonHang

    .Where(x => x.TrangThai == "Đã thanh toán")

    .GroupBy(x => new
    {
        Nam = x.ThoiGianTao.Year,
        Thang = x.ThoiGianTao.Month
    })


    .Select(x => new
    {

        nam = x.Key.Nam,

        thang = x.Key.Thang,


        doanhThu = x.Sum(y => y.TongTien)

    })


    .OrderBy(x => x.nam)

    .ThenBy(x => x.thang)


    .ToListAsync();




           return Ok(new

{

    tongDoanhThu,


    soDon,


    donHomNay,


    monBanChay,


    doanhThuNgay,


    doanhThuThang

});


        }



    }

}