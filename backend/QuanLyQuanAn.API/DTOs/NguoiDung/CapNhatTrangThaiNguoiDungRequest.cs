using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.NguoiDung
{
    public class CapNhatTrangThaiNguoiDungRequest
    {
        [Required(ErrorMessage = "Trạng thái không được để trống.")]
        public bool TrangThai { get; set; }
    }
}