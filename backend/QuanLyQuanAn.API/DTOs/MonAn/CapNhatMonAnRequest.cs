using System.ComponentModel.DataAnnotations;

namespace QuanLyQuanAn.API.DTOs
{
    public class CapNhatConBanMonAnRequest
    {
        [Required(ErrorMessage = "Trạng thái còn bán không được để trống.")]
        public bool ConBan { get; set; }
    }
}