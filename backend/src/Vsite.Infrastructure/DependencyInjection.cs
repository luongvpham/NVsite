using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Vsite.Application.Common.Behaviors;
using Vsite.Application.Common.Imaging;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Identity.Auth.Commands.Register;
using Vsite.Application.Identity.Interfaces;
using Vsite.Application.Identity.Options;
using Vsite.Application.Media;
using Vsite.Application.Media.Interfaces;
using Vsite.Application.Media.Options;
using Vsite.Application.Shop.Interfaces;
using Vsite.Application.Website.Interfaces;
using Vsite.Application.Website.Options;
using Vsite.Domain.Identity.Entities;
using Vsite.Infrastructure.Identity;
using Vsite.Infrastructure.Imaging;
using Vsite.Infrastructure.Media;
using Vsite.Infrastructure.Persistence;
using Vsite.Infrastructure.Shop;

namespace Vsite.Infrastructure;

/// <summary>
/// Điểm DUY NHẤT wiring Infrastructure — `Program.cs` chỉ gọi `AddInfrastructure()`, không tự đăng
/// ký implementation nào (architecture-guide.md §1 "API layer clarification"). Module mới thêm
/// registration của mình vào một section riêng bên dưới.
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("Identity")));
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());

        // Redis: cache slug→ShopId cho TenantResolutionMiddleware (Quyết định #7) + đếm lockout
        // đăng nhập theo scope (Quyết định #32).
        services.AddStackExchangeRedisCache(options =>
            options.Configuration = configuration.GetConnectionString("Redis"));

        // MediatR + FluentValidation quét assembly Application (mọi module nằm chung assembly này).
        var applicationAssembly = typeof(RegisterCommand).Assembly;
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(applicationAssembly));
        services.AddValidatorsFromAssembly(applicationAssembly);
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        services.AddIdentityModule(configuration);
        services.AddShopModule();
        services.AddImagingModule(configuration);
        services.AddMediaModule();
        services.AddWebsiteModule();
        services.AddCatalogModule();
        services.AddJobOptions(configuration);

        return services;
    }

    // ---- Options job nền WEBSITE-008 (validate lúc khởi động) ----
    private static IServiceCollection AddJobOptions(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<BuilderRetentionOptions>()
            .Bind(configuration.GetSection(BuilderRetentionOptions.SectionName))
            .Validate(o => o.PublicationsToKeep >= 1, "Jobs:BuilderRetention:PublicationsToKeep phải >= 1.")
            .Validate(o => o.DeletedPageGrace >= TimeSpan.Zero, "Jobs:BuilderRetention:DeletedPageGrace phải >= 0.")
            .Validate(o => o.NavigationQuietPeriod >= TimeSpan.Zero, "Jobs:BuilderRetention:NavigationQuietPeriod phải >= 0.")
            .ValidateOnStart();

        services.AddOptions<MediaCleanupOptions>()
            .Bind(configuration.GetSection(MediaCleanupOptions.SectionName))
            .Validate(o => o.OrphanGrace >= TimeSpan.Zero, "Jobs:MediaCleanup:OrphanGrace phải >= 0.")
            .ValidateOnStart();

        return services;
    }

    // ---- Identity ----
    private static IServiceCollection AddIdentityModule(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<AuthOptions>(configuration.GetSection(AuthOptions.SectionName));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));

        // PasswordHasher<User> — không dùng UserManager/SignInManager đầy đủ (shape User không
        // khớp IdentityUser mặc định, xem backend/docs/modules/identity.md).
        services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IEmailSender, LoggingEmailSender>();
        services.AddScoped<IUserShopMembershipService, UserShopMembershipService>();
        services.AddScoped<ILoginAttemptThrottle, LoginAttemptThrottle>();

        return services;
    }

    // ---- Shop ----
    private static IServiceCollection AddShopModule(this IServiceCollection services)
    {
        services.AddScoped<IShopLookupService, ShopLookupService>();
        services.AddScoped<IShopLogoWriter, ShopLogoWriter>();

        return services;
    }

    // ---- Imaging (T1/T2, MEDIA-001) — dùng chung cho mọi module cần xử lý ảnh upload ----
    private static IServiceCollection AddImagingModule(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<ImageUploadOptions>(configuration.GetSection(ImageUploadOptions.Section));
        services.AddScoped<IImageProcessor, SkiaImageProcessor>();

        // IObjectStorage (T2, Quyết định #83): đúng MỘT provider theo Storage:Provider, mặc định
        // LocalDisk. Singleton hợp lệ cho cả hai — LocalDiskObjectStorage không giữ state theo
        // request, S3ObjectStorage bọc AmazonS3Client (bản thân đã thread-safe/khuyến nghị dùng chung).
        services.Configure<StorageOptions>(configuration.GetSection(StorageOptions.Section));
        var provider = configuration.GetSection(StorageOptions.Section).Get<StorageOptions>()?.Provider
            ?? StorageProvider.LocalDisk;
        if (provider == StorageProvider.S3)
        {
            services.AddSingleton<IObjectStorage, S3ObjectStorage>();
        }
        else
        {
            services.AddSingleton<IObjectStorage, LocalDiskObjectStorage>();
        }

        return services;
    }

    // ---- Website (catalog/validator là singleton ở Program.cs vì cần đường dẫn artifact) ----
    private static IServiceCollection AddWebsiteModule(this IServiceCollection services)
    {
        // WEBSITE-004 T6: con trỏ "bản đang chạy" trên IDistributedCache (Redis) — #109.
        services.AddSingleton<ISitePointerCache, Vsite.Infrastructure.Website.SitePointerCache>();

        // CATALOG-001 T8 (#120) — port quét binding.serviceId/groupId trong draft + bản publish current (jsonb trong SQL).
        services.AddScoped<Vsite.Application.Website.Interfaces.IServiceBindingUsageFinder, Vsite.Infrastructure.Website.ServiceBindingUsageFinder>();

        return services;
    }

    // ---- Catalog (CATALOG-001) ----
    private static IServiceCollection AddCatalogModule(this IServiceCollection services)
    {
        services.AddScoped<Vsite.Application.Catalog.CatalogCommit>();
        services.AddSingleton<Vsite.Application.Catalog.Interfaces.IServiceBindingCache, Vsite.Infrastructure.Catalog.ServiceBindingCache>();

        // T5 (#117) — ảnh dịch vụ/nhóm: "đang dùng" cho job dọn ảnh mồ côi + tham chiếu cho cảnh báo xoá ảnh khỏi thư viện.
        services.AddScoped<IMediaUsageSource, Vsite.Infrastructure.Catalog.ServiceImageUsageSource>();
        services.AddScoped<IMediaReferenceSource, Vsite.Infrastructure.Catalog.ServiceImageReferenceSource>();

        // T8 (#120) — Catalog cài port tham chiếu trang của Website: cảnh báo xoá trang + gỡ DetailPageId khi xoá mềm trang.
        services.AddScoped<Vsite.Application.Website.Interfaces.IPageReferenceSource, Vsite.Infrastructure.Catalog.ServiceDetailPageReferenceSource>();

        return services;
    }

    // ---- Media (T5, MEDIA-001) ----
    private static IServiceCollection AddMediaModule(this IServiceCollection services)
    {
        // TimeProvider.System — không có clock abstraction sẵn có trong codebase (T5 tự quyết,
        // xem `Docs/tasks/MEDIA-001/changelog.md` mục 17). Singleton: TimeProvider tự nó
        // thread-safe/stateless, tests thay bằng FakeTimeProvider qua override DI khi cần.
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<MediaAssetWriter>();
        services.AddScoped<IBusinessImageDerivatives, BusinessImageDerivatives>(); // CATALOG-001 — ảnh Library có sẵn + phái sinh

        // T8, MEDIA-001 (#77) — Public Contract cho Bước 5 (Website/PageDraft).
        services.AddScoped<IMediaReferenceValidator, MediaReferenceValidator>();
        services.AddScoped<IShopLogoReader, ShopLogoReader>(); // #88 — adapter cho port của Shop

        // T11 WEBSITE-001 (MEDIA-001 #2) — nguồn tham chiếu PageDraft do Website cài; đăng ký ở đây để Media không tham chiếu Website.
        services.AddScoped<IMediaReferenceSource, Vsite.Infrastructure.Website.PageDraftReferenceSource>();

        // T8 WEBSITE-004 — snapshot publish (08 §4) và ảnh OG/favicon của Page/Website.
        services.AddScoped<IMediaReferenceSource, Vsite.Infrastructure.Website.SitePublicationReferenceSource>();
        services.AddScoped<IMediaReferenceSource, Vsite.Infrastructure.Website.SeoImageReferenceSource>();

        // WEBSITE-008 T6 (#117) — nguồn "ảnh đang dùng" cho job dọn ảnh mồ côi; Website cài, ném khi không đọc được (R5).
        services.AddScoped<IMediaUsageSource, Vsite.Infrastructure.Website.PageDraftUsageSource>();
        services.AddScoped<IMediaUsageSource, Vsite.Infrastructure.Website.SitePublicationUsageSource>();
        services.AddScoped<IMediaUsageSource, Vsite.Infrastructure.Website.SeoImageUsageSource>();

        return services;
    }
}
