using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Media.Entities;
using ShopEntity = Vsite.Domain.Shop.Entities.Shop;

namespace Vsite.Infrastructure.Persistence.Configurations.Catalog;

/// <summary>
/// CATALOG-001 T2 — bảng <c>shop_service_group</c>. <c>id</c> int identity (người chốt 2026-11-27, plan §4). <c>UNIQUE (id, shop_id)</c>
/// là đích FK ghép của <c>service.(group_id, shop_id)</c> (#92). Không xoá mềm ⇒ unique slug không cần lọc.
/// </summary>
public sealed class ShopServiceGroupConfiguration : IEntityTypeConfiguration<ShopServiceGroup>
{
    public void Configure(EntityTypeBuilder<ShopServiceGroup> builder)
    {
        builder.ToTable("shop_service_group");

        builder.HasKey(g => g.Id);
        builder.Property(g => g.Id).UseIdentityAlwaysColumn();
        builder.Property(g => g.Name).HasMaxLength(ShopServiceGroup.MaxNameLength).IsRequired();
        builder.Property(g => g.Slug).HasMaxLength(ShopServiceGroup.MaxSlugLength).IsRequired();
        builder.Property(g => g.Description).HasMaxLength(ShopServiceGroup.MaxDescriptionLength);

        builder.HasAlternateKey(g => new { g.Id, g.ShopId }).HasName("ak_shop_service_group_id_shop_id");

        builder.HasIndex(g => new { g.ShopId, g.Slug })
            .IsUnique()
            .HasDatabaseName("ux_shop_service_group_slug");

        builder.HasOne<ShopEntity>()
            .WithMany()
            .HasForeignKey(g => g.ShopId)
            .HasConstraintName("fk_shop_service_group_shop")
            .OnDelete(DeleteBehavior.Restrict);

        // FK ghép (#92) — SQL thật là SET NULL (image_id); migration AddCatalogServices sửa tay.
        builder.HasOne<MediaAsset>()
            .WithMany()
            .HasForeignKey(g => new { g.ImageId, g.ShopId })
            .HasPrincipalKey(m => new { m.Id, m.ShopId })
            .HasConstraintName("fk_shop_service_group_media_asset_image")
            .OnDelete(DeleteBehavior.Restrict);
    }
}
