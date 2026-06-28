using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.CaLamViec;
using QuanLyQuanAn.API.Models;


namespace QuanLyQuanAn.API.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class CaLamViecController : ControllerBase
    {


        private readonly AppDbContext _context;


        public CaLamViecController(AppDbContext context)
        {
            _context = context;
        }



        // GET: api/CaLamViec

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {

            var ds = await _context.CaLamViec
                .OrderBy(x=>x.GioBatDau)
                .Select(x=>new
                {

                    maCa=x.MaCa,

                    tenCa=x.TenCa,

                    gioBatDau=x.GioBatDau,

                    gioKetThuc=x.GioKetThuc,

                    ghiChu=x.GhiChu,

                    trangThai=x.TrangThai

                })
                .ToListAsync();


            return Ok(ds);

        }






        // GET: api/CaLamViec/1

        [HttpGet("{id}")]

        public async Task<IActionResult> GetById(int id)
        {

            var ca = await _context.CaLamViec
                .FirstOrDefaultAsync(x=>x.MaCa==id);


            if(ca==null)
                return NotFound();


            return Ok(ca);

        }







        // POST

        [HttpPost]

      public async Task<IActionResult> Create(
    [FromBody] CaLamViecRequest request)
        {


            var ca = new CaLamViec
            {

                TenCa=request.TenCa,

                GioBatDau=request.GioBatDau,

                GioKetThuc=request.GioKetThuc,

                GhiChu=request.GhiChu,

                TrangThai=request.TrangThai

            };


            _context.CaLamViec.Add(ca);


            await _context.SaveChangesAsync();



            return Ok(new
            {

                message="Thêm ca làm việc thành công",

                maCa=ca.MaCa

            });


        }







        // PUT

        [HttpPut("{id}")]

     public async Task<IActionResult> Update(
    int id,
    [FromBody] CaLamViecRequest request)
        {


            var ca = await _context.CaLamViec
                .FirstOrDefaultAsync(x=>x.MaCa==id);



            if(ca==null)
                return NotFound();



            ca.TenCa=request.TenCa;

            ca.GioBatDau=request.GioBatDau;

            ca.GioKetThuc=request.GioKetThuc;

            ca.GhiChu=request.GhiChu;

            ca.TrangThai=request.TrangThai;



            await _context.SaveChangesAsync();



            return Ok(new
            {

                message="Cập nhật ca làm việc thành công"

            });


        }







        // DELETE

        [HttpDelete("{id}")]

        public async Task<IActionResult> Delete(int id)
        {


            var ca = await _context.CaLamViec
                .FirstOrDefaultAsync(x=>x.MaCa==id);



            if(ca==null)
                return NotFound();



        ca.TrangThai = !ca.TrangThai;


            await _context.SaveChangesAsync();



         return Ok(new
{
    message = ca.TrangThai
        ? "Đã mở khóa ca làm việc"
        : "Đã khóa ca làm việc"
});
        }


    }

}