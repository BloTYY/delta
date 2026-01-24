using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace prob.var.Server.Models;

public class User : IdentityUser
{
    [MaxLength(100)]
    public string? FirstName { get; set; }
    
    [MaxLength(100)]
    public string? LastName { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? LastLoginAt { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    // Навигационные свойства
    public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    public virtual ICollection<UserAchievement> UserAchievements { get; set; } = new List<UserAchievement>();
    public virtual ICollection<UgcPost> UgcPosts { get; set; } = new List<UgcPost>();
    public virtual ICollection<UgcLike> UgcLikes { get; set; } = new List<UgcLike>();
    public virtual ICollection<UgcComment> UgcComments { get; set; } = new List<UgcComment>();
    public virtual UserProgress? UserProgress { get; set; }
}

