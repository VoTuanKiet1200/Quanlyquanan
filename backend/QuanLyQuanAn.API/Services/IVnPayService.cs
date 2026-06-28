using QuanLyQuanAn.API.Models;

namespace QuanLyQuanAn.API.Services
{
    public interface IVnPayService
    {
        string CreatePaymentUrl(HttpContext context, DonHang donHang);

        bool ValidateSignature(IQueryCollection query);
    }
}