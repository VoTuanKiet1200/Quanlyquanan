using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.VaiTro
{
    public class VaiTroFormDto
    {
        [Required(ErrorMessage = "Tên vai trò không được để trống")]
        public string TenVaiTro { get; set; } = string.Empty;
    }
}