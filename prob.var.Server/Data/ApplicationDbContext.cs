using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Models;

namespace prob.var.Server.Data;

public class ApplicationDbContext : IdentityDbContext<User>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<DeliveryTracking> DeliveryTrackings { get; set; }
    public DbSet<DeliveryEvent> DeliveryEvents { get; set; }
    public DbSet<Achievement> Achievements { get; set; }
    public DbSet<UserAchievement> UserAchievements { get; set; }
    public DbSet<UserProgress> UserProgresses { get; set; }
    public DbSet<Reward> Rewards { get; set; }
    public DbSet<UgcPost> UgcPosts { get; set; }
    public DbSet<UgcLike> UgcLikes { get; set; }
    public DbSet<UgcComment> UgcComments { get; set; }
    public DbSet<UgcTag> UgcTags { get; set; }
    public DbSet<Contest> Contests { get; set; }
    public DbSet<Report> Reports { get; set; }
    public DbSet<ReportSubscription> ReportSubscriptions { get; set; }
    public DbSet<Promotion> Promotions { get; set; }
    public DbSet<TeamMember> TeamMembers { get; set; }
    public DbSet<QualityCertificate> QualityCertificates { get; set; }
    public DbSet<Career> Careers { get; set; }
    public DbSet<Partnership> Partnerships { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Настройка индексов
        builder.Entity<Product>()
            .HasIndex(p => p.Category);
        
        builder.Entity<Product>()
            .HasIndex(p => p.FishType);
        
        builder.Entity<Order>()
            .HasIndex(o => o.OrderNumber)
            .IsUnique();
        
        builder.Entity<Order>()
            .HasIndex(o => o.UserId);
        
        builder.Entity<Order>()
            .HasIndex(o => o.TrackingNumber);
        
        builder.Entity<UgcPost>()
            .HasIndex(p => p.UserId);
        
        builder.Entity<UgcPost>()
            .HasIndex(p => p.ProductId);
        
        builder.Entity<UgcLike>()
            .HasIndex(l => new { l.UserId, l.PostId })
            .IsUnique();
        
        builder.Entity<UserProgress>()
            .HasIndex(p => p.UserId)
            .IsUnique();
        
        // Настройка связей
        builder.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany(u => u.Orders)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<OrderItem>()
            .HasOne(oi => oi.Order)
            .WithMany(o => o.OrderItems)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<OrderItem>()
            .HasOne(oi => oi.Product)
            .WithMany(p => p.OrderItems)
            .HasForeignKey(oi => oi.ProductId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<DeliveryTracking>()
            .HasOne(dt => dt.Order)
            .WithOne(o => o.DeliveryTracking)
            .HasForeignKey<DeliveryTracking>(dt => dt.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<DeliveryEvent>()
            .HasOne(de => de.DeliveryTracking)
            .WithMany(dt => dt.DeliveryEvents)
            .HasForeignKey(de => de.DeliveryTrackingId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UserAchievement>()
            .HasOne(ua => ua.User)
            .WithMany(u => u.UserAchievements)
            .HasForeignKey(ua => ua.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UserAchievement>()
            .HasOne(ua => ua.Achievement)
            .WithMany(a => a.UserAchievements)
            .HasForeignKey(ua => ua.AchievementId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<UserProgress>()
            .HasOne(up => up.User)
            .WithOne(u => u.UserProgress)
            .HasForeignKey<UserProgress>(up => up.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UgcPost>()
            .HasOne(p => p.User)
            .WithMany(u => u.UgcPosts)
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<UgcPost>()
            .HasOne(p => p.Product)
            .WithMany(pr => pr.UgcPosts)
            .HasForeignKey(p => p.ProductId)
            .OnDelete(DeleteBehavior.SetNull);
        
        builder.Entity<UgcLike>()
            .HasOne(l => l.User)
            .WithMany(u => u.UgcLikes)
            .HasForeignKey(l => l.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<UgcLike>()
            .HasOne(l => l.Post)
            .WithMany(p => p.Likes)
            .HasForeignKey(l => l.PostId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UgcComment>()
            .HasOne(c => c.User)
            .WithMany(u => u.UgcComments)
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Entity<UgcComment>()
            .HasOne(c => c.Post)
            .WithMany(p => p.Comments)
            .HasForeignKey(c => c.PostId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UgcTag>()
            .HasOne(t => t.Post)
            .WithMany(p => p.Tags)
            .HasForeignKey(t => t.PostId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.Entity<UgcPost>()
            .HasOne(p => p.Contest)
            .WithMany(c => c.Entries)
            .HasForeignKey(p => p.ContestId)
            .OnDelete(DeleteBehavior.SetNull);
        
        builder.Entity<Promotion>()
            .HasOne(p => p.Product)
            .WithMany(pr => pr.Promotions)
            .HasForeignKey(p => p.ProductId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

