using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace QuanLyQuanAn.API.Migrations
{
    /// <inheritdoc />
    public partial class ThemDatHangOnline : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DonHang_BanAn_MaBan",
                table: "DonHang");

            migrationBuilder.DropIndex(
                name: "IX_ThanhToan_MaDonHang",
                table: "ThanhToan");

            migrationBuilder.AlterColumn<string>(
                name: "TrangThai",
                table: "DonHang",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<int>(
                name: "MaBan",
                table: "DonHang",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<string>(
                name: "DiaChiNhanHang",
                table: "DonHang",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HoTenNguoiNhan",
                table: "DonHang",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "LoaiDonHang",
                table: "DonHang",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PhuongThucThanhToan",
                table: "DonHang",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SoDienThoaiNhan",
                table: "DonHang",
                type: "nvarchar(15)",
                maxLength: 15,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ThanhToan_MaDonHang",
                table: "ThanhToan",
                column: "MaDonHang");

            migrationBuilder.AddForeignKey(
                name: "FK_DonHang_BanAn_MaBan",
                table: "DonHang",
                column: "MaBan",
                principalTable: "BanAn",
                principalColumn: "MaBan");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DonHang_BanAn_MaBan",
                table: "DonHang");

            migrationBuilder.DropIndex(
                name: "IX_ThanhToan_MaDonHang",
                table: "ThanhToan");

            migrationBuilder.DropColumn(
                name: "DiaChiNhanHang",
                table: "DonHang");

            migrationBuilder.DropColumn(
                name: "HoTenNguoiNhan",
                table: "DonHang");

            migrationBuilder.DropColumn(
                name: "LoaiDonHang",
                table: "DonHang");

            migrationBuilder.DropColumn(
                name: "PhuongThucThanhToan",
                table: "DonHang");

            migrationBuilder.DropColumn(
                name: "SoDienThoaiNhan",
                table: "DonHang");

            migrationBuilder.AlterColumn<string>(
                name: "TrangThai",
                table: "DonHang",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<int>(
                name: "MaBan",
                table: "DonHang",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ThanhToan_MaDonHang",
                table: "ThanhToan",
                column: "MaDonHang",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_DonHang_BanAn_MaBan",
                table: "DonHang",
                column: "MaBan",
                principalTable: "BanAn",
                principalColumn: "MaBan",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
