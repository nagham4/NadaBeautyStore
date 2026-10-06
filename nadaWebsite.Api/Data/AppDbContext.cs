using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Models;

namespace nadaWebsite.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<FAQ> FAQs => Set<FAQ>();
    public DbSet<StoreSetting> StoreSettings => Set<StoreSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // =========================
        // Category
        // =========================

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.NameAr)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(c => c.Slug)
                .HasMaxLength(100)
                .IsRequired();

            entity.HasIndex(c => c.Slug)
                .IsUnique();

            entity.Property(c => c.ImageUrl)
                .IsRequired();

            entity.Property(c => c.DisplayOrder)
                .HasDefaultValue(0);

            entity.Property(c => c.IsActive)
                .HasDefaultValue(true);
        });

        // =========================
        // Brand
        // =========================

        modelBuilder.Entity<Brand>(entity =>
        {
            entity.HasKey(b => b.Id);

            entity.Property(b => b.Name)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(b => b.Slug)
                .HasMaxLength(100)
                .IsRequired();

            entity.HasIndex(b => b.Slug)
                .IsUnique();
        });

        // =========================
        // Product
        // =========================

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.NameAr)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(p => p.Slug)
                .HasMaxLength(255)
                .IsRequired();

            entity.HasIndex(p => p.Slug)
                .IsUnique();

            entity.Property(p => p.Badge)
                .HasMaxLength(50);

            entity.Property(p => p.Rating)
                .HasPrecision(2, 1)
                .HasDefaultValue(5.0m);

            entity.Property(p => p.ReviewsCount)
                .HasDefaultValue(0);

            entity.Property(p => p.IsBestseller)
                .HasDefaultValue(false);

            entity.Property(p => p.IsActive)
                .HasDefaultValue(true);

            entity.Property(p => p.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Category -> Products
            entity.HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Brand -> Products
            entity.HasOne(p => p.Brand)
                .WithMany(b => b.Products)
                .HasForeignKey(p => p.BrandId)
                .OnDelete(DeleteBehavior.Restrict);

            // PostgreSQL array
            entity.Property(p => p.SkinTypes)
                .HasColumnType("text[]");
        });

        // =========================
        // Product Variant
        // =========================

        modelBuilder.Entity<ProductVariant>(entity =>
        {
            entity.HasKey(v => v.Id);

            entity.Property(v => v.SizeLabel)
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(v => v.SubTitle)
                .HasMaxLength(100);

            entity.Property(v => v.Price)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(v => v.CompareAtPrice)
                .HasPrecision(10, 2);

            entity.Property(v => v.StockQuantity)
                .HasDefaultValue(0);

            entity.Property(v => v.Sku)
                .HasMaxLength(100);

            entity.HasIndex(v => v.Sku)
                .IsUnique();

            // Product -> Variants
            entity.HasOne(v => v.Product)
                .WithMany(p => p.Variants)
                .HasForeignKey(v => v.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // =========================
        // Product Image
        // =========================

        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.HasKey(i => i.Id);

            entity.Property(i => i.ImageUrl)
                .IsRequired();

            entity.Property(i => i.IsPrimary)
                .HasDefaultValue(false);

            entity.Property(i => i.DisplayOrder)
                .HasDefaultValue(0);

            // Product -> Images
            entity.HasOne(i => i.Product)
                .WithMany(p => p.Images)
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // =========================
        // Coupon
        // =========================

        modelBuilder.Entity<Coupon>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Code)
                .HasMaxLength(50)
                .IsRequired();

            entity.HasIndex(c => c.Code)
                .IsUnique();

            entity.Property(c => c.DiscountType)
                .HasMaxLength(20)
                .IsRequired();

            entity.Property(c => c.DiscountValue)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(c => c.MinOrderAmount)
                .HasPrecision(10, 2)
                .HasDefaultValue(0);

            entity.Property(c => c.IsActive)
                .HasDefaultValue(true);
        });

        // =========================
        // Order
        // =========================

        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);

            entity.Property(o => o.OrderNumber)
                .HasMaxLength(30)
                .IsRequired();

            entity.HasIndex(o => o.OrderNumber)
                .IsUnique();

            entity.Property(o => o.CustomerName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(o => o.CustomerPhone)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(o => o.CityAddress)
                .IsRequired();

            entity.Property(o => o.Subtotal)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(o => o.ShippingFee)
                .HasPrecision(10, 2)
                .HasDefaultValue(0);

            entity.Property(o => o.DiscountAmount)
                .HasPrecision(10, 2)
                .HasDefaultValue(0);

            entity.Property(o => o.TotalAmount)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(o => o.CouponCode)
                .HasMaxLength(50);

            entity.Property(o => o.PaymentMethod)
                .HasMaxLength(50)
                .HasDefaultValue("cod");

            entity.Property(o => o.Status)
                .HasMaxLength(30)
                .IsRequired()
                .HasDefaultValue("pending");

            entity.Property(o => o.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP");

            entity.Property(o => o.UpdatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Order -> Items
            entity.HasMany(o => o.Items)
                .WithOne(i => i.Order)
                .HasForeignKey(i => i.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // =========================
        // FAQ
        // =========================

        modelBuilder.Entity<FAQ>(entity =>
{
    entity.HasKey(f => f.Id);

    entity.Property(f => f.QuestionAr)
        .HasMaxLength(500)
        .IsRequired();

    entity.Property(f => f.AnswerAr)
        .IsRequired();

    entity.Property(f => f.DisplayOrder)
        .HasDefaultValue(0);

    entity.Property(f => f.IsActive)
        .HasDefaultValue(true);
});

        // =========================
        // Store Setting
        // =========================
        modelBuilder.Entity<StoreSetting>(entity =>
{
    entity.HasKey(s => s.Id);

    entity.Property(s => s.StoreNameAr)
        .HasMaxLength(200)
        .IsRequired();

    entity.Property(s => s.SupportPhone)
        .HasMaxLength(30);

    entity.Property(s => s.WhatsAppNumber)
        .HasMaxLength(30);

    entity.Property(s => s.ShippingFee)
        .HasPrecision(10, 2)
        .HasDefaultValue(20);

    entity.Property(s => s.FreeShippingThreshold)
        .HasPrecision(10, 2)
        .HasDefaultValue(200);
});

        // =========================
        // Order Item
        // =========================

        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.HasKey(i => i.Id);

            entity.Property(i => i.ProductName)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(i => i.SizeLabel)
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(i => i.UnitPrice)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(i => i.Quantity)
                .IsRequired();

            entity.Property(i => i.TotalPrice)
                .HasPrecision(10, 2)
                .IsRequired();

            // Variant -> Order Items
            entity.HasOne(i => i.ProductVariant)
                .WithMany(v => v.OrderItems)
                .HasForeignKey(i => i.ProductVariantId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}