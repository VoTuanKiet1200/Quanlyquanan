using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.MonAn
{
    public class MonAnFormDto
    {
        public int MaMon { get; set; }

        [Required]
        [StringLength(100)]
        public string TenMon { get; set; } = string.Empty;

        [Required]
        public int MaDanhMuc { get; set; }

        [Required]
        public decimal DonGia { get; set; }

        public string? MoTa { get; set; }

        public bool ConBan { get; set; } = true;

        public IFormFile? FileAnh { get; set; }
    }
}