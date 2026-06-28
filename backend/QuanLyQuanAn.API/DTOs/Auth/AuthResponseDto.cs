namespace QuanLyQuanAn.API.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public DateTime HetHan { get; set; }
        public NguoiDungAuthDto NguoiDung { get; set; } = new NguoiDungAuthDto();
    }
}