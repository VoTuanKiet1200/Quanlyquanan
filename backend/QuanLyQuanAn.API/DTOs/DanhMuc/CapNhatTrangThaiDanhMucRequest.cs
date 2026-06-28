using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs.DanhMuc
{
    public class CapNhatTrangThaiDanhMucRequest
    {
        [Required(ErrorMessage = "Trạng thái không được để trống.")]
        public bool TrangThai { get; set; }
    }
}