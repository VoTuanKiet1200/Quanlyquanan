using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.Models;


namespace QuanLyQuanAn.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class ChamCongController : ControllerBase
    {

        private readonly AppDbContext _context;


        public ChamCongController(AppDbContext context)
        {
            _context = context;
        }



        // danh sách chấm công
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {


            var ds = await _context.ChamCong

                .Include(x=>x.PhanCongCa!)
                .ThenInclude(x=>x.NguoiDung)


                .Include(x=>x.PhanCongCa!)
                .ThenInclude(x=>x.CaLamViec)



                .Select(x=>new
                {

                    maChamCong=x.MaChamCong,


                    maPhanCong=x.MaPhanCong,


                    tenNhanVien=
                    x.PhanCongCa!.NguoiDung!.HoTen,


                    tenCa=
                    x.PhanCongCa.CaLamViec!.TenCa,


                    ngayLam=
                    x.PhanCongCa.NgayLam,


                    gioVao=x.GioVao,


                    gioRa=x.GioRa,


                    trangThai=x.TrangThai,


                    ghiChu=x.GhiChu


                })


                .OrderByDescending(x=>x.ngayLam)

                .ToListAsync();



            return Ok(ds);

        }







        // tạo chấm công từ phân công

        [HttpPost("{maPhanCong}")]

        public async Task<IActionResult> Create(int maPhanCong)
        {


            var tonTai =
                await _context.ChamCong
                .FirstOrDefaultAsync(
                    x=>x.MaPhanCong==maPhanCong
                );



            if(tonTai!=null)
                return BadRequest("Đã có chấm công");




            var cc = new ChamCong
            {

                MaPhanCong=maPhanCong,

                TrangThai="Chua cham cong"

            };


            _context.ChamCong.Add(cc);


            await _context.SaveChangesAsync();



            return Ok(cc);


        }







        // chấm vào

        [HttpPut("vao/{id}")]

        public async Task<IActionResult> ChamVao(int id)
        {


            var cc =
                await _context.ChamCong
                .FindAsync(id);



            if(cc==null)
                return NotFound();



            cc.GioVao=DateTime.Now;


            cc.TrangThai="Da vao ca";


            await _context.SaveChangesAsync();



            return Ok(new
            {
                message="Chấm vào thành công"
            });


        }








        // chấm ra

        [HttpPut("ra/{id}")]

        public async Task<IActionResult> ChamRa(int id)
        {


            var cc =
                await _context.ChamCong
                .FindAsync(id);



            if(cc==null)
                return NotFound();



            cc.GioRa=DateTime.Now;


            cc.TrangThai="Hoan thanh";


            await _context.SaveChangesAsync();



            return Ok(new
            {
                message="Chấm ra thành công"
            });

        }  // chấm công của tôi
[HttpGet("toi/{maNguoiDung}")]
public async Task<IActionResult> GetCuaToi(int maNguoiDung)
{


    var ds = await _context.ChamCong

        .Include(x => x.PhanCongCa!)
            .ThenInclude(x => x.CaLamViec)


        .Include(x => x.PhanCongCa!)
            .ThenInclude(x => x.NguoiDung)



        .Where(x =>
            x.PhanCongCa!.MaNguoiDung == maNguoiDung
        )



        .Select(x => new
        {

            maChamCong = x.MaChamCong,


            tenCa =
                x.PhanCongCa.CaLamViec!.TenCa,


            ngayLam =
                x.PhanCongCa.NgayLam,


            gioVao =
                x.GioVao,


            gioRa =
                x.GioRa,


            trangThai =
                x.TrangThai



        })

        .OrderByDescending(x=>x.ngayLam)

        .ToListAsync();



    return Ok(ds);

}



    }
  

}