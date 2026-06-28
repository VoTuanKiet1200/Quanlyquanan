using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.CaLamViec
{
    public class CaLamViecRequest
    {

        [Required]
        public string TenCa { get; set; } = string.Empty;


        public TimeSpan GioBatDau { get; set; }


        public TimeSpan GioKetThuc { get; set; }


        public string? GhiChu { get; set; }


        public bool TrangThai { get; set; } = true;

    }
}