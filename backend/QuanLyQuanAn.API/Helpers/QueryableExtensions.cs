using Microsoft.EntityFrameworkCore;
using QuanLyQuanAn.API.DTOs;

namespace QuanLyQuanAn.API.Helpers
{
    public static class QueryableExtensions
    {
        public static async Task<PhanTrangDto<T>> PhanTrangAsync<T>(
            this IQueryable<T> query,
            int pageNumber,
            int pageSize)
        {
            if (pageNumber < 1)
                pageNumber = 1;

            if (pageSize < 1)
                pageSize = 10;

            if (pageSize > 100)
                pageSize = 100;

            var tongSoBanGhi = await query.CountAsync();

            var duLieu = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PhanTrangDto<T>
            {
                PageNumber = pageNumber,
                PageSize = pageSize,
                TongSoBanGhi = tongSoBanGhi,
                TongSoTrang = (int)Math.Ceiling((double)tongSoBanGhi / pageSize),
                DuLieu = duLieu
            };
        }
    }
}