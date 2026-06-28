using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.BanAn
{
    public class BanAnFormDto
    {
        [Required(ErrorMessage = "Tên bàn không được để trống.")]
        [StringLength(50, ErrorMessage = "Tên bàn không được vượt quá 50 ký tự.")]
        public string TenBan { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số chỗ ngồi không được để trống.")]
        [Range(1, 20, ErrorMessage = "Số chỗ ngồi phải từ 1 đến 20.")]
        public int SoChoNgoi { get; set; }

        [Required(ErrorMessage = "Trạng thái không được để trống.")]
        [StringLength(50, ErrorMessage = "Trạng thái không được vượt quá 50 ký tự.")]
        public string TrangThai { get; set; } = "Trống";

        [StringLength(255, ErrorMessage = "Ghi chú không được vượt quá 255 ký tự.")]
        public string? GhiChu { get; set; }
    }
}