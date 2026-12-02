using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Vsite.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCatalogServices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "shop_service_group",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityAlwaysColumn),
                    shop_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    slug = table.Column<string>(type: "character varying(140)", maxLength: 140, nullable: false),
                    description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    image_id = table.Column<Guid>(type: "uuid", nullable: true),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    is_visible = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_shop_service_group", x => x.id);
                    table.UniqueConstraint("ak_shop_service_group_id_shop_id", x => new { x.id, x.shop_id });
                    table.ForeignKey(
                        name: "fk_shop_service_group_shop",
                        column: x => x.shop_id,
                        principalTable: "shop",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "service",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    group_id = table.Column<int>(type: "integer", nullable: true),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    slug = table.Column<string>(type: "character varying(220)", maxLength: 220, nullable: false),
                    short_description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    description = table.Column<string>(type: "text", nullable: true),
                    price_from = table.Column<decimal>(type: "numeric(12,0)", precision: 12, scale: 0, nullable: true),
                    price_to = table.Column<decimal>(type: "numeric(12,0)", precision: 12, scale: 0, nullable: true),
                    price_note = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    duration_minutes = table.Column<int>(type: "integer", nullable: true),
                    image_id = table.Column<Guid>(type: "uuid", nullable: true),
                    detail_page_id = table.Column<Guid>(type: "uuid", nullable: true),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    is_featured = table.Column<bool>(type: "boolean", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    updated_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                    deleted_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    shop_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service", x => x.id);
                    table.CheckConstraint("ck_service_description_length", "description IS NULL OR char_length(description) <= 5000");
                    table.CheckConstraint("ck_service_duration", "duration_minutes IS NULL OR duration_minutes > 0");
                    table.CheckConstraint("ck_service_price", "(price_from IS NULL OR price_from >= 0) AND (price_to IS NULL OR price_to >= 0) AND (price_from IS NULL OR price_to IS NULL OR price_from <= price_to)");
                    table.CheckConstraint("ck_service_status", "status IN ('Draft', 'Active', 'Hidden')");
                    table.ForeignKey(
                        name: "fk_service_shop",
                        column: x => x.shop_id,
                        principalTable: "shop",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            // SỬA TAY (CATALOG-001 T2, #92, R3/R10): EF Core/Npgsql không sinh được `ON DELETE SET NULL (cột)` (Postgres 15+) —
            // DeleteBehavior.SetNull sẽ null cả shop_id NOT NULL. Bốn FK ghép thêm bằng SQL thô, chỉ null đúng cột tham chiếu.
            // Model/snapshot khai Restrict cho cùng FK (cùng tên) nên migration sau không thấy drift. ĐỪNG sinh lại migration mà làm
            // mất đoạn này — mất là job dọn ảnh #117 (xoá cứng media_asset) và purge trang (xoá cứng page) vướng FK mỗi đêm.
            migrationBuilder.Sql(
                "ALTER TABLE shop_service_group ADD CONSTRAINT fk_shop_service_group_media_asset_image " +
                "FOREIGN KEY (image_id, shop_id) REFERENCES media_asset (id, shop_id) " +
                "ON DELETE SET NULL (image_id);");

            migrationBuilder.Sql(
                "ALTER TABLE service ADD CONSTRAINT fk_service_media_asset_image " +
                "FOREIGN KEY (image_id, shop_id) REFERENCES media_asset (id, shop_id) " +
                "ON DELETE SET NULL (image_id);");

            migrationBuilder.Sql(
                "ALTER TABLE service ADD CONSTRAINT fk_service_page_detail " +
                "FOREIGN KEY (detail_page_id, shop_id) REFERENCES page (id, shop_id) " +
                "ON DELETE SET NULL (detail_page_id);");

            migrationBuilder.Sql(
                "ALTER TABLE service ADD CONSTRAINT fk_service_shop_service_group " +
                "FOREIGN KEY (group_id, shop_id) REFERENCES shop_service_group (id, shop_id) " +
                "ON DELETE SET NULL (group_id);");

            migrationBuilder.CreateIndex(
                name: "ix_service_detail_page_id_shop_id",
                table: "service",
                columns: new[] { "detail_page_id", "shop_id" });

            migrationBuilder.CreateIndex(
                name: "ix_service_group_id_shop_id",
                table: "service",
                columns: new[] { "group_id", "shop_id" });

            migrationBuilder.CreateIndex(
                name: "ix_service_image_id_shop_id",
                table: "service",
                columns: new[] { "image_id", "shop_id" });

            migrationBuilder.CreateIndex(
                name: "ux_service_slug",
                table: "service",
                columns: new[] { "shop_id", "slug" },
                unique: true,
                filter: "NOT is_deleted");

            migrationBuilder.CreateIndex(
                name: "ix_shop_service_group_image_id_shop_id",
                table: "shop_service_group",
                columns: new[] { "image_id", "shop_id" });

            migrationBuilder.CreateIndex(
                name: "ux_shop_service_group_slug",
                table: "shop_service_group",
                columns: new[] { "shop_id", "slug" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "service");

            migrationBuilder.DropTable(
                name: "shop_service_group");
        }
    }
}
