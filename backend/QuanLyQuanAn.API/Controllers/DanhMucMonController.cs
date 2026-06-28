﻿using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.Data;
using QuanLyQuanAn.API.DTOs.DanhMuc;
using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DanhMucMonController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public DanhMucMonController(AppDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var dsDanhMuc = await _context.DanhMucMon
                .AsNoTracking()
                .OrderByDescending(x => x.MaDanhMuc)
                .Select(x => new
                {
                    maDanhMuc = x.MaDanhMuc,
                    tenDanhMuc = x.TenDanhMuc,
                    moTa = x.MoTa,
                    hinhAnh = x.HinhAnh,
                    trangThai = x.TrangThai
                })
                .ToListAsync();

            return Ok(dsDanhMuc);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var danhMuc = await _context.DanhMucMon
                .AsNoTracking()
                .Where(x => x.MaDanhMuc == id)
                .Select(x => new
                {
                    maDanhMuc = x.MaDanhMuc,
                    tenDanhMuc = x.TenDanhMuc,
                    moTa = x.MoTa,
                    hinhAnh = x.HinhAnh,
                    trangThai = x.TrangThai
                })
                .FirstOrDefaultAsync();

            if (danhMuc == null)
                return NotFound(new { message = "Không tìm thấy danh mục món." });

            return Ok(danhMuc);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromForm] DanhMucMonFormDto dto)
        {
            var tenDaTonTai = await _context.DanhMucMon
                .AnyAsync(x => x.TenDanhMuc == dto.TenDanhMuc);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên danh mục đã tồn tại." });

            string? duongDanAnh = null;

            if (dto.FileAnh != null)
            {
                duongDanAnh = await LuuAnh(dto.FileAnh);
            }

            var danhMuc = new DanhMucMon
            {
                TenDanhMuc = dto.TenDanhMuc,
                MoTa = dto.MoTa,
                HinhAnh = duongDanAnh,
                TrangThai = dto.TrangThai
            };

            _context.DanhMucMon.Add(danhMuc);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = danhMuc.MaDanhMuc }, danhMuc);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] DanhMucMonFormDto dto)
        {
            var danhMuc = await _context.DanhMucMon
                .FirstOrDefaultAsync(x => x.MaDanhMuc == id);

            if (danhMuc == null)
                return NotFound(new { message = "Không tìm thấy danh mục món." });

            var tenDaTonTai = await _context.DanhMucMon
                .AnyAsync(x => x.MaDanhMuc != id && x.TenDanhMuc == dto.TenDanhMuc);

            if (tenDaTonTai)
                return BadRequest(new { message = "Tên danh mục đã tồn tại." });

            danhMuc.TenDanhMuc = dto.TenDanhMuc;
            danhMuc.MoTa = dto.MoTa;
            danhMuc.TrangThai = dto.TrangThai;

            if (dto.FileAnh != null)
            {
                XoaAnhCu(danhMuc.HinhAnh);
                danhMuc.HinhAnh = await LuuAnh(dto.FileAnh);
            }

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPut("{id}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(int id, [FromBody] CapNhatTrangThaiDanhMucRequest request)
        {
            var danhMuc = await _context.DanhMucMon.FirstOrDefaultAsync(x => x.MaDanhMuc == id);

            if (danhMuc == null)
                return NotFound(new { message = "Không tìm thấy danh mục món." });

            danhMuc.TrangThai = request.TrangThai;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật trạng thái thành công." });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var danhMuc = await _context.DanhMucMon
                .FirstOrDefaultAsync(x => x.MaDanhMuc == id);

            if (danhMuc == null)
                return NotFound(new { message = "Không tìm thấy danh mục món." });

            try
            {
                XoaAnhCu(danhMuc.HinhAnh);

                _context.DanhMucMon.Remove(danhMuc);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateException)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa danh mục này vì đang có món ăn thuộc danh mục."
                });
            }
        }

        private async Task<string> LuuAnh(IFormFile file)
        {
            var webRootPath = _env.WebRootPath;

            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            }

            var thuMucAnh = Path.Combine(webRootPath, "images", "danhmucmon");

            if (!Directory.Exists(thuMucAnh))
            {
                Directory.CreateDirectory(thuMucAnh);
            }

            var phanMoRong = Path.GetExtension(file.FileName);
            var tenFileMoi = $"{Guid.NewGuid()}{phanMoRong}";
            var duongDanDayDu = Path.Combine(thuMucAnh, tenFileMoi);

            using (var stream = new FileStream(duongDanDayDu, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/images/danhmucmon/{tenFileMoi}";
        }

        private void XoaAnhCu(string? duongDanAnh)
        {
            if (string.IsNullOrWhiteSpace(duongDanAnh))
                return;

            var duongDanTuongDoi = duongDanAnh
                .TrimStart('/')
                .Replace("/", Path.DirectorySeparatorChar.ToString());

            var duongDanDayDu = Path.Combine(
                _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"),
                duongDanTuongDoi
            );

            if (System.IO.File.Exists(duongDanDayDu))
            {
                System.IO.File.Delete(duongDanDayDu);
            }
        }
    }
}