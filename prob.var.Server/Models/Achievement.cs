using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public class Achievement
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500)]
    public string? Description { get; set; }
    
    [MaxLength(200)]
    public string? BadgeImageUrl { get; set; }
    
    [MaxLength(50)]
    public string? Category { get; set; }
    
    public int PointsRequired { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual ICollection<UserAchievement> UserAchievements { get; set; } = new List<UserAchievement>();
}

public class UserAchievement
{
    public int Id { get; set; }
    
    public string UserId { get; set; } = string.Empty;
    
    public int AchievementId { get; set; }
    
    public DateTime UnlockedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
    public virtual Achievement Achievement { get; set; } = null!;
}

public class UserProgress
{
    public int Id { get; set; }
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    public int TotalPoints { get; set; } = 0;
    
    public int CurrentLevel { get; set; } = 1;
    
    public int PointsToNextLevel { get; set; } = 100;
    
    public int OrdersCount { get; set; } = 0;
    
    public decimal TotalSpent { get; set; } = 0;
    
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
}

public class Reward
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500)]
    public string? Description { get; set; }
    
    [MaxLength(50)]
    public string RewardType { get; set; } = string.Empty; // Discount, Merch, ExclusiveProduct, SuperPrize
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal? DiscountPercent { get; set; }
    
    public int? ProductId { get; set; }
    
    public int PointsRequired { get; set; }
    
    public bool IsSuperPrize { get; set; } = false; // Флаг суперприза
    
    [MaxLength(1000)]
    public string? SuperPrizeDescription { get; set; } // Описание суперприза
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? SuperPrizeValue { get; set; } // Стоимость суперприза
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

