using CustomerDashboard.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerDashboard.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Order> Orders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.ToTable("customers");
            entity.HasKey(customer => customer.Id);
            entity.Property(customer => customer.FirstName).HasMaxLength(100).IsRequired();
            entity.Property(customer => customer.LastName).HasMaxLength(100).IsRequired();
            entity.Property(customer => customer.Email).HasMaxLength(256).IsRequired();
            entity.Property(customer => customer.Phone).HasMaxLength(30);
            entity.Property(customer => customer.Company).HasMaxLength(200);
            entity.Property(customer => customer.Status).HasConversion<string>().HasMaxLength(32);
            entity.Property(customer => customer.CreatedAt).HasColumnType("timestamp with time zone");
            entity.Property(customer => customer.UpdatedAt).HasColumnType("timestamp with time zone");
            entity.HasIndex(customer => customer.Email).IsUnique();
            entity.HasMany(customer => customer.Orders)
                .WithOne(order => order.Customer)
                .HasForeignKey(order => order.CustomerId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Order>(entity =>
        {
            entity.ToTable("orders");
            entity.HasKey(order => order.Id);
            entity.Property(order => order.OrderNumber).HasMaxLength(32).IsRequired();
            entity.Property(order => order.Title).HasMaxLength(200).IsRequired();
            entity.Property(order => order.Amount).HasPrecision(12, 2);
            entity.Property(order => order.Status).HasConversion<string>().HasMaxLength(32);
            entity.Property(order => order.OrderedAt).HasColumnType("timestamp with time zone");
            entity.HasIndex(order => order.OrderNumber).IsUnique();
            entity.HasIndex(order => order.CustomerId);
        });
    }
}
