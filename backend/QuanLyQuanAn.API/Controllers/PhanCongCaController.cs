using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.Models;


namespace QuanLyQuanAn.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class PhanCongCaController : ControllerBase
    {

        private readonly AppDbContext _context;


        public PhanCongCaController(AppDbContext context)
        {
            _context = context;
        }



        // Lấy danh sách phân công ca

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {

            var ds = await _context.PhanCongCa

                .Include(x => x.NguoiDung)
                    .ThenInclude(x => x!.VaiTro)

                .Include(x => x.CaLamViec)

                .OrderByDescending(x => x.NgayLam)

               .Select(x => new
{

    maPhanCong = x.MaPhanCong,


    maNguoiDung = x.MaNguoiDung,


    tenNhanVien = x.NguoiDung!.HoTen,


    vaiTro = x.NguoiDung!.VaiTro!.TenVaiTro,


    maCa = x.MaCa,


    tenCa = x.CaLamViec!.TenCa,


    gioBatDau = x.CaLamViec.GioBatDau,


    gioKetThuc = x.CaLamViec.GioKetThuc,


    ngayLam = x.NgayLam,


    trangThai = x.TrangThai,


    ghiChu = x.GhiChu

})

                .ToListAsync();


            return Ok(ds);

        }





        // Lấy nhân viên để phân ca

        [HttpGet("nhan-vien")]
        public async Task<IActionResult> GetNhanVien()
        {


            var ds = await _context.NguoiDung

                .Include(x=>x.VaiTro)

                .Where(x =>

                    x.MaVaiTro == 4 ||
                    x.MaVaiTro == 5 ||
                    x.MaVaiTro == 6 ||
                    x.MaVaiTro == 7 ||
                    x.MaVaiTro == 8

                )


                .Select(x=>new
                {

                    maNguoiDung=x.MaNguoiDung,

                    hoTen=x.HoTen,

                    vaiTro=x.VaiTro!.TenVaiTro

                })


                .ToListAsync();



            return Ok(ds);

        }








        // thêm phân công


        [HttpPost]

        public async Task<IActionResult> Create([FromBody] PhanCongCa model)
        {


            // kiểm tra nhân viên

            var nhanVien = await _context.NguoiDung
                .FirstOrDefaultAsync(x=>x.MaNguoiDung==model.MaNguoiDung);



            if(nhanVien==null)
            {

                return BadRequest(new
                {
                    message="Không tìm thấy nhân viên"
                });

            }





            // kiểm tra ca

            var ca = await _context.CaLamViec

                .FirstOrDefaultAsync(x=>x.MaCa==model.MaCa);



            if(ca==null)
            {

                return BadRequest(new
                {
                    message="Không tìm thấy ca làm việc"
                });

            }





            // kiểm tra trùng lịch

            var trung = await _context.PhanCongCa

                .AnyAsync(x=>

                    x.MaNguoiDung == model.MaNguoiDung &&

                    x.NgayLam.Date == model.NgayLam.Date

                );



            if(trung)
            {

                return BadRequest(new
                {
                    message="Nhân viên đã được phân ca trong ngày này"
                });

            }





            var pc = new PhanCongCa
            {


                MaNguoiDung=model.MaNguoiDung,


                MaCa=model.MaCa,


                NgayLam=model.NgayLam,


                TrangThai="Da phan cong",


                GhiChu=model.GhiChu


            };



      _context.PhanCongCa.Add(pc);

await _context.SaveChangesAsync();



// tạo chấm công tự động

var chamCong = new ChamCong
{
    MaPhanCong = pc.MaPhanCong,
    TrangThai = "Chua cham cong",
    GioVao = null,
    GioRa = null,
    GhiChu = ""
};



_context.ChamCong.Add(chamCong);


await _context.SaveChangesAsync();



return Ok(new
{

    message="Phân công ca thành công",

    maPhanCong=pc.MaPhanCong,

    maChamCong=chamCong.MaChamCong

});


        }









        // xóa


      [HttpDelete("{id}")]
public async Task<IActionResult> Delete(int id)
{

    var pc = await _context.PhanCongCa
        .FirstOrDefaultAsync(x => x.MaPhanCong == id);



    if(pc == null)

        return NotFound(new
        {
            message="Không tìm thấy phân công"
        });




    // xóa chấm công trước
    var chamCong = await _context.ChamCong

        .FirstOrDefaultAsync(x => x.MaPhanCong == id);



    if(chamCong != null)
    {

        _context.ChamCong.Remove(chamCong);

    }





    // xóa phân công
    _context.PhanCongCa.Remove(pc);



    await _context.SaveChangesAsync();




    return Ok(new
    {

        message="Xóa phân công và chấm công thành công"

    });

}


    }

}