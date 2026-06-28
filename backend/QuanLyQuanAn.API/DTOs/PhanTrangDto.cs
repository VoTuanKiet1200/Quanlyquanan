namespace QuanLyQuanAn.API.DTOs
{
    public class PhanTrangDto<T>
    {
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TongSoBanGhi { get; set; }
        public int TongSoTrang { get; set; }
        public List<T> DuLieu { get; set; } = new List<T>();
    }
}