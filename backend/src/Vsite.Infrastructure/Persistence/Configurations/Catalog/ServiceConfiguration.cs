using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Media.Entities;
using Vsite.Domain.Website.Entities;
using ShopEntity = Vsite.Domain.Shop.Entities.Shop;

namespace Vsite.Infrastructure.Persistence.Configurations.Catalog;

/// <summary>
/// CATALOG-001 T2 — bảng <c>service</c>. Ba FK ghép cùng shop (#92) khai <c>Restrict</c> ở đây (cùng tên FK, để migration sau không
/// thấy drift) nhưng SQL thật là <c>ON DELETE SET NULL (cột)</c> — sửa tay trong migration <c>AddCatalogServices</c> (EF/Npgsql không sinh
/// được; <c>SetNull</c> trơn sẽ null cả <c>shop_id</c>). Slug duy nhất trong shop chỉ giữa các dịch vụ chưa xoá mềm (#121).
/// </summary>
public sealed class ServiceConfiguration : IEntityTypeConfiguration<Service>
{
    public void Configure(EntityTypeBuilder<Service> builder)
    {
        builder.ToTable("service", t =>
        {
            t.HasCheckConstraint("ck_service_status", "status IN ('Draft', 'Active', 'Hidden')");
            t.HasCheckConstraint(
                "ck_service_price",
                "(price_from IS NULL OR price_from >= 0) AND (price_to IS NULL OR price_to >= 0) " +
                "AND (price_from IS NULL OR price_to IS NULL OR price_from <= price_to)");
            t.HasCheckConstraint("ck_service_duration", "duration_minutes IS NULL OR duration_minutes > 0");
            t.HasCheckConstraint(
                "ck_service_description_length",
                $"description IS NULL OR char_length(description) <= {Service.MaxDescriptionLength}");
        });

        builder.HasKey(s => s.Id);
        builder.Property(s => s.Name).HasMaxLength(Service.MaxNameLength).IsRequired();
        builder.Property(s => s.Slug).HasMaxLength(Service.MaxSlugLength).IsRequired();
        builder.Property(s => s.ShortDescription).HasMaxLength(Service.MaxShortDescriptionLength);
        builder.Property(s => s.Description); // text — trần ở ck_service_description_length
        builder.Property(s => s.PriceFrom).HasPrecision(12, 0);
        builder.Property(s => s.PriceTo).HasPrecision(12, 0);
        builder.Property(s => s.PriceNote).HasMaxLength(Service.MaxPriceNoteLength);
        builder.Property(s => s.Status).HasConversion<string>().HasMaxLength(20).IsRequired();

        builder.HasIndex(s => new { s.ShopId, s.Slug })
            .IsUnique()
            .HasDatabaseName("ux_service_slug")
            .HasFilter("NOT is_deleted");

        builder.HasOne<ShopEntity>()
            .WithMany()
            .HasForeignKey(s => s.ShopId)
            .HasConstraintName("fk_service_shop")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ShopServiceGroup>()
            .WithMany()
            .HasForeignKey(s => new { s.GroupId, s.ShopId })
            .HasPrincipalKey(g => new { g.Id, g.ShopId })
            .HasConstraintName("fk_service_shop_service_group")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Page>()
            .WithMany()
            .HasForeignKey(s => new { s.DetailPageId, s.ShopId })
            .HasPrincipalKey(p => new { p.Id, p.ShopId })
            .HasConstraintName("fk_service_page_detail")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<MediaAsset>()
            .WithMany()
            .HasForeignKey(s => new { s.ImageId, s.ShopId })
            .HasPrincipalKey(m => new { m.Id, m.ShopId })
            .HasConstraintName("fk_service_media_asset_image")
            .OnDelete(DeleteBehavior.Restrict);
    }
}
