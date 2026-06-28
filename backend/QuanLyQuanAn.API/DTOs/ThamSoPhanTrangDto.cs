namespace QuanLyQuanAn.API.DTOs
{
    public class ThamSoPhanTrangDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 8;
        public string? Keyword { get; set; }
    }
}