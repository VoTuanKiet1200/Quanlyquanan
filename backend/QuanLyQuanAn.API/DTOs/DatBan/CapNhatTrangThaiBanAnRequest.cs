using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.BanAn
{
    public class CapNhatTrangThaiBanAnRequest
    {
        [Required(ErrorMessage = "Trạng thái không được để trống.")]
        [StringLength(50, ErrorMessage = "Trạng thái không được vượt quá 50 ký tự.")]
        public string TrangThai { get; set; } = string.Empty;
    }
}